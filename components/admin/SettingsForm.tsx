'use client'
import { useActionState } from 'react'
import { saveSettings, type VehicleFormState } from '@/app/admin/actions'
import type { Settings } from '@/lib/settings'

export default function SettingsForm({ s }: { s: Settings }) {
  const [state, action, pending] = useActionState<VehicleFormState, FormData>(saveSettings, null)
  const F = (name: keyof Settings, label: string, hint?: string) => (
    <label className="field">{label}<input name={name} defaultValue={String(s[name] ?? '')} />{hint && <small>{hint}</small>}</label>
  )
  return (
    <form action={action} className="form card">
      <div className="form__row">{F('phoneDisplay', 'Teléfono (como se muestra)')}{F('phoneE164', 'Teléfono (solo números con 54)', 'Ej: 541147354333')}</div>
      <div className="form__row">{F('whatsappDisplay', 'WhatsApp (como se muestra)')}{F('whatsappE164', 'WhatsApp (solo números con 549)', 'Ej: 5491140709790')}</div>
      <div className="form__row">{F('email', 'Email')}{F('closedNote', 'Aclaración de horario')}</div>
      <div className="form__row">{F('instagram', 'Instagram (URL)')}{F('facebook', 'Facebook (URL)')}</div>
      <label className="field">Horarios (JSON)
        <textarea name="hours" rows={6} defaultValue={JSON.stringify(s.hours, null, 2)} style={{ fontFamily: 'monospace', fontSize: 13 }} />
        <small>Formato: días, apertura, cierre y días en inglés para Google (schema).</small>
      </label>
      <label className="field">Texto de “Nosotros” (opcional)<textarea name="aboutText" rows={5} defaultValue={s.aboutText ?? ''} /></label>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" name="sellYourCar" defaultChecked={s.sellYourCar} /> Mostrar “Vendé tu auto” (toman usados)</label>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" name="financing" defaultChecked={s.financing} /> Mostrar “Financiación”</label>
      <label className="field">Condiciones reales de financiación (obligatorio para mostrarla)<textarea name="financingText" rows={4} defaultValue={s.financingText ?? ''} /></label>
      {state?.error && <p className="alert alert--err" role="alert">{state.error}</p>}
      {state?.ok && <p className="alert alert--ok" role="status">{state.ok}</p>}
      <button className="btn btn--navy" disabled={pending}>{pending ? 'Guardando…' : 'Guardar'}</button>
    </form>
  )
}
