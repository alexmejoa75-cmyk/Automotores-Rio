'use client'
import Image from 'next/image'
import Link from 'next/link'
import { formatKm, statusLabel, vehicleWhatsappText, whatsappLink } from '@/lib/format'
import type { Vehicle } from '@/lib/types'
import PriceTag from './PriceTag'
import { IconWhatsApp } from './Icons'
import { useSettings } from './SettingsProvider'

export default function VehicleCard({ v, eager = false }: { v: Vehicle; eager?: boolean }) {
  const s = useSettings()
  const img = v.cover ?? v.photos[0]
  const name = `${v.brand} ${v.model}`
  return (
    <article className="vcard">
      <Link href={`/vehiculos/${v.slug}`} className="vcard__media" tabIndex={-1} aria-hidden="true">
        {img ? (
          <Image src={img} alt={`${name} ${v.version ?? ''} ${v.year}${v.color ? `, color ${v.color.toLowerCase()}` : ''}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw" loading={eager ? "eager" : "lazy"} />
        ) : <span className="vcard__noimg">Sin foto</span>}
        <span className={`badge badge--${v.status}`}>{statusLabel[v.status]}</span>
      </Link>
      <div className="vcard__body">
        <p className="vcard__eyebrow">{v.year}{v.type ? ` · ${v.type}` : ''}</p>
        <h3 className="vcard__title"><Link href={`/vehiculos/${v.slug}`}>{name}</Link></h3>
        <p className="vcard__version">{v.version}</p>
        <ul className="vcard__specs">
          <li>{formatKm(v.km) ?? 'Km no informado'}</li>
          {v.transmission && <li>{v.transmission}</li>}
          {v.fuel && <li>{v.fuel}</li>}
        </ul>
        <PriceTag price={v.price} currency={v.currency} />
        <div className="vcard__actions">
          <Link className="btn btn--ghost" href={`/vehiculos/${v.slug}`}>Ver detalles</Link>
          <a className="btn btn--wa" href={whatsappLink(vehicleWhatsappText(v), s.whatsappE164)} target="_blank" rel="noopener">
            <IconWhatsApp width={18} height={18} /> Consultar
          </a>
        </div>
      </div>
    </article>
  )
}
