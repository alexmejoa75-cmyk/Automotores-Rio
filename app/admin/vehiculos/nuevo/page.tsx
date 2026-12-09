import Shell from '@/components/admin/Shell'
import VehicleForm from '@/components/admin/VehicleForm'
import { requireAdmin } from '@/lib/admin'

export default async function Page() {
  await requireAdmin()
  return (
    <Shell active="/admin/vehiculos/nuevo">
      <h1>Nuevo vehículo</h1>
      <p>Después de crearlo vas a poder subir las fotos.</p>
      <VehicleForm />
    </Shell>
  )
}
