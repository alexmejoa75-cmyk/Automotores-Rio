import Link from 'next/link'
import { signOut } from '@/app/admin/actions'

const L = [
  ['/admin', 'Resumen'], ['/admin/vehiculos', 'Vehículos'], ['/admin/vehiculos/nuevo', '+ Nuevo vehículo'],
  ['/admin/consultas', 'Consultas y tasaciones'], ['/admin/comentarios', 'Comentarios privados'], ['/admin/ajustes', 'Datos del negocio'],
]
export default function Shell({ active, children }: { active: string; children: React.ReactNode }) {
  return (
    <div className="adm">
      <nav className="adm__side" aria-label="Administración">
        <strong style={{ padding: '6px 12px 14px', fontFamily: 'var(--f-display)' }}>Automotores Ríos</strong>
        {L.map(([h, t]) => <Link key={h} href={h} aria-current={active === h ? 'page' : undefined}>{t}</Link>)}
        <Link href="/" target="_blank">Ver sitio ↗</Link>
        <form action={signOut} style={{ marginTop: 'auto' }}><button className="btn btn--outline-light mini" style={{ width: '100%' }}>Cerrar sesión</button></form>
      </nav>
      <div className="adm__main">{children}</div>
    </div>
  )
}
