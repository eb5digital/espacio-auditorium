/**
 * Servidor Node (Express) para correr el sitio fuera de Vercel (Hostinger Node.js Web App).
 *
 * Reproduce lo que Vercel hace a partir de vercel.json:
 *   - sirve el build estático de `dist/` (incluye dist/<ruta>/index.html de inject-meta)
 *   - ejecuta las funciones de `api/` con la misma firma (req, res)
 *   - rewrites de /api/admin-* → /api/admin?action=*, y /api/reservations/:id
 *   - redirects (apex → www, URL vieja de salas → /salas)
 *   - headers de seguridad y de cache
 *   - los 2 crons diarios (scheduler interno; desactivable con DISABLE_INTERNAL_CRON=1)
 *
 * En Vercel este archivo se ignora: Vercel sigue usando api/ + vercel.json.
 * Si cambiás vercel.json, revisá que este archivo siga en sintonía.
 */
import express from 'express'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { join, dirname, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { wantsMarkdown } from './src/lib/accept.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DIST = join(__dirname, 'dist')
const API_DIR = join(__dirname, 'api')
const PORT = Number(process.env.PORT) || 3000
const CANONICAL_HOST = 'www.espacioauditorium.com.ar'
const APEX_HOST = 'espacioauditorium.com.ar'

// Headers globales tomados de vercel.json para no duplicar la CSP a mano.
const vercelConfig = JSON.parse(readFileSync(join(__dirname, 'vercel.json'), 'utf8'))
const GLOBAL_HEADERS = (vercelConfig.headers.find(h => h.source === '/(.*)')?.headers) || []

// Hostinger (preset Express) no corre `npm run build` y en runtime no hay `npm` en el PATH:
// si falta el build, se genera con la API de Vite + inject-meta usando el mismo node.
// (Sin top-level await: Hostinger carga este archivo con require().)
function runNode(args) {
  return new Promise((ok, fail) => {
    // stdin ignorado: en Hostinger el proceso principal no puede abrir stdin (EEXIST).
    const child = spawn(process.execPath, args, { cwd: __dirname, stdio: ['ignore', 'inherit', 'inherit'] })
    child.on('error', fail)
    child.on('exit', code => (code === 0 ? ok() : fail(new Error(`${args.join(' ')} salió con código ${code}`))))
  })
}

async function ensureBuild() {
  if (existsSync(join(DIST, 'index.html'))) return
  console.log('[build] dist/ no existe: generando build…')
  await runNode([join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'])
  await runNode([join(__dirname, 'scripts', 'inject-meta.js')])
  console.log('[build] listo')
}

let ready = existsSync(join(DIST, 'index.html'))
const app = express()
app.disable('x-powered-by')
app.use((req, res, next) => {
  if (ready || req.path.startsWith('/api/')) return next()
  res.setHeader('Retry-After', '15')
  res.status(503).send('Sitio iniciando, probá de nuevo en unos segundos.')
})
app.set('trust proxy', true)

// --- Headers de seguridad en todas las respuestas ---------------------------
// Link (RFC 8288) le da a un agente el camino a la documentación y al servidor
// MCP sin tener que parsear el HTML.
const LINK_HEADER = '</llms.txt>; rel="alternate"; type="text/plain"; title="Documentacion para agentes", '
  + '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"; title="MCP Server Card"'

app.use((req, res, next) => {
  for (const { key, value } of GLOBAL_HEADERS) res.setHeader(key, value)
  if (!req.path.startsWith('/api/')) res.setHeader('Link', LINK_HEADER)
  next()
})

// --- Redirects ---------------------------------------------------------------
app.use((req, res, next) => {
  const host = String(req.headers.host || '').split(':')[0].toLowerCase()
  if (host === APEX_HOST) return res.redirect(308, `https://${CANONICAL_HOST}${req.originalUrl}`)
  if (/^\/salas-conferencias-eventos-profesionales-buenos-aires\/?$/.test(req.path)) {
    return res.redirect(308, '/salas')
  }
  next()
})

// --- API -----------------------------------------------------------------------
const ADMIN_ACTIONS = {
  'admin-auth': 'auth',
  'admin-blocked-dates': 'blocked-dates',
  'admin-cancel': 'cancel',
  'admin-reservations': 'reservations',
  'admin-costs': 'costs',
  'admin-wa-conversations': 'wa-conversations',
}
// Rutas que leen el body crudo ellas mismas (firma HMAC de Meta): no parsear.
const RAW_BODY_ROUTES = new Set(['whatsapp-meta'])

const parsers = [
  express.json({ limit: '4mb' }),
  express.urlencoded({ extended: false, limit: '4mb' }),
  express.text({ type: 'text/*', limit: '4mb' }),
]
function runParsers(req, res) {
  return parsers.reduce(
    (p, mw) => p.then(() => new Promise((ok, fail) => mw(req, res, err => (err ? fail(err) : ok())))),
    Promise.resolve(),
  )
}

const moduleCache = new Map()
async function loadHandler(relPath) {
  if (moduleCache.has(relPath)) return moduleCache.get(relPath)
  const file = resolve(API_DIR, relPath)
  if (!file.startsWith(API_DIR + sep) || !existsSync(file)) return null
  const mod = await import(pathToFileURL(file).href)
  const handler = typeof mod.default === 'function' ? mod.default : null
  moduleCache.set(relPath, handler)
  return handler
}

function setQuery(req, extra) {
  Object.defineProperty(req, 'query', { value: { ...req.query, ...extra }, writable: true, configurable: true })
}

async function runApi(req, res, relPath, name) {
  res.setHeader('X-Robots-Tag', 'noindex')
  if (name !== 'availability') res.setHeader('Cache-Control', 'no-store')
  try {
    const handler = await loadHandler(relPath)
    if (!handler) return res.status(404).json({ error: 'Not found' })
    if (!RAW_BODY_ROUTES.has(name)) await runParsers(req, res)
    await handler(req, res)
  } catch (err) {
    console.error(`[api:${name}]`, err)
    if (!res.headersSent) res.status(500).json({ error: 'internal' })
  }
}

app.all('/api/reservations/:id', (req, res) => {
  setQuery(req, { id: req.params.id })
  return runApi(req, res, join('reservations', '[id].js'), 'reservations-id')
})

app.all('/api/:name', (req, res) => {
  const { name } = req.params
  // Los archivos con "_" son módulos internos: nunca expuestos (igual que en Vercel).
  if (!/^[a-z0-9-]+$/.test(name)) return res.status(404).json({ error: 'Not found' })
  if (ADMIN_ACTIONS[name]) {
    setQuery(req, { action: ADMIN_ACTIONS[name] })
    return runApi(req, res, 'admin.js', 'admin')
  }
  return runApi(req, res, `${name}.js`, name)
})

app.all('/api/*splat', (req, res) => res.status(404).json({ error: 'Not found' }))

// --- Markdown para agentes (Accept: text/markdown) --------------------------
// Equivale a middleware.js en Vercel. No hace falta una lista de rutas: sirve el
// .md si el build lo generó, así que nunca puede desincronizarse del prerender.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  // Vary en toda página: la misma URL puede responder HTML o Markdown y ningún
  // CDN debe servirle a un navegador lo que cacheó para un agente.
  if (!req.path.startsWith('/api/')) res.setHeader('Vary', 'Accept')
  if (!wantsMarkdown(req.headers.accept)) return next()

  const clean = req.path.replace(/\/+$/, '')
  const candidate = clean ? resolve(DIST, '.' + clean + '.md') : join(DIST, 'index.md')
  if (!candidate.startsWith(DIST + sep) || !existsSync(candidate)) return next()

  res.type('text/markdown; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400')
  return res.sendFile(candidate)
})

// --- Estáticos -------------------------------------------------------------------
const WEEK = 'public, max-age=604800, stale-while-revalidate=86400'
app.use(express.static(DIST, {
  redirect: false,
  // El MCP Server Card vive en /.well-known/: sin esto Express no sirve rutas
  // que empiezan con punto.
  dotfiles: 'allow',
  setHeaders(res, filePath) {
    const rel = filePath.slice(DIST.length).replaceAll('\\', '/')
    if (rel.startsWith('/assets/')) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    else if (rel.startsWith('/img/') || /\.(jpg|jpeg|png|webp|avif|svg|ico|woff2)$/i.test(rel)) res.setHeader('Cache-Control', WEEK)
  },
}))

// --- SPA fallback (+ páginas pre-renderizadas dist/<ruta>/index.html) ----------
app.use((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(404).end()
  if (/^\/admin(\/|$)/.test(req.path)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
    res.setHeader('Cache-Control', 'no-store')
  }
  const clean = req.path.replace(/\/+$/, '')
  if (!clean) return res.sendFile(join(DIST, 'index.html'))

  // Sólo las rutas que el prerender generó existen de verdad. Cualquier otra
  // devuelve 404: para un agente, un 200 significa "esta página existe".
  const candidate = resolve(DIST, '.' + clean, 'index.html')
  if (candidate.startsWith(DIST + sep) && existsSync(candidate)) return res.sendFile(candidate)

  res.setHeader('Cache-Control', 'no-store')
  return res.status(404).sendFile(join(DIST, '404.html'))
})

// --- Crons -------------------------------------------------------------------
// LiteSpeed mata el proceso tras 5 minutos sin tráfico ("lsnode: no request in
// 300 seconds, exit"), así que un setInterval no alcanza: el proceso casi nunca
// está vivo a las 11:00 UTC exactas. Dos cambios:
//   1. "Catch-up": en vez de exigir el minuto justo, se corre si ya pasó la hora
//      de hoy y todavía no se ejecutó. El primer request después de esa hora lo
//      dispara.
//   2. El registro de ejecución va a disco, no a memoria. Antes era un Map, así
//      que un reinicio dentro del mismo minuto podía mandar los recordatorios
//      dos veces al mismo cliente.
const CRONS = [
  { path: '/api/cron-daily', hourUtc: 11, minuteUtc: 0 },
  { path: '/api/keep-alive', hourUtc: 9, minuteUtc: 0 },
]
const CRON_STATE = join(__dirname, '.cron-state.json')

function readCronState() {
  try {
    return JSON.parse(readFileSync(CRON_STATE, 'utf8'))
  } catch {
    return {}
  }
}

function writeCronState(state) {
  try {
    writeFileSync(CRON_STATE, JSON.stringify(state))
  } catch (err) {
    console.error('[cron] no se pudo guardar el estado:', err?.message || err)
  }
}

let cronRunning = false

async function tickCrons() {
  if (cronRunning) return
  const now = new Date()
  const day = now.toISOString().slice(0, 10)
  const minutesNow = now.getUTCHours() * 60 + now.getUTCMinutes()
  const state = readCronState()

  for (const c of CRONS) {
    if (minutesNow < c.hourUtc * 60 + c.minuteUtc) continue // todavía no es la hora
    if (state[c.path] === day) continue                      // ya corrió hoy

    // Se marca ANTES de ejecutar: si el proceso muere a mitad, preferimos
    // saltear una corrida antes que repetir mails a clientes.
    state[c.path] = day
    writeCronState(state)

    cronRunning = true
    try {
      const resp = await fetch(`http://127.0.0.1:${PORT}${c.path}`, {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
        signal: AbortSignal.timeout(120000),
      })
      console.log(`[cron] ${c.path} → ${resp.status}`)
    } catch (err) {
      console.error(`[cron] ${c.path} falló:`, err?.message || err)
    } finally {
      cronRunning = false
    }
  }
}

function startCrons() {
  if (process.env.DISABLE_INTERNAL_CRON === '1') return console.log('[cron] scheduler interno desactivado')
  if (!process.env.CRON_SECRET) return console.warn('[cron] falta CRON_SECRET: crons desactivados')
  // Al arrancar se revisa enseguida: el proceso puede haber estado muerto
  // justo a la hora programada.
  setTimeout(() => { tickCrons().catch(err => console.error('[cron]', err)) }, 5000).unref()
  setInterval(() => { tickCrons().catch(err => console.error('[cron]', err)) }, 60000).unref()
}

app.listen(PORT, () => {
  console.log(`Espacio Auditorium escuchando en :${PORT}`)
  startCrons()
})

ensureBuild()
  .then(() => { ready = true })
  .catch(err => console.error('[build] falló:', err?.stack || err))
