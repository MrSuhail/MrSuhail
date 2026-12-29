const express = require('express');
const { validate } = require('../validate');
const { conflict, badRequest } = require('../errors');
const { createSettings } = require('../settings');

function view(db, config, settings) {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM opening_hours').get();
  return {
    store_name: settings.storeName(),
    store_name_from_env: settings.storeNameFromEnv(),
    hours_set: n > 0,
    timezone: config.timezone,
    currency_symbol: config.currencySymbol,
  };
}

/** Public store info, e.g. for a website header. */
function publicSettingsRouter(db, config) {
  const router = express.Router();
  const settings = createSettings(db, config);
  router.get('/store', (_req, res) => {
    const { store_name, timezone, currency_symbol } = view(db, config, settings);
    res.json({ name: store_name, timezone, currency_symbol });
  });
  return router;
}

function adminSettingsRouter(db, config) {
  const router = express.Router();
  const settings = createSettings(db, config);

  router.get('/settings', (_req, res) => res.json(view(db, config, settings)));

  // { "store_name": "..." }
  router.patch('/settings', (req, res) => {
    const data = validate(req.body, { store_name: { type: 'string', maxLength: 80 } }, { partial: true });
    if (data.store_name !== undefined) {
      if (settings.storeNameFromEnv()) throw conflict('The store name is set by STORE_NAME on the server; change it there.');
      if (data.store_name.length < 2) throw badRequest('The store name must be at least 2 characters');
      settings.set('store_name', data.store_name);
    }
    res.json(view(db, config, settings));
  });

  return router;
}

module.exports = { publicSettingsRouter, adminSettingsRouter };
