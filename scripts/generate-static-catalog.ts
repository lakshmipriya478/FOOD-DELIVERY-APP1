import fs from 'node:fs';
import path from 'node:path';
import { SEED_MENU_ITEMS, SEED_RESTAURANTS } from '../server/store.js';

const publicDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(
  path.join(publicDir, 'catalog.json'),
  JSON.stringify({ restaurants: SEED_RESTAURANTS, items: SEED_MENU_ITEMS }, null, 2)
);

console.log(`Generated public/catalog.json with ${SEED_RESTAURANTS.length} restaurants and ${SEED_MENU_ITEMS.length} dishes.`);
