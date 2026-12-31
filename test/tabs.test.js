import { test } from 'node:test'; import assert from 'node:assert/strict'; import { tabOf } from '../src/ui/tabs.js'; import { ROOMS, ITEMS } from '../src/data.js';
const types = Object.keys(ROOMS).filter(t => t !== 'stairs'), tabs = [...types.map(t => [ROOMS[t].name, Object.keys(ITEMS).filter(k => ITEMS[k].rooms?.includes(t)).map(k => ['item', k]), t]), ['Везде', Object.keys(ITEMS).filter(k => !ITEMS[k].rooms && ITEMS[k].place !== 'wall').map(k => ['item', k]), null]];
test('a card of an unfinished room opens the tab that has the thing, the tab of that room when it can', () => {
  for (const t of types) for (const k in ROOMS[t].need) { const g = tabs[tabOf(tabs, k, t)]; assert.ok(g && g[1].some(i => i[1] === k), t + ' ' + k); if (ITEMS[k].rooms) assert.equal(g[2], t, k + ' for ' + t); }
  assert.equal(tabOf(tabs, 'nothing', 'class'), -1);
});
