import express from 'express';
import { buildDashboard, buildLive } from './dashboard.js';
import { env } from './env.js';
import { safeEqual } from './secure.js';
import { runTick } from './tick.js';
import { handleUpdate } from './webhook.js';

export const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// The dashboard's reads. Vercel's CDN keeps each response (s-maxage), so visitors don't reach the
// function or the database. The header goes after the await: an error (Express 5 → 500) is never cached.
// The CDN keys its copies by full URL, so a query string would be a fresh MISS: redirect it to the one URL.
const canonical: express.RequestHandler = (req, res, next) => {
  if (Object.keys(req.query).length > 0) res.redirect(301, req.path);
  else next();
};

app.get('/api/dashboard', canonical, async (_req, res) => {
  const body = await buildDashboard(new Date());
  res.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600').json(body);
});

app.get('/api/live', canonical, async (_req, res) => {
  const body = await buildLive(new Date());
  res.set('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=15').json(body);
});

// Telegram sends the secret we gave setWebhook in this header; anyone else gets 401.
// If handleUpdate throws, Express 5 answers 500 and Telegram retries later.
app.post('/api/telegram/webhook', async (req, res) => {
  if (!safeEqual(req.get('x-telegram-bot-api-secret-token') ?? '', env('TELEGRAM_WEBHOOK_SECRET'))) {
    res.sendStatus(401);
    return;
  }
  await handleUpdate(req.body);
  res.sendStatus(200);
});

// cron-job.org calls this every minute. 200 with the report, errors included: a job that keeps
// failing gets disabled by cron-job.org. Only a dead database throws (Express 5 answers 500),
// because then cron-job.org's email is the only alert that can still reach us.
app.post('/api/cron/tick', async (req, res) => {
  if (!safeEqual(req.get('authorization') ?? '', `Bearer ${env('CRON_SECRET')}`)) {
    res.sendStatus(401);
    return;
  }
  res.json(await runTick());
});
