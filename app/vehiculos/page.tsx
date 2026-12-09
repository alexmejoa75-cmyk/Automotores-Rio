import type { Metadata } from 'next'
import Catalog from '@/components/Catalog'
import { getInventoryUpdatedAt, getVehicles } from '@/lib/data'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Autos usados en Munro y Zona Norte: catálogo completo',
  description: 'Catálogo de autos, camionetas, SUV y utilitarios usados de Automotores Ríos en Munro, Vicente López. Filtrá por marca, año, precio, kilometraje y moneda.',
  alternates: { canonical: '/vehiculos' },
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const [vehicles, updatedAt] = await Promise.all([getVehicles(), getInventoryUpdatedAt()])
  const pick = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string) : undefined)
  const initial = Object.fromEntries(['q', 'marca', 'modelo', 'desde', 'hasta', 'moneda', 'pmin', 'pmax', 'km', 'trans', 'comb', 'tipo', 'orden'].map((k) => [k, pick(k)]).filter(([, v]) => v))
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <h1>Vehículos usados en venta</h1>
          <p>{vehicles.length} unidades publicadas en Automotores Ríos, Munro. Precios tal como los publica la concesionaria, en su moneda original.</p>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 32 }}>
        <div className="wrap"><Catalog vehicles={vehicles} initial={initial} updatedAt={updatedAt} /></div>
      </section>
    </>
  )
}
