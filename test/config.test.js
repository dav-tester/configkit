'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { load, merge, fromEnv, get, set } = require('../index.js');

test('merge is deep and does not mutate the base', () => {
  const base = { a: { b: 1, c: 2 } };
  const out = merge(base, { a: { c: 3, d: 4 } });
  assert.deepStrictEqual(out, { a: { b: 1, c: 3, d: 4 } });
  assert.deepStrictEqual(base, { a: { b: 1, c: 2 } });
});

test('fromEnv builds nested paths from double underscores', () => {
  const env = { APP_PORT: '8080', APP_DB__HOST: 'db', APP_DEBUG: 'true' };
  assert.deepStrictEqual(fromEnv('APP_', env), {
    port: 8080, db: { host: 'db' }, debug: true,
  });
});

test('fromEnv ignores variables without the prefix', () => {
  assert.deepStrictEqual(fromEnv('APP_', { OTHER: '1' }), {});
});

test('load merges base, file and env in order', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'configkit-'));
  const file = path.join(dir, 'config.json');
  fs.writeFileSync(file, JSON.stringify({ port: 4000, db: { host: 'file-host' } }));

  const config = load({
    base: { port: 3000, db: { host: 'base-host', pool: 5 } },
    file: file,
    envPrefix: 'APP_',
    environment: { APP_PORT: '9000' },
  });

  assert.strictEqual(config.port, 9000);
  assert.strictEqual(config.db.host, 'file-host');
  assert.strictEqual(config.db.pool, 5);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a missing file is ignored by default', () => {
  const config = load({ file: '/nonexistent/configkit.json', environment: {} });
  assert.deepStrictEqual(config, {});
});

test('a missing file throws when allowMissingFile is false', () => {
  assert.throws(() => load({ file: '/nonexistent/configkit.json', allowMissingFile: false, environment: {} }));
});

test('get and set use dot paths', () => {
  const obj = { a: { b: { c: 1 } } };
  assert.strictEqual(get(obj, 'a.b.c'), 1);
  assert.strictEqual(get(obj, 'a.x.y', 'fallback'), 'fallback');
  set(obj, 'a.b.d', 2);
  assert.strictEqual(obj.a.b.d, 2);
});

test('coercion can be turned off', () => {
  const config = load({ coerce: false, envPrefix: 'APP_', environment: { APP_PORT: '8080' } });
  assert.strictEqual(config.port, '8080');
});

test('JSON literals in the environment are parsed', () => {
  const config = load({ envPrefix: 'APP_', environment: { APP_LIST: '[1,2]' } });
  assert.deepStrictEqual(config.list, [1, 2]);
});
