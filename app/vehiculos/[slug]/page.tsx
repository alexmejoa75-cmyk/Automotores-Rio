import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Gallery from '@/components/Gallery'
import PriceTag from '@/components/PriceTag'
import VehicleCard from '@/components/VehicleCard'
import LeadForm from '@/components/forms/LeadForm'
import { IconPhone, IconWhatsApp } from '@/components/Icons'
import { getVehicle, getVehicles } from '@/lib/data'
import { formatKm, formatPrice, statusLabel, vehicleWhatsappText, whatsappLink } from '@/lib/format'
import { SITE } from '@/lib/site'
import { getSettings } from '@/lib/settings'
import { vehicleJsonLd } from '@/lib/seo'
import type { Vehicle } from '@/lib/types'

export const revalidate = 300

export async function generateStaticParams() {
  return (await getVehicles({ includeSold: true })).map((v) => ({ slug: v.slug }))
}

const fullName = (v: Vehicle) => `${v.brand} ${v.model}${v.version ? ` ${v.version}` : ''} ${v.year}`

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const v = await getVehicle((await params).slug)
  if (!v) return { title: 'Vehículo no encontrado', robots: { index: false } }
  const p = formatPrice(v.price, v.currency)
  const price = v.price != null && p.symbol ? ` ${p.symbol} ${p.main}.` : ''
  const km = v.km != null ? ` ${formatKm(v.km)},` : ''
  return {
    title: `${fullName(v)} usado en Munro`,
    description: `${fullName(v)}${km}${v.transmission ? ` ${v.transmission.toLowerCase()},` : ''}${v.fuel ? ` ${v.fuel.toLowerCase()}.` : ''}${price} Disponible en Automotores Ríos, Av. Bartolomé Mitre 4002, Munro. Consultá por WhatsApp.`.replace(/\s+/g, ' '),
    alternates: { canonical: `/vehiculos/${v.slug}` },
    // Las unidades vendidas quedan accesibles (no 404) pero fuera del índice y del sitemap.
    robots: v.status === 'vendido' ? { index: false, follow: true } : undefined,
    openGraph: { title: fullName(v), images: [{ url: v.cover ?? v.photos[0] }], type: 'website' },
  }
}

function Spec({ k, v }: { k: string; v: string | number | null | undefined }) {
  return <div><dt>{k}</dt><dd className={v == null || v === '' ? 'na' : undefined}>{v == null || v === '' ? 'No informado' : v}</dd></div>
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const v = await getVehicle(slug)
  if (!v) notFound()
  const s = await getSettings()
  const all = await getVehicles()
  const similar = all
    .filter((x) => x.id !== v.id)
    .map((x) => ({ x, s: (x.type === v.type ? 3 : 0) + (x.brand === v.brand ? 2 : 0) + (Math.abs(x.year - v.year) <= 3 ? 1 : 0) + (x.currency === v.currency ? 1 : 0) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((a) => a.x)
  const photos = v.photos.length ? v.photos : v.cover ? [v.cover] : []
  const url = `${SITE.url}/vehiculos/${v.slug}`
  const wa = whatsappLink(vehicleWhatsappText(v), s.whatsappE164)
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE.url },
      { '@type': 'ListItem', position: 2, name: 'Vehículos', item: `${SITE.url}/vehiculos` },
      { '@type': 'ListItem', position: 3, name: fullName(v), item: url },
    ],
  }
  return (
    <div className="has-stickybar">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([vehicleJsonLd(v, url), breadcrumb]) }} />
      <div className="wrap">
        <nav className="crumbs" aria-label="Ruta"><Link href="/">Inicio</Link> / <Link href="/vehiculos">Vehículos</Link> / <span>{v.brand} {v.model}</span></nav>
        <div className="vd">
          <div>
            <Gallery photos={photos} alt={`${fullName(v)}${v.color ? ` ${v.color.toLowerCase()}` : ''}`} />
            <section className="vd__block">
              <h2>Ficha técnica</h2>
              <dl className="specs">
                <Spec k="Marca" v={v.brand} /><Spec k="Modelo" v={v.model} />
                <Spec k="Versión" v={v.version} /><Spec k="Año" v={v.year} />
                <Spec k="Kilometraje" v={formatKm(v.km)} /><Spec k="Combustible" v={v.fuel} />
                <Spec k="Transmisión" v={v.transmission} /><Spec k="Motor" v={v.engine} />
                <Spec k="Color" v={v.color} /><Spec k="Tipo" v={v.type} />
                <Spec k="Estado" v={statusLabel[v.status]} /><Spec k="Referencia" v={v.id} />
              </dl>
            </section>
            <section className="vd__block">
              <h2>Equipamiento</h2>
              {v.equipment.length ? <ul>{v.equipment.map((e) => <li key={e}>{e}</li>)}</ul> : <p style={{ color: 'var(--muted)' }}>La concesionaria todavía no publicó el equipamiento de esta unidad. Consultalo por WhatsApp.</p>}
            </section>
            {v.description && <section className="vd__block"><h2>Descripción</h2><p style={{ whiteSpace: 'pre-line' }}>{v.description}</p></section>}
          </div>
          <aside className="vd__side">
            <div className="vd__card">
              <span className={`badge badge--${v.status}`} style={{ position: 'static', width: 'fit-content', border: '1px solid var(--line)' }}>{statusLabel[v.status]}</span>
              <h1 className="vd__title">{v.brand} {v.model}</h1>
              <p className="vd__ver">{v.version} · {v.year}{v.km != null ? ` · ${formatKm(v.km)}` : ''}</p>
              <PriceTag price={v.price} currency={v.currency} size="lg" />
              {v.note && <p className="note">{v.note}</p>}
              <a className="btn btn--wa btn--block" href={wa} target="_blank" rel="noopener"><IconWhatsApp /> Consultar por WhatsApp</a>
              <a className="btn btn--ghost btn--block" href={`tel:${s.phoneE164}`}><IconPhone /> Llamar {s.phoneDisplay}</a>
            </div>
            <div className="vd__card">
              <h2 style={{ fontSize: 20, color: 'var(--navy)' }}>Pedí más información</h2>
              <LeadForm kind="consulta" vehicleId={v.id} defaultMessage={`Hola, me interesa el ${fullName(v)} (ref. ${v.id}).`} />
            </div>
          </aside>
        </div>
        {similar.length > 0 && (
          <section className="sec" style={{ paddingTop: 0 }}>
            <div className="sec__head"><h2>Vehículos similares</h2></div>
            <div className="vgrid">{similar.map((s) => <VehicleCard key={s.id} v={s} />)}</div>
          </section>
        )}
      </div>
      <div className="stickybar">
        <PriceTag price={v.price} currency={v.currency} />
        <a className="btn btn--wa" href={wa} target="_blank" rel="noopener"><IconWhatsApp /> Consultar</a>
      </div>
    </div>
  )
}
