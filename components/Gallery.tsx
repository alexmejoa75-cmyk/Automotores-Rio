'use client'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { IconChevron, IconClose } from './Icons'

export default function Gallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(false)
  const n = photos.length
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n])
  useEffect(() => {
    if (!zoom) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setZoom(false); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [zoom, go])
  if (!n) return <div className="gal__main" style={{ display: 'grid', placeItems: 'center' }}>Sin fotos publicadas</div>
  return (
    <div className="gal">
      <div style={{ position: 'relative' }}>
        <button className="gal__main" onClick={() => setZoom(true)}>
          <span className="sr-only">Ampliar foto</span>
          <Image src={photos[i]} alt={`${alt}, foto ${i + 1} de ${n}`} fill preload={i === 0} fetchPriority={i === 0 ? "high" : "auto"} sizes="(max-width: 960px) 100vw, 60vw" />
          <span className="gal__count">{i + 1} / {n}</span>
        </button>
        {n > 1 && <>
          <button className="gal__nav gal__nav--prev" onClick={() => go(-1)} aria-label="Foto anterior"><IconChevron /></button>
          <button className="gal__nav gal__nav--next" onClick={() => go(1)} aria-label="Foto siguiente"><IconChevron /></button>
        </>}
      </div>
      {n > 1 && (
        <div className="gal__thumbs" aria-label="Miniaturas">
          {photos.map((p, k) => (
            <button key={p} aria-current={k === i} aria-label={`Ver foto ${k + 1}`} onClick={() => setI(k)}>
              <Image src={p} alt="" fill sizes="92px" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {zoom && (
        <div className="lb" role="dialog" aria-modal="true" aria-label="Galería ampliada">
          <div className="lb__top"><span>{i + 1} / {n}</span><button onClick={() => setZoom(false)} aria-label="Cerrar"><IconClose /></button></div>
          <div className="lb__img"><Image src={photos[i]} alt={`${alt}, foto ${i + 1} de ${n}`} fill sizes="100vw" /></div>
          <div className="lb__foot">
            <button onClick={() => go(-1)} aria-label="Anterior" style={{ rotate: '180deg' }}><IconChevron /></button>
            <button onClick={() => go(1)} aria-label="Siguiente"><IconChevron /></button>
          </div>
        </div>
      )}
    </div>
  )
}
