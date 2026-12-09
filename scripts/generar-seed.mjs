// Genera supabase/seed.sql a partir de data/inventario-inicial.json (inventario importado el 09/12/2026).
// Uso: npm run seed:sql  → luego pegar supabase/seed.sql en el SQL Editor de Supabase.
import { readFileSync, writeFileSync } from 'node:fs'

const inv = JSON.parse(readFileSync(new URL('../data/inventario-inicial.json', import.meta.url), 'utf8'))
const q = (v) => (v === null || v === undefined || v === '' ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v) : `'${String(v).replace(/'/g, "''")}'`)
const arr = (a) => `array[${(a ?? []).map(q).join(',')}]::text[]`

let sql = `-- Inventario inicial importado del sitio anterior (${inv.importedAt}).\n-- Las fotos quedan apuntando al CDN del sitio anterior: conviene re-subirlas desde el panel antes de darlo de baja.\nbegin;\n`
for (const v of inv.vehicles) {
  sql += `insert into public.vehicles (id, slug, title, brand, model, version, year, km, price, currency, fuel, transmission, engine, color, body_type, description, equipment, note, status, featured, sort_order, source_url) values (${[
    v.id, v.slug, v.title, v.brand, v.model, v.version, v.year, v.km, v.price, v.currency, v.fuel, v.transmission, v.engine, v.color, v.type, v.description,
  ].map(q).join(', ')}, ${arr(v.equipment)}, ${q(v.note)}, ${q(v.status)}, ${q(v.featured)}, ${q(v.order)}, ${q(v.sourceUrl)}) on conflict (id) do nothing;\n`
  v.photos.forEach((url, i) => {
    sql += `insert into public.vehicle_photos (vehicle_id, url, position, is_cover) values (${q(v.id)}, ${q(url)}, ${i}, ${i === 0});\n`
  })
}
sql += 'commit;\n'
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log(`seed.sql: ${inv.vehicles.length} vehículos, ${inv.vehicles.reduce((a, v) => a + v.photos.length, 0)} fotos`)
