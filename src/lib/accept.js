/**
 * Negociación de contenido: ¿el cliente pidió Markdown explícitamente?
 *
 * Lo comparten server.js (Hostinger) y middleware.js (Vercel) para que las dos
 * plataformas decidan igual. Los navegadores mandan text/html y el comodín,
 * nunca text/markdown, así que el tráfico normal no se ve afectado.
 */
export function wantsMarkdown(accept) {
  if (!accept) return false
  return String(accept)
    .split(',')
    .map(part => part.trim())
    .some(part => {
      const [type, ...params] = part.split(';').map(s => s.trim())
      if (type !== 'text/markdown' && type !== 'text/x-markdown') return false
      const q = params.find(p => p.startsWith('q='))
      return !q || Number(q.slice(2)) > 0
    })
}
