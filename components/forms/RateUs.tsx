'use client'
import { useActionState, useRef, useState } from 'react'
import { sendFeedback } from '@/app/actions'
import { SITE } from '@/lib/site'
import { AntiSpam, Result } from './FormBits'
import { IconGoogle } from '../Icons'

const STAR = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'

/** Estrellas de 0,5 a 5 con medias estrellas (mouse, toque y teclado). */
function HalfStars({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const show = hover ?? value
  const at = (clientX: number) => {
    const el = ref.current!
    const r = el.getBoundingClientRect()
    const x = Math.min(Math.max(clientX - r.left, 0), r.width - 1)
    return Math.max(0.5, Math.ceil((x / r.width) * 10) / 2)
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
      <div
        ref={ref}
        className="rate"
        role="slider"
        tabIndex={0}
        aria-label="Tu calificación"
        aria-valuemin={0.5}
        aria-valuemax={5}
        aria-valuenow={value || undefined}
        aria-valuetext={value ? `${value.toLocaleString('es-AR')} de 5 estrellas` : 'Sin calificar'}
        onPointerMove={(e) => e.pointerType === 'mouse' && setHover(at(e.clientX))}
        onPointerLeave={() => setHover(null)}
        onPointerDown={(e) => onChange(at(e.clientX))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(Math.min(5, (value || 0) + 0.5)) }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(Math.max(0.5, (value || 1) - 0.5)) }
        }}
      >
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = Math.max(0, Math.min(1, show - (i - 1)))
          return (
            <span key={i} className="rate__star" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d={STAR} fill="var(--star-off)" /></svg>
              <svg viewBox="0 0 24 24" style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }}><path d={STAR} fill="var(--star)" /></svg>
            </span>
          )
        })}
      </div>
      <span className="rate__val" aria-hidden="true">{show ? show.toLocaleString('es-AR', { minimumFractionDigits: 1 }) : '–'}</span>
    </div>
  )
}

export default function RateUs() {
  const [rating, setRating] = useState(0)
  const [state, action, pending] = useActionState(sendFeedback, null)
  const low = rating > 0 && rating <= 3.5
  return (
    <div className="card" style={{ display: 'grid', gap: 20 }}>
      <div>
        <h2 style={{ fontSize: 26, color: 'var(--navy)', marginBottom: 6 }}>¿Cómo fue tu experiencia?</h2>
        <p style={{ color: 'var(--muted)' }}>Tocá las estrellas. Podés elegir medias estrellas.</p>
      </div>
      <HalfStars value={rating} onChange={setRating} />
      {rating > 0 && (
        <p className="alert alert--info" role="status">
          {low
            ? 'Gracias por contarnos tu experiencia. Nos sirve mucho saber qué podemos mejorar: si querés, dejanos un comentario privado abajo.'
            : '¡Muchas gracias! Nos alegra que tu experiencia haya sido buena. Si querés, también podés dejarnos un comentario privado.'}
        </p>
      )}
      {state?.ok ? <Result state={state} /> : (
        <form action={action} className="form">
          <AntiSpam />
          <input type="hidden" name="rating" value={rating || ''} />
          <label className="field">{low ? '¿Qué podríamos mejorar?' : 'Comentario privado'} <small>(opcional, solo lo ve la concesionaria)</small>
            <textarea name="comment" maxLength={2000} />
          </label>
          <div className="form__row">
            <label className="field">Nombre <small>(opcional)</small><input name="name" maxLength={80} autoComplete="name" /></label>
            <label className="field">Teléfono o email <small>(opcional)</small><input name="contact" maxLength={120} /></label>
          </div>
          <Result state={state} />
          <button className="btn btn--navy" disabled={pending || !rating}>{pending ? 'Enviando…' : rating ? 'Enviar comentario privado' : 'Elegí una calificación'}</button>
        </form>
      )}
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18, display: 'grid', gap: 10 }}>
        <p style={{ color: 'var(--ink-2)' }}>¿Querés compartir tu opinión públicamente? Podés publicarla en Google, sea cual sea tu calificación.</p>
        <a className="btn btn--ghost" href={SITE.writeReviewUrl} target="_blank" rel="noopener" style={{ width: 'fit-content' }}><IconGoogle /> Publicar reseña en Google</a>
      </div>
    </div>
  )
}
