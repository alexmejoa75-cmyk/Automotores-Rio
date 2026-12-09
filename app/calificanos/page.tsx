import type { Metadata } from 'next'
import RateUs from '@/components/forms/RateUs'

export const metadata: Metadata = {
  title: 'Calificanos',
  description: 'Contanos cómo fue tu experiencia en Automotores Ríos.',
  alternates: { canonical: '/calificanos' },
}

export default function Page() {
  return (
    <>
      <section className="pagehead"><div className="wrap"><h1>Calificanos</h1><p>Tu opinión nos ayuda a mejorar. Los comentarios de este formulario son privados y solo los lee la concesionaria.</p></div></section>
      <section className="sec"><div className="wrap" style={{ maxWidth: 760 }}><RateUs /></div></section>
    </>
  )
}
