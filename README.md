# Automotores Ríos · sitio web

Sitio de la concesionaria Automotores Ríos (Av. Bartolomé Mitre 4002, Munro, partido de Vicente López).
Next.js 16 (App Router) + React 19 + TypeScript. Animaciones con GSAP, scroll suave con Lenis y componentes animados de React Bits (SplitText, AnimatedContent y CountUp, adaptados bajo licencia MIT).

**Estado:** terminado y compilando. **No está conectado a Supabase ni publicado en Vercel**, como se pidió. Sin variables de entorno funciona en "modo vista previa": usa el inventario y las reseñas verificados el 09/12/2026 y los formularios avisan que no guardan nada.

---

## 1. Qué incluye

| Sección | Detalle |
|---|---|
| Header | Navbar fija con logo chico, sin animaciones de logo. Barra superior con dirección, horario y teléfono. Botón de WhatsApp y menú móvil. |
| Inicio | Hero con foto real de una unidad del stock, nombre, bajada, botones "Ver vehículos" y "Contactanos", calificación real de Google (4,5 · 135 opiniones) y buscador rápido (marca, modelo, tipo, año). Después: destacados, cifras con conteo animado, tipos de vehículo, reseñas, "Vendé tu auto" y mapa. |
| Vehículos | Los 32 vehículos publicados. Filtros: búsqueda, marca, modelo, tipo, año desde/hasta, moneda, precio mín/máx (solo dentro de una moneda), km máximo, transmisión y combustible. Orden: destacados, menor precio, mayor precio, más recientes, menor km. Contador de resultados, "Limpiar filtros", filtros en hoja inferior en el celular, filtros en la URL y fecha de la última actualización. |
| Ficha del vehículo | Galería con miniaturas, flechas, teclado y zoom a pantalla completa. Ficha técnica (dice "No informado" cuando falta un dato, nunca se inventa). Equipamiento, WhatsApp con mensaje personalizado (marca, modelo, versión, año y referencia), botón de llamada, formulario de consulta, vehículos similares y barra fija en el celular. |
| Nosotros | Solo datos verificables. Historia, fundación y equipo quedan pendientes (ver punto 6). |
| Vendé tu auto | Formulario de tasación con hasta 8 fotos. No da valores automáticos. |
| Financiación | **Apagada**: no se encontró evidencia de que ofrezcan financiación. Se activa desde el panel cargando condiciones reales. |
| Reseñas | "La experiencia de nuestros clientes": promedio, distribución de estrellas, carrusel y botones para ver o dejar reseñas en Google. |
| Calificanos | Estrellas con medias (también con el teclado). Con 3,5 o menos agradece y pide qué mejorar; con más de 3,5 agradece. El comentario privado está disponible siempre y el botón para opinar en Google se ve siempre. Se guarda en Supabase con anti-spam. |
| Contacto | Mapa, dirección, horarios, teléfono, WhatsApp, email, redes, "Cómo llegar" y formulario. WhatsApp flotante en todo el sitio (en la ficha lo reemplaza la barra fija). |
| Panel `/admin` | Login con Supabase Auth, solo para usuarios cargados en la tabla `admins`. Incluye resumen, vehículos (alta, edición, estado disponible/reservado/vendido, destacado, borrado), fotos (subida múltiple, orden, portada, borrado), consultas y tasaciones (con fotos privadas), comentarios privados y datos del negocio (teléfono, WhatsApp, horarios, email, redes, "Vendé tu auto" y "Financiación"). |

### Reglas de datos (importante)
- **Monedas:** se muestran exactamente como fueron publicadas. Un precio es en dólares solo si el aviso original dice "U$S". Si no lo dice, el sitio muestra el número **sin símbolo** con la aclaración "Moneda a confirmar". Nunca se convierte ni se supone una moneda. El orden por precio agrupa por moneda (US$, después $, después a confirmar) y el filtro de precio exige elegir una moneda antes.
- **Vendidos:** la ficha sigue accesible con "noindex", sale del sitemap y del listado, y en los datos estructurados figura como SoldOut.
- **Anti-spam** en todos los formularios: campo trampa, tiempo mínimo de llenado, hash de IP con sal y límite de envíos en la base (trigger `rate_limit`).

## 2. SEO técnico y local
- Metadatos por página, canonical, Open Graph, `sitemap.xml` (con la fecha de actualización de cada vehículo) y `robots.txt`.
- JSON-LD `AutoDealer` con dirección, coordenadas, horarios, teléfono y calificación; `Car` o `Motorcycle` con `Offer` por vehículo (el `Offer` solo se emite si la moneda es conocida); `BreadcrumbList`.
- **La demo no se indexa:** mientras `NEXT_PUBLIC_NOINDEX` no sea `false`, cada página lleva `noindex` (meta y cabecera `X-Robots-Tag`) y `robots.txt` bloquea todo. `/admin` nunca se indexa.
- Search Console, Analytics, Perfil de Empresa y Ads **no** están configurados (no se pidieron). Solo queda lista la variable `GOOGLE_SITE_VERIFICATION`.

## 3. Pruebas realizadas (09/12/2026)
- `tsc --noEmit`: sin errores. `next build`: correcto, 51 páginas generadas.
- Respuestas HTTP: las 10 rutas públicas dan 200. `/financiacion` y una ruta inexistente dan 404. `/admin` sin sesión redirige al login (307).
- Lighthouse en celular (simulación de 4G lenta, sobre `next start`):

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO* |
|---|---|---|---|---|
| Inicio | 87–92 | 100 | 100 | 100 |
| Vehículos | 95 | 100 | 100 | 100 |
| Ficha (Maverick) | 92–98 | 100 | 96** | 100 |
| Calificanos | 95 | 100 | 100 | 100 |

\* SEO medido con `NEXT_PUBLIC_NOINDEX=false`. En modo demo baja a 69 solo por el `noindex`, que es intencional.
\** Las fotos de la galería están en el CDN del sitio actual, que no se podía alcanzar desde el entorno de prueba. En producción cargan normalmente.

En el inicio el rendimiento varía entre corridas (87–92) por la hidratación de las animaciones. Si hace falta asegurar más de 90 siempre, se puede diferir Lenis y GSAP hasta la primera interacción.
- Vista previa probada con un navegador automatizado: filtros (17 en US$), orden por precio dentro de la moneda, buscador rápido (SUV → 8 resultados), ficha, estrellas (3,5 muestra el mensaje de mejora), formularios con aviso honesto y 0 errores en consola.

## 4. Sincronización del catálogo
El sitio actual (automotoresrios.com.ar) usa un constructor de tiendas alojado (CDN esmsv.com). **No tiene API ni exportación**, así que no hay sincronización automática posible. El inventario se importó una sola vez el **09/12/2026** (32 unidades, 652 fotos) y desde ahí se administra en el panel. La fecha de la última actualización se muestra en el catálogo y sale de `updated_at`.

## 5. Conectar Supabase y publicar (solo cuando se ordene)
1. Crear un proyecto en Supabase. En SQL Editor ejecutar `supabase/migrations/0001_schema.sql`, que crea tablas, RLS, funciones, triggers y los buckets `vehiculos` (público) y `tasaciones` (privado).
2. Cargar el inventario: `npm run seed:sql` y ejecutar `supabase/seed.sql`. Las fotos quedan apuntando al CDN actual; conviene re-subirlas desde el panel antes de dar de baja el sitio viejo.
3. Crear el usuario administrador en Authentication > Users y ejecutar:
   `insert into public.admins (user_id) select id from auth.users where email = 'EMAIL';`
4. Copiar `.env.example` a `.env.local` y completar `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `IP_HASH_SALT` y `NEXT_PUBLIC_SITE_URL`.
5. Opcional: `GOOGLE_PLACES_API_KEY` y `NEXT_PUBLIC_GOOGLE_PLACE_ID` para actualizar las reseñas automáticamente (cada 12 h).
6. Vercel: importar el proyecto, cargar las mismas variables y, al pasar al dominio definitivo, poner `NEXT_PUBLIC_NOINDEX=false`.

Desarrollo local: `npm install` y `npm run dev`. Verificación: `npm run lint` (tipos) y `npm run build`.

## 6. Pendientes a confirmar con la concesionaria
1. **Moneda de 15 vehículos.** El aviso original no la indica: Maverick 2024 (33.800), C4 Lounge 2016 (8.700), Sandero 2019 (10.500), Passat 2007, Captiva 2008, Ka 2012, Suran 2017, Duster 2016, HR-V 2017, Gol Country 2008, Clio 2005, Focus 2016, Fit 2006, Tracker 2023 y CG 150 Titan 2015. Por la magnitud, los que están en millones parecen pesos, pero no se supuso nada. Se corrige en el panel; el resumen avisa cuántos faltan.
2. **Toyota Etios 2016:** el título dice U$S 12.500 y el precio publicado es 10.800. Hoy se muestra US$ 10.800 con una nota.
3. **Compra de usados:** "Vendé tu auto" está activo pero no se verificó que tomen usados. Si no compran, se apaga desde el panel.
4. **Financiación:** está apagada. Se activa si confirman condiciones reales.
5. **Historia, año de fundación, equipo y fotos del local** para "Nosotros". No había datos verificables.
6. **Reseñas:** la API de Google entrega como máximo 5 reseñas. Hace falta una clave de Places API y el Place ID. Sin clave se muestran las 5 reseñas visibles el 09/12/2026, identificadas como copia. No se pudieron ver las reseñas negativas porque ordenarlas pide una cuenta de Google.
7. **Derechos de las fotos:** se usan las fotos de las propias unidades publicadas por la concesionaria. Conviene confirmarlo.
8. Teléfono adicional 4735-4555 y la marca DFSK: aparecen en un video de 2019 y no se usaron por ser viejos.
9. Instagram y Facebook no se pudieron revisar (piden iniciar sesión).

## 7. Datos verificados
- Google Maps: Automotores Rios, Av. Bartolomé Mitre 4002, B1605 Munro. 4,5 ★ con 135 opiniones (5★ 103, 4★ 13, 3★ 12, 2★ 0, 1★ 7). Accesible en silla de ruedas.
- Horario: lunes a viernes de 9 a 19 y sábados de 10 a 15. Domingo cerrado.
- Teléfono 011 4735-4333 · WhatsApp +54 9 11 4070-9790 · automotoresrios@yahoo.com.ar · Instagram @automotores_rios · Facebook AutomotoresRiosMunro.
- Paleta tomada del logo y de la referencia: azul marino #0f1a3d, azul real #232f8f, rojo #b3122e, plata #b8bec5 y blanco #f8f8f8.
