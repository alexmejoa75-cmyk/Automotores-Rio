export type Currency = 'USD' | 'ARS'
export type VehicleStatus = 'disponible' | 'reservado' | 'vendido'

export interface Vehicle {
  id: string
  slug: string
  title: string
  brand: string
  model: string
  version: string | null
  year: number
  km: number | null
  price: number | null
  /** null = el sitio de origen no indicó la moneda. Nunca se asume. */
  currency: Currency | null
  fuel: string | null
  transmission: string | null
  engine: string | null
  color: string | null
  type: string | null
  description: string | null
  equipment: string[]
  photos: string[]
  /** Foto principal optimizada local (solo inventario inicial). */
  cover?: string | null
  status: VehicleStatus
  featured: boolean
  note: string | null
  sourceUrl?: string | null
  order: number
  updatedAt?: string | null
}

export interface Review {
  author: string
  rating: number
  text: string
  relativeDate: string
  ownerReply?: string | null
  truncated?: boolean
}

export interface ReviewsSnapshot {
  rating: number
  total: number
  distribution: Record<'1' | '2' | '3' | '4' | '5', number>
  checkedAt: string
  source: 'google-places-api' | 'copia-manual'
  placeUrl: string
  reviews: Review[]
}
