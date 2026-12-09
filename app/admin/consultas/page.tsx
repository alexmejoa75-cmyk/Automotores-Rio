import Shell from '@/components/admin/Shell'
import LeadStatus from '@/components/admin/LeadStatus'
import { requireAdmin } from '@/lib/admin'
import { whatsappLink } from '@/lib/format'

const KIND: Record<string, string> = { consulta: 'Consulta por vehículo', contacto: 'Contacto', tasacion: 'Tasación', financiacion: 'Financiación' }

export default async function Page({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const { tipo } = await searchParams
  const { sb } = await requireAdmin()
  let q = sb.from('leads').select('*, vehicles(title, year, slug)').order('created_at', { ascending: false }).limit(200)
  if (tipo) q = q.eq('kind', tipo)
  const { data } = await q
  // Las fotos de tasación están en un bucket privado: se firman por 1 hora para verlas.
  const allPaths = (data ?? []).flatMap((l) => (Array.isArray(l.payload?.photos) ? (l.payload.photos as string[]) : []))
  const signed = new Map<string, string>()
  if (allPaths.length) {
    const { data: s } = await sb.storage.from('tasaciones').createSignedUrls(allPaths, 3600)
    s?.forEach((x) => x.signedUrl && x.path && signed.set(x.path, x.signedUrl))
  }
  return (
    <Shell active="/admin/consultas">
      <h1>Consultas y tasaciones</h1>
      <div style={{ display: 'grid', gap: 12 }}>
        {(data ?? []).length === 0 && <p>Todavía no hay consultas.</p>}
        {(data ?? []).map((l) => {
          const p = (l.payload ?? {}) as Record<string, unknown>
          const photos = Array.isArray(p.photos) ? (p.photos as string[]) : []
          return (
            <article key={l.id} className="card" style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <strong>{KIND[l.kind] ?? l.kind} · {l.name}</strong>
                <small>{new Date(l.created_at).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })}</small>
              </div>
              {l.vehicles && <p>Vehículo: <a href={`/vehiculos/${l.vehicles.slug}`} target="_blank">{l.vehicles.title} {l.vehicles.year}</a></p>}
              <p>
                {l.phone && <><a href={`tel:${l.phone}`}>{l.phone}</a> · <a href={whatsappLink(`Hola ${l.name}, te escribimos de Automotores Ríos por tu consulta.`, String(l.phone).replace(/\D/g, ''))} target="_blank">WhatsApp</a></>}
                {l.email && <> · <a href={`mailto:${l.email}`}>{l.email}</a></>}
              </p>
              {l.message && <p style={{ whiteSpace: 'pre-wrap' }}>{l.message}</p>}
              {l.kind === 'tasacion' && (
                <p>
                  {[p.brand, p.model, p.year, p.km ? `${p.km} km` : null, p.condition, p.asking_price ? `Pretende ${p.asking_currency === 'USD' ? 'U$S' : p.asking_currency === 'ARS' ? '$' : ''} ${p.asking_price}` : null].filter(Boolean).map(String).join(' · ')}
                </p>
              )}
              {photos.length > 0 && <p>{photos.map((u, i) => <a key={u} href={signed.get(u) ?? '#'} target="_blank" style={{ marginRight: 8 }}>Foto {i + 1}</a>)}</p>}
              <LeadStatus id={l.id} status={l.status} />
            </article>
          )
        })}
      </div>
    </Shell>
  )
}
