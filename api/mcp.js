/**
 * POST /api/mcp — servidor MCP (Model Context Protocol) de solo lectura.
 *
 * Expone al ecosistema de agentes lo que un cliente necesita para decidir si el
 * espacio le sirve: disponibilidad real de fechas, cotización con las reglas de
 * negocio vigentes e información del venue.
 *
 * Deliberadamente NO expone escrituras: no se puede reservar ni pagar desde acá.
 * La reserva pasa siempre por el flujo web con seña por Mercado Pago.
 *
 * Transporte: JSON-RPC 2.0 sobre HTTP POST (Streamable HTTP, sin sesión).
 * El server card que lo anuncia vive en /.well-known/mcp/server-card.json.
 */
import { handleOptions, error, safeError, cors } from './_utils.js'
import { getBlockedMap, serializeBlocked, todayLocal, addDaysIso } from './_availability.js'
import { isIsoDate } from './_validate.js'
import { PRICES, TIME_SLOTS, LIMITS, CANCELLATION_POLICY, calculatePrice } from '../src/lib/pricing.js'

const PROTOCOL_VERSION = '2025-06-18'
const SERVER_NAME = 'espacio-auditorium'
const SERVER_VERSION = '1.0.0'
const MAX_RANGE_DAYS = 365

const VENUE = {
  name: 'Espacio Auditorium',
  description: 'Auditorio boutique para eventos de hasta 36 personas en Recoleta, Buenos Aires. El precio incluye el piso completo con sus tres salas.',
  address: 'Marcelo T. de Alvear 2153, 2° Piso, Recoleta, CABA (C1122), Argentina',
  neighborhood: 'Recoleta, Ciudad Autónoma de Buenos Aires',
  country: 'AR',
  howToArrive: 'Frente a la Facultad de Odontología de la UBA, a dos cuadras de Facultad de Medicina. Subte Línea D (Pueyrredón o Facultad de Medicina). Colectivos por Av. Santa Fe y Av. Pueyrredón. Estacionamiento pago a metros (no propio).',
  openingHours: 'Lunes a domingo, 8:00 a 22:00 hs',
  timezone: 'America/Argentina/Buenos_Aires',
  maxCapacity: 36,
  website: 'https://www.espacioauditorium.com.ar/',
  bookingUrl: 'https://www.espacioauditorium.com.ar/cotizar',
  whatsapp: '+54 9 11 3825-5877',
  email: 'espacioauditorium@gmail.com',
  rooms: [
    { name: 'Sala Gaudi', capacity: 36, layout: 'auditorio', equipment: ['proyector HDMI', 'rotafolio'] },
    { name: 'Sala Pollock', capacity: 12, layout: 'reunión', equipment: ['TV 42" HDMI'] },
    { name: 'Sala Miró', capacity: 15, layout: 'workshop', equipment: ['TV 42" HDMI', 'rotafolio'] },
  ],
  included: ['Las 3 salas por un único precio', 'WiFi 100MB', 'Aire acondicionado', 'Un solo evento por día (exclusividad)'],
  catering: 'No ofrecemos catering propio. Se permite el ingreso de catering externo.',
  cancellationPolicy: CANCELLATION_POLICY,
}

const TOOLS = [
  {
    name: 'check_availability',
    title: 'Consultar disponibilidad',
    description: 'Devuelve qué fechas están ocupadas en un rango. Para cada fecha indica si el turno mañana (8:00–13:00) y/o tarde-noche (14:00–22:00) está tomado. Una fecha que no aparece en la lista está completamente libre.',
    inputSchema: {
      type: 'object',
      properties: {
        from: { type: 'string', description: 'Fecha de inicio en formato YYYY-MM-DD. Por defecto, hoy.' },
        to: { type: 'string', description: `Fecha de fin en formato YYYY-MM-DD. Máximo ${MAX_RANGE_DAYS} días desde "from".` },
      },
    },
  },
  {
    name: 'quote_price',
    title: 'Cotizar un evento',
    description: 'Calcula el precio total de una reserva con las reglas vigentes: media jornada o jornada completa, horas adicionales, descuento por varios días, IVA y seña. Devuelve el desglose completo en pesos argentinos.',
    inputSchema: {
      type: 'object',
      properties: {
        durationType: { type: 'string', enum: ['half_day', 'full_day'], description: 'half_day = 4 horas; full_day = 8 horas.' },
        days: { type: 'integer', minimum: 1, maximum: LIMITS.maxDays, description: `Cantidad de días. ${PRICES.MULTI_DAY_THRESHOLD} o más aplican descuento automático.` },
        additionalHours: { type: 'integer', minimum: 0, maximum: LIMITS.maxAdditionalHours, description: 'Horas extra por día, además de la jornada contratada.' },
      },
      required: ['durationType'],
    },
  },
  {
    name: 'get_venue_info',
    title: 'Información del espacio',
    description: 'Devuelve los datos del venue: dirección, cómo llegar, salas y capacidades, equipamiento incluido, horarios, política de cancelación y canales de contacto.',
    inputSchema: { type: 'object', properties: {} },
  },
]

// --- Implementación de las tools -------------------------------------------

async function checkAvailability(args) {
  const today = todayLocal()
  let from = typeof args.from === 'string' && isIsoDate(args.from) ? args.from : today
  let to = typeof args.to === 'string' && isIsoDate(args.to) ? args.to : addDaysIso(today, 90)
  if (from < today) from = today
  if (to < from) to = from
  if (to > addDaysIso(from, MAX_RANGE_DAYS)) to = addDaysIso(from, MAX_RANGE_DAYS)

  const { map, calendarOk } = await getBlockedMap({ from, to })
  if (!calendarOk) {
    return {
      isError: true,
      content: [{ type: 'text', text: 'El calendario no está disponible en este momento. Reintentá en unos minutos o consultá por WhatsApp al +54 9 11 3825-5877.' }],
    }
  }

  const blocked = serializeBlocked(map)
  const payload = {
    from,
    to,
    timezone: VENUE.timezone,
    note: 'Las fechas que no figuran en "blocked" están completamente libres. Una fecha con morning:true y afternoon:true está ocupada todo el día.',
    blocked,
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
  }
}

function quotePrice(args) {
  const durationType = args.durationType === 'full_day' ? 'full_day' : 'half_day'
  const days = clampInt(args.days, 1, LIMITS.maxDays, 1)
  const additionalHours = clampInt(args.additionalHours, 0, LIMITS.maxAdditionalHours, 0)

  const breakdown = calculatePrice({ durationType, days, additionalHours })
  const payload = {
    currency: 'ARS',
    durationType,
    durationLabel: durationType === 'full_day' ? 'Jornada completa (8 hs)' : 'Media jornada (4 hs)',
    days,
    additionalHours,
    ...breakdown,
    depositNote: `Para confirmar la reserva se abona una seña del ${Math.round(PRICES.DEPOSIT_RATE * 100)}% por Mercado Pago. El saldo se paga hasta 5 días antes del evento.`,
    cancellationPolicy: CANCELLATION_POLICY,
    bookingUrl: VENUE.bookingUrl,
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
  }
}

function getVenueInfo() {
  const payload = {
    ...VENUE,
    pricing: {
      currency: 'ARS',
      taxIncluded: false,
      ivaRate: PRICES.IVA_RATE,
      halfDay: PRICES.HALF_DAY,
      fullDay: PRICES.FULL_DAY,
      extraHour: PRICES.EXTRA_HOUR,
      multiDayDiscount: PRICES.DISCOUNT_MULTI_DAY,
      multiDayThreshold: PRICES.MULTI_DAY_THRESHOLD,
      depositRate: PRICES.DEPOSIT_RATE,
      note: 'Precios sin IVA. Usá quote_price para el total con impuestos, descuentos y seña.',
    },
    timeSlots: TIME_SLOTS,
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
  }
}

function clampInt(value, min, max, fallback) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(n)))
}

// --- JSON-RPC ---------------------------------------------------------------

const rpcError = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } })
const rpcResult = (id, result) => ({ jsonrpc: '2.0', id, result })

async function handleRpc(message) {
  const { id, method, params = {} } = message

  switch (method) {
    case 'initialize':
      return rpcResult(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVER_NAME, version: SERVER_VERSION, title: VENUE.name },
        instructions: 'Servidor de solo lectura de Espacio Auditorium (Recoleta, Buenos Aires). Usá check_availability para ver fechas libres, quote_price para cotizar y get_venue_info para los datos del espacio. No se puede reservar desde acá: la reserva se confirma en ' + VENUE.bookingUrl + ' con una seña del 30%.',
      })

    case 'ping':
      return rpcResult(id, {})

    case 'tools/list':
      return rpcResult(id, { tools: TOOLS })

    case 'tools/call': {
      const name = params.name
      const args = params.arguments && typeof params.arguments === 'object' ? params.arguments : {}
      const impl = { check_availability: checkAvailability, quote_price: quotePrice, get_venue_info: getVenueInfo }[name]
      if (!impl) return rpcError(id, -32602, `Tool desconocida: ${name}`)

      // Un fallo de la tool (Calendar caído, falta de credenciales) se devuelve
      // como resultado con isError, no como excepción: si se escapara, la
      // respuesta dejaría de ser JSON-RPC válido y rompería al cliente MCP.
      try {
        return rpcResult(id, await impl(args))
      } catch (err) {
        console.error(`[mcp] tool ${name} falló:`, err)
        return rpcResult(id, {
          isError: true,
          content: [{
            type: 'text',
            text: `La herramienta "${name}" no está disponible en este momento. Reintentá en unos minutos o escribinos por WhatsApp al ${VENUE.whatsapp}.`,
          }],
        })
      }
    }

    default:
      return rpcError(id, -32601, `Método no soportado: ${method}`)
  }
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return

  if (req.method === 'GET') {
    // Descubrimiento: un agente que hace GET recibe la descripción del servidor.
    cors(res)
    res.setHeader('Cache-Control', 'public, s-maxage=3600')
    return res.status(200).json({
      name: SERVER_NAME,
      version: SERVER_VERSION,
      protocolVersion: PROTOCOL_VERSION,
      transport: 'streamable-http',
      description: VENUE.description,
      tools: TOOLS.map(t => ({ name: t.name, description: t.description })),
      serverCard: 'https://www.espacioauditorium.com.ar/.well-known/mcp/server-card.json',
    })
  }

  if (req.method !== 'POST') return error(res, 'Method not allowed', 405)

  try {
    let body = req.body
    if (typeof body === 'string') body = JSON.parse(body)
    if (!body || typeof body !== 'object') return error(res, 'Body JSON inválido', 400)

    cors(res)
    res.setHeader('Cache-Control', 'no-store')

    // Batch
    if (Array.isArray(body)) {
      const responses = []
      for (const msg of body) {
        if (msg?.id === undefined) continue // notificación: sin respuesta
        responses.push(await handleRpc(msg))
      }
      return responses.length ? res.status(200).json(responses) : res.status(202).end()
    }

    // Notificación suelta (p. ej. notifications/initialized): se acepta sin cuerpo.
    if (body.id === undefined) return res.status(202).end()

    return res.status(200).json(await handleRpc(body))
  } catch (err) {
    return safeError(res, 'mcp', err, 'No se pudo procesar la solicitud MCP.')
  }
}
