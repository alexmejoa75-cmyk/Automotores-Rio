'use client'
import { usePathname } from 'next/navigation'
import { whatsappLink } from '@/lib/format'
import { IconWhatsApp } from './Icons'
import { useSettings } from './SettingsProvider'

export default function WhatsAppFloat() {
  const path = usePathname()
  const s = useSettings()
  if (path.startsWith('/admin') || path.startsWith('/vehiculos/')) return null // en la ficha hay barra fija propia
  return (
    <a className="wafloat" href={whatsappLink('Hola, les escribo desde su página web.', s.whatsappE164)} target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">
      <IconWhatsApp width={28} height={28} />
    </a>
  )
}
