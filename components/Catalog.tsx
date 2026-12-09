'use client'
import { useEffect, useMemo, useState } from 'react'
import type { Vehicle } from '@/lib/types'
import VehicleCard from './VehicleCard'
import { IconClose, IconSearch } from './Icons'

type Sort = 'destacados' | 'precio-asc' | 'precio-desc' | 'recientes' | 'km-asc'
type F = { q: string; marca: string; modelo: string; desde: string; hasta: string; moneda: string; pmin: string; pmax: string; km: string; trans: string; comb: string; tipo: string; orden: Sort }
const EMPTY: F = { q: '', marca: '', modelo: '', desde: '', hasta: '', moneda: '', pmin: '', pmax: '', km: '', trans: '', comb: '', tipo: '', orden: 'destacados' }
const KEYS = Object.keys(EMPTY) as (keyof F)[]
const uniq = (a: (string | null)[]) => [...new Set(a.filter(Boolean) as string[])].sort((x, y) => x.localeCompare(y, 'es'))
const CUR_ORDER = { USD: 0, ARS: 1, null: 2 } as const
const curKey = (v: Vehicle) => (v.currency ?? 'null') as keyof typeof CUR_ORDER

export default function Catalog({ vehicles, initial, updatedAt }: { vehicles: Vehicle[]; initial: Partial<F>; updatedAt: string }) {
  const [f, setF] = useState<F>({ ...EMPTY, ...initial })
  const [open, setOpen] = useState(false)
  const set = <K extends keyof F>(k: K, v: F[K]) => setF((p) => ({ ...p, [k]: v, ...(k === 'marca' ? { modelo: '' } : {}), ...(k === 'moneda' ? { pmin: '', pmax: '' } : {}) }))

  useEffect(() => {
    const p = new URLSearchParams()
    KEYS.forEach((k) => { if (f[k] && f[k] !== EMPTY[k]) p.set(k, String(f[k])) })
    const qs = p.toString()
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
  }, [f])

  const opts = useMemo(() => ({
    marcas: uniq(vehicles.map((v) => v.brand)),
    modelos: uniq(vehicles.filter((v) => !f.marca || v.brand === f.marca).map((v) => v.model)),
    años: [...new Set(vehicles.map((v) => v.year))].sort((a, b) => b - a),
    trans: uniq(vehicles.map((v) => v.transmission)),
    comb: uniq(vehicles.map((v) => v.fuel)),
    tipos: uniq(vehicles.map((v) => v.type)),
    monedas: { USD: vehicles.some((v) => v.currency === 'USD'), ARS: vehicles.some((v) => v.currency === 'ARS'), none: vehicles.some((v) => !v.currency) },
  }), [vehicles, f.marca])

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase()
    const out = vehicles.filter((v) => {
      if (q && !`${v.brand} ${v.model} ${v.version ?? ''} ${v.year} ${v.color ?? ''}`.toLowerCase().includes(q)) return false
      if (f.marca && v.brand !== f.marca) return false
      if (f.modelo && v.model !== f.modelo) return false
      if (f.desde && v.year < +f.desde) return false
      if (f.hasta && v.year > +f.hasta) return false
      if (f.moneda === 'sin' && v.currency) return false
      if ((f.moneda === 'USD' || f.moneda === 'ARS') && v.currency !== f.moneda) return false
      // El rango de precio solo se aplica dentro de una moneda elegida: nunca se comparan pesos con dólares.
      if ((f.moneda === 'USD' || f.moneda === 'ARS') && f.pmin && (v.price ?? -1) < +f.pmin) return false
      if ((f.moneda === 'USD' || f.moneda === 'ARS') && f.pmax && (v.price ?? Infinity) > +f.pmax) return false
      if (f.km && (v.km == null || v.km > +f.km)) return false
      if (f.trans && v.transmission !== f.trans) return false
      if (f.comb && v.fuel !== f.comb) return false
      if (f.tipo && v.type !== f.tipo) return false
      return true
    })
    const byPrice = (dir: 1 | -1) => (a: Vehicle, b: Vehicle) =>
      CUR_ORDER[curKey(a)] - CUR_ORDER[curKey(b)] || ((a.price ?? 0) - (b.price ?? 0)) * dir
    switch (f.orden) {
      case 'precio-asc': return out.sort(byPrice(1))
      case 'precio-desc': return out.sort(byPrice(-1))
      case 'recientes': return out.sort((a, b) => b.year - a.year || a.order - b.order)
      case 'km-asc': return out.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity))
      default: return out.sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)
    }
  }, [vehicles, f])

  const active = KEYS.filter((k) => k !== 'orden' && f[k]).length
  const priceOn = f.moneda === 'USD' || f.moneda === 'ARS'
  const date = new Date(updatedAt.length === 10 ? updatedAt + 'T12:00:00' : updatedAt).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="cat">
      <aside className={`filters ${open ? 'is-open' : ''}`} aria-label="Filtros">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Filtrar</h2>
          <button className="btn btn--ghost cat__open" onClick={() => setOpen(false)} aria-label="Cerrar filtros"><IconClose /></button>
        </div>
        <label className="field">Buscar
          <div style={{ position: 'relative' }}>
            <input type="search" value={f.q} onChange={(e) => set('q', e.target.value)} placeholder="Ej.: Amarok, Corolla" style={{ paddingLeft: 38 }} />
            <IconSearch style={{ position: 'absolute', left: 11, top: 13, color: 'var(--muted)' }} />
          </div>
        </label>
        <label className="field">Marca<select value={f.marca} onChange={(e) => set('marca', e.target.value)}><option value="">Todas</option>{opts.marcas.map((m) => <option key={m}>{m}</option>)}</select></label>
        <label className="field">Modelo<select value={f.modelo} onChange={(e) => set('modelo', e.target.value)}><option value="">Todos</option>{opts.modelos.map((m) => <option key={m}>{m}</option>)}</select></label>
        <label className="field">Tipo de vehículo<select value={f.tipo} onChange={(e) => set('tipo', e.target.value)}><option value="">Todos</option>{opts.tipos.map((m) => <option key={m}>{m}</option>)}</select></label>
        <div className="field">Año
          <div className="filters__pair">
            <select aria-label="Año desde" value={f.desde} onChange={(e) => set('desde', e.target.value)}><option value="">Desde</option>{opts.años.map((y) => <option key={y}>{y}</option>)}</select>
            <select aria-label="Año hasta" value={f.hasta} onChange={(e) => set('hasta', e.target.value)}><option value="">Hasta</option>{opts.años.map((y) => <option key={y}>{y}</option>)}</select>
          </div>
        </div>
        <label className="field">Moneda
          <select value={f.moneda} onChange={(e) => set('moneda', e.target.value)}>
            <option value="">Todas</option>
            {opts.monedas.USD && <option value="USD">Dólares (US$)</option>}
            {opts.monedas.ARS && <option value="ARS">Pesos ($)</option>}
            {opts.monedas.none && <option value="sin">Moneda a confirmar</option>}
          </select>
        </label>
        <div className="field">Precio {priceOn ? `en ${f.moneda === 'USD' ? 'dólares' : 'pesos'}` : ''}
          <div className="filters__pair">
            <input inputMode="numeric" aria-label="Precio mínimo" placeholder="Mínimo" disabled={!priceOn} value={f.pmin} onChange={(e) => set('pmin', e.target.value.replace(/\D/g, ''))} />
            <input inputMode="numeric" aria-label="Precio máximo" placeholder="Máximo" disabled={!priceOn} value={f.pmax} onChange={(e) => set('pmax', e.target.value.replace(/\D/g, ''))} />
          </div>
          {!priceOn && <small>Elegí una moneda para filtrar por precio.</small>}
        </div>
        <label className="field">Kilometraje máximo
          <select value={f.km} onChange={(e) => set('km', e.target.value)}>
            <option value="">Sin límite</option>
            {[50000, 100000, 150000, 200000].map((k) => <option key={k} value={k}>Hasta {k.toLocaleString('es-AR')} km</option>)}
          </select>
        </label>
        <label className="field">Transmisión<select value={f.trans} onChange={(e) => set('trans', e.target.value)}><option value="">Todas</option>{opts.trans.map((m) => <option key={m}>{m}</option>)}</select></label>
        <label className="field">Combustible<select value={f.comb} onChange={(e) => set('comb', e.target.value)}><option value="">Todos</option>{opts.comb.map((m) => <option key={m}>{m}</option>)}</select></label>
        <button className="btn btn--ghost" onClick={() => setF(EMPTY)} disabled={!active}>Limpiar filtros{active ? ` (${active})` : ''}</button>
        <button className="btn btn--red cat__open" onClick={() => setOpen(false)}>Ver {list.length} resultados</button>
      </aside>

      <div>
        <div className="cat__bar">
          <p className="cat__count" aria-live="polite">{list.length} {list.length === 1 ? 'vehículo encontrado' : 'vehículos encontrados'}</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn--ghost cat__open" onClick={() => setOpen(true)}>Filtros{active ? ` (${active})` : ''}</button>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <span className="hide-sm">Ordenar</span>
              <select value={f.orden} onChange={(e) => set('orden', e.target.value as Sort)} aria-label="Ordenar resultados">
                <option value="destacados">Destacados</option>
                <option value="precio-asc">Menor precio</option>
                <option value="precio-desc">Mayor precio</option>
                <option value="recientes">Más recientes</option>
                <option value="km-asc">Menor kilometraje</option>
              </select>
            </label>
          </div>
        </div>
        {(f.orden === 'precio-asc' || f.orden === 'precio-desc') && !priceOn && (
          <p className="alert alert--info" style={{ marginBottom: 16 }}>Los precios se ordenan dentro de cada moneda: primero dólares, después pesos y al final los avisos con moneda a confirmar. No se hace conversión.</p>
        )}
        {list.length ? (
          <div className="vgrid">{list.map((v, i) => <VehicleCard key={v.id} v={v} eager={i < 3} />)}</div>
        ) : (
          <div className="empty">
            <h2 style={{ color: 'var(--navy)' }}>No hay vehículos con esos filtros</h2>
            <p>Probá quitar alguno o consultanos: el stock cambia seguido.</p>
            <button className="btn btn--navy" onClick={() => setF(EMPTY)}>Limpiar filtros</button>
          </div>
        )}
        <p className="legal" style={{ marginTop: 24 }}>Inventario actualizado el {date}. Precios y disponibilidad sujetos a confirmación por la concesionaria.</p>
      </div>
    </div>
  )
}
