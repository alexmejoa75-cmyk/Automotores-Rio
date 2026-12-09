import Image from 'next/image'
import Link from 'next/link'
import QuickSearch from '@/components/QuickSearch'
import ReviewsCarousel from '@/components/ReviewsCarousel'
import ReviewsSummary from '@/components/ReviewsSummary'
import Stars from '@/components/Stars'
import VehicleCard from '@/components/VehicleCard'
import AnimatedContent from '@/components/reactbits/AnimatedContent'
import CountUp from '@/components/reactbits/CountUp'
import SplitText from '@/components/reactbits/SplitText'
import { IconArrow, IconClock, IconPin, IconWhatsApp } from '@/components/Icons'
import { getReviews, getVehicles } from '@/lib/data'
import { whatsappLink } from '@/lib/format'
import { SITE } from '@/lib/site'
import { getSettings } from '@/lib/settings'
import { autoDealerJsonLd } from '@/lib/seo'

export const revalidate = 300

export default async function Home() {
  const [vehicles, reviews] = await Promise.all([getVehicles(), getReviews()])
  const s = await getSettings()
  const featured = vehicles.filter((v) => v.featured).slice(0, 6)
  const types = Object.entries(vehicles.reduce<Record<string, number>>((a, v) => { if (v.type) a[v.type] = (a[v.type] ?? 0) + 1; return a }, {})).sort((a, b) => b[1] - a[1])
  const brands = new Set(vehicles.map((v) => v.brand)).size

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(autoDealerJsonLd(reviews)) }} />
      <section className="hero">
        <div className="hero__img">
          <Image src="/img/amarok23.webp" alt="Volkswagen Amarok V6 2023 blanca, unidad publicada por Automotores Ríos" fill preload fetchPriority="high" quality={68} sizes="100vw" />
        </div>
        <div className="wrap">
          <div className="hero__in">
            <span className="hero__kicker">Concesionaria en Munro, Vicente López</span>
            <SplitText text="Automotores Ríos" className="hero__title" />
            <p className="hero__lead">Autos, camionetas y utilitarios usados con fotos reales de cada unidad y precios publicados. Vení a verlos a Av. Bartolomé Mitre 4002 o consultanos por WhatsApp.</p>
            <div className="hero__cta">
              <Link className="btn btn--red" href="/vehiculos">Ver vehículos <IconArrow width={18} height={18} /></Link>
              <Link className="btn btn--outline-light" href="/contacto">Contactanos</Link>
            </div>
            <a className="gbadge" href={reviews.placeUrl} target="_blank" rel="noopener">
              <strong>{reviews.rating.toLocaleString('es-AR', { minimumFractionDigits: 1 })}</strong>
              <span><Stars value={reviews.rating} size={15} /><small>{reviews.total} opiniones en Google</small></span>
            </a>
          </div>
        </div>
      </section>

      <div className="wrap qs">
        <QuickSearch vehicles={vehicles.map(({ brand, model, type, year }) => ({ brand, model, type, year }))} />
      </div>

      <section className="sec">
        <div className="wrap">
          <div className="sec__head">
            <div>
              <span className="eyebrow">Destacados</span>
              <h2>Unidades seleccionadas</h2>
              <p>Una muestra del stock actual. Cada ficha tiene la galería completa y los datos publicados por la concesionaria.</p>
            </div>
            <Link className="btn btn--ghost" href="/vehiculos">Ver los {vehicles.length} vehículos <IconArrow width={18} height={18} /></Link>
          </div>
          <AnimatedContent className="vgrid" stagger={0.08}>
            {featured.map((v, i) => <VehicleCard key={v.id} v={v} />)}
          </AnimatedContent>
        </div>
      </section>

      <section className="sec sec--white">
        <div className="wrap">
          <AnimatedContent className="why" stagger={0.08}>
            <div className="why__i"><b><CountUp to={vehicles.length} /></b><span>vehículos publicados hoy, con su ficha y galería propia</span></div>
            <div className="why__i"><b><CountUp to={brands} /></b><span>marcas distintas: de utilitarios a SUV y pick-ups</span></div>
            <div className="why__i"><b><CountUp to={reviews.rating} decimals={1} /></b><span>de calificación en Google, con {reviews.total} opiniones</span></div>
            <div className="why__i"><b>Lun a sáb</b><span>atención en el salón de Av. Bartolomé Mitre 4002, Munro</span></div>
          </AnimatedContent>
          <div style={{ marginTop: 40 }}>
            <h2 style={{ fontSize: 24, color: 'var(--navy)', marginBottom: 14 }}>Buscá por tipo de vehículo</h2>
            <div className="types">
              {types.map(([t, n]) => <Link key={t} className="chip" href={`/vehiculos?tipo=${encodeURIComponent(t)}`}>{t} <span style={{ opacity: .6 }}>{n}</span></Link>)}
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec--navy">
        <div className="wrap">
          <div className="sec__head">
            <div>
              <span className="eyebrow">Reseñas de Google</span>
              <h2>La experiencia de nuestros clientes</h2>
              <p>Opiniones reales publicadas en el perfil de Google de Automotores Ríos.</p>
            </div>
          </div>
          <div className="rv">
            <ReviewsSummary data={reviews} />
            <ReviewsCarousel data={reviews} />
          </div>
        </div>
      </section>

      {s.sellYourCar && (
        <section className="sec">
          <div className="wrap split">
            <div className="photo"><Image src="/img/hilux.webp" alt="Toyota Hilux SRV negra en la vereda de Automotores Ríos" fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
            <AnimatedContent>
              <span className="eyebrow">Vendé tu auto</span>
              <h2 style={{ fontSize: 'clamp(30px,3.6vw,44px)', color: 'var(--navy)' }}>¿Querés vender tu auto?</h2>
              <p style={{ margin: '14px 0 22px', color: 'var(--ink-2)', fontSize: 17 }}>Mandanos los datos y algunas fotos. Lo revisa una persona del equipo y te contacta para coordinar una tasación presencial. No damos valores automáticos.</p>
              <Link className="btn btn--red" href="/vende-tu-auto">Pedir tasación</Link>
            </AnimatedContent>
          </div>
        </section>
      )}

      <section className="sec sec--white">
        <div className="wrap split">
          <div>
            <span className="eyebrow">Dónde estamos</span>
            <h2 style={{ fontSize: 'clamp(30px,3.6vw,44px)', color: 'var(--navy)', marginBottom: 20 }}>Te esperamos en Munro</h2>
            <ul className="list-plain info">
              <li><IconPin /><span><b>{SITE.street}</b><br />{SITE.locality}, partido de {SITE.partido}</span></li>
              <li><IconClock /><span>{s.hours.map((h) => `${h.days} de ${h.open} a ${h.close} h`).join(' · ')}<br />{s.closedNote}</span></li>
            </ul>
            <div className="hero__cta" style={{ marginTop: 24 }}>
              <a className="btn btn--navy" href={SITE.directionsUrl} target="_blank" rel="noopener">Cómo llegar</a>
              <a className="btn btn--wa" href={whatsappLink('Hola, quisiera coordinar una visita al salón.', s.whatsappE164)} target="_blank" rel="noopener"><IconWhatsApp width={18} height={18} /> Coordinar visita</a>
            </div>
          </div>
          <iframe className="map" title="Mapa: Automotores Ríos, Av. Bartolomé Mitre 4002, Munro" src={SITE.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>
    </>
  )
}
