'use client'
import { useTransition } from 'react'
import { setLeadStatus } from '@/app/admin/actions'

export default function LeadStatus({ id, status }: { id: string; status: 'nuevo' | 'contactado' | 'cerrado' }) {
  const [pending, start] = useTransition()
  return (
    <select aria-label="Estado de la consulta" defaultValue={status} disabled={pending} style={{ width: 'fit-content' }}
      onChange={(e) => start(() => setLeadStatus(id, e.target.value as typeof status))}>
      <option value="nuevo">Nuevo</option><option value="contactado">Contactado</option><option value="cerrado">Cerrado</option>
    </select>
  )
}
