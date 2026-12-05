import express from 'express';
import { webhookCallback } from 'grammy';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assetUrl } from './assets.js';
import { config } from './config.js';
import { publicMenu } from './data.js';
import { OrderError, buildOrder, formatAdminMessage } from './orders.js';
import { createRateLimiter } from './rate-limit.js';
import { validateInitData } from './telegram-auth.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const TEN_MINUTES = 10 * 60 * 1000;

export function createApp({ store, botService = null, renderSite, links }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // ---------- Telegram webhook ----------
  if (botService && config.botMode === 'webhook') {
    app.post(
      `/tg/${config.webhookSecret}`,
      express.json({ limit: '1mb' }),
      webhookCallback(botService.bot, 'express', { secretToken: config.webhookSecret }),
    );
  }

  app.get('/healthz', (req, res) => res.json({ ok: true }));

  // ---------- API ----------
  app.get('/api/menu', (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.json({ ...publicMenu(store.stopList), links: links() });
  });

  const allowTelegram = createRateLimiter({ limit: 10, windowMs: TEN_MINUTES });
  const allowWeb = createRateLimiter({ limit: 5, windowMs: TEN_MINUTES });

  app.post('/api/orders', express.json({ limit: '32kb' }), async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    // Скрытое поле-ловушка для ботов: люди его не видят и не заполняют.
    if (body.website) return res.status(400).json({ ok: false, error: 'bad_request' });

    let tgUser = null;
    if (body.initData) {
      const auth = validateInitData(body.initData, config.botToken, { maxAgeSec: config.initDataMaxAge });
      if (!auth?.user) return res.status(401).json({ ok: false, error: 'auth_failed' });
      tgUser = auth.user;
    } else if (!config.allowWebOrders) {
      return res.status(403).json({ ok: false, error: 'web_orders_disabled' });
    }

    const allowed = tgUser ? allowTelegram(`tg:${tgUser.id}`) : allowWeb(`ip:${req.ip}`);
    if (!allowed) return res.status(429).json({ ok: false, error: 'rate_limited' });

    let order;
    try {
      order = buildOrder(body, { stopList: store.stopList, tgUser });
    } catch (err) {
      if (err instanceof OrderError) {
        return res.status(422).json({ ok: false, error: err.code, field: err.field, ...err.extra });
      }
      throw err;
    }

    const canNotify = Boolean(botService && config.adminChatId);
    if (!canNotify && !config.ordersDryRun) {
      console.error('[orders] заказ не принят: не настроены BOT_TOKEN / ADMIN_CHAT_ID');
      return res.status(503).json({ ok: false, error: 'orders_unavailable' });
    }

    const saved = store.createOrder(order);
    if (canNotify) {
      try {
        await botService.notifyNewOrder(saved);
      } catch (err) {
        console.error(`[orders] №${saved.no} не доставлен в чат бара:`, err.description || err.message);
        store.setStatus(saved.no, 'cancelled');
        return res.status(502).json({ ok: false, error: 'notify_failed' });
      }
    } else {
      console.log(`[orders] DRY RUN\n${formatAdminMessage(saved)}\n`);
    }

    res.json({
      ok: true,
      order: { no: saved.no, key: saved.key, total: saved.total, status: saved.status, createdAt: saved.createdAt },
    });
  });

  app.post('/api/orders/status', express.json({ limit: '8kb' }), (req, res) => {
    const list = Array.isArray(req.body?.orders) ? req.body.orders : [];
    const requests = list.map((o) => ({ no: Number(o?.no), key: o?.key }));
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, orders: store.statuses(requests) });
  });

  // ---------- Сайт ----------
  const sendSite = (lang) => (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.type('html').send(renderSite(lang));
  };
  app.get('/', sendSite('ru'));
  app.get(['/uz', '/uz/'], sendSite('uz'));

  app.get('/robots.txt', (req, res) => {
    const lines = ['User-agent: *', 'Allow: /', 'Disallow: /api/'];
    if (config.publicUrl) lines.push(`Sitemap: ${config.publicUrl}/sitemap.xml`);
    res.type('text/plain').send(`${lines.join('\n')}\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = config.publicUrl || `${req.protocol}://${req.get('host')}`;
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        `  <url><loc>${base}/</loc></url>\n  <url><loc>${base}/uz/</loc></url>\n</urlset>\n`,
    );
  });

  // Страница Mini App: подставляем адреса постера акции с меткой версии, чтобы preload совпал с картинкой в меню.
  app.get(['/app/', '/app/index.html'], async (req, res) => {
    const html = await readFile(join(publicDir, 'app', 'index.html'), 'utf8');
    res.set('Cache-Control', 'no-cache');
    res.type('html').send(
      html
        .replaceAll('/img/promo-900.webp', assetUrl('/img/promo-900.webp'))
        .replaceAll('/img/promo.webp', assetUrl('/img/promo.webp')),
    );
  });

  app.use(
    express.static(publicDir, {
      index: ['index.html'],
      setHeaders(res, path) {
        // Файлы с меткой версии (?v=…) не меняются: новое содержимое получает новый адрес.
        if (res.req?.query?.v) res.set('Cache-Control', 'public, max-age=31536000, immutable');
        else if (/\.woff2$/.test(path)) res.set('Cache-Control', 'public, max-age=604800');
        // Остальное перепроверяется при каждом открытии, чтобы обновления сразу доходили до Telegram.
        else res.set('Cache-Control', 'no-cache');
      },
    }),
  );

  app.use((req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ ok: false, error: 'not_found' });
    res.status(404).type('html').send(renderSite('ru', { notFound: true }));
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error('[server]', err);
    if (err.type === 'entity.parse.failed') return res.status(400).json({ ok: false, error: 'bad_request' });
    res.status(500).json({ ok: false, error: 'server_error' });
  });

  return app;
}
