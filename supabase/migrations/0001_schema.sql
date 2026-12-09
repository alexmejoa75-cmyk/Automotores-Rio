-- Automotores Ríos · esquema inicial
-- Ejecutar en Supabase > SQL Editor (o `supabase db push`). Idempotente en lo posible.

create extension if not exists pgcrypto;

-- ───────────── Administradores ─────────────
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admins se ven a sí mismos" on public.admins;
create policy "admins se ven a sí mismos" on public.admins for select to authenticated using (user_id = auth.uid());

-- ───────────── Utilidades ─────────────
create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ───────────── Vehículos ─────────────
create table if not exists public.vehicles (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null,
  brand text not null,
  model text not null,
  version text,
  year int not null check (year between 1950 and 2100),
  km int check (km >= 0),
  price numeric(14,2) check (price >= 0),
  currency text check (currency in ('USD','ARS')),   -- null = moneda a confirmar. Nunca se asume.
  fuel text, transmission text, engine text, color text, body_type text,
  description text,
  equipment text[] not null default '{}',
  note text,
  status text not null default 'disponible' check (status in ('disponible','reservado','vendido')),
  featured boolean not null default false,
  sort_order int not null default 0,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vehicles_status_idx on public.vehicles(status, sort_order);
drop trigger if exists vehicles_updated on public.vehicles;
create trigger vehicles_updated before update on public.vehicles for each row execute function public.set_updated_at();

create table if not exists public.vehicle_photos (
  id uuid primary key default gen_random_uuid(),
  vehicle_id text not null references public.vehicles(id) on delete cascade,
  url text not null,
  path text,                                  -- ruta en el bucket "vehiculos" (null si es externa)
  position int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists vehicle_photos_vehicle_idx on public.vehicle_photos(vehicle_id, position);
create unique index if not exists vehicle_photos_one_cover on public.vehicle_photos(vehicle_id) where is_cover;

alter table public.vehicles enable row level security;
alter table public.vehicle_photos enable row level security;

drop policy if exists "lectura pública vehículos" on public.vehicles;
create policy "lectura pública vehículos" on public.vehicles for select to anon, authenticated using (true);
drop policy if exists "admin gestiona vehículos" on public.vehicles;
create policy "admin gestiona vehículos" on public.vehicles for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "lectura pública fotos" on public.vehicle_photos;
create policy "lectura pública fotos" on public.vehicle_photos for select to anon, authenticated using (true);
drop policy if exists "admin gestiona fotos" on public.vehicle_photos;
create policy "admin gestiona fotos" on public.vehicle_photos for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ───────────── Consultas / tasaciones ─────────────
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('consulta','contacto','tasacion','financiacion')),
  name text not null check (char_length(name) between 2 and 80),
  phone text check (char_length(phone) <= 40),
  email text check (char_length(email) <= 120),
  message text check (char_length(message) <= 2000),
  vehicle_id text references public.vehicles(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'nuevo' check (status in ('nuevo','contactado','cerrado')),
  ip_hash text,
  created_at timestamptz not null default now()
);
create index if not exists leads_created_idx on public.leads(created_at desc);

-- ───────────── Comentarios privados (Calificanos) ─────────────
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  rating numeric(2,1) not null check (rating between 0.5 and 5 and (rating * 2) = floor(rating * 2)),
  comment text check (char_length(comment) <= 2000),
  name text check (char_length(name) <= 80),
  contact text check (char_length(contact) <= 120),
  read boolean not null default false,
  ip_hash text,
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;
alter table public.feedback enable row level security;

-- El público solo puede INSERTAR (no leer). Campos de gestión forzados a su valor inicial.
drop policy if exists "público envía consultas" on public.leads;
create policy "público envía consultas" on public.leads for insert to anon, authenticated with check (status = 'nuevo');
drop policy if exists "admin gestiona consultas" on public.leads;
create policy "admin gestiona consultas" on public.leads for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "público envía comentarios" on public.feedback;
create policy "público envía comentarios" on public.feedback for insert to anon, authenticated with check (read = false);
drop policy if exists "admin gestiona comentarios" on public.feedback;
create policy "admin gestiona comentarios" on public.feedback for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Anti-spam en base: máx. 5 envíos por IP (hash) cada 10 minutos y 30 por hora en total por tabla.
create or replace function public.rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; total int;
begin
  if public.is_admin() then return new; end if;
  execute format('select count(*) from public.%I where ip_hash = $1 and created_at > now() - interval ''10 minutes''', tg_table_name)
    into n using new.ip_hash;
  execute format('select count(*) from public.%I where created_at > now() - interval ''1 hour''', tg_table_name) into total;
  if (new.ip_hash is not null and n >= 5) or total >= 30 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists leads_rate on public.leads;
create trigger leads_rate before insert on public.leads for each row execute function public.rate_limit();
drop trigger if exists feedback_rate on public.feedback;
create trigger feedback_rate before insert on public.feedback for each row execute function public.rate_limit();

-- ───────────── Ajustes del sitio ─────────────
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
drop trigger if exists site_settings_updated on public.site_settings;
create trigger site_settings_updated before update on public.site_settings for each row execute function public.set_updated_at();
alter table public.site_settings enable row level security;
drop policy if exists "lectura pública ajustes" on public.site_settings;
create policy "lectura pública ajustes" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "admin edita ajustes" on public.site_settings;
create policy "admin edita ajustes" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.site_settings (id) values (1) on conflict do nothing;

-- ───────────── Storage ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vehiculos', 'vehiculos', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif']),
       ('tasaciones', 'tasaciones', false, 8388608, array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do nothing;

drop policy if exists "vehiculos lectura pública" on storage.objects;
create policy "vehiculos lectura pública" on storage.objects for select to anon, authenticated using (bucket_id = 'vehiculos');
drop policy if exists "vehiculos admin escribe" on storage.objects;
create policy "vehiculos admin escribe" on storage.objects for insert to authenticated with check (bucket_id = 'vehiculos' and public.is_admin());
drop policy if exists "vehiculos admin modifica" on storage.objects;
create policy "vehiculos admin modifica" on storage.objects for update to authenticated using (bucket_id = 'vehiculos' and public.is_admin());
drop policy if exists "vehiculos admin borra" on storage.objects;
create policy "vehiculos admin borra" on storage.objects for delete to authenticated using (bucket_id = 'vehiculos' and public.is_admin());

-- Tasaciones: el público sube (no puede listar ni leer); solo admin lee y borra.
drop policy if exists "tasaciones público sube" on storage.objects;
create policy "tasaciones público sube" on storage.objects for insert to anon, authenticated with check (bucket_id = 'tasaciones');
drop policy if exists "tasaciones admin lee" on storage.objects;
create policy "tasaciones admin lee" on storage.objects for select to authenticated using (bucket_id = 'tasaciones' and public.is_admin());
drop policy if exists "tasaciones admin borra" on storage.objects;
create policy "tasaciones admin borra" on storage.objects for delete to authenticated using (bucket_id = 'tasaciones' and public.is_admin());

-- ───────────── Primer administrador ─────────────
-- 1) Crear el usuario en Authentication > Users (Add user, con contraseña).
-- 2) Ejecutar, con su email:
--    insert into public.admins (user_id) select id from auth.users where email = 'EMAIL_DEL_ADMIN';
