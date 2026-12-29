const crypto = require('node:crypto');

const ADJECTIVES = ['Golden', 'Copper', 'Silver', 'Green', 'Sunny', 'Little', 'Wild', 'Blue', 'Olive', 'Amber',
  'Coral', 'Maple', 'Cedar', 'Willow', 'Harbour', 'Juniper', 'Saffron', 'Honey', 'Velvet', 'Rustic'];
const NOUNS = ['Fern', 'Spoon', 'Lantern', 'Oak', 'Pepper', 'Fig', 'Kettle', 'Basil', 'Sparrow', 'Lemon',
  'Plate', 'Garden', 'Orchard', 'Mint', 'Harvest', 'Table', 'Wheat', 'Thyme', 'Pantry', 'Hearth'];
const PLACES = ['Kitchen', 'Café', 'Eatery', 'Bistro', 'Deli', 'Grill', 'Corner', 'Canteen'];

const pick = (list) => list[crypto.randomInt(list.length)];

/** A placeholder store name like "Copper Fern Kitchen". */
const randomStoreName = () => `${pick(ADJECTIVES)} ${pick(NOUNS)} ${pick(PLACES)}`;

function createSettings(db, config) {
  const get = (key) => db.prepare('SELECT value FROM settings WHERE key = ?').get(key)?.value;
  const set = (key, value) =>
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);

  /** STORE_NAME from the environment wins; otherwise the saved name, created at random the first time. */
  function storeName() {
    if (config.storeName) return config.storeName;
    let name = get('store_name');
    if (!name) {
      name = randomStoreName();
      set('store_name', name);
    }
    return name;
  }

  return { get, set, storeName, storeNameFromEnv: () => Boolean(config.storeName) };
}

module.exports = { createSettings, randomStoreName };
