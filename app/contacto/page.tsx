import type { Metadata } from 'next'
import LeadForm from '@/components/forms/LeadForm'
import { IconClock, IconFacebook, IconInstagram, IconMail, IconPhone, IconPin, IconWhatsApp } from '@/components/Icons'
import { whatsappLink } from '@/lib/format'
import { SITE } from '@/lib/site'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Contacto y cómo llegar',
  description: 'Automotores Ríos: Av. Bartolomé Mitre 4002, Munro. Tel. 011 4735-4333, WhatsApp 11 4070-9790. Lunes a viernes de 9 a 19 h y sábados de 10 a 15 h.',
  alternates: { canonical: '/contacto' },
}

export default async function Page() {
  const s = await getSettings()
  return (
    <>
      <section className="pagehead"><div className="wrap"><h1>Contacto</h1><p>Escribinos, llamanos o vení al salón.</p></div></section>
      <section className="sec">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: 24 }}>
            <ul className="list-plain info card">
              <li><IconPin /><span><b>{SITE.street}</b><br />{SITE.locality}, {SITE.partido}, {SITE.region}</span></li>
              <li><IconClock /><span>{s.hours.map((h) => <span key={h.days}>{h.days}: {h.open} a {h.close} h<br /></span>)}{s.closedNote}</span></li>
              <li><IconPhone /><a href={`tel:${s.phoneE164}`}>{s.phoneDisplay}</a></li>
              <li><IconWhatsApp /><a href={whatsappLink('Hola, les escribo desde su página web.', s.whatsappE164)} target="_blank" rel="noopener">{s.whatsappDisplay}</a></li>
              <li><IconMail /><a href={`mailto:${s.email}`}>{s.email}</a></li>
              <li><IconInstagram /><a href={s.instagram} target="_blank" rel="noopener">@automotores_rios</a></li>
              <li><IconFacebook /><a href={s.facebook} target="_blank" rel="noopener">AutomotoresRiosMunro</a></li>
            </ul>
            <iframe className="map" title="Mapa de Automotores Ríos" src={SITE.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <a className="btn btn--navy" href={SITE.directionsUrl} target="_blank" rel="noopener" style={{ width: 'fit-content' }}>Cómo llegar</a>
          </div>
          <div className="card"><h2 style={{ fontSize: 24, color: 'var(--navy)', marginBottom: 16 }}>Envianos un mensaje</h2><LeadForm kind="contacto" submitLabel="Enviar mensaje" /></div>
        </div>
      </section>
    </>
  )
}
