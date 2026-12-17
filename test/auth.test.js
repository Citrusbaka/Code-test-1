import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractBearerToken, verifyToken } from '../src/auth/token.js';

const TOKEN = 'backend-code-test-token';

test('extracts the token from a Bearer header', () => {
  assert.equal(extractBearerToken(`Bearer ${TOKEN}`), TOKEN);
  assert.equal(extractBearerToken(`bearer ${TOKEN}`), TOKEN, 'scheme names are case-insensitive');
  assert.equal(extractBearerToken(`  Bearer   ${TOKEN}  `), TOKEN, 'extra whitespace is allowed');
});

test('returns null for headers that are not a Bearer token', () => {
  assert.equal(extractBearerToken(undefined), null);
  assert.equal(extractBearerToken(''), null);
  assert.equal(extractBearerToken('Bearer'), null);
  assert.equal(extractBearerToken(`Basic ${TOKEN}`), null);
  assert.equal(extractBearerToken(`Bearer${TOKEN}`), null);
  assert.equal(extractBearerToken(`Bearer ${TOKEN} extra`), null);
});

test('accepts the expected token', () => {
  assert.deepEqual(verifyToken(`Bearer ${TOKEN}`, TOKEN), { ok: true, token: TOKEN });
});

test('rejects a missing, malformed or wrong token', () => {
  const rejected = { ok: false, message: 'Unauthenticated: a valid Bearer token is required' };
  assert.deepEqual(verifyToken(undefined, TOKEN), rejected);
  assert.deepEqual(verifyToken(`Bearer ${TOKEN}x`, TOKEN), rejected);
  assert.deepEqual(verifyToken(`Bearer ${TOKEN}`.toUpperCase(), TOKEN), rejected);
  assert.deepEqual(verifyToken(`Bearer wrong-token`, TOKEN), rejected);
});
