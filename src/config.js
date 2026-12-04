import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Локально переменные можно положить в .env (Node >= 20.12 читает его сам).
if (existsSync('.env') && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile('.env');
}

const env = process.env;
const list = (value) => (value || '').split(',').map((s) => s.trim()).filter(Boolean);

// На Render адрес сервиса приходит в RENDER_EXTERNAL_URL автоматически.
const publicUrl = (env.PUBLIC_URL || env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
const botToken = (env.BOT_TOKEN || '').trim();

export const config = {
  port: Number(env.PORT) || 3000,
  publicUrl,
  botToken,
  botUsername: (env.BOT_USERNAME || '').replace(/^@/, '').trim(),
  // Короткое имя Mini App из BotFather (/newapp) — даёт прямую ссылку t.me/<bot>/<name>.
  miniAppShortName: (env.MINI_APP_SHORT_NAME || '').trim(),
  // Чат (группа или личка), куда бот присылает заказы.
  adminChatId: (env.ADMIN_CHAT_ID || '').trim(),
  // Telegram ID сотрудников, которым доступны админ-команды в личке с ботом.
  adminIds: list(env.ADMIN_IDS).map(Number).filter(Number.isFinite),
  botMode: env.BOT_MODE || (publicUrl.startsWith('https://') ? 'webhook' : 'polling'),
  webhookSecret:
    env.WEBHOOK_SECRET ||
    (botToken ? createHash('sha256').update(`webhook:${botToken}`).digest('hex').slice(0, 40) : ''),
  // Заказы с сайта (без Telegram) — с обязательным телефоном.
  allowWebOrders: env.ALLOW_WEB_ORDERS !== 'false',
  // Только для разработки: принимать заказы без бота и просто писать их в лог.
  ordersDryRun: env.ORDERS_DRY_RUN === 'true',
  dataDir: env.DATA_DIR || './storage',
  // Сколько живёт подпись Telegram initData.
  initDataMaxAge: Number(env.INIT_DATA_MAX_AGE) || 24 * 60 * 60,
};

export const webAppUrl = () => (config.publicUrl.startsWith('https://') ? `${config.publicUrl}/app/` : '');
