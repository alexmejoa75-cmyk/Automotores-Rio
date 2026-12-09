import Link from 'next/link'
import Shell from '@/components/admin/Shell'
import RowActions from '@/components/admin/RowActions'
import { requireAdmin } from '@/lib/admin'
import { formatKm, formatPrice } from '@/lib/format'

export default async function Page({ searchParams }: { searchParams: Promise<{ moneda?: string; estado?: string }> }) {
  const { moneda, estado } = await searchParams
  const { sb } = await requireAdmin()
  let q = sb.from('vehicles').select('id, slug, title, year, km, price, currency, status, featured, vehicle_photos(url, is_cover)').order('sort_order')
  if (moneda === 'sin') q = q.is('currency', null)
  if (estado) q = q.eq('status', estado)
  const { data } = await q
  return (
    <Shell active="/admin/vehiculos">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <h1>Vehículos ({data?.length ?? 0})</h1>
        <Link className="btn btn--red" href="/admin/vehiculos/nuevo">+ Nuevo vehículo</Link>
      </div>
      <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link className="chip" href="/admin/vehiculos">Todos</Link>
        <Link className="chip" href="/admin/vehiculos?estado=disponible">Disponibles</Link>
        <Link className="chip" href="/admin/vehiculos?estado=reservado">Reservados</Link>
        <Link className="chip" href="/admin/vehiculos?estado=vendido">Vendidos</Link>
        <Link className="chip" href="/admin/vehiculos?moneda=sin">Sin moneda</Link>
      </p>
      <div style={{ overflowX: 'auto' }}>
        <table className="tbl">
          <thead><tr><th></th><th>Vehículo</th><th>Año</th><th>Km</th><th>Precio</th><th>Estado / acciones</th></tr></thead>
          <tbody>
            {(data ?? []).map((v) => {
              const cover = v.vehicle_photos?.find((p) => p.is_cover)?.url ?? v.vehicle_photos?.[0]?.url
              return (
                <tr key={v.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td>{cover ? <img src={cover} alt="" /> : '—'}</td>
                  <td><Link href={`/admin/vehiculos/${v.id}`}><strong>{v.title}</strong></Link></td>
                  <td>{v.year}</td>
                  <td>{formatKm(v.km)}</td>
                  <td>{(() => { const f = formatPrice(v.price, v.currency); return [f.symbol, f.main].filter(Boolean).join(" ") })()}{v.price != null && !v.currency && <small style={{ color: "var(--red)", display: "block" }}>Moneda a confirmar</small>}</td>
                  <td><RowActions id={v.id} status={v.status} featured={v.featured} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Shell>
  )
}
