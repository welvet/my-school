// For tests and show pages only: the game itself never furnishes or plans for the child.
import * as L from '../src/logic.js'; import { ROOMS, ITEMS } from '../src/data.js';
export const seeded = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const EXTRA = { class: { desk: 8, shelf: 1, plant: 1 }, fklass: { shelf: 1 }, wc: { toilet: 2 }, canteen: { table: 6, plant: 1 }, kitchen: { counter: 1 }, staff: { shelf: 1, plant: 1 }, gym: { mat: 3 }, music: { chair: 8, plant: 1 }, work: { bench: 8, shelf: 1 } };
const SIDES = [[0, 1], [1, 0], [-1, 0], [0, -1]];
// A door from the room to a place one can walk to, on the south side if possible. true when the room can be reached.
export function giveDoor(r) {
  if (L.linked(r)) return true; const street = L.ci(0, 0, 31), c = Object.keys(r.cells).map(k => k.split(',').map(Number));
  for (const [dx, dz] of SIDES) for (const [x, z] of [...c].reverse()) {
    if (L.inRoom(r, x + dx, z + dz) || !L.isFloor(r.f, x + dx, z + dz) || L.nextCell(street, L.ci(r.f, x + dx, z + dz)) < 0) continue;
    const px = x + .5 + dx * .35, pz = z + .5 + dz * .35, p = L.wallThingPlan('door', r.f, px, pz); if (p.ok && p.x === x && p.z === z && p.dx === dx && p.dz === dz && L.addWallThing('door', r.f, px, pz).ok && L.linked(r)) return true;
  }
  return false;
}
export function giveWindows(r, n = 2) {
  for (const [dx, dz] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) for (const k in r.cells) { const [x, z] = k.split(',').map(Number); if (L.have(r, 'window') >= n) return true; if (!L.isFloor(r.f, x + dx, z + dz)) L.addWallThing('window', r.f, x + .5 + dx * .35, z + .5 + dz * .35); }
  return L.have(r, 'window') > 0;
}
export function furnish(r) {
  let cost = 0, msg = ''; const spots = Object.keys(r.cells).map(k => k.split(',').map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]), need = ROOMS[r.type].need;
  for (const [t, want] of [...Object.entries(need), ...Object.entries(EXTRA[r.type] || {})]) {
    const D = ITEMS[t], seat = ['desk', 'chair', 'bench'].includes(t), mid = r.x + (r.w - D.w) / 2; let order = [...spots];
    if (seat) order = [...spots.filter(([x, z]) => z >= r.z + 2 && (x - r.x) % 2 === 0), ...spots.filter(([, z]) => z >= r.z + 2), ...spots];
    if (['board', 'piano', 'hoop'].includes(t)) order.sort((a, b) => a[1] - b[1] || Math.abs(a[0] - mid) - Math.abs(b[0] - mid));
    if (t === 'table') order = [...spots.filter(([x, z]) => (x - r.x) % 3 === 0 && (z - r.z) % 3 === 0), ...spots]; if (t === 'plant') order.reverse();
    for (const rot of D.back ? [0, 1, 3, 2] : [0]) for (const [x, z] of order) {
      if (L.have(r, t) >= want) break; const p = L.itemPlan(t, r.f, x, z, false, rot); if (/^Мало|^Оставь/.test(p.msg)) msg = p.msg;
      if (p.ok && p.x === x && p.z === z && L.addItem(t, r.f, x, z, rot).ok) cost += D.cost;
    }
    if (L.have(r, t) < (need[t] || 0)) return { ok: false, cost, msg: msg || 'Нет места: ' + D.name };
  }
  return { ok: L.furnished(r), msg, cost };
}
// A room with a door, furniture and, when there is an outer wall, windows. Returns the room.
export function makeRoom(t, f, x, z, w, h, windows = 2) {
  const p = L.addRoom(t, f, x, z, w, h); if (!p.ok) throw Error([t, f, x, z, w, h, p.msg].join(' ')); const r = L.s.rooms.find(q => q.id === p.id); if (t === 'stairs') return r;
  if (!giveDoor(r)) throw Error('no way to ' + t + ' ' + [f, x, z]); const q = furnish(r); if (!q.ok) throw Error(t + ' ' + q.msg); giveWindows(r, windows); return r;
}
const DAYS = [['L', 'L', 'play', 'L', 'lunch', 'L'], ['L', 'L', 'play', 'lunch', 'L', 'L'], ['L', 'play', 'L', 'L', 'L', 'lunch'], ['play', 'L', 'L', 'lunch', 'L', 'L']];
export function autoPlan(c) {
  const s = L.s, max = s.teachers.length < 3 ? 3 : 2, eat = i => s.classes.reduce((n, k) => n + (k !== c && k.plan[i]?.k === 'lunch' ? k.kids.length : 0), c.kids.length); let best = null;
  DAYS.forEach((day, n) => {
    const used = {}; let miss = 0; c.plan = Array(L.SLOTS).fill(null);
    day.forEach((k, i) => {
      if (k !== 'L') return c.plan[i] = { k }; const u = t => used[t.subj] || 0, t = s.teachers.filter(t => u(t) < max && L.canTeach(c, i, t).ok).sort((a, b) => u(a) - u(b) || b.skill - a.skill)[0];
      if (t) { used[t.subj] = u(t) + 1; c.plan[i] = { k: 'lesson', t: t.id }; } else { miss++; c.plan[i] = { k: 'free' }; }
    });
    const bad = miss * 10 + (L.ready('canteen') ? Math.max(0, eat(day.indexOf('lunch')) - L.seats().have) : 0) + n * .1; if (!best || bad < best.bad) best = { bad, miss, plan: c.plan };
  });
  c.plan = best.plan; return { ok: !best.miss, need: Math.ceil(best.miss / 2) };
}
// Any number of teachers at once, for tests that are not about hiring.
const lookOf = i => ({ skin: ['#ffd9b8', '#b97f55', '#f6c39a', '#8d5a3b', '#e0a878'][i % 5], hair: ['#6b4426', '#22222b', '#e0b04f', '#3b2a20', '#c7522a', '#a8672f'][i % 6], style: i % 4, shirt: ['#579adc', '#61b873', '#ac88d4', '#f9ca56', '#ed695c', '#50b7b7'][i * 5 % 6], pants: ['#41598d', '#98684b', '#4d4d68'][i % 3], skirt: i % 4 === 1 ? 1 : 0 });
export function staff(n) { for (let i = 0; L.s.teachers.length < n; i++) { if (i > 500) throw Error('no applicants'); if (L.s.cands.length) L.hire(L.s.cands[0].id); else { const k = Object.keys(L.s).length && L.subjects(); L.s.cands.push({ id: L.s.id++, name: 'Анна', subj: k[L.s.teachers.length % k.length], skill: 2, pay: 70, look: lookOf(L.s.teachers.length) }); } } }

// A helper for sure, also where the school does not want one: for tests and show pages about the work, not about hiring.
export function helper(role) { const w = L.nextWorker(role), id = L.s.id++; L.s.workers.push({ ...w, id, role }); if (L.s.next) delete L.s.next[role]; return id; }
