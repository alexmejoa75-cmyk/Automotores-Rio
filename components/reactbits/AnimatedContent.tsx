'use client'
/**
 * Adaptado de React Bits — AnimatedContent (MIT, https://reactbits.dev).
 * Revela el contenido al entrar en pantalla con GSAP + ScrollTrigger. Respeta prefers-reduced-motion.
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function AnimatedContent({
  children, distance = 28, delay = 0, duration = 0.8, stagger = 0, className, as: Tag = 'div',
}: {
  children: ReactNode; distance?: number; delay?: number; duration?: number; stagger?: number; className?: string
  as?: 'div' | 'section' | 'ul' | 'li' | 'article'
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const targets = stagger ? Array.from(el.children) : [el]
    const ctx = gsap.context(() => {
      gsap.fromTo(targets, { y: distance, opacity: 0 }, {
        y: 0, opacity: 1, duration, delay, stagger, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [distance, delay, duration, stagger])
  const T = Tag as 'div'
  return <T ref={ref} className={className}>{children}</T>
}
