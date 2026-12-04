import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const publicDir = new URL('../public/', import.meta.url);
const urls = new Map();

/**
 * Адрес файла из public/ с меткой версии по его содержимому: /img/menu/lamb.webp?v=1a2b3c4d5e.
 * Заменили фото под тем же именем — после перезапуска меняется адрес, и браузеры
 * и Telegram сразу берут новый файл вместо сохранённого в кэше.
 */
export function assetUrl(path) {
  if (!urls.has(path)) {
    let url = path;
    try {
      const hash = createHash('sha1').update(readFileSync(new URL(`.${path}`, publicDir))).digest('hex');
      url = `${path}?v=${hash.slice(0, 10)}`;
    } catch {
      console.warn(`[assets] нет файла public${path}`);
    }
    urls.set(path, url);
  }
  return urls.get(path);
}
