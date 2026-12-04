import { config } from './config.js';
import { createBot } from './bot.js';
import { createApp } from './server.js';
import { createSiteRenderer } from './site.js';
import { Store } from './store.js';

const store = new Store(config.dataDir);
const botService = createBot({ store });

/** Ссылки на бота и Mini App для сайта и для веб-версии меню. */
function links() {
  const username = botService?.username || config.botUsername;
  if (!username) return { bot: '', app: '' };
  const bot = `https://t.me/${username}`;
  const app = config.miniAppShortName ? `${bot}/${config.miniAppShortName}` : `${bot}?start=menu`;
  return { bot, app };
}

const renderSite = createSiteRenderer({ links });
const app = createApp({ store, botService, renderSite, links });

const server = app.listen(config.port, () => {
  console.log(`[server] http://localhost:${config.port}  (сайт: /, меню: /app/)`);
  if (!botService) {
    console.warn(
      config.ordersDryRun
        ? '[bot] BOT_TOKEN не задан — бот выключен, заказы пишутся только в лог (ORDERS_DRY_RUN)'
        : '[bot] BOT_TOKEN не задан — бот выключен, онлайн-заказы не принимаются',
    );
  }
  else if (!config.adminChatId) console.warn('[bot] ADMIN_CHAT_ID не задан — заказам некуда приходить');
});

if (botService) {
  botService.init().catch((err) => console.error('[bot] запуск не удался:', err.description || err.message));
}

function shutdown() {
  console.log('[server] остановка…');
  botService?.bot.isRunning() && botService.bot.stop();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
