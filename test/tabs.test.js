import { test } from 'node:test'; import assert from 'node:assert/strict'; import * as L from '../src/logic.js'; import { SHELF, YARD, roomTabs, kindOf, tabOf, homeOf, newOn } from '../src/ui/tabs.js'; import { ROOMS, ITEMS, OUT, WORKERS, FESTIVE, START, OPENINGS } from '../src/data.js';
const types = Object.keys(ROOMS).filter(t => t !== 'stairs'), bare = type => ({ id: -1, type, f: 0, cells: {}, x: 0, z: 0, w: 1, h: 1 });
test('everything that opens can be reached by a shelf', () => {
  L.load(L.newState({ all: true })); const inRooms = new Set(types.flatMap(t => Object.values(roomTabs(bare(t))).flat().map(q => q[1])));
  for (const k of [...START, ...OPENINGS.flatMap(o => o.unlock)]) { if (/^c:|^(open|day)$/.test(k)) continue; const home = homeOf(k);
    if (FESTIVE[k]) assert.ok(L.feastShelf && (FESTIVE[k].feast || FESTIVE[k].guest), k); else if (SHELF[home]) assert.ok(SHELF[home].some(q => q[1] === k), k + ' is not on ' + home); else if (home === 'items' || home === 'walls') assert.ok(inRooms.has(k), k + ' is in no room'); else assert.ok(home === 'kids' || WORKERS[k] && home === 'people' || ['floor', 'wall', 'door'].includes(k), k + ' has no home');
    if (home === 'out') assert.ok(tabOf(YARD.map(q => [q[0], [['out', k]].filter(() => kindOf(k) === q[0])]), k) >= 0, k); }
});
test('the mark of a new thing stands only on a shelf where it is found, and goes when it was looked at', () => {
  L.load(L.newState()); L.s.fresh = { slide: 1, wc: 1, cleaner: 1, g2: 1, sofa: 1, plant: 1 }; for (const k in L.s.fresh) L.s.un[k] = 1;
  assert.deepEqual(['out', 'rooms', 'people', 'kids', 'items'].map(h => newOn(h, 0).join()), ['slide', 'wc', 'cleaner', 'g2', ITEMS.sofa.rooms ? 'plant' : 'sofa,plant']); L.s.rooms.push(shape('staff')); assert.ok(newOn('items', 0).includes('sofa') || ROOMS.staff.need.sofa); L.seen(['slide']); assert.deepEqual(newOn('out', 0), []);
});
const shape = type => ({ ...bare(type), id: 77, cells: { '0,0': 1 } });
