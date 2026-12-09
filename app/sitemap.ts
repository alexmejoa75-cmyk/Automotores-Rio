import type { MetadataRoute } from 'next'
import { getInventoryUpdatedAt, getVehicles } from '@/lib/data'
import { SITE } from '@/lib/site'
import { getSettings } from '@/lib/settings'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [vehicles, updated] = await Promise.all([getVehicles(), getInventoryUpdatedAt()])
  const s = await getSettings()
  const pages = ['', '/vehiculos', '/nosotros', '/resenas', '/contacto', '/calificanos', ...(s.sellYourCar ? ['/vende-tu-auto'] : []), ...(s.financing ? ['/financiacion'] : [])]
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, lastModified: new Date(updated), changeFrequency: p === '/vehiculos' ? ('daily' as const) : ('monthly' as const), priority: p === '' ? 1 : p === '/vehiculos' ? 0.9 : 0.5 })),
    // Solo unidades no vendidas: las vendidas siguen accesibles pero con noindex.
    ...vehicles.map((v) => ({ url: `${SITE.url}/vehiculos/${v.slug}`, lastModified: new Date(v.updatedAt ?? updated), changeFrequency: 'weekly' as const, priority: 0.8, images: (v.photos.length ? v.photos : []).slice(0, 5) })),
  ]
}
