import { config } from './config.js';
import { assetUrl } from './assets.js';
import { menu, restaurant } from './data.js';
import { escapeHtml as e, formatPhone, formatPrice, tr } from './util.js';

const COPY = {
  ru: {
    title: 'Madina — шашлык на углях в Алмалыке: меню и заказ',
    description:
      'Ресторан Madina в Алмалыке: шашлык из баранины, говядины и курицы, люля-кебаб, фирменные «Наполеон» и «Марварид». Заказ в Telegram и на сайте — в зале, с собой или с доставкой.',
    skip: 'Перейти к содержанию',
    nav: { menu: 'Меню', how: 'Как заказать', visit: 'Контакты' },
    order: 'Заказать',
    eyebrow: 'Ресторан Madina · {city}',
    h1: 'Шашлык на\u00a0углях в\u00a0{cityIn}',
    lead:
      'Баранина, говядина, курица, люля-кебаб и фирменные «Наполеон» и «Марварид». Закажите в Telegram или на сайте — поедите в зале, заберёте с собой или получите доставкой.',
    ctaTelegram: 'Заказать в Telegram',
    ctaWeb: 'Заказать на сайте',
    facts: {
      kinds: (n) => `${n} ${plural(n, ['вид', 'вида', 'видов'])} шашлыка`,
      from: (p) => `от ${p}`,
      time: (t) => `${t} минут на мангале`,
    },
    phoneTitle: 'Онлайн-меню Madina',
    menuTitle: 'Меню мангала',
    menuLead: 'Нажмите «+» — блюдо попадёт в корзину онлайн-меню, а заказ оформляется за минуту.',
    all: 'Все',
    min: 'мин',
    addTo: 'Добавить «{name}» в заказ',
    fullMenu: 'Открыть онлайн-меню',
    howTitle: 'Три способа заказать',
    how: [
      {
        icon: '✈️',
        title: 'В Telegram',
        text: 'Откройте бота Madina, нажмите «Меню» и соберите заказ. Статус — «принят», «готов», «в пути» — придёт в чат.',
        cta: 'Открыть бота',
        kind: 'telegram',
      },
      {
        icon: '🌐',
        title: 'На сайте',
        text: 'То же меню прямо в браузере, без регистрации. После заказа мы перезвоним и подтвердим его.',
        cta: 'Открыть меню',
        kind: 'web',
      },
      {
        icon: '🍽',
        title: 'За столом',
        text: 'Уже в ресторане? Откройте меню в Telegram, выберите «Здесь» и укажите номер стола — принесём.',
        cta: 'Меню в Telegram',
        kind: 'telegram',
      },
    ],
    chatTitle: 'Madina',
    chatBot: 'бот',
    chat: [
      'Спасибо! Заказ №124 получен 🔥\n2 × Шашлык из баранины\n1 × Овощной шашлык\nИтого: 79 000 сум',
      '✅ Заказ №124 принят и уже готовится. Примерно 15–20 мин.',
      '🚗 Заказ №124 передан курьеру и уже в пути.',
    ],
    visitTitle: 'Ресторан Madina в\u00a0{cityIn}',
    visitLead: 'Приходите поесть в зале или заберите заказ с собой.',
    address: 'Адрес',
    hours: 'Часы работы',
    phone: 'Телефон',
    call: 'Позвонить',
    route: 'Маршрут',
    instagram: 'Instagram',
    footer: 'Шашлык на углях в {cityIn}',
    langName: 'Русский',
    notFound: 'Страница не найдена',
    notFoundText: 'Возможно, ссылка устарела. Меню — на главной.',
    toHome: 'На главную',
    menuSection: 'Шашлык',
    posterAlt: 'Шашлык Madina на шампурах с лепёшкой и соусом',
  },
  uz: {
    title: 'Madina — Olmaliqda ko‘mirda pishirilgan shashlik: menyu va buyurtma',
    description:
      "Olmaliqdagi Madina restorani: qo'y, mol va tovuq go'shtidan shashlik, lyulya-kabob, firmali «Napoleon» va «Marvarid». Telegram va sayt orqali buyurtma — restoranda, olib ketish yoki yetkazib berish.",
    skip: "Asosiy qismga o'tish",
    nav: { menu: 'Menyu', how: 'Qanday buyurtma berish', visit: 'Aloqa' },
    order: 'Buyurtma berish',
    eyebrow: 'Madina restorani · {city}',
    h1: '{cityIn} ko‘mirda pishirilgan shashlik',
    lead:
      "Qo'y, mol va tovuq go'shti, lyulya-kabob hamda firmali «Napoleon» va «Marvarid». Telegram yoki sayt orqali buyurtma bering — restoranda ovqatlaning, olib keting yoki yetkazib beramiz.",
    ctaTelegram: 'Telegramda buyurtma',
    ctaWeb: 'Saytda buyurtma',
    facts: {
      kinds: (n) => `${n} xil shashlik`,
      from: (p) => `${p} dan`,
      time: (t) => `mangalda ${t} daqiqa`,
    },
    phoneTitle: 'Madina onlayn menyusi',
    menuTitle: 'Mangal menyusi',
    menuLead: "«+» ni bosing — taom onlayn menyu savatiga tushadi, buyurtma bir daqiqada rasmiylashtiriladi.",
    all: 'Hammasi',
    min: 'daq',
    addTo: "«{name}»ni buyurtmaga qo'shish",
    fullMenu: 'Onlayn menyuni ochish',
    howTitle: 'Buyurtma berishning uch usuli',
    how: [
      {
        icon: '✈️',
        title: 'Telegramda',
        text: "Madina botini oching, «Menyu» tugmasini bosing va buyurtma yig'ing. Holati — «qabul qilindi», «tayyor», «yo'lda» — chatga keladi.",
        cta: 'Botni ochish',
        kind: 'telegram',
      },
      {
        icon: '🌐',
        title: 'Saytda',
        text: "Xuddi shu menyu brauzerda, ro'yxatdan o'tmasdan. Buyurtmadan so'ng tasdiqlash uchun qo'ng'iroq qilamiz.",
        cta: 'Menyuni ochish',
        kind: 'web',
      },
      {
        icon: '🍽',
        title: 'Stol yonida',
        text: "Restorandamisiz? Telegramda menyuni oching, «Shu yerda»ni tanlang va stol raqamini yozing — olib kelamiz.",
        cta: 'Telegramda menyu',
        kind: 'telegram',
      },
    ],
    chatTitle: 'Madina',
    chatBot: 'bot',
    chat: [
      "Rahmat! №124 buyurtma qabul qilindi 🔥\n2 × Qo'y go'shtidan shashlik\n1 × Sabzavotli shashlik\nJami: 79 000 so'm",
      '✅ №124 buyurtma qabul qilindi va tayyorlanmoqda. Taxminan 15–20 daqiqa.',
      "🚗 №124 buyurtma kuryerga topshirildi va yo'lda.",
    ],
    visitTitle: '{cityIn} Madina restorani',
    visitLead: 'Restoranda ovqatlaning yoki buyurtmani olib keting.',
    address: 'Manzil',
    hours: 'Ish vaqti',
    phone: 'Telefon',
    call: "Qo'ng'iroq qilish",
    route: "Yo'nalish",
    instagram: 'Instagram',
    footer: '{cityIn} ko‘mirda pishirilgan shashlik',
    langName: "O'zbekcha",
    notFound: 'Sahifa topilmadi',
    notFoundText: 'Havola eskirgan boʻlishi mumkin. Menyu — bosh sahifada.',
    toHome: 'Bosh sahifaga',
    menuSection: 'Shashlik',
    posterAlt: 'Madina shashligi sixlarda, non va sous bilan',
  },
};

// «в Алмалыке» / «Olmaliqda»
const CITY_IN = { ru: 'Алмалыке', uz: 'Olmaliqda' };

function plural(n, forms) {
  const a = n % 100;
  const b = n % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

function timeRange() {
  const nums = menu.items.flatMap((i) => String(i.time).split(/[^\d]+/).filter(Boolean).map(Number));
  return nums.length ? `${Math.min(...nums)}–${Math.max(...nums)}` : '';
}

const clockIcon =
  '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const plusIcon =
  '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const tgIcon =
  '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.4 4.2 2.9 11.3c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.5-1.5Zm-3.2 3.4-8.8 8-.3 3.6-1.6-5 10.4-6.6c.5-.3.9-.1.3 0Z"/></svg>';

function logo(lang) {
  return `<span class="logo-name">${e(restaurant.name)}</span><span class="logo-sub">${e(tr(restaurant.tagline, lang))}</span>`;
}

function jsonLd(lang, base) {
  const r = restaurant;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: r.name,
    servesCuisine: lang === 'uz' ? ["O'zbek oshxonasi", 'Shashlik'] : ['Узбекская кухня', 'Шашлык'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: tr(r.city, lang),
      addressRegion: tr(r.region, lang),
      addressCountry: 'UZ',
      ...(tr(r.address, lang) ? { streetAddress: tr(r.address, lang) } : {}),
    },
    ...(r.phone ? { telephone: r.phone } : {}),
    ...(base ? { url: `${base}/`, image: `${base}${assetUrl('/img/og.jpg')}` } : {}),
    hasMenu: {
      '@type': 'Menu',
      hasMenuSection: [
        {
          '@type': 'MenuSection',
          name: COPY[lang].menuSection,
          hasMenuItem: menu.items.map((i) => ({
            '@type': 'MenuItem',
            name: tr(i.name, lang),
            description: tr(i.description, lang),
            offers: { '@type': 'Offer', price: i.price, priceCurrency: 'UZS' },
          })),
        },
      ],
    },
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function card(item, lang, appHref) {
  const name = tr(item.name, lang);
  const rating = item.rating
    ? `<span class="pill rating"><span class="star" aria-hidden="true">★</span> ${e(item.rating)}${item.reviews ? ` <span class="rev">(${e(item.reviews)})</span>` : ''}</span>`
    : '';
  return `<article class="card" data-category="${e(item.category)}">
      <div class="card-photo"><img src="${e(item.image)}" alt="${e(name)}" width="960" height="720" loading="lazy" decoding="async"></div>
      <div class="card-body">
        <h3 class="card-title">${e(name)}</h3>
        <div class="card-meta">
          <span class="price">${formatPrice(item.price, lang)}</span>
          <span class="pill">${clockIcon}${e(item.time)} ${COPY[lang].min}</span>
        </div>
      </div>
      ${rating}
      <a class="add-btn" href="${e(appHref(`add=${item.id}`))}" aria-label="${e(fill(COPY[lang].addTo, { name }))}">${plusIcon}</a>
    </article>`;
}

export function createSiteRenderer({ links }) {
  const cache = new Map();

  return function renderSite(lang = 'ru', { notFound = false } = {}) {
    const l = links();
    const key = `${lang}|${notFound}|${l.app}|${config.publicUrl}`;
    if (!cache.has(key)) cache.set(key, build(lang, l, notFound));
    return cache.get(key);
  };
}

function build(lang, links, notFound) {
  const c = COPY[lang];
  const r = restaurant;
  const base = config.publicUrl;
  const city = tr(r.city, lang);
  const vars = { city, cityIn: CITY_IN[lang] };
  const home = lang === 'uz' ? '/uz/' : '/';
  const appHref = (query = '') => `/app/?${[query, `lang=${lang}`].filter(Boolean).join('&')}`;
  const tgHref = links.app || links.bot || '';
  const orderHref = tgHref || appHref();
  const minPrice = Math.min(...menu.items.map((i) => i.price));
  const address = [city, tr(r.address, lang)].filter(Boolean).join(', ');
  const hours = tr(r.hours, lang);
  const landmark = tr(r.landmark, lang);
  const year = new Date().getFullYear();
  const otherLang = lang === 'uz' ? 'ru' : 'uz';
  const langSwitch = `<nav class="lang" aria-label="Язык / Til">
      <a href="/" ${lang === 'ru' ? 'aria-current="true"' : ''} hreflang="ru" lang="ru">RU</a>
      <a href="/uz/" ${lang === 'uz' ? 'aria-current="true"' : ''} hreflang="uz" lang="uz">UZ</a>
    </nav>`;

  const howButton = (kind, label) => {
    if (kind === 'telegram' && tgHref) {
      return `<a class="btn btn-ghost" href="${e(tgHref)}" target="_blank" rel="noopener">${tgIcon}${e(label)}</a>`;
    }
    return `<a class="btn btn-ghost" href="${e(appHref())}">${e(kind === 'telegram' ? c.ctaWeb : label)}</a>`;
  };

  const head = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${e(notFound ? `${c.notFound} — Madina` : c.title)}</title>
  <meta name="description" content="${e(c.description)}">
  <meta name="theme-color" content="#1d1714">
  ${notFound ? '<meta name="robots" content="noindex">' : ''}
  ${base ? `<link rel="canonical" href="${base}${home}">` : ''}
  ${base ? `<link rel="alternate" hreflang="ru" href="${base}/"><link rel="alternate" hreflang="uz" href="${base}/uz/"><link rel="alternate" hreflang="x-default" href="${base}/">` : ''}
  <meta property="og:type" content="restaurant">
  <meta property="og:site_name" content="Madina">
  <meta property="og:title" content="${e(c.title)}">
  <meta property="og:description" content="${e(c.description)}">
  <meta property="og:locale" content="${lang === 'uz' ? 'uz_UZ' : 'ru_RU'}">
  ${base ? `<meta property="og:url" content="${base}${home}"><meta property="og:image" content="${base}${assetUrl('/img/og.jpg')}">` : `<meta property="og:image" content="${assetUrl('/img/og.jpg')}">`}
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/montserrat-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/fonts/fonts.css">
  <link rel="stylesheet" href="/css/site.css">
  <script type="application/ld+json">${jsonLd(lang, base)}</script>
</head>`;

  const header = `
<a class="skip" href="#main">${e(c.skip)}</a>
<header class="site-header" id="top">
  <div class="wrap header-row">
    <a class="logo" href="${home}" aria-label="Madina — ${e(tr(r.tagline, lang))}">${logo(lang)}</a>
    <nav class="main-nav" aria-label="${e(c.nav.menu)}">
      <a href="${home}#menu">${e(c.nav.menu)}</a>
      <a href="${home}#how">${e(c.nav.how)}</a>
      <a href="${home}#visit">${e(c.nav.visit)}</a>
    </nav>
    <div class="header-actions">
      ${langSwitch}
      <a class="btn btn-primary btn-sm" href="${e(orderHref)}" ${tgHref ? 'target="_blank" rel="noopener"' : ''}>${e(c.order)}</a>
    </div>
  </div>
</header>`;

  const footer = `
<footer class="site-footer">
  <div class="wrap footer-row">
    <a class="logo logo-sm" href="${home}" aria-label="Madina">${logo(lang)}</a>
    <p>${e(fill(c.footer, vars))} · © ${year}</p>
    <nav class="footer-nav" aria-label="${e(c.nav.visit)}">
      <a href="${home}#menu">${e(c.nav.menu)}</a>
      <a href="${e(appHref())}">${e(c.ctaWeb)}</a>
      ${tgHref ? `<a href="${e(tgHref)}" target="_blank" rel="noopener">Telegram</a>` : ''}
      <a href="/${otherLang === 'uz' ? 'uz/' : ''}" hreflang="${otherLang}" lang="${otherLang}">${e(COPY[otherLang].langName)}</a>
    </nav>
  </div>
</footer>`;

  if (notFound) {
    return `${head}
<body>${header}
<main id="main" class="not-found wrap">
  <h1>${e(c.notFound)}</h1>
  <p>${e(c.notFoundText)}</p>
  <a class="btn btn-primary" href="${home}">${e(c.toHome)}</a>
</main>${footer}
</body></html>`;
  }

  const chips = [`<button type="button" class="chip" data-filter="all" aria-pressed="true"><span aria-hidden="true">🔥</span>${e(c.all)}</button>`]
    .concat(
      menu.categories.map(
        (cat) =>
          `<button type="button" class="chip" data-filter="${e(cat.id)}" aria-pressed="false"><span aria-hidden="true">${cat.icon}</span>${e(tr(cat.name, lang))}</button>`,
      ),
    )
    .join('');

  const infoRows = [
    `<div><dt>${e(c.address)}</dt><dd>${e(address)}${landmark ? `<br><span class="muted">${e(landmark)}</span>` : ''}</dd></div>`,
    hours ? `<div><dt>${e(c.hours)}</dt><dd>${e(hours)}</dd></div>` : '',
    r.phone ? `<div><dt>${e(c.phone)}</dt><dd><a href="tel:${e(r.phone)}">${e(formatPhone(r.phone))}</a></dd></div>` : '',
  ].join('');

  const visitButtons = [
    tgHref
      ? `<a class="btn btn-primary" href="${e(tgHref)}" target="_blank" rel="noopener">${tgIcon}${e(c.ctaTelegram)}</a>`
      : `<a class="btn btn-primary" href="${e(appHref())}">${e(c.ctaWeb)}</a>`,
    r.phone ? `<a class="btn btn-ghost" href="tel:${e(r.phone)}">${e(c.call)}</a>` : '',
    r.mapUrl ? `<a class="btn btn-ghost" href="${e(r.mapUrl)}" target="_blank" rel="noopener">${e(c.route)}</a>` : '',
    r.instagram
      ? `<a class="btn btn-ghost" href="https://instagram.com/${e(r.instagram.replace(/^@/, ''))}" target="_blank" rel="noopener">${e(c.instagram)}</a>`
      : '',
  ].join('');

  return `${head}
<body>
${header}
<main id="main">
  <section class="hero" aria-labelledby="hero-title">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="eyebrow" data-enter style="--i:0">${e(fill(c.eyebrow, vars))}</p>
        <h1 id="hero-title" data-enter style="--i:1">${e(fill(c.h1, vars))}</h1>
        <p class="lead" data-enter style="--i:2">${e(c.lead)}</p>
        <div class="hero-actions" data-enter style="--i:3">
          ${
            tgHref
              ? `<a class="btn btn-primary btn-lg" href="${e(tgHref)}" target="_blank" rel="noopener">${tgIcon}${e(c.ctaTelegram)}</a>
                 <a class="btn btn-ghost btn-lg" href="${e(appHref())}">${e(c.ctaWeb)}</a>`
              : `<a class="btn btn-primary btn-lg" href="${e(appHref())}">${e(c.ctaWeb)}</a>`
          }
        </div>
        <ul class="facts" data-enter style="--i:4">
          <li>${e(c.facts.kinds(menu.items.length))}</li>
          <li>${e(c.facts.from(formatPrice(minPrice, lang)))}</li>
          <li>${e(c.facts.time(timeRange()))}</li>
        </ul>
        <div class="hero-photo" data-enter style="--i:5">
          <img src="${assetUrl('/img/hero.webp')}" alt="" width="1092" height="374" fetchpriority="high">
        </div>
      </div>
      <div class="phone" data-enter style="--i:2">
        <div class="phone-screen">
          <iframe src="${e(appHref())}" title="${e(c.phoneTitle)}" loading="lazy"></iframe>
        </div>
      </div>
    </div>
  </section>

  <section class="menu" id="menu" aria-labelledby="menu-title">
    <div class="wrap">
      <div class="section-head">
        <h2 id="menu-title">${e(c.menuTitle)}</h2>
        <p>${e(c.menuLead)}</p>
      </div>
      <div class="chips" role="group" aria-label="${e(c.menuTitle)}">${chips}</div>
      <div class="grid">${menu.items.map((i) => card(i, lang, appHref)).join('')}</div>
      <div class="center"><a class="btn btn-primary" href="${e(appHref())}">${e(c.fullMenu)}</a></div>
    </div>
  </section>

  <section class="how" id="how" aria-labelledby="how-title">
    <div class="wrap how-grid">
      <div>
        <h2 id="how-title">${e(c.howTitle)}</h2>
        <ol class="ways">
          ${c.how
            .map(
              (w, i) => `<li class="way">
            <span class="way-num" aria-hidden="true">${i + 1}</span>
            <div>
              <h3><span aria-hidden="true">${w.icon}</span> ${e(w.title)}</h3>
              <p>${e(w.text)}</p>
              ${howButton(w.kind, w.cta)}
            </div>
          </li>`,
            )
            .join('')}
        </ol>
      </div>
      <div class="chat" aria-hidden="true">
        <div class="chat-head">
          <span class="chat-avatar">M</span>
          <span><strong>${e(c.chatTitle)}</strong><small>${e(c.chatBot)}</small></span>
        </div>
        <div class="chat-body">
          ${c.chat.map((m) => `<p class="bubble">${e(m).replace(/\n/g, '<br>')}</p>`).join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="visit" id="visit" aria-labelledby="visit-title">
    <div class="wrap">
      <p class="city" aria-hidden="true">${e(city)}</p>
      <div class="visit-grid">
        <div>
          <h2 id="visit-title">${e(fill(c.visitTitle, vars))}</h2>
          <p class="lead">${e(c.visitLead)}</p>
          <dl class="info">${infoRows}</dl>
          <div class="visit-actions">${visitButtons}</div>
        </div>
        <div class="visit-photo"><img src="${assetUrl('/img/madina-poster.webp')}" alt="${e(c.posterAlt)}" width="1280" height="955" loading="lazy" decoding="async"></div>
      </div>
    </div>
  </section>
</main>
${footer}
<script src="/js/site.js" defer></script>
</body>
</html>`;
}
