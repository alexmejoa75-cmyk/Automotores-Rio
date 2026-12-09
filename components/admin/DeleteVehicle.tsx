'use client'
import { deleteVehicle } from '@/app/admin/actions'

export default function DeleteVehicle({ id }: { id: string }) {
  return (
    <form action={() => deleteVehicle(id)} onSubmit={(e) => { if (!confirm('¿Borrar el vehículo y todas sus fotos? Esto no se puede deshacer. Si se vendió, conviene marcarlo como “Vendido”.')) e.preventDefault() }}>
      <button className="btn btn--outline" style={{ color: 'var(--red)' }}>Borrar vehículo definitivamente</button>
    </form>
  )
}
