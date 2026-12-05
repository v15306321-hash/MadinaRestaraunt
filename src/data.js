import { readFileSync } from 'node:fs';
import { assetUrl } from './assets.js';
import { tr } from './util.js';

const dataDir = new URL('../data/', import.meta.url);
const readJson = (name) => JSON.parse(readFileSync(new URL(name, dataDir), 'utf8'));

export const menu = readJson('menu.json');
export const restaurant = readJson('restaurant.json');
export const itemsById = new Map(menu.items.map((item) => [item.id, item]));

validateMenu(menu);
for (const item of menu.items) {
  item.image = assetUrl(item.image);
  if (item.thumb) item.thumb = assetUrl(item.thumb);
}

function validateMenu(m) {
  const categoryIds = new Set(m.categories.map((c) => c.id));
  const seen = new Set();
  for (const item of m.items) {
    if (seen.has(item.id)) throw new Error(`menu.json: повторяется id «${item.id}»`);
    seen.add(item.id);
    if (!categoryIds.has(item.category)) {
      throw new Error(`menu.json: у «${item.id}» неизвестная категория «${item.category}»`);
    }
    if (!Number.isInteger(item.price) || item.price <= 0) {
      throw new Error(`menu.json: у «${item.id}» неверная цена`);
    }
  }
}

/** Меню для клиентов (Mini App и сайт) с учётом стоп-листа. */
export function publicMenu(stopList = []) {
  const stopped = new Set(stopList);
  return {
    restaurant: {
      name: restaurant.name,
      tagline: restaurant.tagline,
      kind: restaurant.kind,
      promo: restaurant.promo,
      city: restaurant.city,
      address: restaurant.address,
      landmark: restaurant.landmark,
      phone: restaurant.phone,
      hours: restaurant.hours,
      mapUrl: restaurant.mapUrl,
      instagram: restaurant.instagram,
      orderModes: restaurant.orderModes,
      payments: restaurant.payments,
      delivery: restaurant.delivery,
    },
    assets: { promo: assetUrl('/img/promo.webp'), promoSmall: assetUrl('/img/promo-900.webp') },
    categories: menu.categories,
    items: menu.items.map((item) => ({ ...item, available: !stopped.has(item.id) })),
  };
}

export const itemName = (id, lang) => tr(itemsById.get(id)?.name, lang) || id;
