'use client'
import { useActionState } from 'react'
import { signIn } from '../actions'

export default function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null)
  return (
    <form action={action} className="form">
      <label className="field">Email<input name="email" type="email" required autoComplete="username" /></label>
      <label className="field">Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>
      {state && <p className="alert alert--err" role="alert">{state}</p>}
      <button className="btn btn--navy" disabled={pending}>{pending ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  )
}
