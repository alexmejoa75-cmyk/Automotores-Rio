'use client'
import { useRef } from 'react'
import type { ReviewsSnapshot } from '@/lib/types'
import Stars from './Stars'
import { IconChevron, IconGoogle } from './Icons'

export default function ReviewsCarousel({ data }: { data: ReviewsSnapshot }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = (dir: number) => {
    const el = ref.current
    if (!el) return
    const card = el.firstElementChild as HTMLElement | null
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 360) + 18), behavior: 'smooth' })
  }
  return (
    <div>
      <div
        ref={ref}
        className="car"
        tabIndex={0}
        role="region"
        aria-label="Reseñas de clientes en Google"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1) }}
      >
        {data.reviews.map((r, i) => (
          <article key={i} className="rcard">
            <div className="rcard__h">
              <span className="rcard__av" aria-hidden="true">{r.author.charAt(0).toUpperCase()}</span>
              <div>
                <div className="rcard__name">{r.author}</div>
                <div className="rcard__date"><Stars value={r.rating} size={14} /> · {r.relativeDate}</div>
              </div>
            </div>
            <p className="rcard__text">{r.text}</p>
            {r.ownerReply && <p className="rcard__reply"><b>Respuesta de Automotores Ríos:</b> {r.ownerReply}</p>}
            <span className="rcard__src"><IconGoogle width={14} height={14} /> Reseña publicada en Google</span>
          </article>
        ))}
      </div>
      <div className="car__ctl">
        <button type="button" onClick={() => move(-1)} aria-label="Reseña anterior"><IconChevron /></button>
        <button type="button" onClick={() => move(1)} aria-label="Reseña siguiente"><IconChevron /></button>
      </div>
    </div>
  )
}
