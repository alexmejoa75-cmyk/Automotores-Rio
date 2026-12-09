'use client'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { IconSearch } from './Icons'

type Lite = { brand: string; model: string; type: string | null; year: number }

export default function QuickSearch({ vehicles }: { vehicles: Lite[] }) {
  const router = useRouter()
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [type, setType] = useState('')
  const [yearMin, setYearMin] = useState('')
  const brands = useMemo(() => [...new Set(vehicles.map((v) => v.brand))].sort(), [vehicles])
  const models = useMemo(() => [...new Set(vehicles.filter((v) => !brand || v.brand === brand).map((v) => v.model))].sort(), [vehicles, brand])
  const types = useMemo(() => [...new Set(vehicles.map((v) => v.type).filter(Boolean) as string[])].sort(), [vehicles])
  const years = useMemo(() => [...new Set(vehicles.map((v) => v.year))].sort((a, b) => b - a), [vehicles])
  const count = vehicles.filter((v) => (!brand || v.brand === brand) && (!model || v.model === model) && (!type || v.type === type) && (!yearMin || v.year >= +yearMin)).length

  function go(e: React.FormEvent) {
    e.preventDefault()
    const p = new URLSearchParams()
    if (brand) p.set('marca', brand)
    if (model) p.set('modelo', model)
    if (type) p.set('tipo', type)
    if (yearMin) p.set('desde', yearMin)
    router.push(`/vehiculos${p.size ? `?${p}` : ''}`)
  }

  return (
    <form className="qs__card" onSubmit={go} role="search" aria-label="Buscador rápido de vehículos">
      <label>Marca
        <select value={brand} onChange={(e) => { setBrand(e.target.value); setModel('') }}>
          <option value="">Todas</option>{brands.map((b) => <option key={b}>{b}</option>)}
        </select>
      </label>
      <label>Modelo
        <select value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="">Todos</option>{models.map((m) => <option key={m}>{m}</option>)}
        </select>
      </label>
      <label>Tipo
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Todos</option>{types.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label>Año desde
        <select value={yearMin} onChange={(e) => setYearMin(e.target.value)}>
          <option value="">Cualquiera</option>{years.map((y) => <option key={y}>{y}</option>)}
        </select>
      </label>
      <button className="btn btn--red" type="submit"><IconSearch /> Ver {count} {count === 1 ? 'vehículo' : 'vehículos'}</button>
    </form>
  )
}
