'use server'
import { z } from 'zod'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { supabasePublic } from '@/lib/supabase/server'
import { ipHash, spamCheck } from '@/lib/antispam'

export type FormState = { ok: boolean; message: string } | null

const phone = z.string().trim().min(6, 'Ingresá un teléfono válido').max(30).regex(/^[0-9+()\s-]+$/, 'Solo números, espacios, + y guiones')
const NOT_CONNECTED: FormState = {
  ok: false,
  message: 'Vista previa: este formulario todavía no está conectado a la base de datos, así que no se guardó nada. Escribinos por WhatsApp mientras tanto.',
}

async function insert(table: 'leads' | 'feedback', row: Record<string, unknown>): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_CONNECTED
  const sb = supabasePublic()
  const { error } = await sb.from(table).insert({ ...row, ip_hash: await ipHash() })
  if (error) {
    if (error.message.includes('rate_limited')) return { ok: false, message: 'Recibimos varios envíos seguidos. Probá de nuevo en unos minutos.' }
    return { ok: false, message: 'No pudimos guardar tu mensaje. Probá de nuevo o escribinos por WhatsApp.' }
  }
  return { ok: true, message: '¡Listo! Recibimos tu mensaje y te vamos a contactar a la brevedad.' }
}

const leadSchema = z.object({
  name: z.string().trim().min(2, 'Ingresá tu nombre').max(80),
  phone,
  email: z.union([z.literal(''), z.string().trim().email('Email inválido').max(120)]),
  message: z.string().trim().max(2000).optional().default(''),
  vehicle_id: z.string().max(40).optional().default(''),
  kind: z.enum(['consulta', 'contacto', 'financiacion']),
})

export async function sendLead(_: FormState, fd: FormData): Promise<FormState> {
  const spam = await spamCheck(fd)
  if (spam === 'spam') return { ok: true, message: '¡Listo! Recibimos tu mensaje.' }
  if (spam) return { ok: false, message: spam }
  const p = leadSchema.safeParse(Object.fromEntries(fd))
  if (!p.success) return { ok: false, message: p.error.issues[0].message }
  const { kind, vehicle_id, ...rest } = p.data
  return insert('leads', { kind, vehicle_id: vehicle_id || null, ...rest, email: rest.email || null })
}

const sellSchema = z.object({
  name: z.string().trim().min(2, 'Ingresá tu nombre').max(80),
  phone,
  brand: z.string().trim().min(1, 'Ingresá la marca').max(40),
  model: z.string().trim().min(1, 'Ingresá el modelo').max(60),
  year: z.coerce.number().int().min(1950, 'Año inválido').max(new Date().getFullYear() + 1, 'Año inválido'),
  km: z.coerce.number().int().min(0).max(2_000_000),
  condition: z.enum(['Excelente', 'Muy bueno', 'Bueno', 'Regular', 'Necesita reparaciones']),
  asking_price: z.string().trim().max(40).optional().default(''),
  asking_currency: z.enum(['ARS', 'USD', '']).optional().default(''),
  comments: z.string().trim().max(2000).optional().default(''),
  photo_paths: z.string().max(4000).optional().default(''),
})

export async function sendSell(_: FormState, fd: FormData): Promise<FormState> {
  const spam = await spamCheck(fd)
  if (spam === 'spam') return { ok: true, message: '¡Listo!' }
  if (spam) return { ok: false, message: spam }
  const p = sellSchema.safeParse(Object.fromEntries(fd))
  if (!p.success) return { ok: false, message: p.error.issues[0].message }
  const d = p.data
  const photos = d.photo_paths ? d.photo_paths.split('\n').filter(Boolean).slice(0, 8) : []
  return insert('leads', {
    kind: 'tasacion', name: d.name, phone: d.phone,
    message: d.comments,
    payload: { brand: d.brand, model: d.model, year: d.year, km: d.km, condition: d.condition, asking_price: d.asking_price || null, asking_currency: d.asking_currency || null, photos },
  })
}

const fbSchema = z.object({
  rating: z.coerce.number().min(0.5).max(5).refine((n) => Math.round(n * 2) === n * 2, 'Calificación inválida'),
  comment: z.string().trim().max(2000).optional().default(''),
  name: z.string().trim().max(80).optional().default(''),
  contact: z.string().trim().max(120).optional().default(''),
})

export async function sendFeedback(_: FormState, fd: FormData): Promise<FormState> {
  const spam = await spamCheck(fd)
  if (spam === 'spam') return { ok: true, message: 'Gracias.' }
  if (spam) return { ok: false, message: spam }
  const p = fbSchema.safeParse(Object.fromEntries(fd))
  if (!p.success) return { ok: false, message: p.error.issues[0].message }
  const r = await insert('feedback', { rating: p.data.rating, comment: p.data.comment || null, name: p.data.name || null, contact: p.data.contact || null })
  if (r?.ok) return { ok: true, message: 'Gracias. Tu comentario llegó en forma privada a Automotores Ríos.' }
  return r
}
