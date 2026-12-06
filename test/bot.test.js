import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dataDir = mkdtempSync(join(tmpdir(), 'roots-bot-'));
process.env.BOT_TOKEN = '123456:TEST-token';
process.env.ADMIN_CHAT_ID = '-1001';
process.env.PUBLIC_URL = 'https://roots.example';
process.env.DATA_DIR = dataDir;

const { createBot } = await import('../src/bot.js');
const { buildOrder } = await import('../src/orders.js');
const { Store } = await import('../src/store.js');

after(() => rmSync(dataDir, { recursive: true, force: true }));

const store = new Store(dataDir);
const service = createBot({
  store,
  botInfo: { id: 1, is_bot: true, first_name: 'roots', username: 'roots_test_bot', can_join_groups: true, can_read_all_group_messages: false, supports_inline_queries: false },
});

// Вместо Telegram API — запись вызовов.
const calls = [];
let messageId = 500;
let failPhoto = false;
service.bot.api.config.use(async (prev, method, payload) => {
  calls.push({ method, payload });
  if (failPhoto && method === 'sendPhoto') return { ok: false, error_code: 400, description: 'Bad Request: wrong file identifier' };
  const result =
    method === 'sendMessage'
      ? { message_id: ++messageId, date: 0, chat: { id: Number(payload.chat_id), type: 'private' }, text: payload.text }
      : true;
  return { ok: true, result };
});

let updateId = 1;
const callbackUpdate = (data, { chatId = -1001, fromId = 9, text, entities } = {}) => ({
  update_id: updateId++,
  callback_query: {
    id: String(updateId),
    from: { id: fromId, is_bot: false, first_name: 'Повар' },
    chat_instance: '1',
    data,
    message: { message_id: 501, date: 0, chat: { id: chatId, type: 'supergroup', title: 'Кухня' }, text, entities },
  },
});

test('/start присылает постер roots с приветствием и кнопкой Mini App', async () => {
  calls.length = 0;
  await service.bot.handleUpdate({
    update_id: updateId++,
    message: {
      message_id: 1,
      date: 0,
      chat: { id: 77, type: 'private', first_name: 'Азиз' },
      from: { id: 77, is_bot: false, first_name: 'Азиз', language_code: 'uz' },
      text: '/start',
      entities: [{ type: 'bot_command', offset: 0, length: 6 }],
    },
  });
  const msg = calls.find((c) => c.method === 'sendPhoto');
  assert.match(msg.payload.photo, /^https:\/\/roots\.example\/img\/poster\.jpg\?v=[0-9a-f]{10}$/);
  assert.match(msg.payload.caption, /Assalomu alaykum, Азиз/);
  assert.match(msg.payload.caption, /murojaat qiling: @AvenueDigital$/);
  assert.equal(msg.payload.reply_markup.inline_keyboard[0][0].web_app.url, 'https://roots.example/app/');
  assert.equal(msg.payload.reply_markup.inline_keyboard[0][0].style, 'success');
});

test('/start без постера (Telegram не взял фото) присылает тот же текст сообщением', async () => {
  calls.length = 0;
  failPhoto = true;
  await service.bot.handleUpdate({
    update_id: updateId++,
    message: {
      message_id: 2,
      date: 0,
      chat: { id: 78, type: 'private', first_name: 'Лола' },
      from: { id: 78, is_bot: false, first_name: 'Лола', language_code: 'ru' },
      text: '/start',
      entities: [{ type: 'bot_command', offset: 0, length: 6 }],
    },
  });
  failPhoto = false;
  const msg = calls.find((c) => c.method === 'sendMessage');
  assert.match(msg.payload.text, /^Ассаламу алейкум, Лола!/);
  assert.match(msg.payload.text, /обращайтесь: @AvenueDigital$/);
  assert.equal(msg.payload.reply_markup.inline_keyboard[0][0].style, 'success');
});

test('новый заказ: сообщение в чат бара и подтверждение клиенту', async () => {
  calls.length = 0;
  const order = store.createOrder(
    buildOrder(
      { mode: 'delivery', address: 'ул. Навои, 5', phone: '+998901234567', location: { lat: 40.84, lng: 69.6 }, items: [{ id: 'strawberry-matcha', qty: 1 }] },
      { tgUser: { id: 77, first_name: 'Азиз' } },
    ),
  );
  await service.notifyNewOrder(order);

  const [admin, location, customer] = calls;
  assert.equal(admin.method, 'sendMessage');
  assert.equal(admin.payload.chat_id, '-1001');
  assert.equal(admin.payload.parse_mode, 'HTML');
  assert.deepEqual(
    admin.payload.reply_markup.inline_keyboard[0].map((b) => b.text),
    ['✅ Принять', '❌ Отменить'],
  );
  assert.deepEqual(
    admin.payload.reply_markup.inline_keyboard[0].map((b) => b.style),
    ['success', 'danger'],
  );
  assert.equal(location.method, 'sendLocation');
  assert.equal(customer.payload.chat_id, 77);
  assert.match(customer.payload.text, new RegExp(`Заказ №${order.no} получен`));
  assert.equal(store.getOrder(order.no).adminMessage.messageId, messageId - 1);
});

test('кнопка статуса меняет последнюю строку и уведомляет клиента', async () => {
  const order = store.state.orders.at(-1);
  const text = `🆕 Заказ №${order.no} · 🚗 Доставка\n\n1 × Клубничная матча\n\nСтатус: 🆕 Новый`;
  const entities = [{ type: 'bold', offset: 0, length: 14 }];
  calls.length = 0;

  await service.bot.handleUpdate(callbackUpdate(`s:a:${order.no}:77:d:r`, { text, entities }));

  const edit = calls.find((c) => c.method === 'editMessageText');
  assert.equal(edit.payload.text.split('\n').at(-1), 'Статус: ✅ Принят, готовится · Повар');
  assert.deepEqual(edit.payload.entities[0], entities[0]);
  assert.deepEqual(
    edit.payload.reply_markup.inline_keyboard[0].map((b) => b.text),
    ['🚗 Передан курьеру', '❌ Отменить'],
  );
  assert.deepEqual(
    edit.payload.reply_markup.inline_keyboard[0].map((b) => b.style),
    [undefined, 'danger'],
  );
  const notify = calls.find((c) => c.method === 'sendMessage');
  assert.equal(notify.payload.chat_id, '77');
  assert.match(notify.payload.text, /принят и уже готовится\. Примерно 3–5 мин/);
  assert.equal(store.getOrder(order.no).status, 'accepted');

  // Повторное нажатие той же кнопки ничего не меняет.
  calls.length = 0;
  await service.bot.handleUpdate(callbackUpdate(`s:a:${order.no}:77:d:r`, { text, entities }));
  assert.equal(calls.filter((c) => c.method === 'sendMessage').length, 0);
});

test('чужой чат не может менять статусы', async () => {
  calls.length = 0;
  await service.bot.handleUpdate(callbackUpdate('s:c:101:77:h:r', { chatId: 555, fromId: 555, text: 'x' }));
  const answer = calls.find((c) => c.method === 'answerCallbackQuery');
  assert.equal(answer.payload.text, 'Нет доступа');
  assert.equal(calls.some((c) => c.method === 'editMessageText'), false);
});

test('стоп-лист переключается кнопкой', async () => {
  calls.length = 0;
  await service.bot.handleUpdate(callbackUpdate('sl:americano', { text: 'Стоп-лист' }));
  assert.deepEqual(store.stopList, ['americano']);
  const markup = calls.find((c) => c.method === 'editMessageReplyMarkup').payload.reply_markup;
  assert.ok(markup.inline_keyboard.some((row) => row[0].text === '⛔ Айс-американо'));
  await service.bot.handleUpdate(callbackUpdate('sl:americano', { text: 'Стоп-лист' }));
  assert.deepEqual(store.stopList, []);
});

const groupCommand = (chatId, text = '/id') => ({
  update_id: updateId++,
  message: {
    message_id: 900 + updateId,
    date: 0,
    chat: { id: chatId, type: 'supergroup', title: 'Бар' },
    from: { id: 9, is_bot: false, first_name: 'Бармен' },
    text,
    entities: [{ type: 'bot_command', offset: 0, length: text.length }],
  },
});

test('/id в группе заказов подтверждает, что заказы приходят сюда', async () => {
  calls.length = 0;
  await service.bot.handleUpdate(groupCommand(-1001));
  const msg = calls.find((c) => c.method === 'sendMessage');
  assert.match(msg.payload.text, /ID этой группы: <code>-1001<\/code>/);
  assert.match(msg.payload.text, /✅ Заказы приходят сюда\./);
});

test('/id в другой группе подсказывает, что вписать в ADMIN_CHAT_ID', async () => {
  calls.length = 0;
  await service.bot.handleUpdate(groupCommand(-1002));
  const msg = calls.find((c) => c.method === 'sendMessage');
  assert.match(msg.payload.text, /ID этой группы: <code>-1002<\/code>/);
  assert.match(msg.payload.text, /ADMIN_CHAT_ID/);
  assert.match(msg.payload.text, /Ваш личный ID: <code>9<\/code>/);
});

test('бота добавили в группу — он сам присылает её ID', async () => {
  calls.length = 0;
  await service.bot.handleUpdate({
    update_id: updateId++,
    my_chat_member: {
      chat: { id: -1003, type: 'supergroup', title: 'Новый бар' },
      from: { id: 9, is_bot: false, first_name: 'Бармен' },
      date: 0,
      old_chat_member: { status: 'left', user: { id: 1, is_bot: true, first_name: 'roots' } },
      new_chat_member: { status: 'member', user: { id: 1, is_bot: true, first_name: 'roots' } },
    },
  });
  const msg = calls.find((c) => c.method === 'sendMessage');
  assert.equal(msg.payload.chat_id, -1003);
  assert.match(msg.payload.text, /ID этой группы: <code>-1003<\/code>/);
});
