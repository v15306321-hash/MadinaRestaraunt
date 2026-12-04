import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signInitData, validateInitData } from '../src/telegram-auth.js';

const TOKEN = '123456:TEST-token';
const now = Date.now();
const user = { id: 42, first_name: 'Азиз', language_code: 'uz' };
const fields = {
  query_id: 'AAE',
  user: JSON.stringify(user),
  auth_date: String(Math.floor(now / 1000) - 60),
  signature: 'abc',
};

test('принимает корректную подпись', () => {
  const result = validateInitData(signInitData(fields, TOKEN), TOKEN, { now });
  assert.equal(result.user.id, 42);
  assert.equal(result.user.first_name, 'Азиз');
  assert.equal(result.queryId, 'AAE');
});

test('отклоняет подделанные данные', () => {
  const signed = signInitData(fields, TOKEN);
  const tampered = signed.replace(encodeURIComponent('"id":42'), encodeURIComponent('"id":43'));
  assert.notEqual(tampered, signed);
  assert.equal(validateInitData(tampered, TOKEN, { now }), null);
});

test('отклоняет подпись другим токеном', () => {
  assert.equal(validateInitData(signInitData(fields, 'other:token'), TOKEN, { now }), null);
});

test('отклоняет устаревшие данные', () => {
  const old = { ...fields, auth_date: String(Math.floor(now / 1000) - 3 * 86400) };
  assert.equal(validateInitData(signInitData(old, TOKEN), TOKEN, { now, maxAgeSec: 86400 }), null);
});

test('отклоняет пустые и битые строки', () => {
  assert.equal(validateInitData('', TOKEN), null);
  assert.equal(validateInitData('hash=zzz', TOKEN), null);
  assert.equal(validateInitData(signInitData(fields, TOKEN), ''), null);
});
