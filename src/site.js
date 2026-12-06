import { config } from './config.js';
import { assetUrl } from './assets.js';
import { menu, restaurant } from './data.js';
import { escapeHtml as e, formatPhone, formatPrice, tr } from './util.js';

/*
  Сайт roots — смузи-бар. Страница собрана на дизайн-ките из public/assets (system.css, motion, layout,
  moments): светлый пудровый фон как на фото, тёмный «эспрессо» для текста и зелёный цвет матчи для кнопок.
  Тексты на русском и узбекском — в COPY ниже; меню, цены, акция, адрес и часы — в data/*.json.
*/

const COPY = {
  ru: {
    langName: 'Русский',
    title: 'roots — смузи-бар: смузи, матча, кофе и торты',
    description: (d, c) =>
      `Смузи-бар roots: ${d} — смузи, матча и кофе — и ${c}. Заказ онлайн: в зале, с собой или с доставкой.`,
    skip: 'Перейти к содержанию',
    nav: { menu: 'Напитки', cakes: 'Торты', promo: 'Акция', visit: 'Заказ' },
    navLabel: 'Разделы',
    orderWeb: 'Заказать онлайн',
    orderTg: 'Заказать в Telegram',
    menuButton: 'Меню',
    h1: 'Смузи-бар roots: матча, кофе и торты',
    lead: (d, c, modes) => `${d} и ${c}. Заказ онлайн — ${modes}.`,
    drinks: (n) => `${n} ${plural(n, ['напиток', 'напитка', 'напитков'])}`,
    cakesCount: (n) => `${n} ${plural(n, ['торт', 'торта', 'тортов'])}`,
    modesInline: { here: 'в зале', takeaway: 'с собой', delivery: 'с доставкой' },
    or: 'или',
    and: 'и',
    heroAlt:
      'Смузи «Клубника и манго», «Цитрус» и «Клубничная матча», торты «Матча и красный бархат» и «Ягодный торт» в ряд',
    visitTitle: 'Как получить заказ',
    modes: {
      here: ['В зале', 'Укажите в заказе номер стола — принесём к нему.'],
      takeaway: ['С собой', 'Соберите заказ заранее и заберите его у стойки.'],
      delivery: ['Доставка', 'Привезём по адресу из заказа.'],
    },
    deliveryFee: (fee) => `${fee}`,
    deliveryAsk: 'Цену назовём при подтверждении',
    address: 'Адрес',
    hours: 'Часы работы',
    route: 'Как добраться',
    paymentLabel: 'Оплата',
    payments: { cash: 'наличными', card: 'картой' },
    paymentWhen: (list) => `${capital(list)} при получении`,
    menuTitle: 'Смузи, матча и кофе',
    menuAside: 'Любой напиток добавляется в заказ одним нажатием.',
    fullMenu: 'Всё меню',
    cakesTitle: 'Торты к напитку',
    cakesAside: (n) => `${capital(cakesWord(n))} кусочком. Нажмите на торт, и он попадёт в заказ.`,
    addTo: (name) => `Добавить «${name}» в заказ`,
    promoAlt: 'Башня из пяти стаканов смузи на чёрном фоне и надпись «Акция 1+1=3»',
    posterAlt:
      'Башня из пяти стаканов roots: черничный бриз, клубничная матча, айс латте, зелёный матча-латте и клубничный шейк',
    posterLabel: 'Открыть меню напитков',
    aboutLabel: 'О roots',
    about:
      'Смузи в roots собирают <strong>слоями</strong>: ягоды, манго, матча и молоко видно сквозь стакан. К ним — {cakes} кусочком, а заказ уходит в Telegram без звонков.',
    closeLead: 'Меню откроется сразу, оплата — при получении.',
    footerLede: 'Смузи-бар: смузи, матча, кофе и торты.',
    footerMenu: 'Меню',
    footerOrder: 'Заказ',
    footerLang: 'Язык',
    howLink: 'Как получить заказ',
    webMenu: 'Онлайн-меню',
    quick: 'Быстрые действия',
    notFound: 'Страница не найдена',
    notFoundText: 'Такой страницы нет. Меню и заказ — на главной.',
    toHome: 'Открыть главную',
  },
  uz: {
    langName: 'O‘zbekcha',
    title: 'roots — smuzi-bar: smuzi, matcha, qahva va tortlar',
    description: (d, c) =>
      `roots smuzi-bari: ${d} — smuzi, matcha va qahva — hamda ${c}. Onlayn buyurtma: shu yerda, olib ketish yoki yetkazib berish.`,
    skip: 'Asosiy qismga o‘tish',
    nav: { menu: 'Ichimliklar', cakes: 'Tortlar', promo: 'Aksiya', visit: 'Buyurtma' },
    navLabel: 'Bo‘limlar',
    orderWeb: 'Onlayn buyurtma berish',
    orderTg: 'Telegramda buyurtma berish',
    menuButton: 'Menyu',
    h1: 'roots smuzi-bari: matcha, qahva va tortlar',
    lead: (d, c, modes) => `${d} va ${c}. Onlayn buyurtma — ${modes}.`,
    drinks: (n) => `${n} xil ichimlik`,
    cakesCount: (n) => `${n} xil tort`,
    modesInline: { here: 'shu yerda', takeaway: 'olib ketish', delivery: 'yetkazib berish' },
    or: 'yoki',
    and: 'va',
    heroAlt:
      '«Qulupnay va mango», «Sitrus» va «Qulupnayli matcha» smuzilari, «Matcha va qizil baxmal» va «Rezavorli tort» bir qatorda',
    visitTitle: 'Buyurtmani qanday olasiz',
    modes: {
      here: ['Shu yerda', 'Buyurtmada stol raqamini yozing — o‘sha stolga olib kelamiz.'],
      takeaway: ['Olib ketish', 'Buyurtmani oldindan yig‘ing va peshtaxtadan olib keting.'],
      delivery: ['Yetkazib berish', 'Buyurtmadagi manzilga olib boramiz.'],
    },
    deliveryFee: (fee) => `${fee}`,
    deliveryAsk: 'Narxini tasdiqlashda aytamiz',
    address: 'Manzil',
    hours: 'Ish vaqti',
    route: 'Yo‘nalish',
    paymentLabel: 'To‘lov',
    payments: { cash: 'naqd', card: 'karta orqali' },
    paymentWhen: (list) => `Qabul qilganda ${list}`,
    menuTitle: 'Smuzi, matcha va qahva',
    menuAside: 'Har bir ichimlik bir bosishda buyurtmaga qo‘shiladi.',
    fullMenu: 'Butun menyu',
    cakesTitle: 'Ichimlikka tortlar',
    cakesAside: (n) => `${n} xil tort bo‘lagi. Tortni bosing — u buyurtmaga qo‘shiladi.`,
    addTo: (name) => `«${name}»ni buyurtmaga qo‘shish`,
    promoAlt: 'Qora fonda besh stakan smuzidan minora va «Aksiya 1+1=3» yozuvi',
    posterAlt:
      'roots’ning besh stakanidan minora: chernikali briz, qulupnayli matcha, ays latte, yashil matcha-latte va qulupnayli sheyk',
    posterLabel: 'Ichimliklar menyusini ochish',
    aboutLabel: 'roots haqida',
    about:
      'roots’da smuzi <strong>qatlamlab</strong> tayyorlanadi: rezavorlar, mango, matcha va sut stakan ortidan ko‘rinib turadi. Ularga {cakes} bo‘lagi, buyurtma esa Telegram orqali — qo‘ng‘iroqsiz.',
    closeLead: 'Menyu darhol ochiladi, to‘lov — qabul qilganda.',
    footerLede: 'Smuzi-bar: smuzi, matcha, qahva va tortlar.',
    footerMenu: 'Menyu',
    footerOrder: 'Buyurtma',
    footerLang: 'Til',
    howLink: 'Buyurtmani qanday olasiz',
    webMenu: 'Onlayn menyu',
    quick: 'Tezkor amallar',
    notFound: 'Sahifa topilmadi',
    notFoundText: 'Bunday sahifa yo‘q. Menyu va buyurtma — bosh sahifada.',
    toHome: 'Bosh sahifani ochish',
  },
};

// Где какие фото: пять самых красивых — в ленте первого экрана (готовый файл /img/hero.webp),
// дальше — в блоке заказа; рядом с меню напитков — постер roots (/img/poster.webp), у тортов — первые восемь.
const PHOTOS = { visit: 'matcha-latte' };
const CAKES_ON_PAGE = 8;
const CAKES = 'cakes';

function plural(n, forms) {
  const a = n % 100;
  const b = n % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

const NUM_WORDS = { 2: 'два', 3: 'три', 4: 'четыре', 5: 'пять', 6: 'шесть', 7: 'семь', 8: 'восемь', 9: 'девять', 10: 'десять' };
const cakesWord = (n) => `${NUM_WORDS[n] || n} ${plural(n, ['торт', 'торта', 'тортов'])}`;
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** «а, б или в» */
function joinWord(list, word) {
  if (list.length < 2) return list.join('');
  return `${list.slice(0, -1).join(', ')} ${word} ${list.at(-1)}`;
}

const ARROW =
  '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
const MENU_ICON =
  '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

// Палитра из фото roots: пудровый фон студии, тёмный «эспрессо», зелёный цвет матчи.
const PALETTE = `:root {
  --p-bg: #f1e8e5; --p-surface: #e8dcd8; --p-ink: #2b201d; --p-muted: #6a5f5c;
  --p-accent: #4e6b2e; --p-accent-ink: #f1e8e5; --p-action: #4e6b2e; --p-action-ink: #f1e8e5;
  --p-inv-bg: #2b201d; --p-inv-surface: #372c29; --p-inv-ink: #f1e8e5; --p-inv-muted: #a09592;
  --p-inv-accent: #f1e8e5; --p-inv-accent-ink: #2b201d; --p-inv-action: #f1e8e5; --p-inv-action-ink: #2b201d;
  --font-display: "EB Garamond", Georgia, serif;
  --font-text: "Jost", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.012em;
}`;

function jsonLd(lang, base) {
  const r = restaurant;
  const city = tr(r.city, lang);
  const street = tr(r.address, lang);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: r.name,
    servesCuisine: lang === 'uz' ? ['Smuzi', 'Matcha', 'Qahva', 'Tortlar'] : ['Смузи', 'Матча', 'Кофе', 'Торты'],
    ...(city || street
      ? {
          address: {
            '@type': 'PostalAddress',
            addressCountry: 'UZ',
            ...(city ? { addressLocality: city } : {}),
            ...(street ? { streetAddress: street } : {}),
          },
        }
      : {}),
    ...(r.phone ? { telephone: r.phone } : {}),
    ...(base ? { url: `${base}/`, image: `${base}${assetUrl('/img/og.jpg')}` } : {}),
    hasMenu: {
      '@type': 'Menu',
      hasMenuSection: menu.categories.map((cat) => ({
        '@type': 'MenuSection',
        name: tr(cat.name, lang),
        hasMenuItem: menu.items
          .filter((i) => i.category === cat.id)
          .map((i) => ({
            '@type': 'MenuItem',
            name: tr(i.name, lang),
            description: tr(i.description, lang),
            offers: { '@type': 'Offer', price: i.price, priceCurrency: 'UZS' },
          })),
      })),
    },
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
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
  const home = lang === 'uz' ? '/uz/' : '/';
  const otherLang = lang === 'uz' ? 'ru' : 'uz';
  const otherHome = otherLang === 'uz' ? '/uz/' : '/';
  const year = new Date().getFullYear();

  // Заказ: Mini App в Telegram, если бот подключён, иначе веб-версия меню.
  const tgHref = links.app || links.bot || '';
  const appHref = (query = '') => `/app/?${[query, `lang=${lang}`].filter(Boolean).join('&')}`;
  const orderHref = tgHref || appHref();
  const orderLabel = tgHref ? c.orderTg : c.orderWeb;
  const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '');
  // Цены пока примерные: пометка data-assumed уйдёт, когда в restaurant.json будет "pricesAssumed": false.
  const assumed = r.pricesAssumed ? ' data-assumed' : '';

  const byId = new Map(menu.items.map((i) => [i.id, i]));
  const drinkCats = menu.categories.filter((cat) => cat.id !== CAKES);
  const drinks = menu.items.filter((i) => i.category !== CAKES);
  const cakes = menu.items.filter((i) => i.category === CAKES);
  const modes = (r.orderModes || []).filter((m) => c.modes[m]);
  const description = c.description(c.drinks(drinks.length), c.cakesCount(cakes.length));

  const img = (item, { sizes = '(max-width: 639px) 100vw, 588px', alt } = {}) =>
    `<img src="${e(item.image)}" srcset="${e(item.thumb || item.image)} 480w, ${e(item.image)} 1000w" sizes="${sizes}" width="1000" height="1000" alt="${e(alt ?? `${tr(item.name, lang)}: ${tr(item.description, lang)}`)}" loading="lazy" decoding="async">`;

  const head = `<!doctype html>
<html lang="${lang}" data-type="place" data-radius="soft" data-buttons="block" data-motion>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(notFound ? `${c.notFound} — roots` : c.title)}</title>
<meta name="description" content="${e(description)}">
${notFound ? '<meta name="robots" content="noindex">\n' : ''}${
    base
      ? `<link rel="canonical" href="${base}${home}">
<link rel="alternate" hreflang="ru" href="${base}/"><link rel="alternate" hreflang="uz" href="${base}/uz/"><link rel="alternate" hreflang="x-default" href="${base}/">
<meta property="og:url" content="${base}${home}">\n`
      : ''
  }<meta property="og:type" content="website">
<meta property="og:site_name" content="roots">
<meta property="og:title" content="${e(c.title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:locale" content="${lang === 'uz' ? 'uz_UZ' : 'ru_RU'}">
<meta property="og:image" content="${base}${assetUrl('/img/og.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#f1e8e5">
<meta name="site-kind" content="other">
<meta name="page-type" content="place">
<meta name="page-kind" content="place">
<link rel="preload" href="/fonts/eb-garamond-cyrillic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/jost-cyrillic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/assets/system.css">
<link rel="stylesheet" href="/assets/ui/cards.css">
<link rel="stylesheet" href="/assets/motion/motion.css">
<link rel="stylesheet" href="/assets/layout/layout.css">
<style>
${PALETTE}
</style>
<link rel="stylesheet" href="${assetUrl('/css/site.css')}">
<script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
<script>document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)</script>
<link rel="modulepreload" href="/assets/moments/moments.js">
<link rel="modulepreload" href="/assets/moments/lib.js">
<link rel="modulepreload" href="/assets/moments/word-highlight/moment.js">
<script type="application/ld+json">${jsonLd(lang, base)}</script>
</head>`;

  const logo = () =>
    `<a class="nav__logo" href="${home}#top"><span class="mark" data-mark="petal" aria-hidden="true"></span>${e(r.name)}</a>`;

  const header = `
<header class="nav nav--split">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">${e(c.skip)}</a>
    ${logo()}
    <nav class="nav__links" aria-label="${e(c.navLabel)}">
      <div class="nav__item"><a class="nav__link" href="${home}#menu">${e(c.nav.menu)}</a></div>
      <div class="nav__item"><a class="nav__link" href="${home}#cakes">${e(c.nav.cakes)}</a></div>
      ${r.promo ? `<div class="nav__item"><a class="nav__link" href="${home}#promo">${e(c.nav.promo)}</a></div>` : ''}
      <div class="nav__item"><a class="nav__link" href="${home}#visit">${e(c.nav.visit)}</a></div>
    </nav>
    <div class="nav__actions">
      <a class="nav__link" href="${otherHome}" hreflang="${otherLang}" lang="${otherLang}">${e(COPY[otherLang].langName)}</a>
      <a class="btn btn--primary" href="${e(orderHref)}"${ext(orderHref)}>${e(orderLabel)}</a>
    </div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="${e(c.menuButton)}">${MENU_ICON}</button>
  </div>
</header>`;

  const closeWord = `<div class="closing__cta close--word">
      <div class="section-head--split">
        <div><h2 id="close-h">${e(orderLabel)}</h2><p class="t-lead">${e(c.closeLead)}</p></div>
        <a class="btn btn--primary" href="${e(orderHref)}"${ext(orderHref)}>${e(orderLabel)}${ARROW}</a>
      </div>
      <p class="close__word" aria-hidden="true">${e(r.name)}</p>
    </div>`;

  const footer = `
<footer class="footer closing" id="contact" aria-labelledby="close-h">
  <div class="wrap">
    ${closeWord}
    <div class="closing__links">
      <div class="grid">
        <div class="span-4 stack-4">
          ${logo()}
          <p class="footer__lede">${e(c.footerLede)}</p>
        </div>
        <div class="span-2 start-7 footer__col"><h3>${e(c.footerMenu)}</h3><ul>
          <li><a href="${home}#menu">${e(c.nav.menu)}</a></li>
          <li><a href="${home}#cakes">${e(c.nav.cakes)}</a></li>
          ${r.promo ? `<li><a href="${home}#promo">${e(c.nav.promo)}</a></li>` : ''}
        </ul></div>
        <div class="span-2 footer__col"><h3>${e(c.footerOrder)}</h3><ul>
          <li><a href="${home}#visit">${e(c.howLink)}</a></li>
          <li><a href="${e(appHref())}">${e(c.webMenu)}</a></li>
          ${tgHref ? `<li><a href="${e(tgHref)}" target="_blank" rel="noopener">Telegram</a></li>` : ''}
        </ul></div>
        <div class="span-2 footer__col"><h3>${e(c.footerLang)}</h3><ul>
          <li><a href="/" hreflang="ru" lang="ru"${lang === 'ru' ? ' aria-current="page"' : ''}>${e(COPY.ru.langName)}</a></li>
          <li><a href="/uz/" hreflang="uz" lang="uz"${lang === 'uz' ? ' aria-current="page"' : ''}>${e(COPY.uz.langName)}</a></li>
        </ul></div>
      </div>
      <div class="footer__legal">
        <span>&copy; ${year} ${e(r.name)}</span>
      </div>
    </div>
  </div>
</footer>
<nav class="actionbar" aria-label="${e(c.quick)}">
  <a class="btn btn--primary" href="${e(orderHref)}"${ext(orderHref)}>${e(orderLabel)}</a>
</nav>
<script type="module" src="/assets/system.js"></script>
<script type="module" src="/assets/motion/motion.js"></script>
<script type="module" src="/assets/layout/layout.js"></script>
</body>
</html>`;

  if (notFound) {
    return `${head}
<body>
${header}
<main id="top">
  <section class="section not-found" aria-labelledby="nf-h">
    <div class="wrap">
      <div class="section-head">
        <h1 id="nf-h">${e(c.notFound)}</h1>
        <p class="t-lead">${e(c.notFoundText)}</p>
      </div>
      <div class="btn-row"><a class="btn btn--secondary" href="${home}">${e(c.toHome)}</a></div>
    </div>
  </section>
</main>${footer}`;
  }

  // ---------- 1. Первый экран: лента из пяти фото на одном фоне, под ней заголовок и кнопка ----------
  const leadModes = joinWord(
    modes.map((m) => c.modesInline[m]),
    c.or,
  );
  const hero = `
  <section class="hero hero--place" data-enter aria-labelledby="hero-h">
    <img class="hero__bg" data-phone-fill src="${assetUrl('/img/hero.webp')}" srcset="${assetUrl('/img/hero-1200.webp')} 1200w, ${assetUrl('/img/hero.webp')} 3500w" sizes="(max-width: 639px) 440vw, 100vw" width="3500" height="1000" alt="${e(c.heroAlt)}" style="--ly-pos: 50% 60%" fetchpriority="high">
    <div class="wrap"><div class="hero-text">
      <div class="hero__text">
        <h1 id="hero-h">${e(c.h1)}</h1>
        <p class="hero__lead">${e(c.lead(capital(c.drinks(drinks.length)), c.cakesCount(cakes.length), leadModes))}</p>
        <div class="btn-row"><a class="btn btn--primary" href="${e(orderHref)}"${ext(orderHref)}>${e(orderLabel)}${ARROW}</a></div>
      </div>
    </div></div>
  </section>`;

  // ---------- 2. Как получить заказ (адрес и часы встанут сюда, когда появятся в restaurant.json) ----------
  const street = tr(r.address, lang);
  const city = tr(r.city, lang);
  const hours = tr(r.hours, lang);
  const placeCols = [];
  if (street || city) {
    placeCols.push(`<div class="visit__col stack-4">
            <h3 class="visit__mode">${e(c.address)}</h3>
            <address class="visit__address">${[street, city].filter(Boolean).map(e).join('<br>')}</address>
            ${r.mapUrl ? `<a class="link" href="${e(r.mapUrl)}" target="_blank" rel="noopener">${e(c.route)}</a>` : ''}
            ${r.phone ? `<a class="link" href="tel:${e(r.phone)}">${e(formatPhone(r.phone))}</a>` : ''}
          </div>`);
  }
  if (hours) {
    placeCols.push(`<div class="visit__col stack-4"><h3 class="visit__mode">${e(c.hours)}</h3><p>${e(hours)}</p></div>`);
  }
  const modeCols = modes
    .filter((m) => m !== 'delivery')
    .slice(0, Math.max(0, 2 - placeCols.length))
    .map(
      (m) =>
        `<div class="visit__col stack-4"><h3 class="visit__mode">${e(c.modes[m][0])}</h3><p>${e(c.modes[m][1])}</p></div>`,
    );
  const fee = r.delivery?.fee;
  const payList = (r.payments || []).map((p) => c.payments[p]).filter(Boolean);
  const visitRows = [
    modes.includes('delivery')
      ? `<li><span>${e(c.modes.delivery[0])}</span><span>${e(Number.isFinite(fee) ? c.deliveryFee(formatPrice(fee, lang)) : c.deliveryAsk)}</span></li>`
      : '',
    payList.length
      ? `<li><span>${e(c.paymentLabel)}</span><span>${e(c.paymentWhen(joinWord(payList, c.or)))}</span></li>`
      : '',
  ].join('');
  const visitItem = byId.get(PHOTOS.visit) || drinks[0];
  const visit = `
  <section class="section" id="visit" data-place="visit" aria-labelledby="visit-h">
    <div class="wrap">
      <div class="section-head"><h2 id="visit-h">${e(c.visitTitle)}</h2></div>
      <div class="grid grid--top">
        <div class="visit visit--card span-6">
          <div class="visit__cols">
            ${[...placeCols, ...modeCols].join('\n            ')}
          </div>
          ${visitRows ? `<ul class="visit__rows">${visitRows}</ul>` : ''}
        </div>
        <figure class="pl-photo pl-photo--end span-6 start-7" style="--pl-r: 1; --pl-head: calc(1.25 * var(--t-h2) + var(--head-gap))">${img(visitItem)}</figure>
      </div>
    </div>
  </section>`;

  // ---------- 3. Напитки: две группы строками и постер roots рядом ----------
  const groups = [drinkCats.slice(0, 1), drinkCats.slice(1)].filter((g) => g.length);
  const groupHtml = groups
    .map((cats) => {
      const label = joinWord(
        cats.map((cat, n) => (n ? tr(cat.name, lang).toLowerCase() : tr(cat.name, lang))),
        c.and,
      );
      const rows = drinks
        .filter((i) => cats.some((cat) => cat.id === i.category))
        .map(
          (i) =>
            `<li><span class="rows__name">${e(tr(i.name, lang))}</span><span class="rows__value"${assumed}>${e(formatPrice(i.price, lang))}</span>${i.ingredients ? `<p>${e(tr(i.ingredients, lang))}</p>` : ''}</li>`,
        )
        .join('\n            ');
      return `<div class="menu-group span-4">
          <p class="t-label">${e(label)}</p>
          <ul class="rows">
            ${rows}
          </ul>
        </div>`;
    })
    .join('\n        ');
  const drinksSection = `
  <section class="section ground-surface" id="menu" style="--hm: 2" aria-labelledby="menu-h">
    <div class="wrap">
      <div class="section-head head-row">
        <h2 id="menu-h">${e(c.menuTitle)}</h2>
        <p class="head-aside">${e(c.menuAside)} <a class="link" href="${e(appHref())}">${e(c.fullMenu)}</a></p>
      </div>
      <div class="grid grid--top">
        ${groupHtml}
        <a class="pl-photo pl-photo--end menu-poster span-4" href="${e(appHref())}" aria-label="${e(c.posterLabel)}" style="--pl-r: 0.6709; --pl-head: calc(1.25 * var(--t-h2) + var(--head-gap))"><img src="${assetUrl('/img/poster.webp')}" srcset="${assetUrl('/img/poster-640.webp')} 640w, ${assetUrl('/img/poster.webp')} 1000w" sizes="(max-width: 639px) 100vw, (max-width: 1023px) 420px, 384px" width="1000" height="1491" alt="${e(c.posterAlt)}" loading="lazy" decoding="async"></a>
      </div>
    </div>
  </section>`;

  // ---------- 4. Торты: карточки с фото, по нажатию торт попадает в заказ ----------
  const cakeCard = (item) => {
    const name = tr(item.name, lang);
    return `<a class="tile goods span-3" href="${e(appHref(`add=${item.id}`))}" aria-label="${e(c.addTo(name))}">
          <div class="tile__media">${img(item, { sizes: '(max-width: 639px) 50vw, 282px', alt: `${name}: ${tr(item.description, lang)}` })}</div>
          <div class="goods__body"><h3 class="goods__name">${e(name)}</h3><span class="goods__price"${assumed}>${e(formatPrice(item.price, lang))}</span></div>
        </a>`;
  };
  const cakesSection = cakes.length
    ? `
  <section class="section" id="cakes" style="--hm: 2" aria-labelledby="cakes-h">
    <div class="wrap">
      <div class="section-head head-row">
        <h2 id="cakes-h">${e(c.cakesTitle)}</h2>
        <p class="head-aside">${e(c.cakesAside(cakes.length))} <a class="link" href="${e(appHref())}">${e(c.fullMenu)}</a></p>
      </div>
      <div class="grid goods-grid">
        ${cakes.slice(0, CAKES_ON_PAGE).map(cakeCard).join('\n        ')}
      </div>
    </div>
  </section>`
    : '';

  // ---------- 5. Акция: постер на всю ширину ----------
  const promo = r.promo
    ? `
  <section class="section promo" id="promo" aria-labelledby="promo-h">
    <div class="wrap">
      <div class="section-head head-row">
        <h2 id="promo-h">${e(tr(r.promo.title, lang))}</h2>
        <p class="head-aside">${e(tr(r.promo.text, lang))} <a class="link" href="${e(appHref())}">${e(c.fullMenu)}</a></p>
      </div>
      <figure class="promo-poster"><img src="${assetUrl('/img/promo.webp')}" srcset="${assetUrl('/img/promo-900.webp')} 900w, ${assetUrl('/img/promo.webp')} 1600w" sizes="(max-width: 639px) 100vw, 1200px" width="1600" height="671" alt="${e(c.promoAlt)}" loading="lazy" decoding="async"></figure>
    </div>
  </section>`
    : '';

  // ---------- 6. Одна фраза, которая загорается по словам при прокрутке ----------
  const about = `
  <section class="section statement" id="about" data-moment="word-highlight" aria-label="${e(c.aboutLabel)}">
    <div class="wrap">
      <p class="t-label">${e(c.aboutLabel)}</p>
      <p class="mo-wh__text">${c.about.replace('{cakes}', e(lang === 'uz' ? c.cakesCount(cakes.length) : cakesWord(cakes.length)))}</p>
    </div>
  </section>`;

  return `${head}
<body>
<!-- place: roots, smoothie bar. Deal: brand colours from the client's photographs (blush backdrop #f1e8e5,
     espresso ink, matcha-green action); type garamond (EB Garamond / Jost: a serif to answer the roots wordmark);
     nav-split; footer-columns (footer-visit re-dealt: no address yet); rhythm surface-pairs; buttons block;
     mark petal; the offer: list + the roots poster; the place: not used (no room photographs, the cakes take its screen as goods);
     type moment: name (close-word); moment: word-highlight (photo-chapters not used: studio squares only). -->
${header}
<main id="top">${hero}${visit}${drinksSection}${cakesSection}${promo}${about}
</main>${footer}`;
}
