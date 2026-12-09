import Link from 'next/link'
import { notFound } from 'next/navigation'
import Shell from '@/components/admin/Shell'
import PhotoManager from '@/components/admin/PhotoManager'
import VehicleForm from '@/components/admin/VehicleForm'
import DeleteVehicle from '@/components/admin/DeleteVehicle'
import { requireAdmin } from '@/lib/admin'

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ nuevo?: string }> }) {
  const [{ id }, { nuevo }] = await Promise.all([params, searchParams])
  const { sb } = await requireAdmin()
  const { data: v } = await sb.from('vehicles').select('*, vehicle_photos(id, url, position, is_cover)').eq('id', id).maybeSingle()
  if (!v) notFound()
  const photos = [...(v.vehicle_photos ?? [])].sort((a, b) => a.position - b.position)
  return (
    <Shell active="/admin/vehiculos">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <h1>{v.title} {v.year}</h1>
        <Link className="btn btn--outline" href={`/vehiculos/${v.slug}`} target="_blank">Ver publicación ↗</Link>
      </div>
      {nuevo && <p className="alert alert--ok">Vehículo creado. Ahora subí las fotos.</p>}
      <PhotoManager vehicleId={v.id} photos={photos} />
      <VehicleForm v={v} />
      <DeleteVehicle id={v.id} />
    </Shell>
  )
}
