import { Helmet } from 'react-helmet-async'
import Layout from '../components/Layout'
import { MATTERPORT_URL } from '../components/MatterportFacade'

// Todo el contenido de esta página sale de lo que el sitio ya afirma en otras
// secciones (salas, exclusividad, ubicación, reseñas de Google). No se inventan
// fechas de fundación, cantidad de eventos ni biografías.

const REVIEWS = [
  { author: 'Pablo González', text: 'Las salas son increíbles, espacios súper útiles, la atención que nos brindaron impecable. Todo súper limpio y acorde. Volveremos a elegir el espacio para más eventos.' },
  { author: 'Mati Du', text: 'El espacio está impecable. De los mejores auditorios de CABA. La atención de Sebastián y equipo, 10 puntos. Gracias por todo.' },
  { author: 'Santiago Rodríguez', text: 'Excelente espacio para dar conferencias, muy nuevo y lindo todo. La atención para cerrar la fecha como también para el evento fue muy buena.' },
]

const PRINCIPLES = [
  {
    title: 'Un único evento por día',
    desc: 'No superponemos clientes. El día que reservás, el piso completo es tuyo: sin ruido de fondo, sin compartir espacios comunes, sin interrupciones de otro grupo.',
  },
  {
    title: 'Un precio por todo el espacio',
    desc: 'No cobramos por sala. El valor incluye las tres salas durante todo el tiempo contratado, con WiFi, aire acondicionado y el equipamiento audiovisual de cada una.',
  },
  {
    title: 'Reservar sin llamadas',
    desc: 'El cotizador muestra el precio al instante y la fecha se bloquea con el 30% de seña por Mercado Pago. No hay que esperar un presupuesto ni coordinar una llamada para saber cuánto sale.',
  },
  {
    title: 'Verlo antes de decidir',
    desc: 'El recorrido virtual 360° está abierto para cualquiera, sin registro. Preferimos que conozcas cada rincón del espacio antes de reservar.',
  },
]

const ROOMS = [
  { name: 'Sala Gaudi', capacity: '36 personas', desc: 'Formato auditorio con butacas, proyector HDMI y rotafolio. Es la sala principal: conferencias, charlas, streamings y grabaciones.' },
  { name: 'Sala Pollock', capacity: '12 personas', desc: 'TV 42" HDMI. Pensada para reuniones de equipo, mesas de trabajo y capacitaciones chicas.' },
  { name: 'Sala Miró', capacity: '15 personas', desc: 'TV 42" HDMI y rotafolio. Ideal para workshops, mesas redondas y trabajo en grupos.' },
]

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  mainEntity: {
    '@type': 'LocalBusiness',
    name: 'Espacio Auditorium',
    description: 'Auditorio boutique para eventos de hasta 36 personas en Recoleta, Buenos Aires. El precio incluye el piso completo con sus tres salas y se realiza un único evento por día.',
    url: 'https://www.espacioauditorium.com.ar/',
    email: 'espacioauditorium@gmail.com',
    telephone: '+5491138255877',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Marcelo T. de Alvear 2153, 2° Piso',
      addressLocality: 'Recoleta',
      addressRegion: 'Ciudad Autónoma de Buenos Aires',
      postalCode: 'C1122',
      addressCountry: 'AR',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '5.0',
      bestRating: '5',
      reviewCount: REVIEWS.length,
    },
  },
}

const h2 = { fontFamily: 'var(--font-serif)', fontSize: 28, fontWeight: 400, margin: '48px 0 16px' }
const p = { fontSize: 16, lineHeight: 1.8, marginBottom: 16, color: '#444', fontWeight: 300 }

export default function NosotrosPage() {
  return (
    <Layout>
      <Helmet>
        <title>Quiénes Somos — Auditorio Boutique en Recoleta | Espacio Auditorium</title>
        <meta name="description" content="Espacio Auditorium es un auditorio boutique en Recoleta, CABA: tres salas por un único precio, un solo evento por día y reserva online sin llamadas. 5.0 en Google." />
        <link rel="canonical" href="https://www.espacioauditorium.com.ar/nosotros" />
        <meta property="og:title" content="Quiénes Somos | Espacio Auditorium" />
        <meta property="og:description" content="Auditorio boutique en Recoleta, CABA: tres salas por un único precio, un solo evento por día y reserva online sin llamadas." />
        <meta property="og:url" content="https://www.espacioauditorium.com.ar/nosotros" />
        <script type="application/ld+json">{JSON.stringify(SCHEMA)}</script>
      </Helmet>

      <section style={{ maxWidth: 820, margin: '0 auto', padding: '100px 24px 40px' }}>
        <span className="section-tag">Quiénes somos</span>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(34px, 4.5vw, 52px)', fontWeight: 400, lineHeight: 1.15, marginBottom: 24 }}>
          Un auditorio boutique<br />
          <em style={{ fontStyle: 'italic', color: 'var(--gold)' }}>en el corazón de Recoleta.</em>
        </h1>

        <p style={{ ...p, fontSize: 18 }}>
          Espacio Auditorium es un piso completo de tres salas en Marcelo T. de Alvear 2153, Recoleta,
          preparado para eventos profesionales de hasta 36 personas. Conferencias, capacitaciones, workshops,
          lanzamientos, grabaciones y streamings en vivo.
        </p>
        <p style={p}>
          No somos un salón grande que se subdivide ni un centro de convenciones. Somos un espacio chico y
          cuidado, pensado para que un evento de 15, 20 o 36 personas se sienta como corresponde: íntimo,
          profesional y sin la sensación de estar perdido en un lugar demasiado grande.
        </p>

        <h2 style={h2}>Cómo trabajamos</h2>
        <div style={{ display: 'grid', gap: 2, marginTop: 24 }}>
          {PRINCIPLES.map((item, i) => (
            <div key={item.title} style={{ padding: '28px 0', borderTop: i === 0 ? '1px solid var(--gray-light)' : 'none', borderBottom: '1px solid var(--gray-light)' }}>
              <h3 style={{ fontSize: 17, fontWeight: 500, color: 'var(--black)', marginBottom: 8 }}>{item.title}</h3>
              <p style={{ fontSize: 15, color: '#666', fontWeight: 300, lineHeight: 1.75, margin: 0 }}>{item.desc}</p>
            </div>
          ))}
        </div>

        <h2 style={h2}>El espacio</h2>
        <p style={p}>
          Tres salas con personalidad propia, todas incluidas en la misma reserva. Se usan juntas o por
          separado, y la disposición del mobiliario se arma según lo que necesite cada evento.
        </p>
        <div style={{ display: 'grid', gap: 16, marginTop: 24 }}>
          {ROOMS.map(room => (
            <div key={room.name} style={{ background: 'var(--warm-white)', padding: '24px 28px', borderRadius: 4 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 400 }}>{room.name}</strong>
                <span style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{room.capacity}</span>
              </div>
              <p style={{ fontSize: 15, color: '#666', fontWeight: 300, lineHeight: 1.7, margin: 0 }}>{room.desc}</p>
            </div>
          ))}
        </div>
        <p style={{ ...p, marginTop: 24 }}>
          Podés recorrerlas vos mismo en el{' '}
          <a href={MATTERPORT_URL} target="_blank" rel="noopener noreferrer">tour virtual 360°</a>, o ver el
          detalle de cada una en <a href="/salas">la página de salas</a>.
        </p>

        <h2 style={h2}>Dónde estamos</h2>
        <p style={p}>
          En Marcelo T. de Alvear 2153, 2° piso, frente a la Facultad de Odontología de la UBA y a dos cuadras
          de Facultad de Medicina. Se llega en subte por la Línea D (estaciones Pueyrredón o Facultad de
          Medicina) y por las múltiples líneas de colectivo que pasan por Av. Santa Fe y Av. Pueyrredón.
          Hay cocheras a metros del edificio.
        </p>
        <p style={p}>
          La ubicación no es un detalle menor: para un evento corporativo, que los asistentes lleguen fácil y
          sin perderse es parte de que salga bien. Todos los datos están en{' '}
          <a href="/contacto">la página de contacto</a>.
        </p>

        <h2 style={h2}>Lo que dicen los que ya vinieron</h2>
        <p style={p}>
          Tenemos <strong>5.0 estrellas en Google</strong>. Estas son algunas de las reseñas de clientes que
          hicieron su evento acá:
        </p>
        <div style={{ display: 'grid', gap: 16, marginTop: 24 }}>
          {REVIEWS.map(r => (
            <blockquote key={r.author} style={{ background: 'var(--black)', color: '#ccc', padding: '28px 32px', borderRadius: 4, margin: 0 }}>
              <span aria-hidden="true" style={{ color: 'var(--gold)', fontSize: 13, letterSpacing: 2, marginBottom: 14, display: 'block' }}>★★★★★</span>
              <p style={{ fontSize: 15, lineHeight: 1.75, fontWeight: 300, fontStyle: 'italic', marginBottom: 16 }}>&ldquo;{r.text}&rdquo;</p>
              <footer style={{ fontSize: 13, fontWeight: 500, color: '#888', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{r.author}</footer>
            </blockquote>
          ))}
        </div>

        <h2 style={h2}>Reservar</h2>
        <p style={p}>
          El <a href="/cotizar">cotizador online</a> te da el precio al instante según fecha, duración y
          horario. La fecha se confirma con el 30% de seña por Mercado Pago y el saldo se abona hasta 5 días
          antes del evento. Las condiciones completas están en los{' '}
          <a href="/terminos">términos y condiciones</a>.
        </p>
        <p style={p}>
          Si preferís hablar con alguien antes, escribinos por WhatsApp al{' '}
          <a href="https://wa.me/5491138255877?text=Hola%2C%20quiero%20info%20sobre%20el%20espacio" target="_blank" rel="noopener noreferrer">+54 9 11 3825-5877</a>.
        </p>
      </section>
    </Layout>
  )
}
