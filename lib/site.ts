/**
 * Datos comerciales verificados el 09/12/2026 contra:
 *  - Perfil de Google Maps "Automotores Rios" (dirección, teléfono, horario, calificación)
 *  - Sitio actual automotoresrios.com.ar (WhatsApp, email, redes)
 * Con Supabase conectado, estos valores se pueden editar desde /admin/ajustes (tabla site_settings).
 */
export const SITE = {
  name: 'Automotores Ríos',
  legalName: 'Automotores Ríos',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://automotoresrios.com.ar',
  street: 'Av. Bartolomé Mitre 4002',
  locality: 'Munro',
  partido: 'Vicente López',
  region: 'Provincia de Buenos Aires',
  postalCode: 'B1605',
  country: 'AR',
  geo: { lat: -34.5151789, lng: -58.52985 },
  phoneDisplay: '011 4735-4333',
  phoneE164: '+541147354333',
  whatsappDisplay: '11 4070-9790',
  whatsappE164: '5491140709790',
  email: 'automotoresrios@yahoo.com.ar',
  instagram: 'https://instagram.com/automotores_rios',
  facebook: 'https://facebook.com/AutomotoresRiosMunro',
  mapsUrl:
    'https://www.google.com/maps/place/Automotores+Rios/@-34.5151789,-58.52985,17z/data=!4m6!3m5!1s0x95bcb0eb62ead551:0x53b37695941716f0!8m2!3d-34.5151789!4d-58.52985!16s%2Fg%2F1tg2lvv7',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=Automotores+Rios%2C+Av.+Bartolom%C3%A9+Mitre+4002%2C+Munro%2C+Buenos+Aires',
  /**
   * Con GOOGLE_PLACE_ID configurado se usa el enlace directo "escribir reseña".
   * Sin él, se abre la ficha de Google Maps (que tiene el botón "Escribir una reseña").
   */
  writeReviewUrl: process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID
    ? `https://search.google.com/local/writereview?placeid=${process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID}`
    : 'https://www.google.com/maps/place/Automotores+Rios/@-34.5151789,-58.52985,17z/data=!4m8!3m7!1s0x95bcb0eb62ead551:0x53b37695941716f0!8m2!3d-34.5151789!4d-58.52985!9m1!1b1!16s%2Fg%2F1tg2lvv7',
  mapsEmbed:
    'https://www.google.com/maps?q=Automotores+Rios,+Av.+Bartolom%C3%A9+Mitre+4002,+Munro&z=16&output=embed',
  hours: [
    { days: 'Lunes a viernes', open: '09:00', close: '19:00', schema: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { days: 'Sábados', open: '10:00', close: '15:00', schema: ['Saturday'] },
  ],
  closedNote: 'Domingos cerrado',
  /** Servicios a confirmar con la concesionaria: se muestran solo si están en true. */
  features: {
    sellYourCar: true,
    financing: false,
  },
} as const

export const fullAddress = `${SITE.street}, ${SITE.locality}, ${SITE.partido}, ${SITE.region}`
