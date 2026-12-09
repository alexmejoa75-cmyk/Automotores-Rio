'use client'
/** Adaptado de React Bits — CountUp (MIT, https://reactbits.dev). Usa GSAP en lugar de framer-motion. */
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function CountUp({ to, decimals = 0, className }: { to: number; decimals?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const fmt = (n: number) => n.toLocaleString('es-AR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const obj = { v: 0 }
    const t = gsap.to(obj, {
      v: to, duration: 1.4, ease: 'power2.out',
      onUpdate: () => { el.textContent = fmt(obj.v) },
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    })
    return () => { t.kill() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to])
  return <span ref={ref} className={className}>{fmt(to)}</span>
}
