/**
 * Edge Middleware — negociación de contenido para agentes.
 *
 * Un agente que pide `Accept: text/markdown` recibe la versión Markdown de la
 * página (generada en build por scripts/inject-meta.js), en vez del HTML de la
 * SPA. Le cuesta una fracción de los tokens leer eso que parsear el HTML.
 *
 * Tiene que ser middleware y no un rewrite de vercel.json: los rewrites se
 * evalúan DESPUÉS del filesystem, y como /salas ya resuelve a un archivo real
 * nunca llegarían a dispararse. El middleware corre antes del routing.
 *
 * Los navegadores nunca mandan `text/markdown` en Accept (mandan text/html y
 * el comodín), así que esto no afecta al tráfico normal.
 *
 * Importante: las rutas afectadas mandan `Vary: Accept` (en vercel.json) para
 * que ningún CDN sirva markdown a un navegador ni al revés.
 */

// Rutas con representación Markdown en /[ruta].md — se generan en el build.
// La home usa /index.md.
const MARKDOWN_ROUTES = new Set([
  '/',
  '/nosotros',
  '/salas',
  '/cotizar',
  '/reservar',
  '/conferencias',
  '/capacitaciones',
  '/workshops',
  '/podcast-y-streaming',
  '/lanzamientos',
  '/contacto',
  '/terminos',
  '/privacidad',
])

export const config = {
  matcher: [
    '/',
    '/nosotros',
    '/salas',
    '/cotizar',
    '/reservar',
    '/conferencias',
    '/capacitaciones',
    '/workshops',
    '/podcast-y-streaming',
    '/lanzamientos',
    '/contacto',
    '/terminos',
    '/privacidad',
  ],
}

/** ¿El cliente pidió Markdown explícitamente? */
function wantsMarkdown(accept) {
  if (!accept) return false
  // Sólo si nombra text/markdown de forma explícita y no con q=0.
  return accept
    .split(',')
    .map(part => part.trim())
    .some(part => {
      const [type, ...params] = part.split(';').map(s => s.trim())
      if (type !== 'text/markdown' && type !== 'text/x-markdown') return false
      const q = params.find(p => p.startsWith('q='))
      return !q || Number(q.slice(2)) > 0
    })
}

export default function middleware(request) {
  const url = new URL(request.url)
  const path = url.pathname.replace(/\/+$/, '') || '/'

  if (!MARKDOWN_ROUTES.has(path)) return
  if (!wantsMarkdown(request.headers.get('accept'))) return

  url.pathname = path === '/' ? '/index.md' : `${path}.md`

  return new Response(null, {
    headers: {
      'x-middleware-rewrite': url.toString(),
      'Vary': 'Accept',
    },
  })
}
