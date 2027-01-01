// One door for everything: where a thing that is wanted has its home. Only thinks, touches no page: tested in test/go.test.js.
// The homes: shelf (tray, take), room (room, tab, take), size (room), people (side, role), plan (cls), kids (cls), view (f), day.
import { ROOMS, ITEMS, OUT, WORKERS, PRICE, FESTIVE } from '../data.js';
import * as L from '../logic.js';
/* ---------- several houses: which one is meant ---------- */
let last = null; // the cell where the child built or pressed last
export const workAt = (x, z) => { last = x == null ? null : { x, z }; };
const cellOf = r => Object.keys(r.cells)[0].split(',').map(Number);
// The houses that have storey f, the one that is meant first: that of the last work, then its neighbours. Before the first class the coins are enough for one house only: the one that is nearest to being ready.
export function houses(f = 0) {
  const all = L.buildings().filter(b => b.height > f); if (all.length < 2) return all; let rank = () => 0;
  if (!L.s.classes.length) { const r = L.s.rooms.find(r => r.type === 'class'), own = r && L.buildingAt(...cellOf(r)); rank = b => b === own ? -1 : (L.cells(0, b) < 20 ? 1e6 : 0) + L.missingWalls(0, b).length * PRICE.wall + (b.doors.length ? 0 : PRICE.door); }
  else if (last) { const own = L.buildingAt(last.x, last.z), off = (v, a, n) => Math.max(a - v, 0, v - a - n + 1); rank = b => b === own ? -1 : Math.hypot(off(last.x, b.x, b.w), off(last.z, b.z, b.h)); }
  return all.map(b => [rank(b), b]).sort((a, b) => a[0] - b[0]).map(e => e[1]);
}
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
export const wayTo = q => q.door ? { point: ['build', 'door'], f: 0, why: FIRST.door } : { point: ['build', 'wall'], f: q.f, why: FIRST.walls };
export const FIRST = { walls: 'Сначала подними все стены', door: 'Сначала поставь входную дверь' };
// One storey more, wherever: first what is begun, then up where the stairs are ready. Who builds low houses is shown a place for one more, who builds high the stairs.
export function higher() {
  const all = houses(0), big = (f, b) => !f || L.cells(f, b) > 20;
  for (const b of all) for (let f = 0; f < b.height; f++) { if (!big(f, b)) return { point: ['build', 'floor'], f }; if (L.wallGap(f, b)) return { point: ['build', 'wall'], f }; if (!f && !b.doors.length) return { point: ['build', 'door'], f }; }
  const up = all.find(b => b.height < L.MAXF && L.canFloor(b.height, b)); if (up) return { point: ['build', 'floor'], f: up.height };
  return (all.length < 2 || all.some(b => b.stairs.length)) && all.some(b => placeIn('stairs', 0, b)) ? { point: ['build', 'stairs'], f: 0 } : { point: ['build', 'floor'], f: 0, house: true };
}
// A room without a door, or one that nobody can walk to: one more door in the right wall helps.
export const noDoor = r => r.type !== 'stairs' && (!L.doorsOf(r).length || way(r)?.x != null && !below(r));
// Where the missing door goes, or { msg, at } when something else must happen first. Asked in every picture, so it is remembered.
let wayAt = -1, ways = new Map();
export const way = r => { if (L.linked(r)) return null; if (wayAt !== L.version) { wayAt = L.version; ways = new Map(); } if (!ways.has(r.id)) ways.set(r.id, L.wayDoor(r)); return ways.get(r.id); };
const below = r => { const w = way(r); return w?.x != null && w.f != null && w.f !== r.f ? w : null; };
// What keeps a room from the way when no door of its own helps: { msg, at?, to? }. to: where the button leads.
export const blocked = r => { if (!r || r.type === 'stairs' || !L.doorsOf(r).length) return null; const w = below(r); if (w) return { msg: 'Нужна дверь у лестницы', to: { point: ['walls', 'door'], room: w.room, f: w.f } }; const q = way(r); return q?.msg ? { ...q, to: q.entrance ? { point: ['build', 'door'], room: r.id, f: 0 } : /коридор/i.test(q.msg) ? { point: ['build', 'floor'], f: q.f ?? r.f } : null } : null; };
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
// Does the room need more of this thing? The key may come from a task, so it can be a room, a helper or nothing at all.
export const lacks = (r, k) => k === 'door' ? noDoor(r) : !!ITEMS[k] && (L.needs(r)[k] || 0) > L.have(r, k);
// What the rules advise about washing hands in this canteen, or undefined. Asked in every picture, so it is remembered.
let handsAt = '', handsIs = [];
export const handsTip = r => { if (r?.type !== 'canteen' || missing(r)) return; const key = L.version + '/' + L.s.day; if (key !== handsAt) { handsAt = key; handsIs = L.advice().filter(a => ['basin', 'tap'].includes(a.key)); } return handsIs.find(a => a.room === r.id); };
// A canteen that is too full for a basin has to grow first.
const noPlace = r => handsTip(r)?.point[0] === 'room';
const byId = id => L.s.rooms.find(r => r.id === id);
const open = (list, k) => list.filter(r => r.type === k);
const at_ = t => t.f != null ? { f: t.f } : {};
// t: { point: [kind, key], room?, cls? }, f: the storey that is seen, near: the room touched last.
export function where(t, f = 0, near = null) {
  const s = L.s, [k, v, type] = t?.point || []; if (!k) return null;
  const real = s.rooms.filter(r => r.type !== 'stairs'), at = r => ({ f: r.f, room: r.id }), need = r => { const m = missing(r); return { home: 'room', ...at(r), tab: m ? 'need' : r.type === 'canteen' ? 'food' : 'items', take: m }; };
  // the room touched last, one on this storey, any
  const best = l => l.find(r => r.id === near) || l.find(r => r.f === f) || l[0], own = t.room && byId(t.room);
  if (k === 'day') return { home: 'day' };
  if (k === 'thing') { const b = L.broken().find(b => b.id === +v); return b ? { home: 'thing', id: b.id, f: b.f } : null; } // something broken: only to be seen and pressed
  if (k === 'view') return { home: 'view', f: +v };
  if (k === 'feast') return L.feastShelf().length ? { home: 'shelf', tray: 'feast', ...(OUT[v] ? { f: 0 } : {}), take: v ? [toolOf(v), v] : null } : null;
  if (k === 'guest' || FESTIVE[v]?.guest) return own ? { home: 'room', ...at(own), tab: 'guest', take: v ? [toolOf(v), v] : null } : null; // what a guest needs hangs on a tab of that class
  if (k === 'people') return { home: 'people', side: WORKERS[v] ? 'jobs' : '', role: WORKERS[v] ? v : null };
  if (k === 'plan') return { home: 'plan', cls: t.cls || (byId(+v) ? null : +v) || null, slot: t.slot ?? null, name: t.slot == null ? null : t.name || t.text?.split(': ').at(-1) || null };
  if (k === 'kids') return { home: 'kids', cls: t.cls || null, room: t.room || null };
  if (k === 'food') { const r = best(open(real, 'canteen')); return r ? { ...need(r), tab: 'food', take: null } : where({ point: ['rooms', 'canteen'] }, f, near); }
  if (k === 'room') { const r = byId(+v); return r ? noPlace(r) ? { home: 'size', ...at(r) } : need(r) : null; }
  if (k === 'out') return { home: 'shelf', tray: 'out', f: 0, take: OUT[v] ? ['out', v] : null };
  if (k === 'build') return v === 'stairs' ? { home: 'shelf', tray: 'build', ...at_(t), take: ['room', 'stairs'] } : { home: 'shelf', tray: 'build', ...(v === 'door' ? { f: 0 } : at_(t)), take: v ? [v, v] : null };
  if (k === 'rooms') { // a room of this kind that is not finished is finished first
    if (own) return need(own); const r = best(open(real, v).filter(missing)); if (r) return need(r);
    return { home: 'shelf', tray: 'rooms', ...(t.f != null ? { f: t.f } : {}), take: ROOMS[v] ? ['room', v] : null };
  }
  if (k === 'items') { const r = own || best(real.filter(r => (!type || r.type === type) && missing(r)?.[1] === v)) || best(real.filter(r => (!type || r.type === type) && (!v || lacks(r, v)))) || best(real.filter(r => ITEMS[v]?.rooms?.includes(r.type))) || null;
    if (!r && ITEMS[v]?.rooms) return where({ point: ['rooms', ITEMS[v].rooms[0]] }, f, near);
    return r && missing(r) ? { ...need(r), ...(lacks(r, v) && v !== 'door' ? { take: [toolOf(v), v] } : {}) } : { home: 'room', ...(r ? at(r) : { room: null }), tab: r && L.needs(r)[v] ? 'need' : 'items', take: v ? ['item', v] : null }; }
  if (k === 'walls') { if (own && v === 'door' && noDoor(own)) return need(own);
    const r = own || (v === 'door' ? best(real.filter(noDoor)) : best(real.filter(r => L.isHome(r) && (v !== 'window' || !L.have(r, 'window')))) || best(real.filter(r => L.isHome(r)))) || null;
    return { home: 'room', ...(r ? at(r) : { room: null }), tab: r && v === 'door' && noDoor(r) ? 'need' : 'walls', take: v ? ['hang', v] : null }; }
  return null;
}
// Does the goal g want something in this very room? A room that still lacks things speaks of those first; only the first tasks, about the first class, go before.
export function wantsHere(r, g, f = 0, near = null) {
  if (!g || !['walls', 'items'].includes(g.point[0])) return false; const k = g.point[1], lack = missing(r);
  return (!lack || L.s.task < 9 || lack[1] === k || lacks(r, k)) && where(g, f, near)?.room === r.id;
}
// The one next useful thing for the learning of a class. Asked in every picture, so it thinks again only when something is different.
let hintKey = '', hintIs = null;
export function starHint() {
  const s = L.s, key = [L.version, Math.floor(s.money), s.day, s.food, s.workers.length, s.teachers.map(t => t.id), s.cands.map(t => t.id), s.classes.map(c => [c.id, c.smart, c.happy, c.kids.length, c.plan.map(p => p ? p.t || p.k : 0)])].join();
  if (key !== hintKey) { hintKey = key; hintIs = L.smartHint(); } return hintIs;
}
export const starTask = () => /звёзд за учёбу/.test(L.task()?.text || '') && !L.progress()?.done ? starHint() : null;
// The broken thing of the task, when somebody is there to mend it: the child may call for it.
export const firstBroken = () => L.task()?.say && L.s.workers.some(w => w.role === 'cleaner') ? L.broken().find(b => b.id === L.s.mend.first?.id) || null : null;
// What the task wants next: { point, room?, f? }. Looks at what is still missing, so a task with several parts never points at a part that is ready.
export function wanted(now = 0) {
  const t = L.task(), s = L.s; if (!t || L.progress()?.done) return null;
  const sick = firstBroken(); if (sick) return { point: ['thing', sick.id], f: sick.f };
  const p = (typeof t.point === 'function' ? t.point(s, L) : t.point) || [];
  const fill = r => { const [tool, k] = missing(r) || []; return { point: k ? [tool === 'hang' ? 'walls' : 'items', k, r.type] : ['room', r.id], room: r.id, f: r.f }; };
  const invite = r => { const b = blocked(r); return b ? { ...(b.to || { point: ['room', r.id], room: r.id, f: r.f }), why: b.msg } : { point: ['kids'], room: r.id }; };
  const make = k => { const r = s.rooms.find(r => r.type === k && missing(r)); if (r) return fill(r); if (!s.classes.length && p[0] === 'build' && p[1] !== k) return { point: p, ...(p[1] === 'door' ? { f: 0 } : {}) }; const q = shellFor(k, now); return q ? wayTo(q) : s.classes.length ? L.needFloor(k) ? { point: ['build', 'floor'], why: 'Сначала построй ещё пол' } : L.roomFits(k, now) ? { point: ['rooms', k] } : { point: ['rooms', k], f: s.floors.findIndex((_, f) => L.roomFits(k, f)) } : { point: ['rooms', k] }; };
  if (p[0] === 'day') return { point: p }; const star = starTask(); if (star) return star.soon || !star.point ? { point: ['day'] } : star;
  if (/детей/.test(t.text) && s.classes.some(c => L.places(c).free && L.waiting(c.grade).length)) return { point: ['kids'] };
  if (p[0] === 'items') { const r = s.rooms.find(r => r.type !== 'stairs' && missing(r)); return r ? fill(r) : { point: p }; }
  if (/этаж/.test(t.text) && L.cells(0)) return higher();
  for (const k of [p[1], ...t.unlock]) {
    if (k === 'class') { const r = s.rooms.find(r => r.type === k && !missing(r) && !L.classOf(r)); return r ? invite(r) : make(k); }
    if (ROOMS[k] && k !== 'stairs') { if (!L.ready(k) && !(k === 'dish' && L.ready('kitchen'))) return make(k); }
    else if (OUT[k]?.road) { if (!L.outs(o => o.t === k)) return { point: ['out', k] }; }
    else if (WORKERS[k]) { if (!s.workers.some(w => w.role === k)) return { point: ['people', k] }; }
    else if (k === 'open' && !p[0]) { const r = s.rooms.find(r => r.type === 'class' && !missing(r) && !L.classOf(r)); return r ? invite(r) : make('class'); }
  }
  if (p[0] === 'rooms') return ROOMS[p[1]] ? make(p[1]) : { point: p };
  if (p[0] === 'plan') return { point: p, cls: s.classes.find(c => !L.planReady(c).ok)?.id };
  if (p[1] === 'stairs') { const q = shellFor('stairs', now), w = !q && stairsDoor(now); if (q) return wayTo(q); if (w) return { point: ['walls', 'door'], room: w.room, f: w.f, why: 'Сначала сделай сюда дверь' }; }
  return p[0] ? { point: p } : null;
}
