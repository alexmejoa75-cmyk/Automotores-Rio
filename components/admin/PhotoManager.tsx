'use client'
import { useState, useTransition } from 'react'
import { addPhotos, deletePhoto, movePhoto, setCover } from '@/app/admin/actions'
import { supabaseBrowser } from '@/lib/supabase/browser'

type P = { id: string; url: string; position: number; is_cover: boolean }

export default function PhotoManager({ vehicleId, photos }: { vehicleId: string; photos: P[] }) {
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<string | null>(null)

  async function upload(files: FileList | null) {
    if (!files?.length) return
    setMsg(`Subiendo ${files.length} foto(s)…`)
    const sb = supabaseBrowser()
    const paths: string[] = []
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('image/') || f.size > 10 * 1024 * 1024) continue
      const ext = f.name.split('.').pop()?.toLowerCase() || 'jpg'
      const path = `${vehicleId}/${crypto.randomUUID()}.${ext}`
      const { error } = await sb.storage.from('vehiculos').upload(path, f, { cacheControl: '31536000', contentType: f.type })
      if (error) { setMsg(`Error al subir ${f.name}: ${error.message}`); return }
      paths.push(path)
    }
    start(async () => { await addPhotos(vehicleId, paths); setMsg(`${paths.length} foto(s) agregadas.`) })
  }

  return (
    <section className="card" style={{ display: 'grid', gap: 14 }}>
      <h2 style={{ fontSize: 20 }}>Fotos ({photos.length})</h2>
      <label className="btn btn--outline" style={{ width: 'fit-content' }}>
        Subir fotos (podés elegir varias)
        <input type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
      </label>
      {msg && <p className="alert alert--info" role="status">{msg}</p>}
      <div className="ph" style={{ opacity: pending ? 0.5 : 1 }}>
        {photos.map((p, i) => (
          <div key={p.id} className={`ph__i${p.is_cover ? ' is-cover' : ''}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt={`Foto ${i + 1}`} />
            <div>
              <button type="button" disabled={i === 0} onClick={() => start(() => movePhoto(vehicleId, p.id, -1))} aria-label="Mover antes">←</button>
              <button type="button" disabled={i === photos.length - 1} onClick={() => start(() => movePhoto(vehicleId, p.id, 1))} aria-label="Mover después">→</button>
              {!p.is_cover && <button type="button" onClick={() => start(() => setCover(vehicleId, p.id))}>Portada</button>}
              <button type="button" onClick={() => confirm('¿Borrar esta foto?') && start(() => deletePhoto(vehicleId, p.id))}>Borrar</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
