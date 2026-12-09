'use client'
import { useActionState, useState } from 'react'
import { sendSell } from '@/app/actions'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { supabaseBrowser } from '@/lib/supabase/browser'
import { AntiSpam, Result } from './FormBits'

const MAX = 8

export default function SellForm() {
  const [state, action, pending] = useActionState(sendSell, null)
  const [paths, setPaths] = useState<string[]>([])
  const [up, setUp] = useState<string | null>(null)

  async function onFiles(files: FileList | null) {
    if (!files?.length) return
    if (!isSupabaseConfigured) { setUp('Vista previa: la subida de fotos se activa al conectar Supabase.'); return }
    const sb = supabaseBrowser()
    const list = Array.from(files).slice(0, MAX - paths.length)
    setUp(`Subiendo ${list.length} foto(s)…`)
    const done: string[] = []
    for (const f of list) {
      if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) || f.size > 8 * 1024 * 1024) continue
      const path = `${crypto.randomUUID()}.${(f.name.split('.').pop() ?? 'jpg').toLowerCase()}`
      const { error } = await sb.storage.from('tasaciones').upload(path, f, { contentType: f.type })
      if (!error) done.push(path)
    }
    setPaths((p) => [...p, ...done])
    setUp(done.length ? `${done.length} foto(s) adjuntadas.` : 'No se pudieron subir las fotos (formato JPG, PNG o WEBP, hasta 8 MB).')
  }

  if (state?.ok) return <Result state={state} />
  return (
    <form action={action} className="form">
      <AntiSpam />
      <input type="hidden" name="photo_paths" value={paths.join('\n')} />
      <div className="form__row">
        <label className="field">Nombre<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
        <label className="field">Teléfono<input name="phone" required type="tel" inputMode="tel" autoComplete="tel" /></label>
      </div>
      <div className="form__row">
        <label className="field">Marca<input name="brand" required maxLength={40} placeholder="Ej.: Toyota" /></label>
        <label className="field">Modelo y versión<input name="model" required maxLength={60} placeholder="Ej.: Corolla XEi 1.8" /></label>
      </div>
      <div className="form__row">
        <label className="field">Año<input name="year" required type="number" inputMode="numeric" min={1950} max={new Date().getFullYear() + 1} /></label>
        <label className="field">Kilometraje<input name="km" required type="number" inputMode="numeric" min={0} /></label>
      </div>
      <label className="field">Estado general
        <select name="condition" required defaultValue="">
          <option value="" disabled>Elegí una opción</option>
          {['Excelente', 'Muy bueno', 'Bueno', 'Regular', 'Necesita reparaciones'].map((o) => <option key={o}>{o}</option>)}
        </select>
      </label>
      <div className="form__row">
        <label className="field">Precio pretendido <small>(opcional)</small><input name="asking_price" inputMode="numeric" maxLength={40} /></label>
        <label className="field">Moneda<select name="asking_currency" defaultValue=""><option value="">Sin indicar</option><option value="ARS">Pesos</option><option value="USD">Dólares</option></select></label>
      </div>
      <label className="field">Fotos <small>(opcional, hasta {MAX})</small>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple onChange={(e) => onFiles(e.target.files)} disabled={paths.length >= MAX} />
        {up && <small>{up}</small>}
      </label>
      <label className="field">Comentarios<textarea name="comments" maxLength={2000} placeholder="Service, detalles, si buscás permutar, etc." /></label>
      <Result state={state} />
      <button className="btn btn--red" disabled={pending}>{pending ? 'Enviando…' : 'Pedir tasación'}</button>
      <p className="legal">La tasación la hace una persona del equipo después de ver el vehículo. Este formulario no genera valores automáticos.</p>
    </form>
  )
}
