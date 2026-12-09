import type { Metadata } from 'next'
import Link from 'next/link'
import ReviewsCarousel from '@/components/ReviewsCarousel'
import ReviewsSummary from '@/components/ReviewsSummary'
import { getReviews } from '@/lib/data'

export const revalidate = 3600
export const metadata: Metadata = {
  title: 'Reseñas: la experiencia de nuestros clientes',
  description: 'Opiniones reales de clientes de Automotores Ríos publicadas en Google.',
  alternates: { canonical: '/resenas' },
}

export default async function Page() {
  const data = await getReviews()
  return (
    <>
      <section className="pagehead"><div className="wrap"><h1>La experiencia de nuestros clientes</h1><p>Reseñas publicadas en Google, mostradas tal como las escribieron sus autores.</p></div></section>
      <section className="sec sec--navy">
        <div className="wrap rv"><ReviewsSummary data={data} /><ReviewsCarousel data={data} /></div>
      </section>
      <section className="sec">
        <div className="wrap prose">
          <h2>Sobre estas reseñas</h2>
          <p>Google permite mostrar, mediante su integración oficial (Places API), hasta 5 reseñas por negocio, elegidas por Google. Para leer las {data.total} opiniones completas, incluidas las negativas, entrá al perfil de Google. No editamos ni filtramos comentarios.</p>
          <p>¿Ya nos visitaste? <Link href="/calificanos">Calificá tu experiencia</Link>.</p>
        </div>
      </section>
    </>
  )
}
