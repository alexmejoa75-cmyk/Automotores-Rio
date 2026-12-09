'use client'
import { useActionState } from 'react'
import { saveVehicle, type VehicleFormState } from '@/app/admin/actions'

export type VehicleRow = {
  id?: string; brand?: string; model?: string; version?: string | null; year?: number; km?: number | null; price?: number | null
  currency?: 'USD' | 'ARS' | null; fuel?: string | null; transmission?: string | null; engine?: string | null; color?: string | null
  body_type?: string | null; description?: string | null; note?: string | null; equipment?: string[] | null
  status?: 'disponible' | 'reservado' | 'vendido'; featured?: boolean; sort_order?: number
}

const TYPES = ['Sedán', 'Hatchback', 'SUV', 'Pickup', 'Utilitario', 'Monovolumen', 'Coupé', 'Moto']

export default function VehicleForm({ v = {} }: { v?: VehicleRow }) {
  const [state, action, pending] = useActionState<VehicleFormState, FormData>(saveVehicle, null)
  const F = (name: keyof VehicleRow, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field">{label}<input name={name} defaultValue={(v[name] as string | number | undefined) ?? ''} {...extra} /></label>
  )
  return (
    <form action={action} className="form card">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <div className="form__row">{F('brand', 'Marca *', { required: true })}{F('model', 'Modelo *', { required: true })}</div>
      <div className="form__row">{F('version', 'Versión')}{F('year', 'Año *', { required: true, type: 'number', min: 1950 })}</div>
      <div className="form__row">
        {F('price', 'Precio', { inputMode: 'numeric', placeholder: 'Ej: 18500' })}
        <label className="field">Moneda
          <select name="currency" defaultValue={v.currency ?? ''}>
            <option value="">Sin precio / a confirmar</option><option value="USD">U$S (dólares)</option><option value="ARS">$ (pesos)</option>
          </select>
        </label>
      </div>
      <div className="form__row">{F('km', 'Kilómetros', { inputMode: 'numeric' })}
        <label className="field">Tipo
          <select name="body_type" defaultValue={v.body_type ?? ''}><option value="">—</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
      </div>
      <div className="form__row">
        <label className="field">Combustible
          <select name="fuel" defaultValue={v.fuel ?? ''}><option value="">—</option>{['Nafta', 'Diésel', 'GNC', 'Híbrido', 'Eléctrico'].map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <label className="field">Transmisión
          <select name="transmission" defaultValue={v.transmission ?? ''}><option value="">—</option><option>Manual</option><option>Automática</option></select>
        </label>
      </div>
      <div className="form__row">{F('engine', 'Motor')}{F('color', 'Color')}</div>
      <label className="field">Descripción<textarea name="description" rows={5} defaultValue={v.description ?? ''} /></label>
      <label className="field">Equipamiento (uno por línea)<textarea name="equipment" rows={5} defaultValue={(v.equipment ?? []).join('\n')} /></label>
      <label className="field">Nota interna visible (ej. aclaración de precio)<input name="note" defaultValue={v.note ?? ''} /></label>
      <div className="form__row">
        <label className="field">Estado
          <select name="status" defaultValue={v.status ?? 'disponible'}><option value="disponible">Disponible</option><option value="reservado">Reservado</option><option value="vendido">Vendido</option></select>
        </label>
        {F('sort_order', 'Orden (menor = primero)', { type: 'number' })}
      </div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" name="featured" defaultChecked={v.featured} /> Mostrar en destacados de la home</label>
      {state?.error && <p className="alert alert--err" role="alert">{state.error}</p>}
      {state?.ok && <p className="alert alert--ok" role="status">{state.ok}</p>}
      <button className="btn btn--navy" disabled={pending}>{pending ? 'Guardando…' : v.id ? 'Guardar cambios' : 'Crear y cargar fotos'}</button>
    </form>
  )
}
