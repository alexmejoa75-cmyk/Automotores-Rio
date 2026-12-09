import 'server-only'
import inventory from '@/data/inventario-inicial.json'
import reviewsFallback from '@/data/resenas.json'
import { isSupabaseConfigured } from './supabase/env'
import { supabasePublic } from './supabase/server'
import type { ReviewsSnapshot, Vehicle } from './types'

type Row = {
  id: string; slug: string; title: string; brand: string; model: string; version: string | null
  year: number; km: number | null; price: number | null; currency: 'USD' | 'ARS' | null
  fuel: string | null; transmission: string | null; engine: string | null; color: string | null
  body_type: string | null; description: string | null; equipment: string[] | null
  status: Vehicle['status']; featured: boolean; note: string | null; source_url: string | null
  sort_order: number; updated_at: string
  vehicle_photos?: { url: string; position: number; is_cover: boolean }[]
}

function fromRow(r: Row): Vehicle {
  const photos = [...(r.vehicle_photos ?? [])].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.position - b.position)
  return {
    id: r.id, slug: r.slug, title: r.title, brand: r.brand, model: r.model, version: r.version,
    year: r.year, km: r.km, price: r.price, currency: r.currency, fuel: r.fuel, transmission: r.transmission,
    engine: r.engine, color: r.color, type: r.body_type, description: r.description, equipment: r.equipment ?? [],
    photos: photos.map((p) => p.url), cover: null, status: r.status, featured: r.featured, note: r.note,
    sourceUrl: r.source_url, order: r.sort_order, updatedAt: r.updated_at,
  }
}

const localVehicles: Vehicle[] = (inventory.vehicles as unknown as Vehicle[]).map((v) => ({
  ...v,
  cover: v.cover ? `/img/${v.cover}.webp` : null,
}))

export async function getVehicles(opts: { includeSold?: boolean } = {}): Promise<Vehicle[]> {
  if (!isSupabaseConfigured) {
    return localVehicles.filter((v) => opts.includeSold || v.status !== 'vendido')
  }
  let q = supabasePublic().from('vehicles').select('*, vehicle_photos(url, position, is_cover)').order('sort_order')
  if (!opts.includeSold) q = q.neq('status', 'vendido')
  const { data, error } = await q
  if (error) throw new Error(`No se pudo leer el inventario: ${error.message}`)
  return (data as Row[]).map(fromRow)
}

export async function getVehicle(slug: string): Promise<Vehicle | null> {
  if (!isSupabaseConfigured) return localVehicles.find((v) => v.slug === slug) ?? null
  const { data } = await supabasePublic()
    .from('vehicles')
    .select('*, vehicle_photos(url, position, is_cover)')
    .eq('slug', slug)
    .maybeSingle()
  return data ? fromRow(data as Row) : null
}

/** Fecha de la última actualización del inventario (para mostrar y para el sitemap). */
export async function getInventoryUpdatedAt(): Promise<string> {
  if (!isSupabaseConfigured) return inventory.importedAt
  const { data } = await supabasePublic().from('vehicles').select('updated_at').order('updated_at', { ascending: false }).limit(1)
  return data?.[0]?.updated_at ?? inventory.importedAt
}

/**
 * Reseñas de Google.
 * - Con GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID: Places API (New), que devuelve como máximo 5 reseñas por lugar.
 * - Sin clave: copia textual de las reseñas visibles en Google Maps al 09/12/2026, identificada como tal.
 */
export async function getReviews(): Promise<ReviewsSnapshot> {
  const key = process.env.GOOGLE_PLACES_API_KEY
  const placeId = process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID
  if (key && placeId) {
    try {
      const res = await fetch(`https://places.googleapis.com/v1/places/${placeId}?languageCode=es`, {
        headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri' },
        next: { revalidate: 60 * 60 * 12 },
      })
      if (res.ok) {
        const j = await res.json()
        return {
          rating: j.rating,
          total: j.userRatingCount,
          distribution: reviewsFallback.distribution as ReviewsSnapshot['distribution'],
          checkedAt: new Date().toISOString().slice(0, 10),
          source: 'google-places-api',
          placeUrl: j.googleMapsUri ?? reviewsFallback.placeUrl,
          reviews: (j.reviews ?? []).map((r: { authorAttribution?: { displayName?: string }; rating: number; originalText?: { text?: string }; text?: { text?: string }; relativePublishTimeDescription?: string }) => ({
            author: r.authorAttribution?.displayName ?? 'Usuario de Google',
            rating: r.rating,
            text: r.originalText?.text ?? r.text?.text ?? '',
            relativeDate: r.relativePublishTimeDescription ?? '',
          })),
        }
      }
    } catch {
      // cae al respaldo
    }
  }
  return reviewsFallback as ReviewsSnapshot
}
