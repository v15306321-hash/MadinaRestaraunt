// roots — Telegram Mini App смузи-бара (меню, корзина, оформление заказа).
// Работает и внутри Telegram, и в обычном браузере (заказ с сайта).

const tg = window.Telegram?.WebApp;
const inTelegram = Boolean(tg?.initData);
const tgVersion = (v) => Boolean(inTelegram && tg.isVersionAtLeast?.(v));
const useTgButtons = tgVersion('6.1');

// ---------- Тексты ----------

const I18N = {
  ru: {
    restaurant: 'smoothie bar',
    all: 'Все',
    popular: 'Хиты roots',
    min: 'мин',
    add: 'Добавить',
    addName: 'Добавить «{name}»',
    less: 'Убрать одну порцию',
    more: 'Добавить ещё одну порцию',
    details: '{name} — подробнее',
    soldOut: 'Закончилось',
    added: '«{name}» в корзине',
    modes: { here: 'Здесь', takeaway: 'С собой', delivery: 'Доставка' },
    modeHint: {
      here: 'В зале — принесём к вашему столу',
      takeaway: 'Приготовим, а вы заберёте у стойки',
      delivery: 'Привезём по вашему адресу',
    },
    modeTitle: 'Как получить заказ?',
    cart: 'Корзина',
    cartEmptyTitle: 'Корзина пока пустая',
    cartEmptyText: 'Добавьте смузи или торт из меню — они появятся здесь.',
    toMenu: 'Перейти в меню',
    clear: 'Очистить',
    cartButton: 'Корзина · {total}',
    checkoutButton: 'Оформить заказ · {total}',
    submitButton: 'Подтвердить заказ · {total}',
    sending: 'Отправляем…',
    subtotal: 'Сумма',
    deliveryFee: 'Доставка',
    deliveryLater: 'уточнит оператор',
    total: 'Итого',
    checkout: 'Оформление',
    howToEat: 'Как получите заказ',
    contacts: 'Контакты',
    name: 'Имя',
    namePh: 'Как к вам обращаться',
    phone: 'Телефон',
    phoneShare: 'Взять из Telegram',
    phoneShared: 'Номер получен из Telegram',
    table: 'Номер стола',
    tablePh: 'Например, 5',
    optional: 'необязательно',
    address: 'Адрес',
    addressPh: 'Улица, дом, квартира',
    landmark: 'Ориентир',
    landmarkPh: 'Магазин, школа, остановка рядом',
    geo: 'Отправить геолокацию',
    geoAdded: 'Геолокация добавлена',
    geoFailed: 'Не удалось определить местоположение',
    time: 'Когда',
    asap: 'Как можно скорее',
    byTime: 'Ко времени',
    payment: 'Оплата',
    payments: { cash: 'Наличные', card: 'Картой' },
    comment: 'Комментарий',
    commentPh: 'Пожелания к заказу',
    honeypot: 'Не заполняйте это поле',
    successTitle: 'Заказ №{no} принят!',
    successTg: 'Бар уже видит заказ. Статус пришлём в чат с ботом.',
    successWeb: 'Бар уже видит заказ. Мы перезвоним, чтобы подтвердить его.',
    myOrders: 'Мои заказы',
    ordersEmptyTitle: 'Заказов пока нет',
    ordersEmptyText: 'Здесь появятся ваши заказы и их статусы.',
    close: 'Закрыть',
    back: 'Назад',
    search: 'Поиск',
    searchPh: 'Матча, манго, торт…',
    nothingFound: 'Ничего не нашли. Попробуйте другое слово.',
    profile: 'Профиль',
    language: 'Язык',
    yourData: 'Ваши данные',
    saved: 'Сохраняем на этом устройстве, чтобы не вводить заново.',
    restaurantInfo: 'roots — смузи-бар',
    call: 'Позвонить',
    onMap: 'Открыть на карте',
    openInTelegram: 'Заказывать в Telegram',
    site: 'Сайт roots',
    loadError: 'Не удалось загрузить меню. Проверьте интернет.',
    retry: 'Повторить',
    statuses: {
      new: 'Ждёт подтверждения',
      accepted: 'Готовится',
      ready: 'Готов',
      delivering: 'В пути',
      done: 'Выполнен',
      cancelled: 'Отменён',
    },
    errors: {
      name_required: 'Укажите имя',
      phone_required: 'Укажите телефон',
      bad_phone: 'Проверьте номер: +998 XX XXX XX XX',
      address_required: 'Укажите адрес или отправьте геолокацию',
      bad_time: 'Выберите время',
      empty_cart: 'Корзина пустая',
      item_unavailable: '«{name}» только что закончился — убрали его из корзины',
      min_order: 'Минимальная сумма для доставки — {minOrder}',
      rate_limited: 'Слишком много заказов подряд. Подождите несколько минут.',
      auth_failed: 'Сессия Telegram устарела. Закройте и снова откройте меню.',
      orders_unavailable: 'Онлайн-заказы временно не принимаются. Позвоните нам.',
      notify_failed: 'Заказ не дошёл до бара. Попробуйте ещё раз или позвоните.',
      network: 'Нет связи с сервером. Проверьте интернет и попробуйте снова.',
      default: 'Что-то пошло не так. Попробуйте ещё раз.',
    },
  },
  uz: {
    restaurant: 'smoothie bar',
    all: 'Hammasi',
    popular: 'roots xitlari',
    min: 'daq',
    add: "Qo'shish",
    addName: '«{name}»ni qo\'shish',
    less: 'Bir porsiyani olib tashlash',
    more: "Yana bir porsiya qo'shish",
    details: '{name} — batafsil',
    soldOut: 'Tugadi',
    added: '«{name}» savatda',
    modes: { here: 'Shu yerda', takeaway: 'Olib ketish', delivery: 'Yetkazish' },
    modeHint: {
      here: 'Shu yerda — stolingizga olib kelamiz',
      takeaway: 'Tayyorlaymiz, peshtaxtadan olib ketasiz',
      delivery: 'Manzilingizga yetkazib beramiz',
    },
    modeTitle: 'Buyurtmani qanday olasiz?',
    cart: 'Savat',
    cartEmptyTitle: "Savat hozircha bo'sh",
    cartEmptyText: "Menyudan smuzi yoki tort qo'shing — ular shu yerda paydo bo'ladi.",
    toMenu: "Menyuga o'tish",
    clear: 'Tozalash',
    cartButton: 'Savat · {total}',
    checkoutButton: 'Rasmiylashtirish · {total}',
    submitButton: 'Buyurtmani tasdiqlash · {total}',
    sending: 'Yuborilmoqda…',
    subtotal: 'Summa',
    deliveryFee: 'Yetkazib berish',
    deliveryLater: 'operator aytadi',
    total: 'Jami',
    checkout: 'Rasmiylashtirish',
    howToEat: 'Buyurtmani qanday olasiz',
    contacts: "Bog'lanish",
    name: 'Ism',
    namePh: 'Sizga qanday murojaat qilaylik',
    phone: 'Telefon',
    phoneShare: 'Telegramdan olish',
    phoneShared: 'Raqam Telegramdan olindi',
    table: 'Stol raqami',
    tablePh: 'Masalan, 5',
    optional: 'ixtiyoriy',
    address: 'Manzil',
    addressPh: "Ko'cha, uy, xonadon",
    landmark: "Mo'ljal",
    landmarkPh: "Yaqindagi do'kon, maktab, bekat",
    geo: 'Geolokatsiyani yuborish',
    geoAdded: "Geolokatsiya qo'shildi",
    geoFailed: 'Joylashuvni aniqlab bo‘lmadi',
    time: 'Qachon',
    asap: 'Imkon qadar tez',
    byTime: 'Vaqtga',
    payment: "To'lov",
    payments: { cash: 'Naqd', card: 'Karta' },
    comment: 'Izoh',
    commentPh: 'Buyurtma bo‘yicha istaklar',
    honeypot: "Bu maydonni to'ldirmang",
    successTitle: '№{no} buyurtma qabul qilindi!',
    successTg: "Bar buyurtmani ko'rdi. Holatini bot chatiga yuboramiz.",
    successWeb: "Bar buyurtmani ko'rdi. Tasdiqlash uchun qo'ng'iroq qilamiz.",
    myOrders: 'Buyurtmalarim',
    ordersEmptyTitle: "Hozircha buyurtmalar yo'q",
    ordersEmptyText: "Bu yerda buyurtmalaringiz va ularning holati ko'rinadi.",
    close: 'Yopish',
    back: 'Orqaga',
    search: 'Qidiruv',
    searchPh: 'Matcha, mango, tort…',
    nothingFound: "Hech narsa topilmadi. Boshqa so'z bilan urinib ko'ring.",
    profile: 'Profil',
    language: 'Til',
    yourData: "Ma'lumotlaringiz",
    saved: 'Qayta kiritmaslik uchun shu qurilmada saqlaymiz.',
    restaurantInfo: 'roots — smuzi-bar',
    call: "Qo'ng'iroq qilish",
    onMap: 'Xaritada ochish',
    openInTelegram: 'Telegramda buyurtma berish',
    site: 'roots sayti',
    loadError: "Menyuni yuklab bo'lmadi. Internetni tekshiring.",
    retry: 'Qayta urinish',
    statuses: {
      new: 'Tasdiqlash kutilmoqda',
      accepted: 'Tayyorlanmoqda',
      ready: 'Tayyor',
      delivering: "Yo'lda",
      done: 'Bajarildi',
      cancelled: 'Bekor qilindi',
    },
    errors: {
      name_required: 'Ismingizni kiriting',
      phone_required: 'Telefon raqamini kiriting',
      bad_phone: 'Raqamni tekshiring: +998 XX XXX XX XX',
      address_required: 'Manzilni kiriting yoki geolokatsiya yuboring',
      bad_time: 'Vaqtni tanlang',
      empty_cart: "Savat bo'sh",
      item_unavailable: '«{name}» hozirgina tugadi — savatdan olib tashladik',
      min_order: 'Yetkazib berish uchun minimal summa — {minOrder}',
      rate_limited: 'Juda ko‘p buyurtma. Bir necha daqiqa kuting.',
      auth_failed: 'Telegram sessiyasi eskirgan. Menyuni yopib, qayta oching.',
      orders_unavailable: 'Onlayn buyurtmalar vaqtincha qabul qilinmayapti. Bizga qo‘ng‘iroq qiling.',
      notify_failed: "Buyurtma barga yetib bormadi. Qayta urinib ko'ring yoki qo'ng'iroq qiling.",
      network: "Server bilan aloqa yo'q. Internetni tekshirib, qayta urinib ko'ring.",
      default: "Nimadir xato ketdi. Qayta urinib ko'ring.",
    },
  },
};

// ---------- Хранилище ----------

const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(`roots.${key}`);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`roots.${key}`, JSON.stringify(value));
    } catch {
      /* приватный режим — просто не сохраняем */
    }
  },
};

const tgUser = tg?.initDataUnsafe?.user;
const detectLang = () => {
  const code = tgUser?.language_code || navigator.language || '';
  return code.toLowerCase().startsWith('uz') ? 'uz' : 'ru';
};

const urlLang = new URLSearchParams(location.search).get('lang');
if (urlLang === 'ru' || urlLang === 'uz') storage.set('lang', urlLang);

const state = {
  lang: storage.get('lang', null) || detectLang(),
  data: null,
  category: 'all',
  view: 'home',
  stack: [],
  cart: storage.get('cart', {}),
  mode: storage.get('mode', 'here'),
  form: {
    name: '',
    phone: '',
    table: '',
    address: '',
    landmark: '',
    time: 'asap',
    timeValue: '',
    payment: 'cash',
    comment: '',
    ...storage.get('form', {}),
  },
  location: null,
  phoneFromTg: false,
  orders: storage.get('orders', []),
  query: '',
  sending: false,
  errors: {},
  formError: '',
  lastOrder: null,
  sheet: null,
  homeScroll: 0,
};
if (!state.form.name && tgUser) state.form.name = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ');

// ---------- Утилиты ----------

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const t = (path, vars = {}) => {
  const value = path.split('.').reduce((o, k) => o?.[k], I18N[state.lang]) ?? path.split('.').reduce((o, k) => o?.[k], I18N.ru);
  return typeof value === 'string' ? value.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : value;
};
const L = (field) => (field && typeof field === 'object' ? field[state.lang] || field.ru || '' : field || '');
const money = (n) =>
  `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${state.lang === 'uz' ? "so'm" : 'сум'}`;
const haptic = (kind = 'light') => {
  try {
    if (!tgVersion('6.1')) return;
    if (kind === 'success' || kind === 'error') tg.HapticFeedback.notificationOccurred(kind);
    else tg.HapticFeedback.impactOccurred(kind);
  } catch {
    /* старый клиент */
  }
};

const items = () => state.data?.items || [];
const itemById = (id) => items().find((i) => i.id === id);
const cartLines = () =>
  Object.entries(state.cart)
    .map(([id, qty]) => ({ item: itemById(id), qty }))
    .filter((l) => l.item && l.qty > 0);
const cartCount = () => cartLines().reduce((s, l) => s + l.qty, 0);
const cartTotal = () => cartLines().reduce((s, l) => s + l.qty * l.item.price, 0);
const deliveryFee = () => {
  const fee = state.data?.restaurant?.delivery?.fee;
  return state.mode === 'delivery' && Number.isFinite(fee) ? fee : 0;
};
const orderTotal = () => cartTotal() + deliveryFee();
const enabledModes = () => state.data?.restaurant?.orderModes || ['here', 'takeaway', 'delivery'];

const icons = {
  clock:
    '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  plus: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  minus: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  back: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check:
    '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  search:
    '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.6-3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};

function persist() {
  storage.set('cart', state.cart);
  storage.set('mode', state.mode);
  const { name, phone, table, address, landmark, payment } = state.form;
  storage.set('form', { name, phone, table, address, landmark, payment });
}

// ---------- Фрагменты разметки ----------

function actionHtml(item, big = false) {
  if (!item.available) return `<span class="off-label">${t('soldOut')}</span>`;
  const qty = state.cart[item.id] || 0;
  const name = esc(L(item.name));
  if (!qty && !big) {
    return `<button type="button" class="add-btn" data-action="add" data-id="${item.id}" aria-label="${esc(t('addName', { name: L(item.name) }))}">${icons.plus}<span aria-hidden="true">${esc(t('add'))}</span></button>`;
  }
  return `<div class="stepper" role="group" aria-label="${name}">
      <button type="button" data-action="dec" data-id="${item.id}" aria-label="${esc(t('less'))}">${icons.minus}</button>
      <output aria-live="polite">${qty}</output>
      <button type="button" data-action="inc" data-id="${item.id}" aria-label="${esc(t('more'))}">${icons.plus}</button>
    </div>`;
}

function cardHtml(item) {
  const name = L(item.name);
  return `<article class="card${item.available ? '' : ' is-off'}" data-id="${item.id}">
    <button type="button" class="card-hit" data-action="open-item" data-id="${item.id}" aria-label="${esc(t('details', { name }))}"></button>
    <div class="card-photo"><img src="${esc(item.thumb || item.image)}" alt="" loading="lazy" decoding="async" width="480" height="480"></div>
    <div class="card-body">
      <h3 class="card-title">${esc(name)}</h3>
      <p class="card-sub">${esc(L(item.ingredients) || L(item.description))}</p>
      <div class="card-foot">
        <span class="price">${money(item.price)}</span>
        <div class="card-action">${actionHtml(item)}</div>
      </div>
    </div>
  </article>`;
}

function viewHead(title) {
  const back = useTgButtons
    ? ''
    : `<button type="button" class="back-btn" data-action="back" aria-label="${esc(t('back'))}">${icons.back}</button>`;
  return `<div class="view-head">${back}<h1>${esc(title)}</h1></div>`;
}

function emptyHtml(emoji, title, text, withButton = true) {
  return `<div class="empty"><div class="emo" aria-hidden="true">${emoji}</div><h2>${esc(title)}</h2><p>${esc(text)}</p>
    ${withButton ? `<button type="button" class="btn btn-primary" data-action="nav" data-view="home">${esc(t('toMenu'))}</button>` : ''}</div>`;
}

/** Баннер акции: постер из data/restaurant.json → promo, под ним одна строка условий. */
function promoHtml() {
  const promo = state.data.restaurant?.promo;
  const src = state.data.assets?.promo;
  if (!promo || !src) return '';
  const small = state.data.assets?.promoSmall;
  const text = L(promo.text);
  return `<section class="banner-wrap" aria-label="${esc(L(promo.title))}">
      <div class="banner"><img src="${esc(src)}"${small ? ` srcset="${esc(small)} 900w, ${esc(src)} 1600w" sizes="(max-width: 560px) 100vw, 528px"` : ''} alt="${esc(L(promo.title))}" width="1600" height="671" fetchpriority="high"></div>
      ${text ? `<p class="promo-line"><strong>${esc(L(promo.title))}.</strong> ${esc(text)}</p>` : ''}
    </section>`;
}

// ---------- Экраны ----------

const views = {
  home() {
    const cats = state.data.categories;
    const visible = state.category === 'all' ? items() : items().filter((i) => i.category === state.category);
    const title = state.category === 'all' ? t('popular') : L(cats.find((c) => c.id === state.category)?.name);
    const chip = (id, emo, label) =>
      `<button type="button" class="chip" data-action="category" data-id="${id}" aria-pressed="${state.category === id}"><span class="emo" aria-hidden="true">${emo}</span>${esc(label)}</button>`;
    return `
      ${promoHtml()}
      <div class="chips" role="group" aria-label="${esc(t('popular'))}">
        ${chip('all', '🌿', t('all'))}
        ${cats.map((c) => chip(c.id, c.icon, L(c.name))).join('')}
      </div>
      <h2 class="section-title">${esc(title)}</h2>
      <div class="list">${visible.map(cardHtml).join('')}</div>`;
  },

  search() {
    return `${viewHead(t('search'))}
      <div class="search-box">${icons.search}
        <input class="input" id="search-input" type="search" inputmode="search" autocomplete="off"
          placeholder="${esc(t('searchPh'))}" aria-label="${esc(t('search'))}" value="${esc(state.query)}">
      </div>
      <div class="list" id="search-results">${searchResults()}</div>`;
  },

  cart() {
    const lines = cartLines();
    if (!lines.length) return viewHead(t('cart')) + emptyHtml('🛒', t('cartEmptyTitle'), t('cartEmptyText'));
    return `${viewHead(t('cart'))}
      <div class="panel">
        ${lines
          .map(
            ({ item, qty }) => `<div class="cart-line" data-id="${item.id}">
              <img src="${esc(item.image)}" alt="" width="64" height="64" loading="lazy">
              <div><h3>${esc(L(item.name))}</h3><span class="price">${money(item.price * qty)}</span></div>
              <div class="line-action">${actionHtml(item, true)}</div>
            </div>`,
          )
          .join('')}
        <button type="button" class="link-btn" data-action="clear-cart">${esc(t('clear'))}</button>
      </div>
      <div class="panel">
        <h2>${esc(t('howToEat'))}</h2>
        ${modeSegment()}
      </div>
      <div class="panel">${summaryHtml()}</div>`;
  },

  checkout() {
    const f = state.form;
    const e = state.errors;
    const field = (id, label, input, opt = false) =>
      `<div class="field${e[id] ? ' has-error' : ''}" data-field="${id}">
        <label for="f-${id}">${esc(label)}${opt ? ` <span class="opt">· ${esc(t('optional'))}</span>` : ''}</label>
        ${input}
        ${e[id] ? `<span class="error-text" id="err-${id}">${esc(e[id])}</span>` : ''}
      </div>`;
    const inp = (id, value, attrs = '') =>
      `<input class="input" id="f-${id}" name="${id}" value="${esc(value)}" ${attrs}${e[id] ? ` aria-invalid="true" aria-describedby="err-${id}"` : ''}>`;
    const canShare = tgVersion('6.9') && typeof tg.requestContact === 'function';
    const phoneRequired = !(inTelegram && state.mode === 'here');

    let modeFields = '';
    if (state.mode === 'here') {
      modeFields = field('table', t('table'), inp('table', f.table, `inputmode="numeric" maxlength="10" placeholder="${esc(t('tablePh'))}"`), true);
    } else if (state.mode === 'delivery') {
      modeFields =
        field('address', t('address'), inp('address', f.address, `autocomplete="street-address" maxlength="200" placeholder="${esc(t('addressPh'))}"`)) +
        field('landmark', t('landmark'), inp('landmark', f.landmark, `maxlength="120" placeholder="${esc(t('landmarkPh'))}"`), true) +
        `<div class="field">
          <button type="button" class="btn btn-ghost btn-sm" data-action="geo">📍 ${esc(t('geo'))}</button>
          ${state.location ? `<span class="ok-text">✓ ${esc(t('geoAdded'))}</span>` : ''}
        </div>`;
    } else {
      modeFields = `<div class="field"><span class="label">${esc(t('time'))}</span>
        <div class="segment">
          <button type="button" data-action="time" data-value="asap" aria-pressed="${f.time === 'asap'}">${esc(t('asap'))}</button>
          <button type="button" data-action="time" data-value="at" aria-pressed="${f.time === 'at'}">${esc(t('byTime'))}</button>
        </div></div>
        ${f.time === 'at' ? field('time', t('time'), inp('timeValue', f.timeValue, 'type="time" step="300"')) : ''}`;
    }

    return `${viewHead(t('checkout'))}
      <form id="checkout-form" novalidate>
        <div class="panel"><h2>${esc(t('howToEat'))}</h2>${modeSegment()}</div>
        <div class="panel">
          <h2>${esc(t('contacts'))}</h2>
          ${field('name', t('name'), inp('name', f.name, `autocomplete="name" maxlength="60" placeholder="${esc(t('namePh'))}"`))}
          <div class="field${e.phone ? ' has-error' : ''}" data-field="phone">
            <label for="f-phone">${esc(t('phone'))}${phoneRequired ? '' : ` <span class="opt">· ${esc(t('optional'))}</span>`}</label>
            <div class="${canShare ? 'row-2' : ''}">
              ${inp('phone', f.phone, 'type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 __ ___ __ __"')}
              ${canShare ? `<button type="button" class="btn btn-ghost btn-sm" data-action="share-phone">${esc(t('phoneShare'))}</button>` : ''}
            </div>
            ${state.phoneFromTg ? `<span class="ok-text">✓ ${esc(t('phoneShared'))}</span>` : ''}
            ${e.phone ? `<span class="error-text" id="err-phone">${esc(e.phone)}</span>` : ''}
          </div>
          ${modeFields}
        </div>
        <div class="panel">
          <div class="field"><span class="label">${esc(t('payment'))}</span>
            <div class="segment">
              ${(state.data.restaurant.payments || ['cash'])
                .map((p) => `<button type="button" data-action="payment" data-value="${p}" aria-pressed="${f.payment === p}">${esc(t(`payments.${p}`))}</button>`)
                .join('')}
            </div>
          </div>
          <div class="field">
            <label for="f-comment">${esc(t('comment'))} <span class="opt">· ${esc(t('optional'))}</span></label>
            <textarea class="input" id="f-comment" name="comment" maxlength="500" rows="3" placeholder="${esc(t('commentPh'))}">${esc(f.comment)}</textarea>
          </div>
          <div class="hp" aria-hidden="true"><label for="f-website">${esc(t('honeypot'))}</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
        </div>
        <div class="panel">${summaryHtml()}</div>
        ${state.formError ? `<p class="form-error" role="alert">${esc(state.formError)}</p>` : ''}
      </form>`;
  },

  success() {
    const o = state.lastOrder;
    return `<div class="success">
      <div class="success-icon">${icons.check.replace(/22/g, '46')}</div>
      <h1>${esc(t('successTitle', { no: o.no }))}</h1>
      <p>${esc(inTelegram ? t('successTg') : t('successWeb'))}</p>
      <p><strong>${t('total')}: ${money(o.total)}</strong></p>
      <div class="actions">
        <button type="button" class="btn btn-primary" data-action="nav" data-view="home">${esc(t('toMenu'))}</button>
        <button type="button" class="btn btn-ghost" data-action="nav" data-view="orders">${esc(t('myOrders'))}</button>
      </div>
    </div>`;
  },

  orders() {
    if (!state.orders.length) return viewHead(t('myOrders')) + emptyHtml('🧾', t('ordersEmptyTitle'), t('ordersEmptyText'));
    const fmt = new Intl.DateTimeFormat(state.lang === 'uz' ? 'uz-UZ' : 'ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    return `${viewHead(t('myOrders'))}
      ${state.orders
        .map(
          (o) => `<div class="panel order-card">
          <header><h2>№${o.no}</h2><span class="status status-${o.status}">${esc(t(`statuses.${o.status}`))}</span></header>
          <span class="when">${esc(fmt.format(new Date(o.createdAt)))} · ${esc(t(`modes.${o.mode}`))}</span>
          <span class="items">${o.lines.map((l) => `${l.qty} × ${esc(L(itemById(l.id)?.name) || l.name || l.id)}`).join(', ')}</span>
          <strong>${money(o.total)}</strong>
        </div>`,
        )
        .join('')}`;
  },

  profile() {
    const r = state.data.restaurant;
    const links = state.data.links || {};
    const address = [L(r.city), L(r.address)].filter(Boolean).join(', ');
    const lang = (code, label) =>
      `<button type="button" data-action="lang" data-value="${code}" aria-pressed="${state.lang === code}">${label}</button>`;
    return `${viewHead(t('profile'))}
      <div class="panel">
        <h2>${esc(t('language'))}</h2>
        <div class="segment">${lang('ru', 'Русский')}${lang('uz', "O'zbekcha")}</div>
      </div>
      <div class="panel">
        <h2>${esc(t('yourData'))}</h2>
        <div class="field"><label for="p-name">${esc(t('name'))}</label><input class="input" id="p-name" data-bind="name" value="${esc(state.form.name)}" autocomplete="name" maxlength="60" placeholder="${esc(t('namePh'))}"></div>
        <div class="field"><label for="p-phone">${esc(t('phone'))}</label><input class="input" id="p-phone" data-bind="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(state.form.phone)}" placeholder="+998 __ ___ __ __"></div>
        <p class="hint">${esc(t('saved'))}</p>
      </div>
      <div class="panel">
        <button type="button" class="btn btn-ghost btn-block" data-action="nav" data-view="orders">🧾 ${esc(t('myOrders'))}</button>
      </div>
      <div class="panel">
        <h2>${esc(t('restaurantInfo'))}</h2>
        <ul class="info-list">
          ${address ? `<li><span aria-hidden="true">📍</span><span>${esc(address)}${L(r.landmark) ? `<br><span class="hint">${esc(L(r.landmark))}</span>` : ''}</span></li>` : ''}
          ${L(r.hours) ? `<li><span aria-hidden="true">🕒</span><span>${esc(L(r.hours))}</span></li>` : ''}
          ${r.phone ? `<li><span aria-hidden="true">📞</span><a href="tel:${esc(r.phone)}">${esc(formatPhone(r.phone))}</a></li>` : ''}
          ${r.mapUrl ? `<li><span aria-hidden="true">🗺</span><a href="${esc(r.mapUrl)}" target="_blank" rel="noopener">${esc(t('onMap'))}</a></li>` : ''}
          ${r.instagram ? `<li><span aria-hidden="true">📷</span><a href="https://instagram.com/${esc(r.instagram.replace(/^@/, ''))}" target="_blank" rel="noopener">Instagram</a></li>` : ''}
          ${!inTelegram && links.app ? `<li><span aria-hidden="true">✈️</span><a href="${esc(links.app)}" target="_blank" rel="noopener">${esc(t('openInTelegram'))}</a></li>` : ''}
          <li><span aria-hidden="true">🌐</span><a href="/${state.lang === 'uz' ? 'uz/' : ''}" ${inTelegram ? 'target="_blank" rel="noopener"' : ''}>${esc(t('site'))}</a></li>
        </ul>
      </div>`;
  },
};

function formatPhone(p) {
  const m = /^\+?998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(String(p).replace(/\s/g, ''));
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : p;
}

function modeSegment() {
  return `<div class="segment">${enabledModes()
    .map((m) => `<button type="button" data-action="set-mode" data-value="${m}" aria-pressed="${state.mode === m}">${esc(t(`modes.${m}`))}</button>`)
    .join('')}</div>`;
}

function summaryHtml() {
  const fee = state.data.restaurant.delivery?.fee;
  const isDelivery = state.mode === 'delivery';
  return `<div class="summary">
    <div><span>${esc(t('subtotal'))}</span><span>${money(cartTotal())}</span></div>
    ${isDelivery ? `<div><span>${esc(t('deliveryFee'))}</span><span>${Number.isFinite(fee) ? money(fee) : esc(t('deliveryLater'))}</span></div>` : ''}
    <div class="total"><span>${esc(t('total'))}</span><span>${money(orderTotal())}</span></div>
  </div>`;
}

function searchResults() {
  const q = state.query.trim().toLowerCase();
  if (!q) return items().map(cardHtml).join('');
  const found = items().filter((i) =>
    [i.name?.ru, i.name?.uz, i.description?.ru, i.description?.uz].some((s) => s?.toLowerCase().includes(q)),
  );
  return found.length ? found.map(cardHtml).join('') : `<p class="empty">${esc(t('nothingFound'))}</p>`;
}

// ---------- Рендер ----------

const TAB_VIEWS = ['home', 'search', 'cart', 'profile'];

function render() {
  document.documentElement.lang = state.lang;
  $('#logo-sub').textContent = t('restaurant');
  $('#mode-label').textContent = t(`modes.${state.mode}`);
  $('#view').innerHTML = views[state.view]();
  document.querySelectorAll('.tab').forEach((tab) => {
    const active = tab.dataset.view === state.view || (state.view === 'checkout' && tab.dataset.view === 'cart');
    if (active) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  });
  updateChrome();
}

/** Всё, что зависит от корзины, но не требует перерисовки экрана. */
function updateChrome() {
  const count = cartCount();
  const badge = $('#cart-badge');
  badge.hidden = count === 0;
  if (badge.textContent !== String(count)) {
    badge.textContent = String(count);
    badge.classList.remove('bump');
    void badge.offsetWidth;
    if (count) badge.classList.add('bump');
  }
  $('#bell-dot').hidden = !state.orders.some((o) => ['new', 'accepted', 'ready', 'delivering'].includes(o.status));
  updateMainButton();
  updateBackButton();
}

function refreshCards() {
  document.querySelectorAll('.card[data-id]').forEach((card) => {
    const item = itemById(card.dataset.id);
    if (item) card.querySelector('.card-action').innerHTML = actionHtml(item);
  });
  if (state.sheet?.type === 'item') renderSheet();
  updateChrome();
}

// ---------- Главная кнопка (Telegram MainButton или своя) ----------

let mainHandler = null;
function setMainButton(text, handler, { disabled = false, progress = false } = {}) {
  mainHandler = handler;
  if (useTgButtons) {
    const mb = tg.MainButton;
    mb.setParams({ text, color: '#F28C28', text_color: '#FFFFFF', is_active: !disabled, is_visible: true });
    if (progress) mb.showProgress(false);
    else mb.hideProgress();
    return;
  }
  const cta = $('#cta');
  const btn = $('#cta-btn');
  const [label, amount] = text.split(' · ');
  btn.innerHTML = amount ? `<span>${esc(label)}</span><span>${esc(amount)}</span>` : `<span>${esc(label)}</span>`;
  btn.disabled = disabled;
  cta.hidden = false;
  document.body.classList.add('has-cta');
}
function hideMainButton() {
  mainHandler = null;
  if (useTgButtons) {
    tg.MainButton.hideProgress();
    tg.MainButton.hide();
    return;
  }
  $('#cta').hidden = true;
  document.body.classList.remove('has-cta');
}

function updateMainButton() {
  if (!state.data || state.sheet) return hideMainButton();
  const count = cartCount();
  const total = money(orderTotal());
  if (state.view === 'checkout') {
    if (!count) return hideMainButton();
    return setMainButton(state.sending ? t('sending') : t('submitButton', { total }), submitOrder, {
      disabled: state.sending,
      progress: state.sending,
    });
  }
  if (state.view === 'cart' && count) return setMainButton(t('checkoutButton', { total }), () => go('checkout'));
  if (['home', 'search'].includes(state.view) && count) return setMainButton(t('cartButton', { total }), () => go('cart', { tab: true }));
  hideMainButton();
}

function updateBackButton() {
  if (!useTgButtons) return;
  const show = Boolean(state.sheet) || state.view !== 'home';
  if (show) tg.BackButton.show();
  else tg.BackButton.hide();
}

// ---------- Навигация ----------

function go(view, { tab = false } = {}) {
  if (view === state.view) {
    if (view === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (state.view === 'home') state.homeScroll = window.scrollY;
  if (tab || TAB_VIEWS.includes(view)) state.stack = [];
  else state.stack.push(state.view);
  state.view = view;
  state.formError = '';
  render();
  window.scrollTo(0, view === 'home' ? state.homeScroll : 0);
  if (view === 'orders') refreshOrderStatuses();
  if (view === 'search') setTimeout(() => $('#search-input')?.focus(), 50);
}

function back() {
  if (state.sheet) return closeSheet();
  if (state.stack.length) {
    const prev = state.stack.pop();
    if (state.view === 'home') state.homeScroll = window.scrollY;
    state.view = prev;
    render();
    window.scrollTo(0, prev === 'home' ? state.homeScroll : 0);
    return;
  }
  if (state.view !== 'home') go('home');
}

// ---------- Шторки ----------

function openSheet(sheet) {
  state.sheet = sheet;
  renderSheet();
  $('#sheet-backdrop').hidden = false;
  $('#sheet').hidden = false;
  document.body.classList.add('sheet-open');
  updateChrome();
  setTimeout(() => $('#sheet').querySelector('button, [href]')?.focus(), 30);
}

function closeSheet() {
  state.sheet = null;
  $('#sheet-backdrop').hidden = true;
  $('#sheet').hidden = true;
  document.body.classList.remove('sheet-open');
  updateChrome();
}

function renderSheet() {
  const sheet = $('#sheet');
  if (state.sheet?.type === 'modes') {
    const emo = { here: '🍽', takeaway: '🛍', delivery: '🚗' };
    sheet.setAttribute('aria-label', t('modeTitle'));
    sheet.innerHTML = `<h2 class="sheet-title">${esc(t('modeTitle'))}</h2>
      <div class="mode-list">${enabledModes()
        .map(
          (m) => `<button type="button" class="mode-opt" data-action="set-mode" data-value="${m}" data-close="1" aria-pressed="${state.mode === m}">
            <span class="emo" aria-hidden="true">${emo[m]}</span>
            <span><strong>${esc(t(`modes.${m}`))}</strong><span>${esc(t(`modeHint.${m}`))}</span></span>
            <span class="check">${icons.check}</span>
          </button>`,
        )
        .join('')}</div>`;
    return;
  }
  if (state.sheet?.type === 'item') {
    const item = itemById(state.sheet.id);
    if (!item) return closeSheet();
    const qty = state.cart[item.id] || 0;
    sheet.setAttribute('aria-label', L(item.name));
    sheet.innerHTML = `<div class="sheet-photo"><img src="${esc(item.image)}" alt="${esc(L(item.name))}" width="1000" height="1000"></div>
      <h2>${esc(L(item.name))}</h2>
      ${L(item.description) ? `<p class="desc">${esc(L(item.description))}</p>` : ''}
      ${L(item.benefit) ? `<p class="benefit">${esc(L(item.benefit))}</p>` : ''}
      <div class="sheet-meta"><span class="price">${money(item.price)}</span>${item.time ? `<span class="pill">${icons.clock}${esc(item.time)} ${t('min')}</span>` : ''}</div>
      ${
        !item.available
          ? `<span class="off-label">${t('soldOut')}</span>`
          : qty
            ? `<div class="sheet-buy">${actionHtml(item, true)}
                <button type="button" class="btn btn-primary" data-action="close-sheet"><span>${esc(t('close'))}</span><span>${money(item.price * qty)}</span></button></div>`
            : `<button type="button" class="btn btn-primary btn-block" data-action="add" data-id="${item.id}" style="justify-content:space-between"><span>${esc(t('add'))}</span><span>${money(item.price)}</span></button>`
      }`;
  }
}

// ---------- Корзина ----------

function changeQty(id, delta) {
  const item = itemById(id);
  if (!item || (!item.available && delta > 0)) return;
  const qty = Math.max(0, Math.min(99, (state.cart[id] || 0) + delta));
  if (qty) state.cart[id] = qty;
  else delete state.cart[id];
  persist();
  haptic(delta > 0 ? 'light' : 'soft');
  if (state.view === 'cart' || state.view === 'checkout') {
    if (state.view === 'checkout' && !cartCount()) return go('cart', { tab: true });
    render();
  } else {
    refreshCards();
  }
  if (delta > 0 && (state.cart[id] || 0) === 1 && !state.sheet) toast(t('added', { name: L(item.name) }));
}

// ---------- Оформление ----------

function formatPhoneInput(value) {
  let d = value.replace(/\D/g, '');
  if (!d) return '';
  if (!d.startsWith('998')) d = `998${d}`;
  d = d.slice(0, 12);
  let out = '+998';
  if (d.length > 3) out += ` ${d.slice(3, 5)}`;
  if (d.length > 5) out += ` ${d.slice(5, 8)}`;
  if (d.length > 8) out += ` ${d.slice(8, 10)}`;
  if (d.length > 10) out += ` ${d.slice(10, 12)}`;
  return out;
}

function validate() {
  const f = state.form;
  const errors = {};
  if (!f.name.trim()) errors.name = t('errors.name_required');
  const digits = f.phone.replace(/\D/g, '');
  const phoneRequired = !(inTelegram && state.mode === 'here');
  if (digits && digits.length !== 12) errors.phone = t('errors.bad_phone');
  else if (!digits && phoneRequired) errors.phone = t('errors.phone_required');
  if (state.mode === 'delivery' && f.address.trim().length < 3 && !state.location) errors.address = t('errors.address_required');
  if (state.mode === 'takeaway' && f.time === 'at' && !/^\d{2}:\d{2}$/.test(f.timeValue)) errors.time = t('errors.bad_time');
  return errors;
}

async function submitOrder() {
  if (state.sending) return;
  state.errors = validate();
  state.formError = '';
  if (Object.keys(state.errors).length) {
    haptic('error');
    render();
    const first = Object.keys(state.errors)[0];
    const el = $(`[data-field="${first}"] .input`) || $(`[data-field="${first}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.focus?.({ preventScroll: true });
    return;
  }

  const f = state.form;
  const payload = {
    initData: inTelegram ? tg.initData : undefined,
    lang: state.lang,
    mode: state.mode,
    items: cartLines().map((l) => ({ id: l.item.id, qty: l.qty })),
    name: f.name.trim(),
    phone: f.phone.trim(),
    table: state.mode === 'here' ? f.table.trim() : '',
    address: state.mode === 'delivery' ? f.address.trim() : '',
    landmark: state.mode === 'delivery' ? f.landmark.trim() : '',
    location: state.mode === 'delivery' ? state.location : null,
    time: state.mode === 'takeaway' && f.time === 'at' ? f.timeValue : 'asap',
    payment: f.payment,
    comment: f.comment.trim(),
    website: $('#f-website')?.value || '',
  };

  state.sending = true;
  updateMainButton();
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw Object.assign(new Error(data.error || 'default'), { data });

    const order = {
      no: data.order.no,
      key: data.order.key,
      total: data.order.total,
      status: data.order.status,
      createdAt: data.order.createdAt,
      mode: state.mode,
      lines: payload.items.map((l) => ({ ...l, name: L(itemById(l.id)?.name) })),
    };
    state.orders = [order, ...state.orders].slice(0, 30);
    storage.set('orders', state.orders);
    state.lastOrder = order;
    state.cart = {};
    state.form.comment = '';
    state.location = null;
    persist();
    haptic('success');
    state.sending = false;
    state.stack = [];
    state.view = 'success';
    render();
    window.scrollTo(0, 0);
  } catch (err) {
    state.sending = false;
    haptic('error');
    const data = err.data || {};
    const code = err instanceof TypeError ? 'network' : data.error || 'default';
    if (code === 'item_unavailable' && data.id) {
      // Блюдо только что попало в стоп-лист — убираем его из корзины.
      const item = itemById(data.id);
      if (item) item.available = false;
      delete state.cart[data.id];
      persist();
    }
    const vars = { ...data, minOrder: data.minOrder ? money(data.minOrder) : '' };
    const message = t(`errors.${code}`, vars);
    const text = typeof message === 'string' && message !== `errors.${code}` ? message : t('errors.default');
    if (data.field) state.errors = { [data.field]: text };
    else state.formError = text;
    render();
    toast(text);
  }
}

async function refreshOrderStatuses() {
  const active = state.orders.filter((o) => !['done', 'cancelled'].includes(o.status)).slice(0, 20);
  if (!active.length) return;
  try {
    const res = await fetch('/api/orders/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders: active.map(({ no, key }) => ({ no, key })) }),
    });
    const data = await res.json();
    let changed = false;
    for (const s of data.orders || []) {
      const o = state.orders.find((x) => x.no === s.no);
      if (o && o.status !== s.status) {
        o.status = s.status;
        changed = true;
      }
    }
    if (changed) {
      storage.set('orders', state.orders);
      if (state.view === 'orders') render();
      else updateChrome();
    }
  } catch {
    /* офлайн — покажем последний известный статус */
  }
}

let contactListener = null;
function sharePhone() {
  const apply = (contact) => {
    const phone = contact?.phone_number;
    if (!phone) return;
    state.form.phone = formatPhoneInput(phone);
    state.phoneFromTg = true;
    delete state.errors.phone;
    persist();
    render();
  };
  try {
    if (!contactListener) {
      contactListener = (e) => {
        if (e?.status === 'sent' && e.responseUnsafe?.contact) apply(e.responseUnsafe.contact);
      };
      tg.onEvent?.('contactRequested', contactListener);
    }
    tg.requestContact((ok, response) => {
      if (ok && response?.responseUnsafe?.contact) apply(response.responseUnsafe.contact);
    });
  } catch {
    /* не поддерживается */
  }
}

function requestLocation() {
  const done = (lat, lng) => {
    state.location = { lat, lng };
    delete state.errors.address;
    haptic('success');
    render();
  };
  const fail = () => toast(t('geoFailed'));
  const browser = () => {
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition((p) => done(p.coords.latitude, p.coords.longitude), fail, {
      enableHighAccuracy: true,
      timeout: 12000,
    });
  };
  const lm = tg?.LocationManager;
  if (tgVersion('8.0') && lm) {
    const ask = () => {
      if (!lm.isLocationAvailable) return browser();
      lm.getLocation((loc) => {
        if (loc) done(loc.latitude, loc.longitude);
        else if (lm.isAccessRequested && !lm.isAccessGranted) lm.openSettings();
        else fail();
      });
    };
    if (lm.isInited) ask();
    else lm.init(ask);
    return;
  }
  browser();
}

// ---------- Тост ----------

let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2200);
}

// ---------- События ----------

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const { action, id, value, view } = el.dataset;
  if (el.tagName === 'A') event.preventDefault();

  switch (action) {
    case 'nav':
      if (state.sheet) closeSheet();
      return go(view, { tab: TAB_VIEWS.includes(view) });
    case 'back':
      return back();
    case 'category':
      state.category = id;
      haptic('light');
      render();
      $(`.chip[data-id="${id}"]`)?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
      return;
    case 'add':
    case 'inc':
      return changeQty(id, 1);
    case 'dec':
      return changeQty(id, -1);
    case 'open-item':
      return openSheet({ type: 'item', id });
    case 'open-modes':
      return openSheet({ type: 'modes' });
    case 'close-sheet':
      return closeSheet();
    case 'set-mode':
      state.mode = value;
      persist();
      haptic('light');
      if (el.dataset.close) closeSheet();
      return render();
    case 'clear-cart':
      state.cart = {};
      persist();
      return render();
    case 'time':
      state.form.time = value;
      return render();
    case 'payment':
      state.form.payment = value;
      persist();
      return render();
    case 'lang':
      state.lang = value;
      storage.set('lang', value);
      return render();
    case 'share-phone':
      return sharePhone();
    case 'geo':
      return requestLocation();
  }
});

document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'search-input') {
    state.query = el.value;
    $('#search-results').innerHTML = searchResults();
    return;
  }
  const key = el.dataset.bind || (el.closest('#checkout-form') && el.name);
  if (!key || !(key in state.form)) return;
  if (key === 'phone') {
    const formatted = formatPhoneInput(el.value);
    if (formatted !== el.value) el.value = formatted;
    state.phoneFromTg = false;
  }
  state.form[key] = el.value;
  if (state.errors[key]) {
    delete state.errors[key];
    const field = el.closest('.field');
    field?.classList.remove('has-error');
    field?.querySelector('.error-text')?.remove();
    el.removeAttribute('aria-invalid');
  }
  persist();
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  submitOrder();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.sheet) closeSheet();
});

$('#cta-btn').addEventListener('click', () => mainHandler?.());

// ---------- Запуск ----------

async function loadMenu() {
  const res = await fetch('/api/menu', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function applyDeepLink() {
  const params = new URLSearchParams(location.search);
  const startParam = tg?.initDataUnsafe?.start_param || '';
  const add = params.get('add') || (startParam.startsWith('add_') ? startParam.slice(4) : '');
  const mode = params.get('mode');
  if (mode && enabledModes().includes(mode)) state.mode = mode;
  if (add && itemById(add)?.available) {
    state.cart[add] = (state.cart[add] || 0) + 1;
    toast(t('added', { name: L(itemById(add).name) }));
  }
  if (add || mode) persist();
  if (!inTelegram && location.search) history.replaceState(null, '', location.pathname);
}

async function start() {
  if (tg) {
    try {
      tg.ready();
      tg.expand();
      if (tgVersion('6.1')) {
        tg.setHeaderColor('#f1e8e5');
        tg.setBackgroundColor('#f1e8e5');
      }
      if (tgVersion('7.10')) tg.setBottomBarColor('#f8f3f1');
      if (tgVersion('7.7')) tg.disableVerticalSwipes();
      if (useTgButtons) {
        tg.MainButton.onClick(() => mainHandler?.());
        tg.BackButton.onClick(back);
      }
    } catch {
      /* старая версия Telegram */
    }
  }

  try {
    state.data = await loadMenu();
  } catch {
    $('#view').innerHTML = `<div class="empty"><div class="emo">🥤</div><h2>${esc(t('loadError'))}</h2>
      <button type="button" class="btn btn-primary" id="retry">${esc(t('retry'))}</button></div>`;
    $('#retry').addEventListener('click', () => location.reload());
    return;
  }

  // Убираем из корзины блюда, которых больше нет в меню или которые в стоп-листе.
  for (const id of Object.keys(state.cart)) if (!itemById(id)?.available) delete state.cart[id];
  if (!enabledModes().includes(state.mode)) state.mode = enabledModes()[0];
  if (!(state.data.restaurant.payments || []).includes(state.form.payment)) state.form.payment = state.data.restaurant.payments?.[0] || 'cash';
  applyDeepLink();
  render();
  refreshOrderStatuses();
}

start();
