'use client'
import { useEffect, useState } from 'react'
import type { FormState } from '@/app/actions'

/** Honeypot + marca de tiempo: frenan bots sin molestar a las personas (sin captcha). */
export function AntiSpam() {
  const [t, setT] = useState('')
  useEffect(() => setT(String(Date.now())), [])
  return (
    <>
      <input type="hidden" name="_t" value={t} />
      <div className="hp" aria-hidden="true"><label>No completar<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    </>
  )
}

export function Result({ state }: { state: FormState }) {
  if (!state) return null
  return <p role="status" className={`alert ${state.ok ? 'alert--ok' : 'alert--err'}`}>{state.message}</p>
}
