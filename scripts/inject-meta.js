// Post-build. Para cada ruta genera:
//   1. dist/[ruta]/index.html con meta tags únicos y contenido estático dentro de #root
//   2. dist/[ruta].md — representación Markdown para agentes (Accept: text/markdown)
// Más dist/404.html para que las rutas inexistentes devuelvan un 404 real.
//
// El contenido estático dentro de #root es lo que ven los crawlers y agentes que
// leen el HTML crudo sin ejecutar JS. React lo reemplaza al montar (createRoot
// limpia el contenedor), así que el usuario ve la app normal.
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const distDir = join(__dirname, '..', 'dist')
const SITE = 'https://www.espacioauditorium.com.ar'

// Debe coincidir con src/components/HeroImage.jsx (HERO_WIDTHS / HERO_SIZES)
const HERO_PRELOAD = '<link rel="preload" as="image" type="image/avif" href="/img/salagaudi-1600.avif" imagesrcset="/img/salagaudi-640.avif 640w, /img/salagaudi-1024.avif 1024w, /img/salagaudi-1600.avif 1600w" imagesizes="100vw" fetchpriority="high">'

// Enlaces que deben estar en el HTML crudo de todas las páginas: un agente los usa
// para decidir si esto es un negocio real.
const NAV_LINKS = [
  ['/', 'Inicio'],
  ['/nosotros', 'Quiénes somos'],
  ['/salas', 'Las 3 salas'],
  ['/cotizar', 'Cotizador online'],
  ['/reservar', 'Reservar'],
  ['/contacto', 'Contacto'],
]

const FOOTER_LINKS = [
  ['/nosotros', 'Quiénes somos'],
  ['/conferencias', 'Conferencias'],
  ['/capacitaciones', 'Capacitaciones'],
  ['/workshops', 'Workshops'],
  ['/podcast-y-streaming', 'Podcast y Streaming'],
  ['/lanzamientos', 'Lanzamientos'],
  ['/contacto', 'Contacto'],
  ['/terminos', 'Términos y condiciones'],
  ['/privacidad', 'Política de privacidad'],
]

const BUSINESS = {
  name: 'Espacio Auditorium',
  address: 'Marcelo T. de Alvear 2153, 2° Piso, Recoleta, CABA (C1122), Argentina',
  phone: '+54 9 11 3825-5877',
  email: 'espacioauditorium@gmail.com',
  hours: 'Lunes a domingo, 8:00 a 22:00 hs',
}

const routes = [
  {
    path: '',
    title: 'Alquiler de Auditorio en Recoleta, CABA | Espacio Auditorium',
    description: 'Auditorio boutique para 36 personas y 3 salas en Recoleta, CABA. Conferencias, capacitaciones y streaming. Reserva online con precio instantáneo. Seña del 30% por Mercado Pago.',
    h1: 'Tu evento en primera fila',
    intro: 'Auditorio para 36 personas y salas de reunión en Recoleta, CABA. Conferencias, capacitaciones, streamings y presentaciones corporativas.',
    facts: [
      'Un único precio incluye las 3 salas: Gaudi (36 personas), Pollock (12) y Miró (15).',
      'Un solo evento por día: el piso es exclusivo para vos.',
      'Cotización y reserva 100% online, sin llamadas ni esperas.',
      'Marcelo T. de Alvear 2153, 2° piso, Recoleta, CABA. Subte Línea D.',
    ],
  },
  {
    path: 'salas',
    title: 'Salas Gaudi, Pollock y Miró — Auditorio Boutique | Espacio Auditorium',
    description: 'Piso completo con 3 salas: Gaudi (36p), Pollock (12p) y Miró (15p). Un único precio incluye todo el espacio. Proyector HDMI, TV 42" y acústica profesional. Recoleta, CABA.',
    h1: 'Salas Gaudi, Pollock y Miró',
    intro: 'Piso completo con tres salas por un único precio, en Recoleta, CABA.',
    facts: [
      'Sala Gaudi: 36 personas en formato auditorio, proyector HDMI y rotafolio.',
      'Sala Pollock: 12 personas, TV 42" HDMI. Ideal para reuniones de equipo.',
      'Sala Miró: 15 personas, TV 42" HDMI y rotafolio. Ideal para workshops.',
      'Todas incluyen WiFi 100MB y aire acondicionado.',
    ],
  },
  {
    path: 'cotizar',
    title: 'Cotizá tu Auditorio Online — Precio Instantáneo | Espacio Auditorium',
    description: 'Elegí fecha, duración y horario y ves el precio al instante. Sin llamadas, sin esperas. Reservá con el 30% por Mercado Pago y bloqueá tu fecha. Auditorio en Recoleta, CABA.',
    h1: 'Cotizá tu evento online',
    intro: 'Elegí fecha, duración y horario y ves el precio al instante. Sin llamadas, sin esperas.',
    facts: [
      'Media jornada (4 hs): turno mañana 8:00–13:00 o tarde/noche 14:00–22:00.',
      'Jornada completa (8 hs): 8:00–22:00.',
      '15% de descuento automático en reservas de 4 días o más.',
      'La reserva se confirma con el 30% de seña por Mercado Pago.',
    ],
  },
  {
    path: 'conferencias',
    title: 'Sala para Conferencias y Charlas en Recoleta, CABA | Espacio Auditorium',
    description: 'Auditorio para conferencias y charlas de hasta 36 personas en Recoleta, CABA. Proyector HDMI, butacas, acústica profesional. Reserva online con precio al instante.',
    h1: 'Sala para conferencias y charlas en Recoleta',
    intro: 'Auditorio para conferencias de hasta 36 personas, con proyector HDMI y acústica profesional.',
    facts: [
      'Capacidad de 36 personas en formato auditorio.',
      'Proyector HDMI, rotafolio y WiFi 100MB incluidos.',
      'Las 3 salas incluidas: usá Pollock y Miró como sala de oradores o break.',
      'Frente a la Facultad de Odontología UBA, subte Línea D.',
    ],
  },
  {
    path: 'capacitaciones',
    title: 'Sala para Capacitaciones y Workshops en Recoleta, CABA | Espacio Auditorium',
    description: 'Espacio para capacitaciones de hasta 36 personas en Recoleta, CABA. Piso completo con 3 salas incluidas. Proyector, TV y WiFi. Reserva online sin llamadas.',
    h1: 'Espacio para capacitaciones y workshops',
    intro: 'Capacitaciones corporativas de hasta 36 personas en Recoleta, con el piso completo incluido.',
    facts: [
      'Piso completo con 3 salas para dividir grupos de trabajo.',
      'Proyector HDMI, TV 42", rotafolios y WiFi 100MB.',
      'Disposición de mesas y sillas flexible según la dinámica.',
      'Se permite el ingreso de catering externo para el coffee break.',
    ],
  },
  {
    path: 'workshops',
    title: 'Sala para Workshops en Recoleta, CABA | Espacio Auditorium',
    description: 'Espacio flexible para workshops de hasta 36 personas en Recoleta, CABA. 3 salas incluidas, TV HDMI, rotafolio y WiFi. Sin intermediarios, reserva online con precio instantáneo.',
    h1: 'Sala para workshops en Recoleta',
    intro: 'Espacio flexible para workshops y talleres de hasta 36 personas, con tres salas incluidas.',
    facts: [
      'Tres salas simultáneas para trabajo en grupos chicos.',
      'Rotafolios, TV 42" HDMI y proyector incluidos.',
      'Disposición de mobiliario flexible: isla, U, auditorio o mesas de trabajo.',
      'Reserva online con precio al instante.',
    ],
  },
  {
    path: 'podcast-y-streaming',
    title: 'Espacio para Podcast y Streaming en Recoleta, CABA | Espacio Auditorium',
    description: 'Sala con acústica e iluminación profesional para grabación de podcast, streaming en vivo y contenido audiovisual en Recoleta, CABA. Reserva online con precio instantáneo.',
    h1: 'Sala para podcast y streaming',
    intro: 'Acústica e iluminación profesional para podcast, streaming en vivo y contenido audiovisual.',
    facts: [
      'Sala Gaudi ya usada para streamings en vivo y grabaciones de video.',
      'WiFi 100MB para transmisión en vivo.',
      'Salas adicionales para producción, maquillaje o entrevistas.',
      'Reserva por media jornada o jornada completa.',
    ],
  },
  {
    path: 'lanzamientos',
    title: 'Espacio para Lanzamientos de Productos y Programas en CABA | Espacio Auditorium',
    description: 'Venue boutique para lanzamientos de productos, programas y servicios en Recoleta, CABA. Hasta 36 personas, piso completo exclusivo, streaming disponible. Reserva online.',
    h1: 'Venue para lanzamientos de productos',
    intro: 'Venue boutique para lanzamientos de productos, programas y servicios, con exclusividad total.',
    facts: [
      'Hasta 36 personas con el piso completo en exclusiva.',
      'Un solo evento por día: sin cruces con otros clientes.',
      'Streaming disponible para transmitir el lanzamiento en vivo.',
      'Ingreso de catering externo permitido.',
    ],
  },
  {
    path: 'reservar',
    title: 'Reservar Auditorio en Recoleta — Precio Instantáneo | Espacio Auditorium',
    description: 'Reservá tu auditorio en Recoleta con el 30% de seña por Mercado Pago. Precio al instante, sin llamadas. 3 salas incluidas para hasta 36 personas. CABA.',
    h1: 'Reservar el auditorio',
    intro: 'Elegí fecha y horario, pagá el 30% de seña por Mercado Pago y la fecha queda bloqueada.',
    facts: [
      'Confirmación automática por email al acreditarse el pago.',
      'El saldo del 70% se abona hasta 5 días antes del evento.',
      'Reprogramación sin costo avisando con 7 días de anticipación.',
      'La seña del 30% no es reembolsable.',
    ],
  },
  {
    path: 'nosotros',
    title: 'Quiénes Somos — Auditorio Boutique en Recoleta | Espacio Auditorium',
    description: 'Espacio Auditorium es un auditorio boutique en Recoleta, CABA: tres salas por un único precio, un solo evento por día y reserva online sin llamadas. 5.0 en Google.',
    h1: 'Un auditorio boutique en el corazón de Recoleta',
    intro: 'Un piso completo de tres salas en Recoleta, preparado para eventos profesionales de hasta 36 personas.',
    facts: [
      'Un único evento por día: el piso completo es exclusivo de quien reserva.',
      'Un solo precio por las 3 salas, no se cobra por sala.',
      'Cotización y reserva online, sin llamadas ni presupuestos por mail.',
      'Recorrido virtual 360° abierto, sin registro, para ver el espacio antes de reservar.',
      '5.0 estrellas en Google.',
    ],
  },
  {
    path: 'contacto',
    title: 'Contacto — Dirección, WhatsApp y Horarios | Espacio Auditorium',
    description: 'Contactá a Espacio Auditorium: Marcelo T. de Alvear 2153, Recoleta, CABA. WhatsApp +54 9 11 3825-5877, email y horarios de lunes a domingo de 8 a 22 hs.',
    h1: 'Contacto',
    intro: 'Respondemos por WhatsApp en el día. Para precio y disponibilidad al instante, usá el cotizador online.',
    facts: [
      `Dirección: ${BUSINESS.address}`,
      `WhatsApp: ${BUSINESS.phone}`,
      `Email: ${BUSINESS.email}`,
      `Horarios: ${BUSINESS.hours}`,
      'Subte Línea D (Pueyrredón o Facultad de Medicina). Estacionamiento a metros.',
    ],
  },
  {
    path: 'terminos',
    title: 'Términos y Condiciones | Espacio Auditorium',
    description: 'Condiciones de reserva de Espacio Auditorium: seña del 30%, pago del saldo, política de cancelación y reprogramación, horarios y uso del espacio en Recoleta, CABA.',
    h1: 'Términos y Condiciones',
    intro: 'Condiciones de contratación del espacio: precios, reserva, cancelación y uso de las instalaciones.',
    facts: [
      'La reserva se confirma con una seña del 30% por Mercado Pago.',
      'El saldo del 70% se abona hasta 5 días antes del evento.',
      'La seña no es reembolsable. La fecha se reprograma sin costo con 7 días de aviso.',
      'El precio es por el espacio completo, no por sala. Capacidad máxima 36 personas.',
    ],
  },
  {
    path: 'privacidad',
    title: 'Política de Privacidad | Espacio Auditorium',
    description: 'Cómo Espacio Auditorium recopila, usa y protege los datos personales de quienes consultan y reservan por la web y por WhatsApp.',
    h1: 'Política de Privacidad',
    intro: 'Cómo recopilamos, usamos y protegemos los datos personales de quienes consultan y reservan.',
    facts: [
      'Responsable: Espacio Auditorium, Marcelo T. de Alvear 2153, Recoleta, CABA.',
      'No vendemos ni alquilamos datos personales.',
      'La atención inicial por WhatsApp usa un asistente automatizado con IA.',
      `Acceso, rectificación y eliminación de datos: ${BUSINESS.email} (Ley 25.326).`,
    ],
  },
  // Rutas de app: título propio y sin indexar
  {
    path: 'pago',
    title: 'Estado de tu reserva | Espacio Auditorium',
    description: 'Estado del pago de tu reserva en Espacio Auditorium.',
    h1: 'Estado de tu reserva',
    intro: 'Consultá el estado del pago de tu reserva.',
    facts: [],
    noindex: true,
  },
  {
    path: 'admin',
    title: 'Panel de administración | Espacio Auditorium',
    description: 'Panel interno.',
    h1: 'Panel de administración',
    intro: 'Panel interno de Espacio Auditorium.',
    facts: [],
    noindex: true,
  },
]

const templatePath = join(distDir, 'index.html')
const template = readFileSync(templatePath, 'utf-8')
if (template.includes('rel="preload" as="image"')) {
  throw new Error('index.html no debería traer el preload del hero: lo agrega este script sólo para la home')
}
if (!template.includes('<div id="root"></div>')) {
  throw new Error('No se encontró <div id="root"></div> en index.html: el prerender no puede inyectar contenido')
}

const escAttr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Bloque estático que ven los agentes y crawlers sin JS. React lo reemplaza al montar.
function staticBody(route) {
  const nav = NAV_LINKS
    .map(([href, label]) => `<a href="${href}">${escHtml(label)}</a>`)
    .join(' · ')
  const footer = FOOTER_LINKS
    .map(([href, label]) => `<a href="${href}">${escHtml(label)}</a>`)
    .join(' · ')
  const facts = route.facts.length
    ? `<ul>${route.facts.map(f => `<li>${escHtml(f)}</li>`).join('')}</ul>`
    : ''

  return `<div id="root"><div data-prerender style="max-width:820px;margin:0 auto;padding:48px 24px;font-family:system-ui,-apple-system,sans-serif;line-height:1.7;color:#1a1a1a">
<nav aria-label="Principal" style="font-size:14px;margin-bottom:40px">${nav}</nav>
<main>
<h1 style="font-size:32px;font-weight:400;margin:0 0 16px">${escHtml(route.h1)}</h1>
<p>${escHtml(route.intro)}</p>
${facts}
</main>
<footer style="margin-top:48px;padding-top:24px;border-top:1px solid #e5e5e5;font-size:13px;color:#555">
<p><strong>${escHtml(BUSINESS.name)}</strong> — ${escHtml(BUSINESS.address)}<br>
WhatsApp ${escHtml(BUSINESS.phone)} · <a href="mailto:${BUSINESS.email}">${escHtml(BUSINESS.email)}</a> · ${escHtml(BUSINESS.hours)}</p>
<p>${footer}</p>
</footer>
</div></div>`
}

// Representación Markdown de la ruta (se sirve ante Accept: text/markdown).
function markdownBody(route) {
  const url = route.path ? `${SITE}/${route.path}` : `${SITE}/`
  const facts = route.facts.length ? route.facts.map(f => `- ${f}`).join('\n') + '\n\n' : ''
  const links = FOOTER_LINKS.map(([href, label]) => `- [${label}](${SITE}${href})`).join('\n')

  return `# ${route.h1}

> ${route.description}

${route.intro}

${facts}## Contacto

- **Dirección:** ${BUSINESS.address}
- **WhatsApp:** ${BUSINESS.phone}
- **Email:** ${BUSINESS.email}
- **Horarios:** ${BUSINESS.hours}
- **Web:** ${url}

## Más información

${links}

---

Documentación completa para agentes: [llms.txt](${SITE}/llms.txt)
`
}

let count = 0
for (const route of routes) {
  const url = route.path ? `${SITE}/${route.path}` : `${SITE}/`
  let html = template

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escHtml(route.title)}</title>`)
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escAttr(route.description)}">`)
  html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}">`)
  html = html.replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}">`)
  html = html.replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escAttr(route.title)}">`)
  html = html.replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escAttr(route.description)}">`)
  html = html.replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${escAttr(route.title)}">`)
  html = html.replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${escAttr(route.description)}">`)

  // Alternate en Markdown: lo descubre un agente que lee el HTML.
  const mdHref = route.path ? `/${route.path}.md` : '/index.md'
  html = html.replace(/<link rel="canonical"[^>]*>/, m =>
    `${m}\n    <link rel="alternate" type="text/markdown" href="${mdHref}">`)

  if (route.noindex) {
    html = html.replace(/<link rel="canonical"[^>]*>/, m => `${m}\n    <meta name="robots" content="noindex, nofollow">`)
  }

  // La home además precarga el hero (es su LCP).
  if (!route.path) {
    html = html.replace(/<link rel="canonical"[^>]*>/, m => `${m}\n    ${HERO_PRELOAD}`)
  }

  html = html.replace('<div id="root"></div>', staticBody(route))

  if (route.path) {
    const outDir = join(distDir, route.path)
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, 'index.html'), html)
    writeFileSync(join(distDir, `${route.path}.md`), markdownBody(route))
  } else {
    writeFileSync(templatePath, html)
    writeFileSync(join(distDir, 'index.md'), markdownBody(route))
  }

  count++
  console.log(`✓ ${route.path || '(home)'} → html + md`)
}

// 404 real: Vercel sirve dist/404.html con status 404 cuando ninguna ruta matchea.
const notFound = template
  .replace(/<title>[^<]*<\/title>/, '<title>Página no encontrada | Espacio Auditorium</title>')
  .replace(/<meta name="description"[^>]*>/, '<meta name="description" content="La página que buscás no existe.">')
  .replace(/<link rel="canonical"[^>]*>/, m => `${m}\n    <meta name="robots" content="noindex">`)
  .replace('<div id="root"></div>', staticBody({
    h1: 'Página no encontrada',
    intro: 'La página que buscás no existe o cambió de dirección. Desde el inicio podés llegar a las salas, al cotizador y al contacto.',
    facts: [],
  }))
writeFileSync(join(distDir, '404.html'), notFound)
console.log('✓ 404.html')

console.log(`\n✅ Prerender completo — ${count} rutas (html + md) + 404.`)
