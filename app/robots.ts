import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  // Demo: bloqueada hasta aprobar la publicación (NEXT_PUBLIC_NOINDEX=false para habilitar).
  if (process.env.NEXT_PUBLIC_NOINDEX !== 'false') return { rules: [{ userAgent: '*', disallow: '/' }] }
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }], sitemap: `${SITE.url}/sitemap.xml`, host: SITE.url }
}
