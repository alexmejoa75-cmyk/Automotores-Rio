import Shell from '@/components/admin/Shell'
import Stars from '@/components/Stars'
import FeedbackRead from '@/components/admin/FeedbackRead'
import { requireAdmin } from '@/lib/admin'

export default async function Page() {
  const { sb } = await requireAdmin()
  const { data } = await sb.from('feedback').select('*').order('created_at', { ascending: false }).limit(300)
  const list = data ?? []
  const avg = list.length ? list.reduce((a, f) => a + Number(f.rating), 0) / list.length : 0
  return (
    <Shell active="/admin/comentarios">
      <h1>Comentarios privados</h1>
      <p>Llegan desde “Calificanos”. No se publican. {list.length > 0 && <>Promedio interno: <strong>{avg.toFixed(1)}</strong> ({list.length})</>}</p>
      <div style={{ display: 'grid', gap: 12 }}>
        {list.length === 0 && <p>Todavía no hay comentarios.</p>}
        {list.map((f) => (
          <article key={f.id} className="card" style={{ display: 'grid', gap: 6, opacity: f.read ? 0.7 : 1 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <Stars value={Number(f.rating)} /> <strong>{Number(f.rating).toFixed(1)}</strong>
              <small>{new Date(f.created_at).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })}</small>
            </div>
            {f.comment && <p style={{ whiteSpace: 'pre-wrap' }}>{f.comment}</p>}
            {(f.name || f.contact) && <p><small>{[f.name, f.contact].filter(Boolean).join(' · ')}</small></p>}
            <FeedbackRead id={f.id} read={f.read} />
          </article>
        ))}
      </div>
    </Shell>
  )
}
