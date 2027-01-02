// What a house or a room still lacks. Only thinks, touches no page: tested in test/go.test.js.
import { ROOMS, ITEMS } from '../data.js';
import * as L from '../logic.js';
export const houses = (f = 0) => L.buildings().filter(b => b.height > f);
// May a room of this kind stand in the house b on storey f? 'ok', or 'walls' / 'door': there is place, but that is missing first. null: no place.
let stateAt = -1, states = new Map();
function placeIn(k, f, b) {
  if (stateAt !== L.version) { stateAt = L.version; states = new Map(); } const key = [k, f, b.n].join(); if (states.has(key)) return states.get(key); let is = null;
  if (k !== 'stairs' || !b.stairs.length) { const bare = L.wallGap(f, b) ? 'walls' : b.doors.length ? '' : 'door', [p, q] = ROOMS[k].min, sizes = p === q || k === 'stairs' ? [[p, q]] : [[p, q], [q, p]];
    const free = (x, z, w, h) => { for (let i = 0; i < w * h; i++) { const a = x + i % w, c = z + Math.floor(i / w); if (!L.isFloor(f, a, c) || L.roomAt(f, a, c) || L.thingAt(f, a, c)) return false; } return true; };
    search: for (const [x, z] of b.cells) for (const [w, h] of sizes) if (free(x, z, w, h)) { if (bare) { is = bare; break search; } const r = L.roomPlan(k, f, x, z, w, h); if (r.ok || r.poor || /дверь/.test(r.msg)) { is = 'ok'; break search; } } }
  states.set(key, is); return is;
}
// What a new room of this kind waits for: null when some house is ready for it (or none has place), else { f, x, z, door? }: the missing wall, or the house without an entrance.
export function shellFor(k, f) {
  let one = null; for (const b of houses(f)) { const is = placeIn(k, f, b); if (is === 'ok') return null; if (is && !one) one = is === 'door' ? { f: 0, x: b.cells[0][0], z: b.cells[0][1], door: true } : L.wallGap(f, b); } return one;
}
// Why a room of this kind cannot be drawn on storey f just now, in a few words; '' when it can.
export function cannot(k, f) {
  if (!L.cells(f)) return 'Сначала нарисуй пол'; const q = shellFor(k, f); if (q) return q.door ? 'Сначала поставь входную дверь' : 'Сначала подними все стены';
  return k === 'stairs' && stairsDoor(f) ? 'Сначала нужна ещё дверь' : L.roomFits(k, f) ? '' : 'Сначала построй ещё пол';
}
// A room without a door, or one that nobody can walk to: one more door in the right wall helps.
export const noDoor = r => r.type !== 'stairs' && (!L.doorsOf(r).length || way(r)?.x != null && !below(r));
// Where the missing door goes, or { msg } when something else must happen first. Asked in every picture, so it is remembered.
let wayAt = -1, ways = new Map();
export const way = r => { if (L.linked(r)) return null; if (wayAt !== L.version) { wayAt = L.version; ways = new Map(); } if (!ways.has(r.id)) ways.set(r.id, L.wayDoor(r)); return ways.get(r.id); };
const below = r => { const w = way(r); return w?.x != null && w.f != null && w.f !== r.f ? w : null; };
// What keeps a room from the way when no door of its own helps, in a few words, else ''.
export const blocked = r => !r || r.type === 'stairs' || !L.doorsOf(r).length ? '' : below(r) ? 'Нужна дверь у лестницы' : way(r)?.msg || '';
// The stairs find place only where nobody can walk yet: the door that opens the way there, as wayDoor() gives it; else null.
let stairsAt = '', stairsIs = null;
export function stairsDoor(f) {
  const key = L.version + '/' + f; if (key === stairsAt) return stairsIs; stairsAt = key; stairsIs = null; let shut = null;
  for (const c of Object.keys(L.s.floors[f]?.cells || {})) { const [x, z] = c.split(',').map(Number), p = L.roomPlan('stairs', f, x, z, 2, 3); if (p.ok || p.poor) return null; if (!shut && /дверь/.test(p.msg)) shut = [x + 1, z + 3]; }
  if (shut) { const [x, z] = shut, w = L.wayDoor({ id: 'stairs' + shut, type: 'floor', f, x, z, w: 1, h: 1, cells: { [shut.join()]: 1 } }); if (w?.x != null) stairsIs = w; } return stairsIs;
}
// The first thing a room still needs: [tool, key], the door first. null when nothing is missing.
export const missing = r => { if (noDoor(r)) return ['hang', 'door']; const m = Object.entries(L.needs(r)).find(([k, n]) => L.have(r, k) < n); return m ? [toolOf(m[0]), m[0]] : null; };
export const toolOf = k => k === 'door' || ITEMS[k]?.place === 'wall' ? 'hang' : ITEMS[k] ? 'item' : 'out';
