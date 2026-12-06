import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Настройки читаются при импорте, поэтому задаём их до загрузки модулей.
const dataDir = mkdtempSync(join(tmpdir(), 'roots-test-'));
process.env.BOT_TOKEN = '123456:TEST-token';
process.env.ADMIN_CHAT_ID = '-1001';
process.env.PUBLIC_URL = '';
process.env.DATA_DIR = dataDir;

const { createApp } = await import('../src/server.js');
const { createSiteRenderer } = await import('../src/site.js');
const { Store } = await import('../src/store.js');
const { signInitData } = await import('../src/telegram-auth.js');

const sent = [];
const store = new Store(dataDir);
const links = () => ({ bot: 'https://t.me/test_bot', app: 'https://t.me/test_bot?start=menu' });
const app = createApp({
  store,
  links,
  renderSite: createSiteRenderer({ links }),
  botService: { bot: null, notifyNewOrder: async (order) => sent.push(order) },
});

let server;
let base;
before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  rmSync(dataDir, { recursive: true, force: true });
});

const post = (path, body) =>
  fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('GET /api/menu отдаёт меню, ссылки и стоп-лист', async () => {
  store.toggleStop('americano');
  const data = await (await fetch(`${base}/api/menu`)).json();
  assert.equal(data.items.length, 23);
  assert.equal(data.items.find((i) => i.id === 'americano').available, false);
  assert.equal(data.items.find((i) => i.id === 'strawberry-matcha').available, true);
  assert.equal(data.links.bot, 'https://t.me/test_bot');
  store.toggleStop('americano');
});

test('заказ с сайта: проверка, сохранение и отправка в чат', async () => {
  const res = await post('/api/orders', {
    mode: 'delivery',
    name: 'Азиз',
    phone: '90 123 45 67',
    address: 'ул. Навои, 5',
    items: [{ id: 'strawberry-matcha', qty: 2 }],
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.order.total, 90000);
  assert.match(data.order.key, /^[a-f0-9]{16}$/);
  assert.equal(sent.at(-1).no, data.order.no);
  assert.equal(sent.at(-1).source, 'web');

  const status = await (await post('/api/orders/status', { orders: [{ no: data.order.no, key: data.order.key }] })).json();
  assert.deepEqual(status.orders.map((o) => o.status), ['new']);
  const wrongKey = await (await post('/api/orders/status', { orders: [{ no: data.order.no, key: 'nope' }] })).json();
  assert.deepEqual(wrongKey.orders, []);
});

test('заказ из Telegram проверяет подпись initData', async () => {
  const initData = signInitData(
    { user: JSON.stringify({ id: 77, first_name: 'Дилноза' }), auth_date: String(Math.floor(Date.now() / 1000)) },
    process.env.BOT_TOKEN,
  );
  const ok = await post('/api/orders', { initData, mode: 'here', table: '3', items: [{ id: 'iced-latte', qty: 1 }] });
  assert.equal(ok.status, 200);
  assert.equal(sent.at(-1).customer.tgId, 77);
  assert.equal(sent.at(-1).customer.name, 'Дилноза');

  const forged = await post('/api/orders', { initData: initData.replace('77', '78'), mode: 'here', items: [{ id: 'iced-latte', qty: 1 }] });
  assert.equal(forged.status, 401);
});

test('ошибки валидации возвращают код и поле', async () => {
  const res = await post('/api/orders', { mode: 'takeaway', name: 'А', phone: '123', items: [{ id: 'strawberry-matcha', qty: 1 }] });
  assert.equal(res.status, 422);
  assert.deepEqual(await res.json(), { ok: false, error: 'bad_phone', field: 'phone' });
});

test('поле-ловушка отсекает ботов', async () => {
  const res = await post('/api/orders', { website: 'spam', mode: 'here', items: [{ id: 'strawberry-matcha', qty: 1 }] });
  assert.equal(res.status, 400);
});

test('частые заказы с одного IP ограничиваются', async () => {
  const body = { mode: 'takeaway', name: 'Тест', phone: '+998901112233', items: [{ id: 'americano', qty: 1 }] };
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await post('/api/orders', body)).status);
  assert.ok(codes.includes(429), codes.join(','));
});

test('сайт отдаётся на русском и узбекском, 404 — отдельной страницей', async () => {
  const ru = await (await fetch(`${base}/`)).text();
  assert.match(ru, /<html lang="ru"[ >]/);
  assert.match(ru, /Смузи-бар roots/);
  assert.match(ru, /application\/ld\+json/);
  const uz = await (await fetch(`${base}/uz/`)).text();
  assert.match(uz, /<html lang="uz"[ >]/);
  assert.match(uz, /roots smuzi-bari/);
  const missing = await fetch(`${base}/no-such-page`);
  assert.equal(missing.status, 404);
  const apiMissing = await fetch(`${base}/api/nothing`);
  assert.equal((await apiMissing.json()).error, 'not_found');
});

test('Mini App и статика доступны', async () => {
  const appPage = await fetch(`${base}/app/`);
  assert.equal(appPage.status, 200);
  assert.match(await appPage.text(), /telegram-web-app\.js/);
  const img = await fetch(`${base}/img/menu/strawberry-matcha.webp`);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('cache-control'), 'no-cache');
});

test('у картинок метка версии по содержимому, такие адреса кэшируются надолго', async () => {
  const data = await (await fetch(`${base}/api/menu`)).json();
  for (const item of data.items) assert.match(item.image, /^\/img\/menu\/[\w-]+\.webp\?v=[0-9a-f]{10}$/);
  assert.match(data.assets.promo, /^\/img\/promo\.webp\?v=[0-9a-f]{10}$/);

  const img = await fetch(base + data.items[0].image);
  assert.equal(img.status, 200);
  assert.match(img.headers.get('cache-control'), /immutable/);

  const site = await (await fetch(`${base}/`)).text();
  assert.ok(site.includes(data.items.find((i) => i.category === 'cakes').image));
  assert.ok(site.includes(data.assets.promo));
  assert.match(site, /\/img\/hero\.webp\?v=[0-9a-f]{10}/);

  const appPage = await (await fetch(`${base}/app/`)).text();
  assert.ok(appPage.includes(`href="${data.assets.promoSmall}"`));
});
