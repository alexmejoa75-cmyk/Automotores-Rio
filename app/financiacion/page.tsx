import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import LeadForm from '@/components/forms/LeadForm'
import { SITE } from '@/lib/site'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = { title: 'Financiación', alternates: { canonical: '/financiacion' } }

/**
 * Desactivada: no se encontró confirmación pública de que Automotores Ríos ofrezca financiación.
 * Se activa con s.financing = true (o desde el panel) cuando la concesionaria lo confirme
 * y cargue las modalidades reales. No se publican tasas, cuotas ni entidades sin confirmar.
 */
export default async function Page() {
  const s = await getSettings()
  if (!s.financing) notFound()
  return (
    <>
      <section className="pagehead"><div className="wrap"><h1>Financiación</h1><p>Consultá las opciones vigentes. La información no constituye una aprobación crediticia.</p></div></section>
      <section className="sec"><div className="wrap"><div className="card" style={{ maxWidth: 640 }}><LeadForm kind="financiacion" submitLabel="Consultar financiación" /></div></div></section>
    </>
  )
}
