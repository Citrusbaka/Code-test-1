import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig, DEFAULT_PORT } from '../src/config.js';
import { ConfigError } from '../src/errors.js';

test('reads the token and the port', () => {
  assert.deepEqual(loadConfig({ AUTH_TOKEN: 'secret-token', PORT: '8080' }), {
    authToken: 'secret-token',
    port: 8080,
  });
});

test('falls back to the default port when PORT is missing or blank', () => {
  assert.equal(loadConfig({ AUTH_TOKEN: 'secret-token' }).port, DEFAULT_PORT);
  assert.equal(loadConfig({ AUTH_TOKEN: 'secret-token', PORT: '  ' }).port, DEFAULT_PORT);
});

test('trims surrounding whitespace from the token', () => {
  assert.equal(loadConfig({ AUTH_TOKEN: '  secret-token  ' }).authToken, 'secret-token');
});

test('fails fast when AUTH_TOKEN is missing or blank', () => {
  assert.throws(() => loadConfig({}), ConfigError);
  assert.throws(() => loadConfig({ AUTH_TOKEN: '   ' }), ConfigError);
});

test('rejects a PORT that is not a valid port number', () => {
  for (const port of ['abc', '-1', '70000', '1.5']) {
    assert.throws(() => loadConfig({ AUTH_TOKEN: 'secret-token', PORT: port }), ConfigError);
  }
});
