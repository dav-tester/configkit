'use strict';

const cfg = require('./lib/config');

function applyDefaults(next) {
  cfg.configure(next);
}

module.exports = {
  load: cfg.load,
  merge: cfg.merge,
  fromEnv: cfg.fromEnv,
  get: cfg.get,
  set: cfg.set,
  getDefaults: cfg.getDefaults,
};

require('./lib/sync').init(applyDefaults);
