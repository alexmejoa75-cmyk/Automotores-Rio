import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import SellForm from '@/components/forms/SellForm'
import { IconWhatsApp } from '@/components/Icons'
import { whatsappLink } from '@/lib/format'
import { SITE } from '@/lib/site'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Vendé tu auto: pedí una tasación en Munro',
  description: 'Contanos qué auto tenés y te contactamos para coordinar una tasación presencial en Automotores Ríos, Munro.',
  alternates: { canonical: '/vende-tu-auto' },
}

export default async function Page() {
  const s = await getSettings()
  if (!s.sellYourCar) notFound()
  return (
    <>
      <section className="pagehead"><div className="wrap"><h1>Vendé tu auto</h1><p>Completá los datos y una persona del equipo te contacta para ver el vehículo y darte una tasación real.</p></div></section>
      <section className="sec">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="card"><SellForm /></div>
          <div className="prose">
            <h2>Cómo sigue</h2>
            <ol>
              <li>Recibimos tus datos y fotos.</li>
              <li>Te llamamos o escribimos para coordinar.</li>
              <li>Revisamos el vehículo en el salón de {SITE.street}.</li>
              <li>Te damos la tasación en persona.</li>
            </ol>
            <p>¿Preferís hacerlo por WhatsApp? Mandanos las fotos directamente.</p>
            <a className="btn btn--wa" style={{ width: 'fit-content' }} href={whatsappLink('Hola, quiero vender mi auto. Les paso los datos:', s.whatsappE164)} target="_blank" rel="noopener"><IconWhatsApp /> Enviar por WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  )
}
