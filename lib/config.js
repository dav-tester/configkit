'use strict';

const fs = require('node:fs');
const path = require('node:path');

const defaults = {
  envPrefix: '',
  file: null,
  allowMissingFile: true,
  coerce: true,
};

function configure(partial) {
  if (partial && typeof partial === 'object') Object.assign(defaults, partial);
}

function getDefaults() {
  return Object.assign({}, defaults);
}

function isPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function merge(base, next) {
  if (!isPlainObject(base)) return next;
  const out = Object.assign({}, base);
  for (const key of Object.keys(next || {})) {
    if (isPlainObject(next[key]) && isPlainObject(out[key])) {
      out[key] = merge(out[key], next[key]);
    } else {
      out[key] = next[key];
    }
  }
  return out;
}

function readFile(file, allowMissing) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    const allow = allowMissing === undefined ? defaults.allowMissingFile : allowMissing;
    if (e && e.code === 'ENOENT' && allow) return {};
    throw e;
  }
}

function coerceValue(raw) {
  if (!defaults.coerce) return raw;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (raw === 'null') return null;
  if (raw !== '' && !Number.isNaN(Number(raw))) return Number(raw);
  if ((raw.startsWith('{') && raw.endsWith('}')) || (raw.startsWith('[') && raw.endsWith(']'))) {
    try { return JSON.parse(raw); } catch (e) { return raw; }
  }
  return raw;
}

function fromEnv(prefix, env, coerce) {
  const out = {};
  const source = env || process.env;
  const p = prefix === undefined ? defaults.envPrefix : prefix;
  const doCoerce = coerce === undefined ? defaults.coerce : coerce;
  for (const key of Object.keys(source)) {
    if (p && !key.startsWith(p)) continue;
    const name = p ? key.slice(p.length) : key;
    if (!name) continue;
    const parts = name.toLowerCase().split('__').filter(Boolean);
    let node = out;
    for (let i = 0; i < parts.length - 1; i++) {
      node[parts[i]] = isPlainObject(node[parts[i]]) ? node[parts[i]] : {};
      node = node[parts[i]];
    }
    node[parts[parts.length - 1]] = doCoerce ? coerceValue(source[key]) : source[key];
  }
  return out;
}

function getPath(obj, dotted, fallback) {
  const parts = String(dotted).split('.');
  let node = obj;
  for (const p of parts) {
    if (node === null || node === undefined || typeof node !== 'object') return fallback;
    node = node[p];
  }
  return node === undefined ? fallback : node;
}

function setPath(obj, dotted, value) {
  const parts = String(dotted).split('.');
  let node = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!isPlainObject(node[parts[i]])) node[parts[i]] = {};
    node = node[parts[i]];
  }
  node[parts[parts.length - 1]] = value;
  return obj;
}

function load(options) {
  const opts = Object.assign({}, defaults, options || {});
  let config = merge({}, opts.base || {});
  if (opts.file) {
    const file = path.isAbsolute(opts.file) ? opts.file : path.resolve(process.cwd(), opts.file);
    config = merge(config, readFile(file, opts.allowMissingFile));
  }
  config = merge(config, fromEnv(opts.envPrefix, opts.environment, opts.coerce));
  return config;
}

module.exports = {
  load: load,
  merge: merge,
  fromEnv: fromEnv,
  get: getPath,
  set: setPath,
  configure: configure,
  getDefaults: getDefaults,
};
