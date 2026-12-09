'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/admin'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { supabaseServer } from '@/lib/supabase/server'

function refreshPublic(slug?: string) {
  revalidatePath('/')
  revalidatePath('/vehiculos')
  if (slug) revalidatePath(`/vehiculos/${slug}`)
  revalidatePath('/sitemap.xml')
}

export async function signIn(_: string | null, fd: FormData): Promise<string | null> {
  if (!isSupabaseConfigured) return 'El panel no está conectado a Supabase.'
  const sb = await supabaseServer()
  const { error } = await sb.auth.signInWithPassword({ email: String(fd.get('email')), password: String(fd.get('password')) })
  if (error) return 'Email o contraseña incorrectos.'
  redirect('/admin')
}

export async function signOut() {
  if (isSupabaseConfigured) await (await supabaseServer()).auth.signOut()
  redirect('/admin/login')
}

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const num = z.preprocess((v) => (v === '' || v == null ? null : Number(String(v).replace(/\./g, '').replace(',', '.'))), z.number().nonnegative().nullable())
const txt = z.preprocess((v) => (typeof v === 'string' && v.trim() ? v.trim() : null), z.string().max(4000).nullable())

const VehicleSchema = z.object({
  brand: z.string().trim().min(1, 'Falta la marca'),
  model: z.string().trim().min(1, 'Falta el modelo'),
  version: txt,
  year: z.coerce.number().int().min(1950).max(new Date().getFullYear() + 1),
  km: num,
  price: num,
  currency: z.preprocess((v) => (v === 'USD' || v === 'ARS' ? v : null), z.enum(['USD', 'ARS']).nullable()),
  fuel: txt, transmission: txt, engine: txt, color: txt, body_type: txt, description: txt, note: txt,
  equipment: z.preprocess((v) => String(v ?? '').split('\n').map((x) => x.trim()).filter(Boolean), z.array(z.string())),
  status: z.enum(['disponible', 'reservado', 'vendido']),
  featured: z.preprocess((v) => v === 'on', z.boolean()),
  sort_order: z.coerce.number().int().default(0),
})

export type VehicleFormState = { error?: string; ok?: string } | null

export async function saveVehicle(_: VehicleFormState, fd: FormData): Promise<VehicleFormState> {
  const { sb } = await requireAdmin()
  const parsed = VehicleSchema.safeParse(Object.fromEntries(fd))
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Revisá los datos' }
  const v = parsed.data
  if (v.price != null && !v.currency) return { error: 'Elegí la moneda del precio (U$S o $). El sitio nunca la asume.' }
  const id = String(fd.get('id') || '')
  const title = [v.brand, v.model, v.version].filter(Boolean).join(' ')
  const row = { ...v, title }
  let slug: string
  if (id) {
    const { data, error } = await sb.from('vehicles').update(row).eq('id', id).select('slug').single()
    if (error) return { error: error.message }
    slug = data.slug
  } else {
    slug = `${slugify(title)}-${v.year}`
    const { count } = await sb.from('vehicles').select('id', { count: 'exact', head: true }).like('slug', `${slug}%`)
    if (count) slug += `-${count + 1}`
    const { data, error } = await sb.from('vehicles').insert({ ...row, slug }).select('id').single()
    if (error) return { error: error.message }
    refreshPublic(slug)
    redirect(`/admin/vehiculos/${data.id}?nuevo=1`)
  }
  refreshPublic(slug)
  return { ok: 'Cambios guardados.' }
}

export async function setVehicleStatus(id: string, status: 'disponible' | 'reservado' | 'vendido') {
  const { sb } = await requireAdmin()
  const { data } = await sb.from('vehicles').update({ status }).eq('id', id).select('slug').single()
  refreshPublic(data?.slug)
  revalidatePath('/admin/vehiculos')
}

export async function toggleFeatured(id: string, featured: boolean) {
  const { sb } = await requireAdmin()
  await sb.from('vehicles').update({ featured }).eq('id', id)
  refreshPublic()
  revalidatePath('/admin/vehiculos')
}

export async function deleteVehicle(id: string) {
  const { sb } = await requireAdmin()
  const { data: photos } = await sb.from('vehicle_photos').select('path').eq('vehicle_id', id)
  const paths = (photos ?? []).map((p) => p.path).filter(Boolean) as string[]
  if (paths.length) await sb.storage.from('vehiculos').remove(paths)
  await sb.from('vehicles').delete().eq('id', id)
  refreshPublic()
  redirect('/admin/vehiculos')
}

/** Registra fotos ya subidas al bucket "vehiculos" desde el navegador. */
export async function addPhotos(vehicleId: string, paths: string[]) {
  const { sb } = await requireAdmin()
  const { data: last } = await sb.from('vehicle_photos').select('position').eq('vehicle_id', vehicleId).order('position', { ascending: false }).limit(1)
  const { count } = await sb.from('vehicle_photos').select('id', { count: 'exact', head: true }).eq('vehicle_id', vehicleId)
  let pos = (last?.[0]?.position ?? -1) + 1
  const rows = paths.map((path, i) => ({
    vehicle_id: vehicleId, path, position: pos++,
    url: sb.storage.from('vehiculos').getPublicUrl(path).data.publicUrl,
    is_cover: !count && i === 0,
  }))
  await sb.from('vehicle_photos').insert(rows)
  await touch(sb, vehicleId)
}

export async function movePhoto(vehicleId: string, photoId: string, dir: -1 | 1) {
  const { sb } = await requireAdmin()
  const { data } = await sb.from('vehicle_photos').select('id, position').eq('vehicle_id', vehicleId).order('position')
  const list = data ?? []
  const i = list.findIndex((p) => p.id === photoId)
  const j = i + dir
  if (i < 0 || j < 0 || j >= list.length) return
  await sb.from('vehicle_photos').update({ position: list[j].position }).eq('id', list[i].id)
  await sb.from('vehicle_photos').update({ position: list[i].position }).eq('id', list[j].id)
  await touch(sb, vehicleId)
}

export async function setCover(vehicleId: string, photoId: string) {
  const { sb } = await requireAdmin()
  await sb.from('vehicle_photos').update({ is_cover: false }).eq('vehicle_id', vehicleId)
  await sb.from('vehicle_photos').update({ is_cover: true }).eq('id', photoId)
  await touch(sb, vehicleId)
}

export async function deletePhoto(vehicleId: string, photoId: string) {
  const { sb } = await requireAdmin()
  const { data } = await sb.from('vehicle_photos').delete().eq('id', photoId).select('path, is_cover').single()
  if (data?.path) await sb.storage.from('vehiculos').remove([data.path])
  if (data?.is_cover) {
    const { data: first } = await sb.from('vehicle_photos').select('id').eq('vehicle_id', vehicleId).order('position').limit(1)
    if (first?.[0]) await sb.from('vehicle_photos').update({ is_cover: true }).eq('id', first[0].id)
  }
  await touch(sb, vehicleId)
}

type SB = Awaited<ReturnType<typeof requireAdmin>>['sb']
async function touch(sb: SB, vehicleId: string) {
  const { data } = await sb.from('vehicles').update({ updated_at: new Date().toISOString() }).eq('id', vehicleId).select('slug').single()
  refreshPublic(data?.slug)
  revalidatePath(`/admin/vehiculos/${vehicleId}`)
}

export async function setLeadStatus(id: string, status: 'nuevo' | 'contactado' | 'cerrado') {
  const { sb } = await requireAdmin()
  await sb.from('leads').update({ status }).eq('id', id)
  revalidatePath('/admin/consultas')
}

export async function setFeedbackRead(id: string, read: boolean) {
  const { sb } = await requireAdmin()
  await sb.from('feedback').update({ read }).eq('id', id)
  revalidatePath('/admin/comentarios')
}

export async function saveSettings(_: VehicleFormState, fd: FormData): Promise<VehicleFormState> {
  const { sb } = await requireAdmin()
  let hours: unknown
  try { hours = JSON.parse(String(fd.get('hours') || '[]')) } catch { return { error: 'El horario no tiene un formato válido.' } }
  const data = {
    phoneDisplay: String(fd.get('phoneDisplay') || ''), phoneE164: String(fd.get('phoneE164') || '').replace(/\D/g, ''),
    whatsappDisplay: String(fd.get('whatsappDisplay') || ''), whatsappE164: String(fd.get('whatsappE164') || '').replace(/\D/g, ''),
    email: String(fd.get('email') || ''), instagram: String(fd.get('instagram') || ''), facebook: String(fd.get('facebook') || ''),
    closedNote: String(fd.get('closedNote') || ''), hours,
    sellYourCar: fd.get('sellYourCar') === 'on', financing: fd.get('financing') === 'on',
    financingText: String(fd.get('financingText') || '').trim() || null, aboutText: String(fd.get('aboutText') || '').trim() || null,
  }
  if (data.financing && !data.financingText) return { error: 'Para mostrar Financiación cargá las condiciones reales.' }
  const { error } = await sb.from('site_settings').upsert({ id: 1, data })
  if (error) return { error: error.message }
  revalidatePath('/', 'layout')
  return { ok: 'Datos actualizados en todo el sitio.' }
}
