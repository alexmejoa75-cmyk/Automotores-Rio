import Shell from '@/components/admin/Shell'
import SettingsForm from '@/components/admin/SettingsForm'
import { requireAdmin } from '@/lib/admin'
import { DEFAULT_SETTINGS, type Settings } from '@/lib/settings'

export default async function Page() {
  const { sb } = await requireAdmin()
  const { data } = await sb.from('site_settings').select('data').eq('id', 1).maybeSingle()
  const s: Settings = { ...DEFAULT_SETTINGS, ...((data?.data as Partial<Settings>) ?? {}) }
  return (
    <Shell active="/admin/ajustes">
      <h1>Datos del negocio</h1>
      <p>Se actualizan en todo el sitio (encabezado, pie, contacto, botones de WhatsApp y datos para Google).</p>
      <SettingsForm s={s} />
    </Shell>
  )
}
