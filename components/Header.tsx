'use client'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { SITE } from '@/lib/site'
import { whatsappLink } from '@/lib/format'
import { IconClose, IconMenu, IconPhone, IconWhatsApp } from './Icons'
import { useSettings } from './SettingsProvider'

const navFor = (s: { sellYourCar: boolean; financing: boolean }) => [
  { href: '/', label: 'Inicio' },
  { href: '/vehiculos', label: 'Vehículos' },
  { href: '/nosotros', label: 'Nosotros' },
  ...(s.sellYourCar ? [{ href: '/vende-tu-auto', label: 'Vendé tu auto' }] : []),
  ...(s.financing ? [{ href: '/financiacion', label: 'Financiación' }] : []),
  { href: '/resenas', label: 'Reseñas' },
  { href: '/contacto', label: 'Contacto' },
]

export default function Header() {
  const path = usePathname()
  const s = useSettings()
  const NAV = navFor(s)
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])
  if (path.startsWith('/admin')) return null
  const active = (h: string) => (h === '/' ? path === '/' : path.startsWith(h))
  return (
    <header className="hdr">
      <div className="hdr__top">
        <div className="wrap hdr__topin">
          <span>{SITE.street}, {SITE.locality}</span>
          <span className="hide-sm">{s.hours.map((h) => `${h.days} ${h.open.replace(':00', '')} a ${h.close.replace(':00', '')}`).join(' · ')}</span>
          <a href={`tel:${s.phoneE164}`}><IconPhone width={14} height={14} /> {s.phoneDisplay}</a>
        </div>
      </div>
      <div className="wrap hdr__bar">
        <Link href="/" className="hdr__logo" aria-label="Automotores Ríos, inicio">
          <Image src="/img/logo-rios.png" alt="Automotores Ríos" width={104} height={40} loading="eager" />
        </Link>
        <nav className="hdr__nav" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={active(n.href) ? 'is-active' : undefined} aria-current={active(n.href) ? 'page' : undefined}>{n.label}</Link>
          ))}
        </nav>
        <a className="btn btn--wa hdr__wa" aria-label="Escribinos por WhatsApp" href={whatsappLink('Hola, les escribo desde su página web.', s.whatsappE164)} target="_blank" rel="noopener">
          <IconWhatsApp width={18} height={18} /> <span>WhatsApp</span>
        </a>
        <button className="hdr__burger" aria-expanded={open} aria-controls="menu-movil" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setOpen(!open)}>
          {open ? <IconClose /> : <IconMenu />}
        </button>
      </div>
      <div id="menu-movil" className={`mnav ${open ? 'is-open' : ''}`} hidden={!open}>
        <nav aria-label="Menú móvil">
          {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined}>{n.label}</Link>)}
        </nav>
        <a className="btn btn--wa btn--block" href={whatsappLink('Hola, les escribo desde su página web.', s.whatsappE164)} target="_blank" rel="noopener"><IconWhatsApp /> Escribinos por WhatsApp</a>
        <a className="btn btn--ghost btn--block" href={`tel:${s.phoneE164}`}><IconPhone /> Llamar {s.phoneDisplay}</a>
      </div>
    </header>
  )
}
