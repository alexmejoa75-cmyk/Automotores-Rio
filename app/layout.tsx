import type { Metadata, Viewport } from 'next'
import { Archivo, Inter } from 'next/font/google'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import SmoothScroll from '@/components/SmoothScroll'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import { SITE } from '@/lib/site'
import { getSettings } from '@/lib/settings'
import { SettingsProvider } from '@/components/SettingsProvider'
import './globals.css'

const display = Archivo({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--f-display', display: 'swap' })
const body = Inter({ subsets: ['latin'], variable: '--f-body', display: 'swap' })

const noindex = process.env.NEXT_PUBLIC_NOINDEX !== 'false'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Automotores Ríos | Autos usados en Munro, Vicente López', template: '%s | Automotores Ríos' },
  description: 'Concesionaria de autos y camionetas usadas en Munro (Av. Bartolomé Mitre 4002, Vicente López). Catálogo con fotos reales, precios publicados y consulta directa por WhatsApp.',
  applicationName: 'Automotores Ríos',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'es_AR', siteName: 'Automotores Ríos', images: [{ url: '/img/amarok23.webp', width: 960, height: 718 }] },
  robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  icons: { icon: '/img/logo-rios.png' },
}

export const viewport: Viewport = { themeColor: '#0f1a3d', width: 'device-width', initialScale: 1 }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings()
  return (
    <html lang="es-AR" className={`${display.variable} ${body.variable}`}>
      <body>
        <SettingsProvider value={settings}>
        <a href="#contenido" className="skip">Saltar al contenido</a>
        <SmoothScroll />
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
        <WhatsAppFloat />
        </SettingsProvider>
      </body>
    </html>
  )
}
