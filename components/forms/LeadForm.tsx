'use client'
import { useActionState } from 'react'
import { sendLead } from '@/app/actions'
import { AntiSpam, Result } from './FormBits'

export default function LeadForm({ kind, vehicleId, defaultMessage, submitLabel = 'Enviar consulta' }: {
  kind: 'consulta' | 'contacto' | 'financiacion'; vehicleId?: string; defaultMessage?: string; submitLabel?: string
}) {
  const [state, action, pending] = useActionState(sendLead, null)
  if (state?.ok) return <Result state={state} />
  return (
    <form action={action} className="form" noValidate={false}>
      <AntiSpam />
      <input type="hidden" name="kind" value={kind} />
      {vehicleId && <input type="hidden" name="vehicle_id" value={vehicleId} />}
      <div className="form__row">
        <label className="field">Nombre<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
        <label className="field">Teléfono<input name="phone" required type="tel" inputMode="tel" autoComplete="tel" maxLength={30} /></label>
      </div>
      <label className="field">Email <small>(opcional)</small><input name="email" type="email" autoComplete="email" maxLength={120} /></label>
      <label className="field">Mensaje<textarea name="message" maxLength={2000} defaultValue={defaultMessage} /></label>
      <Result state={state} />
      <button className="btn btn--navy" disabled={pending}>{pending ? 'Enviando…' : submitLabel}</button>
      <p className="legal">Usamos tus datos solo para responder esta consulta.</p>
    </form>
  )
}
