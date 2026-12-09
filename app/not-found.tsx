import Link from 'next/link'
export default function NotFound() {
  return (
    <section className="sec"><div className="wrap empty">
      <h1 style={{ color: 'var(--navy)', fontSize: 36 }}>No encontramos esta página</h1>
      <p>Puede que el vehículo ya no esté publicado.</p>
      <Link className="btn btn--red" href="/vehiculos">Ver vehículos disponibles</Link>
    </div></section>
  )
}
