import Link from 'next/link'
import Shell from '@/components/admin/Shell'
import { requireAdmin } from '@/lib/admin'

export default async function Page() {
  const { sb } = await requireAdmin()
  const c = async (t: string, f?: [string, string | boolean]) => {
    let q = sb.from(t).select('id', { count: 'exact', head: true })
    if (f) q = q.eq(f[0], f[1])
    return (await q).count ?? 0
  }
  const [disp, res, vend, nullCur, leads, fb] = await Promise.all([
    c('vehicles', ['status', 'disponible']), c('vehicles', ['status', 'reservado']), c('vehicles', ['status', 'vendido']),
    sb.from('vehicles').select('id', { count: 'exact', head: true }).is('currency', null).not('price', 'is', null).then((r) => r.count ?? 0),
    c('leads', ['status', 'nuevo']), c('feedback', ['read', false]),
  ])
  return (
    <Shell active="/admin">
      <h1>Resumen</h1>
      <div className="kpis">
        <div className="kpi"><b>{disp}</b>Disponibles</div>
        <div className="kpi"><b>{res}</b>Reservados</div>
        <div className="kpi"><b>{vend}</b>Vendidos</div>
        <div className="kpi"><b>{leads}</b><Link href="/admin/consultas">Consultas nuevas</Link></div>
        <div className="kpi"><b>{fb}</b><Link href="/admin/comentarios">Comentarios sin leer</Link></div>
      </div>
      {nullCur > 0 && (
        <p className="alert alert--err">
          {nullCur} vehículos tienen precio sin moneda confirmada y se muestran como “Moneda a confirmar”.{' '}
          <Link href="/admin/vehiculos?moneda=sin">Revisarlos</Link>
        </p>
      )}
    </Shell>
  )
}
