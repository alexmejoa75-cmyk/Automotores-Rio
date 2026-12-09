import { SITE } from './site'
import type { ReviewsSnapshot, Vehicle } from './types'

export function autoDealerJsonLd(reviews?: ReviewsSnapshot) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    '@id': `${SITE.url}/#dealer`,
    name: SITE.name,
    url: SITE.url,
    image: `${SITE.url}/img/logo-rios.png`,
    logo: `${SITE.url}/img/logo-rios.png`,
    telephone: SITE.phoneE164,
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.street,
      addressLocality: SITE.locality,
      addressRegion: SITE.region,
      postalCode: SITE.postalCode,
      addressCountry: SITE.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    hasMap: SITE.mapsUrl,
    areaServed: ['Munro', 'Vicente López', 'Zona Norte del Gran Buenos Aires'],
    openingHoursSpecification: SITE.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.schema, opens: h.open, closes: h.close })),
    sameAs: [SITE.instagram, SITE.facebook],
    // Google no muestra estrellas de reseñas propias (self-serving) para LocalBusiness; se incluye solo como dato estructurado informativo.
    ...(reviews ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: reviews.rating, reviewCount: reviews.total, bestRating: 5 } } : {}),
  }
}

export function vehicleJsonLd(v: Vehicle, url: string) {
  const img = v.photos.length ? v.photos.slice(0, 8) : v.cover ? [`${SITE.url}${v.cover}`] : []
  const isMoto = v.type === 'Moto'
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': isMoto ? 'Motorcycle' : 'Car',
    name: `${v.brand} ${v.model} ${v.version ?? ''} ${v.year}`.replace(/\s+/g, ' ').trim(),
    url,
    image: img,
    brand: { '@type': 'Brand', name: v.brand },
    model: v.model,
    vehicleModelDate: String(v.year),
    itemCondition: 'https://schema.org/UsedCondition',
    sku: v.id,
    ...(v.km != null ? { mileageFromOdometer: { '@type': 'QuantitativeValue', value: v.km, unitCode: 'KMT' } } : {}),
    ...(v.color ? { color: v.color } : {}),
    ...(v.fuel ? { fuelType: v.fuel } : {}),
    ...(v.transmission ? { vehicleTransmission: v.transmission } : {}),
    ...(v.engine ? { vehicleEngine: { '@type': 'EngineSpecification', name: v.engine } } : {}),
    ...(v.type && !isMoto ? { bodyType: v.type } : {}),
  }
  // La oferta solo se publica si la moneda es conocida: nunca se inventa priceCurrency.
  if (v.price != null && v.currency) {
    data.offers = {
      '@type': 'Offer',
      price: v.price,
      priceCurrency: v.currency,
      availability: v.status === 'vendido' ? 'https://schema.org/SoldOut' : v.status === 'reservado' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/UsedCondition',
      url,
      seller: { '@id': `${SITE.url}/#dealer` },
    }
  }
  return data
}
