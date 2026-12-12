import { Helmet } from 'react-helmet-async'
import Layout from '../components/Layout'
import { PRICES, TIME_SLOTS, LIMITS } from '../lib/pricing'

const EMAIL = 'espacioauditorium@gmail.com'
const UPDATED = '12 de diciembre de 2026'

// Los importes salen de src/lib/pricing.js (única fuente de verdad) para que
// esta página no quede desactualizada cuando cambien los precios.
const fmt = n => n.toLocaleString('es-AR')
const IVA_PCT = Math.round(PRICES.IVA_RATE * 100)
const DEPOSIT_PCT = Math.round(PRICES.DEPOSIT_RATE * 100)
const BALANCE_PCT = 100 - DEPOSIT_PCT
const DISCOUNT_PCT = Math.round(PRICES.DISCOUNT_MULTI_DAY * 100)

const h2 = { fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 400, margin: '40px 0 12px' }
const p = { fontSize: 15, lineHeight: 1.75, marginBottom: 12 }
const ul = { fontSize: 15, lineHeight: 1.75, margin: '0 0 12px 20px' }

export default function TerminosPage() {
  return (
    <Layout>
      <Helmet>
        <title>Términos y Condiciones | Espacio Auditorium</title>
        <meta name="description" content="Condiciones de reserva de Espacio Auditorium: seña del 30%, pago del saldo, política de cancelación y reprogramación, horarios y uso del espacio en Recoleta, CABA." />
        <link rel="canonical" href="https://www.espacioauditorium.com.ar/terminos" />
      </Helmet>

      <section style={{ maxWidth: 820, margin: '0 auto', padding: '100px 24px 80px' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(34px, 4vw, 48px)', fontWeight: 400, marginBottom: 8 }}>
          Términos y Condiciones
        </h1>
        <p style={{ ...p, opacity: 0.7 }}>Última actualización: {UPDATED}</p>

        <h2 style={h2}>1. Quiénes somos</h2>
        <p style={p}>
          Espacio Auditorium es un auditorio para eventos ubicado en Marcelo T. de Alvear 2153, 2° piso,
          Recoleta, Ciudad Autónoma de Buenos Aires, Argentina. Estos términos regulan la contratación del
          espacio a través de este sitio web y de nuestros canales de atención.
          Contacto: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>

        <h2 style={h2}>2. Qué incluye la contratación</h2>
        <p style={p}>
          El precio es por el <strong>espacio completo</strong>, no por sala. Al reservar tenés acceso exclusivo
          a las tres salas (Gaudi, Pollock y Miró) durante todo el tiempo contratado, junto con WiFi,
          aire acondicionado y el equipamiento audiovisual de cada sala.
        </p>
        <p style={p}>
          Realizamos un solo evento por día, de modo que no compartís el piso con otro cliente.
        </p>

        <h2 style={h2}>3. Modalidades y horarios</h2>
        <ul style={ul}>
          <li><strong>Media jornada (4 hs):</strong> {TIME_SLOTS.half_day_morning.label} o {TIME_SLOTS.half_day_afternoon.label}.</li>
          <li><strong>Jornada completa (8 hs):</strong> {TIME_SLOTS.full_day.label}.</li>
          <li><strong>Horas adicionales:</strong> hasta {LIMITS.maxAdditionalHours} por día, sujetas a disponibilidad.</li>
        </ul>
        <p style={p}>
          El espacio opera de lunes a domingo de 8:00 a 22:00 hs. El horario contratado incluye el armado y
          desarmado del evento.
        </p>

        <h2 style={h2}>4. Precios</h2>
        <p style={p}>Los valores vigentes, expresados en pesos argentinos y <strong>sin IVA</strong>, son:</p>
        <ul style={ul}>
          <li>Media jornada (4 hs): ${fmt(PRICES.HALF_DAY)}</li>
          <li>Jornada completa (8 hs): ${fmt(PRICES.FULL_DAY)}</li>
          <li>Hora adicional: ${fmt(PRICES.EXTRA_HOUR)}</li>
        </ul>
        <p style={p}>
          Al total se le adiciona el IVA del {IVA_PCT}%. Las reservas de {PRICES.MULTI_DAY_THRESHOLD} días o más
          reciben un {DISCOUNT_PCT}% de descuento, que se aplica automáticamente en el cotizador.
        </p>
        <p style={p}>
          El precio final de cada reserva es el que muestra el{' '}
          <a href="/cotizar">cotizador online</a> al momento de confirmar. Podemos actualizar los valores de
          lista en cualquier momento; una reserva ya confirmada mantiene el precio pactado.
        </p>

        <h2 style={h2}>5. Reserva y forma de pago</h2>
        <ul style={ul}>
          <li>La reserva se confirma con una <strong>seña del {DEPOSIT_PCT}%</strong> del total, abonada por Mercado Pago (tarjeta, transferencia o débito).</li>
          <li>La fecha queda bloqueada recién cuando se acredita la seña. Hasta ese momento sigue disponible para otros clientes.</li>
          <li>El <strong>saldo del {BALANCE_PCT}%</strong> se abona hasta 5 días antes del evento.</li>
          <li>La confirmación se envía automáticamente por email una vez acreditado el pago.</li>
        </ul>
        <p style={p}>
          Las reservas se toman con un mínimo de {LIMITS.minDaysAhead} día de anticipación y hasta{' '}
          {LIMITS.maxMonthsAhead} meses por adelantado.
        </p>

        <h2 style={h2}>6. Cancelación y reprogramación</h2>
        <ul style={ul}>
          <li>La seña del {DEPOSIT_PCT}% <strong>no es reembolsable</strong>.</li>
          <li>La fecha puede <strong>reprogramarse sin costo</strong> avisando con al menos 7 días de anticipación, sujeta a disponibilidad.</li>
          <li>El saldo del {BALANCE_PCT}% es <strong>totalmente reembolsable</strong> si la cancelación se comunica con más de 5 días de anticipación.</li>
          <li>Si el saldo no se abona en el plazo previsto, la reserva puede quedar sin efecto y la seña se pierde.</li>
        </ul>
        <p style={p}>
          Las cancelaciones y reprogramaciones se gestionan escribiendo a{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a> o por WhatsApp.
        </p>

        <h2 style={h2}>7. Uso del espacio</h2>
        <ul style={ul}>
          <li>El cliente es responsable por los daños que él o sus asistentes causen a las instalaciones o al equipamiento.</li>
          <li>No se permite exceder la capacidad máxima de 36 personas.</li>
          <li>Se permite el ingreso de catering externo. No ofrecemos servicio de catering propio.</li>
          <li>La disposición de mesas y sillas es flexible y se coordina antes del evento.</li>
          <li>El espacio se entrega en las mismas condiciones en que fue recibido.</li>
          <li>No se permiten actividades que infrinjan la normativa vigente ni el reglamento del edificio.</li>
        </ul>

        <h2 style={h2}>8. Equipamiento</h2>
        <p style={p}>
          El equipamiento audiovisual (proyector HDMI en Sala Gaudi, TV 42&quot; en Pollock y Miró, rotafolios)
          está incluido y se entrega en funcionamiento. Ante una falla técnica imprevista haremos todo lo posible
          por resolverla o sustituir el equipo; nuestra responsabilidad se limita al importe abonado por la reserva.
        </p>

        <h2 style={h2}>9. Facturación</h2>
        <p style={p}>
          Emitimos factura por el total del servicio. Los datos fiscales se solicitan al momento de la reserva o
          pueden enviarse luego a <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>

        <h2 style={h2}>10. Datos personales</h2>
        <p style={p}>
          El tratamiento de los datos personales que nos compartís se rige por nuestra{' '}
          <a href="/privacidad">Política de Privacidad</a>, conforme a la Ley 25.326 de Protección de Datos Personales.
        </p>

        <h2 style={h2}>11. Ley aplicable</h2>
        <p style={p}>
          Estos términos se rigen por las leyes de la República Argentina. Ante cualquier controversia, las partes
          se someten a los tribunales ordinarios de la Ciudad Autónoma de Buenos Aires.
        </p>

        <h2 style={h2}>12. Cambios</h2>
        <p style={p}>
          Podemos actualizar estos términos. La versión vigente es siempre la publicada en esta página, con su
          fecha de actualización. Las reservas confirmadas se rigen por los términos vigentes al momento de la reserva.
        </p>
      </section>
    </Layout>
  )
}
