/**
 * WebMCP — expone herramientas al agente que esté corriendo dentro del navegador
 * del usuario (navigator.modelContext).
 *
 * Son las mismas tres capacidades que publica el servidor MCP en /api/mcp, pero
 * disponibles sin salir de la página: un agente que ya está en el sitio puede
 * consultar disponibilidad y cotizar sin tener que abrir una conexión aparte.
 *
 * Solo lectura: ninguna herramienta reserva ni cobra. La reserva pasa siempre por
 * el flujo web con seña por Mercado Pago.
 *
 * La API todavía es propuesta (W3C Web Machine Learning CG), así que todo esto
 * va detrás de feature detection y nunca rompe si no existe.
 */
import { PRICES, TIME_SLOTS, LIMITS, CANCELLATION_POLICY, calculatePrice } from './pricing'

const VENUE = {
  name: 'Espacio Auditorium',
  address: 'Marcelo T. de Alvear 2153, 2° Piso, Recoleta, CABA (C1122), Argentina',
  howToArrive: 'Frente a la Facultad de Odontología de la UBA, a dos cuadras de Facultad de Medicina. Subte Línea D (Pueyrredón o Facultad de Medicina). Colectivos por Av. Santa Fe y Av. Pueyrredón. Estacionamiento pago a metros (no propio).',
  openingHours: 'Lunes a domingo, 8:00 a 22:00 hs',
  maxCapacity: 36,
  whatsapp: '+54 9 11 3825-5877',
  email: 'espacioauditorium@gmail.com',
  bookingUrl: 'https://www.espacioauditorium.com.ar/cotizar',
  rooms: [
    { name: 'Sala Gaudi', capacity: 36, layout: 'auditorio', equipment: ['proyector HDMI', 'rotafolio'] },
    { name: 'Sala Pollock', capacity: 12, layout: 'reunión', equipment: ['TV 42" HDMI'] },
    { name: 'Sala Miró', capacity: 15, layout: 'workshop', equipment: ['TV 42" HDMI', 'rotafolio'] },
  ],
  included: ['Las 3 salas por un único precio', 'WiFi 100MB', 'Aire acondicionado', 'Un solo evento por día'],
  catering: 'No hay catering propio. Se permite el ingreso de catering externo.',
  cancellationPolicy: CANCELLATION_POLICY,
}

const asText = payload => ({ content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] })

function clampInt(value, min, max, fallback) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(n)))
}

const TOOLS = [
  {
    name: 'check_availability',
    description: 'Consulta qué fechas del auditorio están ocupadas en un rango. Para cada fecha indica si el turno mañana (8:00–13:00) y/o tarde-noche (14:00–22:00) está tomado. Las fechas que no aparecen están completamente libres.',
    inputSchema: {
      type: 'object',
      properties: {
        from: { type: 'string', description: 'Fecha de inicio YYYY-MM-DD. Por defecto, hoy.' },
        to: { type: 'string', description: 'Fecha de fin YYYY-MM-DD. Por defecto, 90 días después.' },
      },
    },
    async execute({ from, to } = {}) {
      const qs = new URLSearchParams()
      if (from) qs.set('from', from)
      if (to) qs.set('to', to)
      const res = await fetch(`/api/availability?${qs}`, { headers: { Accept: 'application/json' } })
      if (!res.ok) {
        return asText({
          error: 'No se pudo consultar la disponibilidad en este momento.',
          fallback: `Consultá por WhatsApp al ${VENUE.whatsapp}.`,
        })
      }
      const data = await res.json()
      return asText({
        ...data,
        note: 'Las fechas que no figuran en "blocked" están completamente libres. morning:true y afternoon:true significa día completo ocupado.',
      })
    },
  },
  {
    name: 'quote_price',
    description: 'Calcula el precio total de una reserva en Espacio Auditorium con las reglas vigentes: media jornada (4 hs) o jornada completa (8 hs), horas adicionales, descuento por varios días, IVA y seña. Devuelve el desglose en pesos argentinos.',
    inputSchema: {
      type: 'object',
      properties: {
        durationType: { type: 'string', enum: ['half_day', 'full_day'], description: 'half_day = 4 horas; full_day = 8 horas.' },
        days: { type: 'integer', description: `Cantidad de días (1 a ${LIMITS.maxDays}). Desde ${PRICES.MULTI_DAY_THRESHOLD} aplica descuento.` },
        additionalHours: { type: 'integer', description: `Horas extra por día (0 a ${LIMITS.maxAdditionalHours}).` },
      },
      required: ['durationType'],
    },
    execute({ durationType, days, additionalHours } = {}) {
      const duration = durationType === 'full_day' ? 'full_day' : 'half_day'
      const d = clampInt(days, 1, LIMITS.maxDays, 1)
      const h = clampInt(additionalHours, 0, LIMITS.maxAdditionalHours, 0)
      return asText({
        currency: 'ARS',
        durationType: duration,
        durationLabel: duration === 'full_day' ? 'Jornada completa (8 hs)' : 'Media jornada (4 hs)',
        ...calculatePrice({ durationType: duration, days: d, additionalHours: h }),
        depositNote: `Seña del ${Math.round(PRICES.DEPOSIT_RATE * 100)}% por Mercado Pago para confirmar. El saldo se paga hasta 5 días antes.`,
        cancellationPolicy: CANCELLATION_POLICY,
        bookingUrl: VENUE.bookingUrl,
      })
    },
  },
  {
    name: 'get_venue_info',
    description: 'Devuelve los datos de Espacio Auditorium: dirección, cómo llegar, salas y capacidades, equipamiento incluido, horarios, precios de lista, política de cancelación y contacto.',
    inputSchema: { type: 'object', properties: {} },
    execute() {
      return asText({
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
      })
    },
  },
]

export function registerWebMcpTools() {
  const ctx = typeof navigator !== 'undefined' ? navigator.modelContext : undefined
  if (!ctx) return

  try {
    // provideContext() registra el set completo de una vez; registerTool() va de a una.
    if (typeof ctx.provideContext === 'function') {
      ctx.provideContext({ tools: TOOLS })
      return
    }
    if (typeof ctx.registerTool === 'function') {
      for (const tool of TOOLS) ctx.registerTool(tool)
    }
  } catch {
    // Un agente que no soporte esta forma de la API no debe romper el sitio.
  }
}
