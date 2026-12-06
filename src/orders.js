import { itemsById, restaurant } from './data.js';
import { cleanText, escapeHtml, formatPhone, formatPrice, normalizePhone, pickLang, tr } from './util.js';

export class OrderError extends Error {
  constructor(code, field = null, extra = {}) {
    super(code);
    this.code = code;
    this.field = field;
    this.extra = extra;
  }
}

export const MODE_LABELS = {
  here: { ru: 'В зале', uz: 'Shu yerda' },
  takeaway: { ru: 'С собой', uz: 'Olib ketish' },
  delivery: { ru: 'Доставка', uz: 'Yetkazib berish' },
};
const MODE_ICONS = { here: '🍽', takeaway: '🛍', delivery: '🚗' };

export const PAYMENT_LABELS = {
  cash: { ru: 'Наличные', uz: 'Naqd pul' },
  card: { ru: 'Картой при получении', uz: 'Karta orqali (qabul qilishda)' },
};

const MAX_LINES = 30;
const MAX_QTY = 99;
const MAX_TOTAL_QTY = 200;

/**
 * Проверяет заказ от клиента и пересчитывает суммы по серверному меню.
 * Цены из браузера не используются — только id и количество.
 */
export function buildOrder(payload, { stopList = [], tgUser = null } = {}) {
  if (!payload || typeof payload !== 'object') throw new OrderError('bad_request');

  const lang = pickLang(payload.lang);
  const source = tgUser ? 'telegram' : 'web';
  const mode = payload.mode;
  if (!restaurant.orderModes.includes(mode)) throw new OrderError('bad_mode', 'mode');

  if (!Array.isArray(payload.items) || payload.items.length === 0) throw new OrderError('empty_cart');
  if (payload.items.length > MAX_LINES) throw new OrderError('too_many_items');

  const stopped = new Set(stopList);
  const quantities = new Map();
  for (const line of payload.items) {
    const id = typeof line?.id === 'string' ? line.id : '';
    const qty = Number(line?.qty);
    const item = itemsById.get(id);
    if (!item) throw new OrderError('unknown_item', null, { id });
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) throw new OrderError('bad_qty', null, { id });
    if (stopped.has(id)) throw new OrderError('item_unavailable', null, { id, name: tr(item.name, lang) });
    quantities.set(id, (quantities.get(id) || 0) + qty);
  }

  const lines = [...quantities].map(([id, qty]) => {
    const item = itemsById.get(id);
    return { id, qty, price: item.price, sum: item.price * qty };
  });
  const totalQty = lines.reduce((s, l) => s + l.qty, 0);
  if (totalQty > MAX_TOTAL_QTY) throw new OrderError('too_many_items');
  const subtotal = lines.reduce((s, l) => s + l.sum, 0);

  const tgName = tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') : '';
  const name = cleanText(payload.name, 60) || cleanText(tgName, 60);
  if (!name) throw new OrderError('name_required', 'name');

  const rawPhone = cleanText(payload.phone, 32);
  const phone = rawPhone ? normalizePhone(rawPhone) : null;
  if (rawPhone && !phone) throw new OrderError('bad_phone', 'phone');
  // В зале из Telegram можно без телефона: гость рядом, статус придёт в чат.
  const phoneRequired = !(source === 'telegram' && mode === 'here');
  if (phoneRequired && !phone) throw new OrderError('phone_required', 'phone');

  const table = mode === 'here' ? cleanText(payload.table, 10) : '';

  let address = '';
  let landmark = '';
  let location = null;
  if (mode === 'delivery') {
    address = cleanText(payload.address, 200);
    landmark = cleanText(payload.landmark, 120);
    const lat = Number(payload.location?.lat);
    const lng = Number(payload.location?.lng);
    if (payload.location && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      location = { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
    }
    if (address.length < 3 && !location) throw new OrderError('address_required', 'address');
  }

  const time = payload.time == null || payload.time === '' ? 'asap' : String(payload.time);
  if (time !== 'asap' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new OrderError('bad_time', 'time');

  const payment = payload.payment || restaurant.payments[0];
  if (!restaurant.payments.includes(payment)) throw new OrderError('bad_payment', 'payment');

  const comment = cleanText(payload.comment, 500);

  let deliveryFee = 0;
  let deliveryFeeUnknown = false;
  if (mode === 'delivery') {
    const minOrder = Number(restaurant.delivery?.minOrder) || 0;
    if (minOrder && subtotal < minOrder) throw new OrderError('min_order', null, { minOrder });
    const fee = restaurant.delivery?.fee;
    if (Number.isFinite(fee)) deliveryFee = fee;
    else deliveryFeeUnknown = true;
  }

  return {
    source,
    lang,
    mode,
    lines,
    subtotal,
    deliveryFee,
    deliveryFeeUnknown,
    total: subtotal + deliveryFee,
    customer: {
      name,
      phone,
      tgId: tgUser?.id ?? null,
      tgUsername: tgUser?.username ?? null,
    },
    table,
    address,
    landmark,
    location,
    time,
    payment,
    comment,
  };
}

/** Самое долгое время приготовления среди позиций заказа: «15–20». */
export function cookingTime(lines) {
  let best = null;
  let bestMax = -1;
  for (const line of lines) {
    const time = itemsById.get(line.id)?.time;
    const max = Math.max(...String(time || '').split(/[^\d]+/).filter(Boolean).map(Number));
    if (Number.isFinite(max) && max > bestMax) {
      bestMax = max;
      best = time;
    }
  }
  return best;
}

// ---------- Статусы ----------

export const STATUSES = {
  new: { code: 'n', label: '🆕 Новый' },
  accepted: { code: 'a', label: '✅ Принят, готовится' },
  ready: { code: 'r', label: '🥤 Готов' },
  delivering: { code: 'd', label: '🚗 У курьера' },
  done: { code: 'f', label: '🏁 Завершён' },
  cancelled: { code: 'c', label: '❌ Отменён' },
};
export const STATUS_BY_CODE = Object.fromEntries(Object.entries(STATUSES).map(([k, v]) => [v.code, k]));
export const MODE_CODES = { here: 'h', takeaway: 't', delivery: 'd' };
export const MODE_BY_CODE = { h: 'here', t: 'takeaway', d: 'delivery' };

const ACTION_LABELS = {
  accepted: '✅ Принять',
  ready: '🥤 Готов',
  delivering: '🚗 Передан курьеру',
  done: '🏁 Завершить',
  cancelled: '❌ Отменить',
};

/** Какие кнопки показать сотруднику для текущего статуса. */
export function nextActions(status, mode) {
  switch (status) {
    case 'new':
      return ['accepted', 'cancelled'];
    case 'accepted':
      return [mode === 'delivery' ? 'delivering' : 'ready', 'cancelled'];
    case 'ready':
    case 'delivering':
      return ['done'];
    default:
      return [];
  }
}

export const actionLabel = (status) => ACTION_LABELS[status];

/** Цвет кнопки по стилям Bot API: «Принять» зелёная, «Отменить» красная, остальные — обычные. */
const ACTION_STYLES = { accepted: 'success', cancelled: 'danger' };
export const actionStyle = (status) => ACTION_STYLES[status];

/**
 * callback_data кнопки статуса. Всё нужное лежит в самой кнопке,
 * поэтому кнопки работают даже после перезапуска сервера.
 * Формат: s:<статус>:<номер>:<chatId клиента или 0>:<режим>:<язык>
 */
export function statusCallbackData(status, order) {
  const data = [
    's',
    STATUSES[status].code,
    order.no,
    order.customer?.tgId || 0,
    MODE_CODES[order.mode],
    order.lang === 'uz' ? 'u' : 'r',
  ].join(':');
  if (Buffer.byteLength(data) > 64) throw new Error('callback_data too long');
  return data;
}

export function parseStatusCallback(data) {
  const m = /^s:([nardfc]):(\d{1,9}):(-?\d{1,20}):([htd]):([ru])$/.exec(data || '');
  if (!m) return null;
  return {
    status: STATUS_BY_CODE[m[1]],
    no: Number(m[2]),
    chatId: m[3] === '0' ? null : m[3],
    mode: MODE_BY_CODE[m[4]],
    lang: m[5] === 'u' ? 'uz' : 'ru',
  };
}

// ---------- Тексты ----------

const lineText = (line, lang) => `${line.qty} × ${tr(itemsById.get(line.id)?.name, lang)} — ${formatPrice(line.sum, lang)}`;

export function statusLine(status) {
  return `Статус: ${STATUSES[status]?.label || status}`;
}

/** Сообщение в чат бара (HTML). Последняя строка — статус, её меняют кнопки. */
export function formatAdminMessage(order) {
  const e = escapeHtml;
  const out = [];
  out.push(`<b>🆕 Заказ №${order.no}</b> · ${MODE_ICONS[order.mode]} ${e(MODE_LABELS[order.mode].ru)}`);
  out.push('');
  for (const line of order.lines) out.push(e(lineText(line, 'ru')));
  out.push('');
  if (order.mode === 'delivery') {
    out.push(`Сумма: ${formatPrice(order.subtotal)}`);
    out.push(order.deliveryFeeUnknown ? 'Доставка: уточнить у клиента' : `Доставка: ${formatPrice(order.deliveryFee)}`);
  }
  out.push(`<b>Итого: ${formatPrice(order.total)}</b>`);
  out.push(`💳 ${e(PAYMENT_LABELS[order.payment]?.ru || order.payment)}`);
  out.push(`⏰ ${order.time === 'asap' ? 'Как можно скорее' : `К ${order.time}`}`);
  out.push('');

  const c = order.customer;
  const who = c.tgId ? `<a href="tg://user?id=${c.tgId}">${e(c.name)}</a>` : e(c.name);
  out.push(`👤 ${who}${c.tgUsername ? ` (@${e(c.tgUsername)})` : ''}`);
  if (c.phone) out.push(`📞 ${e(formatPhone(c.phone))}`);
  if (order.mode === 'here' && order.table) out.push(`🍽 Стол: ${e(order.table)}`);
  if (order.mode === 'delivery') {
    if (order.address) out.push(`📍 ${e(order.address)}`);
    if (order.landmark) out.push(`🧭 Ориентир: ${e(order.landmark)}`);
    if (order.location) {
      const { lat, lng } = order.location;
      out.push(
        `🗺 <a href="https://yandex.uz/maps/?pt=${lng},${lat}&amp;z=17&amp;l=map">Яндекс Карты</a> · ` +
          `<a href="https://maps.google.com/?q=${lat},${lng}">Google Maps</a>`,
      );
    }
  }
  if (order.comment) out.push(`💬 ${e(order.comment)}`);
  out.push(`Источник: ${order.source === 'telegram' ? 'Telegram' : 'сайт'} · язык: ${order.lang.toUpperCase()}`);
  out.push('');
  out.push(statusLine('new'));
  return out.join('\n');
}

const CUSTOMER_TEXT = {
  received: {
    ru: (o) =>
      [
        `Спасибо! Заказ №${o.no} получен 🥤`,
        '',
        ...o.lines.map((l) => lineText(l, 'ru')),
        '',
        `Итого: ${formatPrice(o.total, 'ru')}${o.deliveryFeeUnknown ? ' + доставка' : ''}`,
        `${MODE_ICONS[o.mode]} ${MODE_LABELS[o.mode].ru}`,
        '',
        'Как только бар подтвердит заказ, пришлём сообщение сюда.',
      ].join('\n'),
    uz: (o) =>
      [
        `Rahmat! №${o.no} buyurtma qabul qilindi 🥤`,
        '',
        ...o.lines.map((l) => lineText(l, 'uz')),
        '',
        `Jami: ${formatPrice(o.total, 'uz')}${o.deliveryFeeUnknown ? ' + yetkazib berish' : ''}`,
        `${MODE_ICONS[o.mode]} ${MODE_LABELS[o.mode].uz}`,
        '',
        'Bar buyurtmani tasdiqlashi bilan shu yerga xabar yuboramiz.',
      ].join('\n'),
  },
  accepted: {
    ru: (o) => `✅ Заказ №${o.no} принят и уже готовится.${o.time ? ` Примерно ${o.time} мин.` : ''}`,
    uz: (o) => `✅ №${o.no} buyurtma qabul qilindi va tayyorlanmoqda.${o.time ? ` Taxminan ${o.time} daqiqa.` : ''}`,
  },
  ready: {
    ru: (o) =>
      o.mode === 'here' ? `🥤 Заказ №${o.no} готов — уже несём к вашему столу.` : `🥤 Заказ №${o.no} готов! Можно забирать.`,
    uz: (o) =>
      o.mode === 'here'
        ? `🥤 №${o.no} buyurtma tayyor — stolingizga olib kelyapmiz.`
        : `🥤 №${o.no} buyurtma tayyor! Olib ketishingiz mumkin.`,
  },
  delivering: {
    ru: (o) => `🚗 Заказ №${o.no} передан курьеру и уже в пути.`,
    uz: (o) => `🚗 №${o.no} buyurtma kuryerga topshirildi va yo'lda.`,
  },
  done: {
    ru: () => 'Спасибо за заказ! Приятного аппетита 🥤',
    uz: () => 'Buyurtma uchun rahmat! Yoqimli ishtaha 🥤',
  },
  cancelled: {
    ru: (o) => `❌ Заказ №${o.no} отменён.${o.phone ? ` Если есть вопросы — позвоните нам: ${formatPhone(o.phone)}.` : ''}`,
    uz: (o) => `❌ №${o.no} buyurtma bekor qilindi.${o.phone ? ` Savollar bo'lsa, qo'ng'iroq qiling: ${formatPhone(o.phone)}.` : ''}`,
  },
};

export function customerText(kind, lang, data) {
  const t = CUSTOMER_TEXT[kind];
  if (!t) return null;
  return (t[lang] || t.ru)(data);
}
