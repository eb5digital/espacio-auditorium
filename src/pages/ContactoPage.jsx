import { Helmet } from 'react-helmet-async'
import Layout from '../components/Layout'

const EMAIL = 'espacioauditorium@gmail.com'
const WHATSAPP_DISPLAY = '+54 9 11 3825-5877'
const WHATSAPP_URL = 'https://wa.me/5491138255877?text=Hola%2C%20quiero%20info%20sobre%20el%20espacio'
const MAPS_URL = 'https://maps.app.goo.gl/5yXfCeKArFk4hwYv8'
const INSTAGRAM_URL = 'https://www.instagram.com/espacioauditoriumeventos/'

const h2 = { fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 400, margin: '40px 0 12px' }
const p = { fontSize: 15, lineHeight: 1.75, marginBottom: 12 }
const ul = { fontSize: 15, lineHeight: 1.75, margin: '0 0 12px 20px' }
const dtStyle = { fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)', fontWeight: 500, marginBottom: 4 }
const ddStyle = { fontSize: 16, lineHeight: 1.6, margin: '0 0 24px' }

const CONTACT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Espacio Auditorium',
  description: 'Auditorio boutique para eventos de hasta 36 personas en Recoleta, CABA.',
  url: 'https://www.espacioauditorium.com.ar/',
  email: EMAIL,
  telephone: '+5491138255877',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Marcelo T. de Alvear 2153, 2° Piso',
    addressLocality: 'Recoleta',
    addressRegion: 'Ciudad Autónoma de Buenos Aires',
    postalCode: 'C1122',
    addressCountry: 'AR',
  },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '08:00',
    closes: '22:00',
  },
  sameAs: [INSTAGRAM_URL],
}

export default function ContactoPage() {
  return (
    <Layout>
      <Helmet>
        <title>Contacto — Dirección, WhatsApp y Horarios | Espacio Auditorium</title>
        <meta name="description" content="Contactá a Espacio Auditorium: Marcelo T. de Alvear 2153, Recoleta, CABA. WhatsApp +54 9 11 3825-5877, email y horarios de lunes a domingo de 8 a 22 hs." />
        <link rel="canonical" href="https://www.espacioauditorium.com.ar/contacto" />
        <script type="application/ld+json">{JSON.stringify(CONTACT_SCHEMA)}</script>
      </Helmet>

      <section style={{ maxWidth: 820, margin: '0 auto', padding: '100px 24px 80px' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(34px, 4vw, 48px)', fontWeight: 400, marginBottom: 8 }}>
          Contacto
        </h1>
        <p style={{ ...p, opacity: 0.7, marginBottom: 40 }}>
          Respondemos por WhatsApp en el día. Si querés precio y disponibilidad al instante, usá el cotizador online.
        </p>

        <dl style={{ margin: 0 }}>
          <dt style={dtStyle}>WhatsApp</dt>
          <dd style={ddStyle}>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY}</a>
            <br />
            <span style={{ fontSize: 14, opacity: 0.7 }}>El canal más rápido. Primera atención automatizada, derivación a una persona cuando lo pedís.</span>
          </dd>

          <dt style={dtStyle}>Email</dt>
          <dd style={ddStyle}>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </dd>

          <dt style={dtStyle}>Dirección</dt>
          <dd style={ddStyle}>
            Marcelo T. de Alvear 2153, 2° Piso<br />
            Recoleta, Ciudad Autónoma de Buenos Aires (C1122)<br />
            Argentina
            <br />
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">Ver en Google Maps</a>
          </dd>

          <dt style={dtStyle}>Horarios</dt>
          <dd style={ddStyle}>
            Lunes a domingo, de 8:00 a 22:00 hs.
          </dd>

          <dt style={dtStyle}>Instagram</dt>
          <dd style={ddStyle}>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">@espacioauditoriumeventos</a>
          </dd>
        </dl>

        <h2 style={h2}>Cómo llegar</h2>
        <p style={p}>
          Estamos frente a la Facultad de Odontología de la UBA, a dos cuadras de la Facultad de Medicina,
          en pleno Recoleta.
        </p>
        <ul style={ul}>
          <li><strong>Subte:</strong> Línea D, estaciones Pueyrredón o Facultad de Medicina.</li>
          <li><strong>Colectivos:</strong> múltiples líneas por Av. Santa Fe y Av. Pueyrredón.</li>
          <li><strong>Estacionamiento:</strong> no tenemos cochera propia, pero hay varias a metros del edificio.</li>
        </ul>

        <h2 style={h2}>Consultas sobre reservas</h2>
        <p style={p}>
          Para ver precio y disponibilidad sin esperar respuesta, entrá al{' '}
          <a href="/cotizar">cotizador online</a>: elegís fecha, duración y horario, y ves el total al instante.
          La reserva se confirma con el 30% de seña por Mercado Pago.
        </p>
        <p style={p}>
          Las condiciones de pago, cancelación y reprogramación están detalladas en los{' '}
          <a href="/terminos">términos y condiciones</a>.
        </p>
      </section>
    </Layout>
  )
}
