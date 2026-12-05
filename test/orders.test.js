import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  OrderError,
  buildOrder,
  cookingTime,
  formatAdminMessage,
  nextActions,
  parseStatusCallback,
  statusCallbackData,
} from '../src/orders.js';
import { normalizePhone } from '../src/util.js';

const base = { mode: 'takeaway', name: 'Азиз', phone: '+998 90 123 45 67', items: [{ id: 'strawberry-matcha', qty: 2 }] };
const fails = (payload, code, opts) =>
  assert.throws(() => buildOrder(payload, opts), (err) => err instanceof OrderError && err.code === code);

test('цены считаются по серверному меню, а не по данным клиента', () => {
  const order = buildOrder({ ...base, items: [{ id: 'strawberry-matcha', qty: 2, price: 1 }, { id: 'americano', qty: 1 }, { id: 'strawberry-matcha', qty: 1 }] });
  assert.deepEqual(
    order.lines.map((l) => [l.id, l.qty, l.sum]),
    [
      ['strawberry-matcha', 3, 135000],
      ['americano', 1, 25000],
    ],
  );
  assert.equal(order.total, 160000);
  assert.equal(order.customer.phone, '+998901234567');
  assert.equal(order.source, 'web');
});

test('проверяет позиции и количество', () => {
  fails({ ...base, items: [] }, 'empty_cart');
  fails({ ...base, items: [{ id: 'pizza', qty: 1 }] }, 'unknown_item');
  fails({ ...base, items: [{ id: 'strawberry-matcha', qty: 0 }] }, 'bad_qty');
  fails({ ...base, items: [{ id: 'strawberry-matcha', qty: 1.5 }] }, 'bad_qty');
  fails(base, 'item_unavailable', { stopList: ['strawberry-matcha'] });
});

test('проверяет контакты и режим', () => {
  fails({ ...base, name: '   ' }, 'name_required');
  fails({ ...base, phone: '' }, 'phone_required');
  fails({ ...base, phone: '12345' }, 'bad_phone');
  fails({ ...base, mode: 'drone' }, 'bad_mode');
  fails({ ...base, mode: 'delivery' }, 'address_required');
  fails({ ...base, time: '25:00' }, 'bad_time');
  fails({ ...base, payment: 'crypto' }, 'bad_payment');
});

test('доставка: адрес или геолокация', () => {
  const byAddress = buildOrder({ ...base, mode: 'delivery', address: 'ул. Навои, 5', landmark: 'рядом со школой' });
  assert.equal(byAddress.address, 'ул. Навои, 5');
  assert.equal(byAddress.deliveryFeeUnknown, true);
  const byGeo = buildOrder({ ...base, mode: 'delivery', location: { lat: 40.844123456, lng: 69.598 } });
  assert.deepEqual(byGeo.location, { lat: 40.844123, lng: 69.598 });
});

test('в зале из Telegram телефон не обязателен, имя берётся из профиля', () => {
  const order = buildOrder(
    { mode: 'here', table: '7', items: [{ id: 'iced-latte', qty: 1 }] },
    { tgUser: { id: 5, first_name: 'Дилноза', username: 'diln' } },
  );
  assert.equal(order.customer.name, 'Дилноза');
  assert.equal(order.customer.phone, null);
  assert.equal(order.customer.tgId, 5);
  assert.equal(order.table, '7');
  assert.equal(order.source, 'telegram');
});

test('нормализация телефонов', () => {
  assert.equal(normalizePhone('90 123 45 67'), '+998901234567');
  assert.equal(normalizePhone('+998 (90) 123-45-67'), '+998901234567');
  assert.equal(normalizePhone('998901234567'), '+998901234567');
  assert.equal(normalizePhone('+7 912 345 67 89'), '+79123456789');
  assert.equal(normalizePhone('+998 90 123'), null);
  assert.equal(normalizePhone('abc'), null);
});

test('callback_data кнопок статуса умещается в 64 байта и читается обратно', () => {
  const order = { no: 123456, mode: 'delivery', lang: 'uz', customer: { tgId: 7123456789 } };
  for (const status of ['accepted', 'ready', 'delivering', 'done', 'cancelled']) {
    const data = statusCallbackData(status, order);
    assert.ok(Buffer.byteLength(data) <= 64, data);
    assert.deepEqual(parseStatusCallback(data), { status, no: 123456, chatId: '7123456789', mode: 'delivery', lang: 'uz' });
  }
  assert.equal(parseStatusCallback(statusCallbackData('done', { ...order, customer: {} })).chatId, null);
  assert.equal(parseStatusCallback('s:x:1:0:h:r'), null);
});

test('переходы статусов зависят от режима', () => {
  assert.deepEqual(nextActions('new', 'here'), ['accepted', 'cancelled']);
  assert.deepEqual(nextActions('accepted', 'delivery'), ['delivering', 'cancelled']);
  assert.deepEqual(nextActions('accepted', 'takeaway'), ['ready', 'cancelled']);
  assert.deepEqual(nextActions('ready', 'here'), ['done']);
  assert.deepEqual(nextActions('done', 'here'), []);
});

test('сообщение для бара экранирует HTML и заканчивается статусом', () => {
  const order = { ...buildOrder({ ...base, name: '<b>Хакер</b>', comment: 'без лука & острого' }), no: 101 };
  const text = formatAdminMessage(order);
  assert.ok(text.includes('&lt;b&gt;Хакер&lt;/b&gt;'));
  assert.ok(text.includes('без лука &amp; острого'));
  assert.ok(text.includes('2 × Клубничная матча — 90'));
  assert.equal(text.split('\n').at(-1), 'Статус: 🆕 Новый');
});

test('время приготовления — по самой долгой позиции; у тортов его нет', () => {
  assert.equal(cookingTime([{ id: 'berry-cake' }, { id: 'americano' }]), '3–5');
  assert.equal(cookingTime([{ id: 'berry-cake' }]), null);
});
