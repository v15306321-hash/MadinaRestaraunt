export const LANGS = ['ru', 'uz'];

export function pickLang(value) {
  return LANGS.includes(value) ? value : 'ru';
}

/** Локализованное поле вида { ru, uz } */
export function tr(field, lang = 'ru') {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  return field[lang] || field.ru || '';
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CURRENCY = { ru: 'сум', uz: "so'm" };

export function formatNumber(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatPrice(n, lang = 'ru') {
  return `${formatNumber(n)} ${CURRENCY[lang] || CURRENCY.ru}`;
}

/** +998901234567 → +998 90 123 45 67 */
export function formatPhone(phone) {
  const m = /^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(phone || '');
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone || '';
}

/**
 * Нормализует телефон. Узбекские номера приводятся к +998XXXXXXXXX,
 * остальные международные принимаются как есть (10–15 цифр с «+»).
 */
export function normalizePhone(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  if (trimmed.startsWith('+') && digits.length >= 10 && digits.length <= 15 && !digits.startsWith('998')) {
    return `+${digits}`;
  }
  return null;
}

export function cleanText(value, max) {
  if (value == null) return '';
  return String(value)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/\s+\n/g, '\n')
    .trim()
    .slice(0, max);
}
