import 'server-only'
import { redirect } from 'next/navigation'
import { isSupabaseConfigured } from './supabase/env'
import { supabaseServer } from './supabase/server'

/** Exige sesión de un usuario listado en la tabla admins. La base vuelve a verificarlo con RLS (is_admin()). */
export async function requireAdmin() {
  if (!isSupabaseConfigured) redirect('/admin/login?e=config')
  const sb = await supabaseServer()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect('/admin/login')
  const { data: ok } = await sb.rpc('is_admin')
  if (!ok) redirect('/admin/login?e=permiso')
  return { sb, user }
}
