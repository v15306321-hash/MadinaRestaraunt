import { Bot, InlineKeyboard } from 'grammy';
import { assetUrl } from './assets.js';
import { config, webAppUrl } from './config.js';
import { menu, restaurant } from './data.js';
import {
  STATUSES,
  actionLabel,
  actionStyle,
  cookingTime,
  customerText,
  formatAdminMessage,
  nextActions,
  parseStatusCallback,
  statusCallbackData,
  statusLine,
} from './orders.js';
import { escapeHtml, formatPhone, formatPrice, tr } from './util.js';

const langOf = (ctx) => ((ctx.from?.language_code || '').startsWith('uz') ? 'uz' : 'ru');

const T = {
  start: {
    ru: (name) =>
      `Ассаламу алейкум${name ? `, ${name}` : ''}! 👋\n\n` +
      'Это бот смузи-бара roots. Откройте меню, выберите смузи, матчу или торт — ' +
      'заказ сразу попадёт к бармену, а статус мы пришлём сюда.\n\n' +
      'Если хотите такого же бота, обращайтесь: @AvenueDigital',
    uz: (name) =>
      `Assalomu alaykum${name ? `, ${name}` : ''}! 👋\n\n` +
      'Bu roots smuzi-barining boti. Menyuni oching, smuzi, matcha yoki tort tanlang — ' +
      'buyurtma darhol barmenga boradi, holatini esa shu yerga yuboramiz.\n\n' +
      "Xuddi shunday bot kerak bo'lsa, murojaat qiling: @AvenueDigital",
  },
  openMenu: { ru: '🥤 Открыть меню', uz: '🥤 Menyuni ochish' },
  menuHint: {
    ru: 'Нажмите кнопку ниже, чтобы открыть меню 👇',
    uz: 'Menyuni ochish uchun quyidagi tugmani bosing 👇',
  },
  menuSoon: {
    ru: 'Меню скоро появится здесь. Пока можно заказать по телефону.',
    uz: "Menyu tez orada shu yerda paydo bo'ladi. Hozircha telefon orqali buyurtma bering.",
  },
  help: {
    ru: '/menu — открыть меню\n/contacts — адрес и телефон\n\nЗаказ оформляется прямо в меню: добавьте напитки и торты в корзину и подтвердите.',
    uz: "/menu — menyuni ochish\n/contacts — manzil va telefon\n\nBuyurtma menyuning o'zida rasmiylashtiriladi: ichimlik va tortlarni savatga qo'shing va tasdiqlang.",
  },
  contactsTitle: { ru: 'roots — смузи-бар', uz: 'roots — smuzi-bar' },
  orderInMenu: { ru: 'Заказать можно прямо в меню — /menu', uz: 'Buyurtmani menyuda berish mumkin — /menu' },
  landmark: { ru: 'Ориентир', uz: "Mo'ljal" },
};

const GROUP_TYPES = ['group', 'supergroup'];
const UPDATES = ['message', 'callback_query', 'my_chat_member'];

/** Ответ на /id: в группе — её ID для ADMIN_CHAT_ID, в личке — личный ID для ADMIN_IDS. */
export function idText(chat, from) {
  const isOrdersChat = config.adminChatId && String(chat.id) === String(config.adminChatId);
  const lines = [];
  if (GROUP_TYPES.includes(chat.type)) {
    lines.push(`ID этой группы: <code>${chat.id}</code>`);
    lines.push(
      isOrdersChat
        ? '✅ Заказы приходят сюда.'
        : 'Чтобы заказы приходили сюда, впишите это число целиком, вместе с минусом, в Render → Environment → <code>ADMIN_CHAT_ID</code> и сохраните.',
    );
    if (from) lines.push('', `Ваш личный ID: <code>${from.id}</code> — для <code>ADMIN_IDS</code> (стоп-лист и /today в личке с ботом).`);
  } else {
    lines.push(`Ваш личный ID: <code>${chat.id}</code>`);
    lines.push(
      isOrdersChat
        ? '✅ Заказы приходят сюда, в личку.'
        : 'Он подходит для <code>ADMIN_IDS</code>. Для заказов нужен ID группы бара: добавьте меня в группу и отправьте там /id.',
    );
  }
  return lines.join('\n');
}

/** Кнопка «Открыть меню» — зелёная (стиль success из Bot API). */
function menuKeyboard(lang) {
  const url = webAppUrl();
  return url ? new InlineKeyboard().webApp(T.openMenu[lang], url).success() : undefined;
}

export function contactsText(lang) {
  const r = restaurant;
  const e = escapeHtml;
  const lines = [`<b>${T.contactsTitle[lang]}</b>`];
  const address = [tr(r.city, lang), tr(r.address, lang)].filter(Boolean).join(', ');
  if (address) lines.push(`📍 ${e(address)}`);
  if (tr(r.landmark, lang)) lines.push(`🧭 ${T.landmark[lang]}: ${e(tr(r.landmark, lang))}`);
  if (tr(r.hours, lang)) lines.push(`🕒 ${e(tr(r.hours, lang))}`);
  if (r.phone) lines.push(`📞 ${e(formatPhone(r.phone))}`);
  if (r.mapUrl) lines.push(`🗺 <a href="${e(r.mapUrl)}">${lang === 'uz' ? 'Xaritada' : 'На карте'}</a>`);
  if (r.instagram) lines.push(`📷 <a href="https://instagram.com/${e(r.instagram.replace(/^@/, ''))}">Instagram</a>`);
  if (lines.length === 1) lines.push(T.orderInMenu[lang]);
  return lines.join('\n');
}

function statusKeyboard(status, order) {
  const kb = new InlineKeyboard();
  for (const action of nextActions(status, order.mode)) {
    kb.text(actionLabel(action), statusCallbackData(action, order));
    if (actionStyle(action)) kb.style(actionStyle(action));
  }
  return kb;
}

function stopListKeyboard(stopList) {
  const stopped = new Set(stopList);
  const kb = new InlineKeyboard();
  for (const item of menu.items) {
    kb.text(`${stopped.has(item.id) ? '⛔' : '✅'} ${tr(item.name, 'ru')}`, `sl:${item.id}`).row();
  }
  return kb;
}

/**
 * Создаёт бота. Без BOT_TOKEN возвращает null — сайт и Mini App
 * при этом продолжают работать (удобно для локальной разработки).
 */
export function createBot({ store, botInfo } = {}) {
  if (!config.botToken) return null;

  const bot = new Bot(config.botToken, botInfo ? { botInfo } : undefined);
  let username = config.botUsername;
  // Постер roots в приветствии. После первой отправки Telegram отдаёт file_id — дальше шлём по нему.
  let posterFileId = '';
  const posterUrl = () => (config.publicUrl.startsWith('https://') ? `${config.publicUrl}${assetUrl('/img/poster.jpg')}` : '');

  const isAdmin = (ctx) =>
    (config.adminChatId && String(ctx.chat?.id) === String(config.adminChatId)) ||
    (ctx.from && config.adminIds.includes(ctx.from.id));

  // ---------- Гости ----------

  // Приветствие: постер roots, под ним текст и зелёная кнопка меню. Не ушло фото — тот же текст без него.
  bot.command('start', async (ctx) => {
    const lang = langOf(ctx);
    const kb = menuKeyboard(lang);
    const text = T.start[lang](ctx.from?.first_name);
    const photo = posterFileId || posterUrl();
    let sent = false;
    if (photo) {
      try {
        const msg = await ctx.replyWithPhoto(photo, { caption: text, reply_markup: kb });
        posterFileId = msg?.photo?.at(-1)?.file_id || posterFileId;
        sent = true;
      } catch (err) {
        posterFileId = '';
        console.warn('[bot] постер в приветствии не отправлен:', err.description || err.message);
      }
    }
    if (!sent) await ctx.reply(text, { reply_markup: kb });
    if (!kb) await ctx.reply(T.menuSoon[lang]);
  });

  bot.command('menu', async (ctx) => {
    const lang = langOf(ctx);
    const kb = menuKeyboard(lang);
    await ctx.reply(kb ? T.menuHint[lang] : T.menuSoon[lang], { reply_markup: kb });
  });

  bot.command('contacts', (ctx) =>
    ctx.reply(contactsText(langOf(ctx)), { parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
  );

  bot.command('help', (ctx) => ctx.reply(T.help[langOf(ctx)]));

  // Узнать ID чата — нужен для ADMIN_CHAT_ID.
  // /id — подсказка, какое число вписать в ADMIN_CHAT_ID. Работает в любом чате.
  bot.command('id', (ctx) => ctx.reply(idText(ctx.chat, ctx.from), { parse_mode: 'HTML' }));

  // Бота добавили в группу — сразу пишем ID этой группы, чтобы не искать его вручную.
  bot.on('my_chat_member', async (ctx) => {
    const { chat, new_chat_member: member } = ctx.myChatMember;
    if (!GROUP_TYPES.includes(chat.type) || !['member', 'administrator'].includes(member.status)) return;
    await ctx.reply(idText(chat), { parse_mode: 'HTML' }).catch(() => {});
  });

  // ---------- Сотрудники ----------

  bot.command('stop', async (ctx) => {
    if (!isAdmin(ctx)) return;
    await ctx.reply('Стоп-лист: нажмите на блюдо, чтобы убрать его из меню или вернуть.\n✅ — в продаже, ⛔ — закончилось.', {
      reply_markup: stopListKeyboard(store.stopList),
    });
  });

  bot.callbackQuery(/^sl:(.+)$/, async (ctx) => {
    if (!isAdmin(ctx)) return ctx.answerCallbackQuery({ text: 'Нет доступа', show_alert: true });
    const id = ctx.match[1];
    const item = menu.items.find((i) => i.id === id);
    if (!item) return ctx.answerCallbackQuery();
    const stopped = store.toggleStop(id);
    await ctx.editMessageReplyMarkup({ reply_markup: stopListKeyboard(store.stopList) }).catch(() => {});
    await ctx.answerCallbackQuery({ text: `${tr(item.name, 'ru')}: ${stopped ? 'в стоп-листе' : 'снова в продаже'}` });
  });

  bot.command('today', async (ctx) => {
    if (!isAdmin(ctx)) return;
    const { count, sum } = store.todayStats();
    await ctx.reply(`Сегодня (UTC): заказов — ${count}, на сумму ${formatPrice(sum)}.`);
  });

  bot.callbackQuery(/^s:/, async (ctx) => {
    if (!isAdmin(ctx)) return ctx.answerCallbackQuery({ text: 'Нет доступа', show_alert: true });
    const p = parseStatusCallback(ctx.callbackQuery.data);
    if (!p) return ctx.answerCallbackQuery();

    const stored = store.getOrder(p.no);
    if (stored && (stored.status === p.status || ['done', 'cancelled'].includes(stored.status))) {
      return ctx.answerCallbackQuery({ text: `Заказ №${p.no}: ${STATUSES[stored.status].label}` });
    }
    store.setStatus(p.no, p.status);

    // Меняем только последнюю строку сообщения («Статус: …»), остальное не трогаем.
    const msg = ctx.callbackQuery.message;
    if (msg?.text) {
      const start = msg.text.lastIndexOf('\n') + 1;
      const who = ctx.from?.first_name ? ` · ${ctx.from.first_name}` : '';
      const line = `${statusLine(p.status)}${who}`;
      const entities = (msg.entities || []).filter((e) => e.offset + e.length <= start);
      entities.push({ type: 'bold', offset: start, length: line.length });
      const order = { no: p.no, mode: p.mode, lang: p.lang, customer: { tgId: p.chatId } };
      await ctx
        .editMessageText(msg.text.slice(0, start) + line, {
          entities,
          reply_markup: statusKeyboard(p.status, order),
          link_preview_options: { is_disabled: true },
        })
        .catch((err) => console.warn('[bot] editMessageText:', err.description || err.message));
    }

    if (p.chatId) {
      const text = customerText(p.status, p.lang, {
        no: p.no,
        mode: p.mode,
        time: stored ? cookingTime(stored.lines) : null,
        phone: restaurant.phone,
      });
      if (text) {
        await bot.api
          .sendMessage(p.chatId, text)
          .catch((err) => console.warn('[bot] клиенту не доставлено:', err.description || err.message));
      }
    }
    await ctx.answerCallbackQuery({ text: STATUSES[p.status].label });
  });

  // Контакт, отправленный из Mini App (requestContact), отдельно не обрабатываем.
  bot.on('message:contact', () => {});

  bot.on('message', async (ctx) => {
    if (ctx.chat.type !== 'private') return;
    const lang = langOf(ctx);
    const kb = menuKeyboard(lang);
    await ctx.reply(kb ? T.menuHint[lang] : T.menuSoon[lang], { reply_markup: kb });
  });

  bot.catch((err) => console.error('[bot]', err.error?.description || err.error?.message || err.message));

  // ---------- Уведомления о заказах ----------

  async function notifyNewOrder(order) {
    if (!config.adminChatId) throw new Error('ADMIN_CHAT_ID не задан');
    const msg = await bot.api.sendMessage(config.adminChatId, formatAdminMessage(order), {
      parse_mode: 'HTML',
      reply_markup: statusKeyboard('new', order),
      link_preview_options: { is_disabled: true },
    });
    store.attachMessage(order.no, msg.chat.id, msg.message_id);

    if (order.location) {
      await bot.api
        .sendLocation(config.adminChatId, order.location.lat, order.location.lng, {
          reply_parameters: { message_id: msg.message_id },
        })
        .catch(() => {});
    }

    if (order.customer.tgId) {
      await bot.api
        .sendMessage(order.customer.tgId, customerText('received', order.lang, order))
        .catch((err) => console.warn('[bot] подтверждение клиенту:', err.description || err.message));
    }
  }

  /** Проверка при запуске: находит ли Telegram чат из ADMIN_CHAT_ID. В логе — что именно не так. */
  async function checkAdminChat() {
    try {
      const chat = await bot.api.getChat(config.adminChatId);
      const name = chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ');
      console.log(`[bot] заказы приходят в чат «${name}» (${chat.type}, ${chat.id})`);
      return true;
    } catch (err) {
      const moved = err.parameters?.migrate_to_chat_id;
      console.warn(
        `[bot] ADMIN_CHAT_ID=${config.adminChatId}: ${err.description || err.message}. ` +
          (moved
            ? `Группа стала супергруппой — впишите новый ID: ${moved}`
            : `Добавьте @${username} в группу бара, отправьте там /id и впишите ID группы (число с минусом) в ADMIN_CHAT_ID.`),
      );
      return false;
    }
  }

  async function init() {
    const me = await bot.api.getMe();
    username = me.username;
    console.log(`[bot] @${username}, режим: ${config.botMode}`);

    const guestCommands = (lang) => [
      { command: 'menu', description: lang === 'uz' ? 'Menyuni ochish' : 'Открыть меню' },
      { command: 'contacts', description: lang === 'uz' ? 'Manzil va telefon' : 'Адрес и телефон' },
      { command: 'help', description: lang === 'uz' ? 'Yordam' : 'Помощь' },
    ];
    await bot.api.setMyCommands(guestCommands('ru'));
    await bot.api.setMyCommands(guestCommands('uz'), { language_code: 'uz' });
    if (config.adminChatId && (await checkAdminChat())) {
      await bot.api
        .setMyCommands(
          [
            { command: 'stop', description: 'Стоп-лист блюд' },
            { command: 'today', description: 'Заказы за сегодня' },
            { command: 'id', description: 'ID этого чата' },
          ],
          { scope: { type: 'chat', chat_id: config.adminChatId } },
        )
        .catch((err) => console.warn('[bot] команды для чата бара:', err.description || err.message));
    }

    const url = webAppUrl();
    if (url) {
      await bot.api.setChatMenuButton({ menu_button: { type: 'web_app', text: 'Меню', web_app: { url } } });
    } else {
      console.warn('[bot] PUBLIC_URL не https — кнопка Mini App не настроена');
    }

    if (config.botMode === 'webhook') {
      await bot.api.setWebhook(`${config.publicUrl}/tg/${config.webhookSecret}`, {
        secret_token: config.webhookSecret,
        allowed_updates: UPDATES,
      });
    } else {
      await bot.api.deleteWebhook();
      bot.start({ allowed_updates: UPDATES }).catch((err) => console.error('[bot] polling:', err.message));
    }
  }

  return {
    bot,
    init,
    notifyNewOrder,
    get username() {
      return username;
    },
  };
}
