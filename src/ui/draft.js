// A draft: floor, room, stairs or a new size of a room, drawn but not built. The rules are only asked; build() is the one place that pays.
// { type: 'floor' | a key of ROOMS, f, x, z, w, h, plan, join (a piece for the room id), id + sides (a new size) }. No page needed: tested in test/draft.test.js.
import { ROOMS } from '../data.js';
import * as L from '../logic.js';
// One cell is enough for more floor of a house; a new house needs 3 x 3. r: what is drawn, does it touch a house?
const joins = ({ x, z, w, h }) => { for (let a = x - 1; a <= x + w; a++) for (let b = z - 1; b <= z + h; b++) if ((a >= x && a < x + w || b >= z && b < z + h) && L.isFloor(0, a, b)) return true; return false; };
const least = (D, r) => D.type === 'floor' ? (D.f ? L.cells(D.f) : joins(r)) ? [1, 1] : [3, 3] : D.join ? [1, 1] : ROOMS[D.type].min;
// Asks the rules again. Over a room of the same kind a draft is only a piece of it when the pull began inside that room.
export function ask(D) {
  const p = D.sides ? L.sidesPlan(D.id, D.sides) : D.type === 'floor' ? L.floorPlan(D.f, D.x, D.z, D.w, D.h) : L.roomPlan(D.type, D.f, D.x, D.z, D.w, D.h);
  D.plan = p.grow && !D.join ? { ...p, ok: false, poor: undefined, msg: 'Место занято' } : p; if (D.sides) for (const k of ['x', 'z', 'w', 'h']) D[k] = p[k]; D.at = L.version + ',' + L.s.money; return D;
}
export const fresh = D => D.at === L.version + ',' + L.s.money ? D : ask(D);
// The size nearest to w x h that is not too small; a room may lie either way round.
export function atLeast([p, q], w, h) {
  if (w >= p && h >= q || w >= q && h >= p) return [w, h]; const one = [Math.max(w, p), Math.max(h, q)], two = [Math.max(w, q), Math.max(h, p)], far = ([a, b]) => Math.abs(a - w) + Math.abs(b - h); return far(one) <= far(two) ? one : two;
}
// Drawn from cell a to cell b: it grows from a in the direction of the mouse.
export function pull(type, f, a, b) {
  const in_ = type !== 'floor' && type !== 'stairs' && L.roomAt(f, a.x, a.z), D = { type, f, ...(in_ && in_.type === type ? { join: in_.id } : {}) }, [w, h] = type === 'stairs' ? [2, 3] : atLeast(least(D, { x: Math.min(a.x, b.x), z: Math.min(a.z, b.z), w: Math.abs(a.x - b.x) + 1, h: Math.abs(a.z - b.z) + 1 }), Math.abs(a.x - b.x) + 1, Math.abs(a.z - b.z) + 1);
  return ask(Object.assign(D, { x: b.x < a.x ? a.x - w + 1 : a.x, z: b.z < a.z ? a.z - h + 1 : a.z, w, h }));
}
// A click without a pull: a sensible size round that cell. No draft where another room stands: { msg } then.
export function click(type, f, x, z) { const p = L.fitPlan(type, f, x, z); if (type !== 'floor' && L.roomAt(f, x, z)) return { msg: p.msg }; return ask({ type, f, x: p.x, z: p.z, w: p.w, h: p.h }); }
export const size = r => ask({ type: r.type, f: r.f, id: r.id, sides: { n: 0, e: 0, s: 0, w: 0 }, x: r.x, z: r.z, w: r.w, h: r.h });
// Pulls a corner (cx, cz: -1 or 1) to a crossing of the grid. The other corner stays, and it stops at the smallest size.
export function corner(D, cx, cz, vx, vz) {
  if (D.sides) { // one row at a time, as far as it goes
    const go = (k, out) => { for (let i = 0; i < 40 && out(D); i++) { const step = out(D), was = D.sides; D = ask({ ...D, sides: { ...was, [k]: was[k] + step } }); if (/^(Нужно место|Комната должна)/.test(D.plan.msg) && step < 0) { D = ask({ ...D, sides: was }); break; } } };
    go(cx > 0 ? 'e' : 'w', D => Math.sign(cx > 0 ? vx - D.x - D.w : D.x - vx)); go(cz > 0 ? 's' : 'n', D => Math.sign(cz > 0 ? vz - D.z - D.h : D.z - vz)); return D;
  }
  const W = Math.max(1, cx > 0 ? vx - D.x : D.x + D.w - vx), H = Math.max(1, cz > 0 ? vz - D.z : D.z + D.h - vz), [w, h] = atLeast(least(D, { x: cx > 0 ? D.x : D.x + D.w - W, z: cz > 0 ? D.z : D.z + D.h - H, w: W, h: H }), W, H);
  return ask({ ...D, x: cx > 0 ? D.x : D.x + D.w - w, z: cz > 0 ? D.z : D.z + D.h - h, w, h });
}
export const move = (D, x, z) => ask({ ...D, x: Math.max(0, Math.min(L.GX - D.w, x)), z: Math.max(0, Math.min(L.GZ - D.h, z)) });
export const touched = D => !D.sides || Object.values(D.sides).some(Boolean);
// The only place that builds. The answer of the rules, with the id of the room.
export function build(D) {
  const p = ask(D).plan; if (!p.ok) return p;
  return D.sides ? L.resizeRoom(D.id, D.sides) : D.type === 'floor' ? L.addFloor(D.f, D.x, D.z, D.w, D.h) : L.addRoom(D.type, D.f, D.x, D.z, D.w, D.h);
}
const coinsWord = n => n % 10 === 1 && n % 100 !== 11 ? 'монеты' : 'монет';
// The entrance that this new floor would shut: it can be carried aside.
export const entranceIn = D => D.type === 'floor' && !D.f && /выход/.test(D.plan?.msg || '') ? L.s.doors.find(d => { const x = d.x + d.dx, z = d.z + d.dz; return x >= D.x && x < D.x + D.w && z >= D.z && z < D.z + D.h; }) || null : null;
// The house under the draft still waits for walls or an entrance: { f, x, z, door? }, else null.
export function firstFor(D) {
  const p = D.plan; if (!p || p.ok || D.sides) return null; if (/все стены/.test(p.msg)) return p.at || null; if (!/входную дверь/.test(p.msg)) return null;
  for (let i = 0; i < D.w * D.h; i++) { const x = D.x + i % D.w, z = D.z + Math.floor(i / D.w); if (L.buildingAt(x, z)) return { f: 0, x, z, door: true }; } return null;
}
// The cells to paint: all of the draft, with the stairwell that comes along; near: the floor of another house that is too close.
export function paint(D) {
  const p = D.plan, l = D.sides ? p.cells : D.join || D.type === 'floor' ? p.list : Array.from({ length: D.w * D.h }, (_, i) => [D.x + i % D.w, D.z + Math.floor(i / D.w)]), has = new Set(l.map(String)), well = (p.opens || []).flatMap(q => Array.from({ length: 6 }, (_, i) => [q.x + i % 2, q.z + (i >> 1)])).filter(e => !has.has(String(e)));
  return { cells: well.length ? [...l, ...well] : l, gone: D.sides ? p.gone : p.close || [] };
}
// What the board says: { name, size, say, bad, can, cost }
export function words(D) {
  const p = D.plan, stairs = D.type === 'stairs', short = p.poor && p.cost > L.s.money;
  return { name: D.type === 'floor' ? 'Пол' : ROOMS[D.type].name, size: stairs ? '' : `${D.w} × ${D.h}`, can: p.ok, bad: !p.ok, cost: p.cost, loud: !!(p.ok && p.lostMsg), say: p.ok && p.lostMsg ? p.lostMsg : p.ok && p.cost < 0 ? `Вернём ${-p.cost} ${coinsWord(-p.cost)}` : p.ok ? stairs ? 'Можно подвинуть' : D.join ? 'Станет больше' : 'Тяни за углы' : short ? `Не хватает ${p.poor} ${coinsWord(p.poor)}` : p.msg };
}
