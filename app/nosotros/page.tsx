import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import AnimatedContent from '@/components/reactbits/AnimatedContent'
import { getReviews, getVehicles } from '@/lib/data'
import { SITE } from '@/lib/site'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Nosotros: concesionaria familiar en Munro',
  description: 'Automotores Ríos es una concesionaria de autos usados en Av. Bartolomé Mitre 4002, Munro (Vicente López). Conocé cómo trabajamos.',
  alternates: { canonical: '/nosotros' },
}

export default async function Page() {
  const [vehicles, reviews] = await Promise.all([getVehicles(), getReviews()])
  const s = await getSettings()
  return (
    <>
      <section className="pagehead"><div className="wrap"><h1>Nosotros</h1><p>Una concesionaria de barrio sobre la Avenida Mitre, en Munro.</p></div></section>
      <section className="sec">
        <div className="wrap split">
          <AnimatedContent className="prose">
            <p>Automotores Ríos está en <b>{SITE.street}, {SITE.locality}</b>, partido de {SITE.partido}. Vendemos vehículos usados de distintas marcas: hoy tenemos {vehicles.length} unidades publicadas, entre autos, SUV, pick-ups, utilitarios y motos.</p>
            <p>Cada unidad se fotografía en la puerta del salón y se publica con sus datos. Si algún dato no figura, preferimos que lo consultes antes que inventarlo.</p>
            <p>Quienes nos visitaron lo cuentan en Google, donde tenemos {reviews.rating.toLocaleString('es-AR')} estrellas con {reviews.total} opiniones. Varios clientes mencionan que es una <b>concesionaria familiar</b> y destacan la atención y la honestidad.</p>
            <h2>Cómo trabajamos</h2>
            <ul>
              <li>Te mostramos el auto en el salón y podés revisarlo con tranquilidad.</li>
              <li>Respondemos consultas por WhatsApp, teléfono o email.</li>
              <li>Horario: {s.hours.map((h) => `${h.days.toLowerCase()} de ${h.open} a ${h.close} h`).join(' y ')}.</li>
            </ul>
            <p className="note">Pendiente de la concesionaria: año de fundación, historia y fotos del equipo y del salón. Se cargan desde el panel de administración y no se publican hasta tenerlos confirmados.</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><Link className="btn btn--red" href="/vehiculos">Ver vehículos</Link><Link className="btn btn--ghost" href="/contacto">Contacto</Link></div>
          </AnimatedContent>
          <div className="photo"><Image src="/img/corolla.webp" alt="Toyota Corolla negro estacionado frente a Automotores Ríos, sobre Av. Mitre" fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
        </div>
      </section>
    </>
  )
}
