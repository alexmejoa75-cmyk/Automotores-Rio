import 'server-only'
import { headers } from 'next/headers'
import { createHash } from 'crypto'

/** Validaciones anti-spam comunes a todos los formularios públicos. */
export async function spamCheck(fd: FormData): Promise<string | null> {
  if (String(fd.get('website') ?? '').trim()) return 'spam' // honeypot
  const t = Number(fd.get('_t') ?? 0)
  if (!t || Date.now() - t < 2500) return 'Esperá unos segundos y volvé a enviar.' // envío demasiado rápido = bot
  if (Date.now() - t > 1000 * 60 * 60 * 6) return 'El formulario venció. Recargá la página.'
  return null
}

/** Hash del IP (no se guarda el IP en claro) para limitar envíos repetidos desde la base. */
export async function ipHash() {
  const h = await headers()
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'desconocido'
  return createHash('sha256').update(ip + (process.env.IP_HASH_SALT ?? 'rios')).digest('hex').slice(0, 32)
}
