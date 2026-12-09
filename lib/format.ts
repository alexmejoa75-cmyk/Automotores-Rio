import type { Currency, Vehicle } from './types'
import { SITE } from './site'

const nf = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

export function formatNumber(n: number) {
  return nf.format(n)
}

export function currencyLabel(c: Currency | null) {
  if (c === 'USD') return 'US$'
  if (c === 'ARS') return '$'
  return null
}

/** Precio tal cual fue publicado. Si la moneda no está indicada, NO se agrega símbolo. */
export function formatPrice(price: number | null, currency: Currency | null) {
  if (price == null) return { main: 'Consultar', symbol: null as string | null, unknownCurrency: false }
  return { main: formatNumber(price), symbol: currencyLabel(currency), unknownCurrency: currency == null }
}

export function formatKm(km: number | null) {
  return km == null ? null : `${formatNumber(km)} km`
}

export function vehicleName(v: Pick<Vehicle, 'brand' | 'model'>) {
  return `${v.brand} ${v.model}`
}

export function whatsappLink(text: string, number: string = SITE.whatsappE164) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}

export function vehicleWhatsappText(v: Pick<Vehicle, 'brand' | 'model' | 'version' | 'year' | 'id'>) {
  const name = [v.brand, v.model, v.version].filter(Boolean).join(' ')
  return `Hola, estoy interesado en el ${name} ${v.year} publicado en su página web (ref. ${v.id}). Quisiera recibir más información.`
}

export const statusLabel = { disponible: 'Disponible', reservado: 'Reservado', vendido: 'Vendido' } as const
