'use client'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SITE } from '@/lib/site'
import { whatsappLink } from '@/lib/format'
import { useSettings } from './SettingsProvider'
import { IconFacebook, IconInstagram, IconMail, IconPhone, IconPin, IconWhatsApp } from './Icons'

export default function Footer() {
  const path = usePathname()
  const s = useSettings()
  if (path.startsWith('/admin')) return null
  return (
    <footer className="ftr">
      <div className="wrap ftr__grid">
        <div>
          <Image src="/img/logo-rios.png" alt="Automotores Ríos" width={130} height={50} />
          <p className="ftr__lead">Concesionaria de vehículos usados en Munro, partido de Vicente López.</p>
          <div className="ftr__social">
            <a href={s.instagram} target="_blank" rel="noopener" aria-label="Instagram de Automotores Ríos"><IconInstagram /></a>
            <a href={s.facebook} target="_blank" rel="noopener" aria-label="Facebook de Automotores Ríos"><IconFacebook /></a>
          </div>
        </div>
        <div>
          <h2 className="ftr__h">Sitio</h2>
          <ul>
            <li><Link href="/vehiculos">Vehículos</Link></li>
            <li><Link href="/nosotros">Nosotros</Link></li>
            {s.sellYourCar && <li><Link href="/vende-tu-auto">Vendé tu auto</Link></li>}
            <li><Link href="/resenas">Reseñas</Link></li>
            <li><Link href="/calificanos">Calificanos</Link></li>
            <li><Link href="/contacto">Contacto</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="ftr__h">Contacto</h2>
          <ul className="ftr__contact">
            <li><IconPin width={16} height={16} /><a href={SITE.mapsUrl} target="_blank" rel="noopener">{SITE.street}, {SITE.locality}</a></li>
            <li><IconPhone width={16} height={16} /><a href={`tel:${s.phoneE164}`}>{s.phoneDisplay}</a></li>
            <li><IconWhatsApp width={16} height={16} /><a href={whatsappLink('Hola, les escribo desde su página web.', s.whatsappE164)} target="_blank" rel="noopener">{s.whatsappDisplay}</a></li>
            <li><IconMail width={16} height={16} /><a href={`mailto:${s.email}`}>{s.email}</a></li>
          </ul>
        </div>
        <div>
          <h2 className="ftr__h">Horarios</h2>
          <ul>
            {s.hours.map((h) => <li key={h.days}>{h.days}: {h.open.replace(':00', '')} a {h.close.replace(':00', '')} h</li>)}
            <li>{s.closedNote}</li>
          </ul>
        </div>
      </div>
      <div className="wrap ftr__legal">
        <span>© {new Date().getFullYear()} Automotores Ríos. Precios y disponibilidad sujetos a confirmación.</span>
        <Link href="/admin">Acceso administración</Link>
      </div>
    </footer>
  )
}
