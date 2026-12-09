import LoginForm from './LoginForm'
import { isSupabaseConfigured } from '@/lib/supabase/env'

export default async function Page({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--navy)', padding: 16 }}>
      <div className="card" style={{ width: 'min(420px,100%)', display: 'grid', gap: 16 }}>
        <h1 style={{ color: 'var(--navy)', fontSize: 26 }}>Panel de administración</h1>
        {!isSupabaseConfigured || e === 'config' ? (
          <p className="alert alert--info">El panel todavía no está conectado a Supabase. Seguí los pasos del archivo LEEME (sección “Conectar Supabase”) para activarlo.</p>
        ) : (
          <>
            {e === 'permiso' && <p className="alert alert--err">Tu usuario no tiene permisos de administrador.</p>}
            <LoginForm />
          </>
        )}
      </div>
    </div>
  )
}
