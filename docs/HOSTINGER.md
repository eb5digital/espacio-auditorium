# Deploy en Hostinger (Node.js Web App)

`server.js` (Express) reemplaza lo que Vercel hace con `api/` + `vercel.json`:
funciones de `api/`, rewrites, redirects, headers y los 2 crons diarios.
En Vercel este archivo se ignora, así que las dos plataformas pueden convivir durante la migración.

## Configuración en hPanel

Websites → Add Website → **Node.js web app** → GitHub `eb5digital/espacio-auditorium`.

| Campo | Valor |
|---|---|
| Framework preset | **Express** (u "Other" si no lo detecta) |
| Branch | `main` (o la rama de migración mientras se prueba) |
| Node | 24.x |
| Build command | `npm run build` |
| Start / entry file | `npm start` / `server.js` |
| Output directory | `dist` (si lo pide) |

**Variables de entorno:** las mismas que en Vercel (ver `.env.example` y `DEPLOY.md` §4).
Opcional: `DISABLE_INTERNAL_CRON=1` para apagar los crons internos (por ejemplo mientras
Vercel sigue siendo producción, para que no corran dos veces).

## Crons

`server.js` dispara internamente, en UTC, igual que `vercel.json`:
- `/api/cron-daily` 11:00 UTC (08:00 Argentina)
- `/api/keep-alive` 09:00 UTC (06:00 Argentina)

Usan `CRON_SECRET` como Bearer. Si falta, quedan desactivados (se loguea un aviso).

## Mientras dure la migración

- Producción sigue en Vercel hasta cambiar los nameservers.
- Durante las pruebas en la URL temporal de Hostinger, cargar `DISABLE_INTERNAL_CRON=1`
  para no duplicar recordatorios. Sacarlo el día del cambio de DNS y, después,
  apagar los crons en Vercel (o pausar el proyecto).
- Los webhooks de Mercado Pago y Meta apuntan a `www.espacioauditorium.com.ar`:
  no hay que cambiarlos, siguen al dominio.
