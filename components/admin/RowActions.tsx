'use client'
import { useTransition } from 'react'
import { setVehicleStatus, toggleFeatured } from '@/app/admin/actions'

export default function RowActions({ id, status, featured }: { id: string; status: 'disponible' | 'reservado' | 'vendido'; featured: boolean }) {
  const [pending, start] = useTransition()
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', opacity: pending ? 0.5 : 1 }}>
      <select aria-label="Estado" defaultValue={status} disabled={pending}
        onChange={(e) => start(() => setVehicleStatus(id, e.target.value as typeof status))}>
        <option value="disponible">Disponible</option><option value="reservado">Reservado</option><option value="vendido">Vendido</option>
      </select>
      <label style={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 13 }}>
        <input type="checkbox" defaultChecked={featured} disabled={pending} onChange={(e) => start(() => toggleFeatured(id, e.target.checked))} />
        Destacado
      </label>
    </div>
  )
}
