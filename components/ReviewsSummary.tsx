import type { ReviewsSnapshot } from '@/lib/types'
import { SITE } from '@/lib/site'
import Stars from './Stars'
import { IconGoogle } from './Icons'

export default function ReviewsSummary({ data }: { data: ReviewsSnapshot }) {
  const max = Math.max(...Object.values(data.distribution))
  const date = new Date(data.checkedAt + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div className="rv__sum">
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}><IconGoogle /> Google</span>
      <div style={{ display: 'flex', alignItems: 'end', gap: 12 }}>
        <span className="rv__big">{data.rating.toLocaleString('es-AR', { minimumFractionDigits: 1 })}</span>
        <div><Stars value={data.rating} size={18} /><div style={{ fontSize: 14, color: 'var(--muted)' }}>{data.total} opiniones</div></div>
      </div>
      <div className="rv__bars" aria-label="Distribución de calificaciones">
        {(['5', '4', '3', '2', '1'] as const).map((k) => (
          <div className="rv__bar" key={k}>
            <span>{k}</span><i><b style={{ width: `${max ? (data.distribution[k] / max) * 100 : 0}%` }} /></i><span>{data.distribution[k]}</span>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 12.5, color: 'var(--muted)' }}>
        {data.source === 'google-places-api'
          ? `Datos de Google actualizados el ${date}.`
          : `Datos verificados en Google Maps el ${date}. Se muestran las reseñas que Google exhibe primero, sin edición.`}
      </p>
      <a className="btn btn--ghost" href={data.placeUrl} target="_blank" rel="noopener">Ver todas en Google</a>
      <a className="btn btn--navy" href={SITE.writeReviewUrl} target="_blank" rel="noopener">Escribir una reseña</a>
    </div>
  )
}
