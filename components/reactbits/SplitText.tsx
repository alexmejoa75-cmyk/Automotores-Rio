'use client'
/**
 * Adaptado de React Bits — SplitText (MIT, https://reactbits.dev).
 * Anima las palabras del titular al cargar. El texto completo está en el HTML (SEO y lectores de pantalla).
 */
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function SplitText({ text, className, as: Tag = 'h1', delay = 0.1 }: {
  text: string; className?: string; as?: 'h1' | 'h2' | 'p'; delay?: number
}) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const words = el.querySelectorAll('[data-w]')
    const tween = gsap.fromTo(words, { yPercent: 110, opacity: 0 }, {
      yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out', stagger: 0.06, delay,
    })
    return () => { tween.kill() }
  }, [delay])
  const T = Tag
  return (
    <T ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true" style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '0.08em' }}>
          <span data-w style={{ display: 'inline-block' }}>{w}</span>{' '}
        </span>
      ))}
    </T>
  )
}
