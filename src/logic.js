// Rules of the game. No graphics here, so everything can be tested with node.
import { ROOMS, ITEMS, OUT, PRICE, SUBJ, FOOD, WORKERS, TASKS, NAMES, EVENTS } from './data.js';
export const GX = 44, GZ = 30, NZ = 32, MAXF = 5, SLOTS = 6, CLASS_MAX = 8;
const FL = GX * NZ, ALL = FL * MAXF;
export const ci = (f, x, z) => f * FL + z * GX + x;
export const cxyz = c => ({ f: Math.floor(c / FL), z: Math.floor((c % FL) / GX), x: c % GX });
const DIRS = [[0, 1], [1, 0], [-1, 0], [0, -1]];
export const edgeKey = (x, z, dx, dz) => dx ? `v${dx > 0 ? x + 1 : x},${z}` : `h${x},${dz > 0 ? z + 1 : z}`;
const pick = a => a[Math.floor(Math.random() * a.length)];
const sum = a => a.reduce((x, y) => x + y, 0);

export let s;              // the whole saved state
export let version = 0;    // grows with every building change
let edges = [], floorG, roomG, itemG, solidG, blockG, doorSet, fields, undoStack = [];

export function newState(opts = {}) {
  return { v: 1, opts: { litter: 'grow', all: false, ...opts }, money: opts.all ? 20000 : 2500, day: 1, task: 0, un: {}, floors: [{ cells: {}, walls: {} }],
    doors: [], rooms: [], items: [], out: [], paths: {}, stairs: null, classes: [], teachers: [], workers: [], cands: [], food: 'soup', litter: [], clean: 0, ev: { now: null, day: 0, seen: [] }, id: 1 };
}
export function load(state) {
  s = state; undoStack = []; s.ev ||= { now: null, day: 0, seen: [] };
  // A task added to the game later may unlock things an old save has not seen.
  for (let i = 0; i <= Math.min(s.task, TASKS.length - 1); i++) TASKS[i].unlock.forEach(k => s.un[k] = 1);
  if (!s.cands.length) newCands();
  rebuild();
}
export const unlocked = k => !!(s.opts.all || s.un[k]);

/* ---------- grids ---------- */
export function rebuild() {
  version++; edges = [];
  floorG = new Uint8Array(ALL); roomG = new Int32Array(ALL); itemG = new Int32Array(ALL); solidG = new Uint8Array(ALL); blockG = new Uint8Array(ALL);
  doorSet = new Set(); fields = new Map();
  s.floors.forEach((fl, f) => { for (const k in fl.cells) { const [x, z] = k.split(',').map(Number); floorG[ci(f, x, z)] = 1; } });
  for (const r of s.rooms) {
    for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) roomG[ci(r.f, x, z)] = r.id;
    doorSet.add(r.f + edgeKey(r.door.x, r.door.z, r.door.dx, r.door.dz));
    if (r.type === 'stairs') blockG[ci(r.f, r.x, r.z + 1)] = 1;
  }
  for (const d of s.doors) doorSet.add('0' + edgeKey(d.x, d.z, d.dx, d.dz));
  for (const i of s.items) { const D = ITEMS[i.t]; each(i.x, i.z, D.w, D.d, (x, z) => { itemG[ci(i.f, x, z)] = i.id; if (!D.thin && !D.flat) solidG[ci(i.f, x, z)] = 1; }); }
  for (const o of s.out) { const D = OUT[o.t]; each(o.x, o.z, D.w, D.d, (x, z) => { itemG[ci(0, x, z)] = o.id; if (D.solid || D.play && o.t !== 'stadium') solidG[ci(0, x, z)] = 1; }); }
}
const each = (x0, z0, w, h, fn) => { for (let z = z0; z < z0 + h; z++) for (let x = x0; x < x0 + w; x++) fn(x, z); };
const inside = (x, z) => x >= 0 && z >= 0 && x < GX && z < NZ;
export const isFloor = (f, x, z) => inside(x, z) && f >= 0 && f < MAXF && !!floorG[ci(f, x, z)];
export const roomAt = (f, x, z) => inside(x, z) ? s.rooms.find(r => r.id === roomG[ci(f, x, z)]) : null;
export const thingAt = (f, x, z) => { if (!inside(x, z)) return null; const id = itemG[ci(f, x, z)]; return id ? s.items.find(i => i.id === id) || s.out.find(i => i.id === id) : null; };

/* ---------- walking ---------- */
function pass(a, b, f, x, z, dx, dz) {
  if (blockG[b] || blockG[a]) return false;
  const A = floorG[a], B = floorG[b];
  if (f > 0 && !(A && B)) return false;
  if (!A && !B) return true;
  if (A && B && roomG[a] === roomG[b]) return true;
  return doorSet.has(f + edgeKey(x, z, dx, dz));
}
function stairLink(c) {
  const r = []; if (!s.stairs) return r;
  const { x, z } = s.stairs, p = cxyz(c);
  if (p.x !== x) return r;
  if (p.z === z + 2 && s.floors[p.f + 1]) r.push(ci(p.f + 1, x, z));
  if (p.z === z && p.f > 0) r.push(ci(p.f - 1, x, z + 2));
  return r;
}
function flood(starts, throughFurniture) {
  const d = new Int16Array(ALL).fill(-1), q = [...starts];
  starts.forEach(c => d[c] = 0);
  for (let i = 0; i < q.length; i++) {
    const c = q[i], p = cxyz(c);
    if (i >= starts.length && solidG[c] && !throughFurniture) continue; // may stand here, may not walk through
    for (const [dx, dz] of DIRS) {
      if (!inside(p.x + dx, p.z + dz)) continue;
      const n = ci(p.f, p.x + dx, p.z + dz);
      if (d[n] < 0 && pass(c, n, p.f, p.x, p.z, dx, dz)) { d[n] = d[c] + 1; q.push(n); }
    }
    for (const n of stairLink(c)) if (d[n] < 0) { d[n] = d[c] + 2; q.push(n); }
  }
  return d;
}
function field(goal, thr) { const k = goal * 2 + (thr ? 1 : 0); if (!fields.has(k)) { if (fields.size > 250) fields.clear(); fields.set(k, flood([goal], thr)); } return fields.get(k); }
// The next cell on the way from c to goal, or -1 when there is no way.
export function nextCell(c, goal) {
  let thr = false, F = field(goal, false);
  if (F[c] < 0) { thr = true; F = field(goal, true); if (F[c] < 0) return -1; }
  const p = cxyz(c), ok = n => thr || n === goal || !solidG[n]; let best = -1, bd = F[c];
  for (const n of stairLink(c)) if (F[n] >= 0 && F[n] < bd) { bd = F[n]; best = n; }
  const free = [];
  for (const [dx, dz] of DIRS) {
    if (!inside(p.x + dx, p.z + dz)) continue;
    const n = ci(p.f, p.x + dx, p.z + dz);
    if (!pass(c, n, p.f, p.x, p.z, dx, dz) || !ok(n)) continue;
    free.push([dx, dz, n]); if (F[n] >= 0 && F[n] < bd) { bd = F[n]; best = n; }
  }
  for (const [dx, , a] of free) if (dx) for (const [, dz, b] of free) if (dz) {
    const n = ci(p.f, p.x + dx, p.z + dz);
    if (ok(n) && F[n] >= 0 && F[n] < bd && pass(a, n, p.f, p.x + dx, p.z, 0, dz) && pass(b, n, p.f, p.x, p.z + dz, dx, 0)) { bd = F[n]; best = n; }
  }
  return best;
}
const reach = () => flood([ci(0, 0, NZ - 1)], true); // from the pavement
const roomsReached = R => s.rooms.every(r => R[ci(r.f, r.door.x, r.door.z)] >= 0);

/* ---------- undo and money ---------- */
const PART = ['floors', 'doors', 'rooms', 'items', 'out', 'paths', 'stairs'];
const snap = () => JSON.stringify(Object.fromEntries(PART.map(k => [k, s[k]])));
function commit(cost, fn) { undoStack.push({ b: snap(), cost }); if (undoStack.length > 40) undoStack.shift(); s.money -= cost; fn(); rebuild(); return { ok: true, cost }; }
export const canUndo = () => undoStack.length > 0;
export const clearUndo = () => { undoStack = []; };
export function undo() { const u = undoStack.pop(); if (!u) return false; Object.assign(s, JSON.parse(u.b)); s.money += u.cost; rebuild(); return true; }
const no = msg => ({ ok: false, msg });
const poor = () => unlocked('day') ? 'Мало монет. Начни день' : 'Мало монет. Сотри лишнее';
// Until the first class is open there is no income, so the coins for it must stay in the purse.
const lacks = r => sum(Object.entries(ROOMS.class.need).map(([t, n]) => Math.max(0, n - (r ? have(r, t) : 0)) * ITEMS[t].cost));
const bestClass = () => s.rooms.filter(r => r.type === 'class').sort((a, b) => lacks(a) - lacks(b))[0];
function reserve(walls = missingWalls(0).length) {
  const r = bestClass(), [w, h] = ROOMS.class.min;
  return walls * PRICE.wall + (s.doors.length ? 0 : PRICE.door) + lacks(r) + (r ? 0 : w * h * PRICE.room + 300);
}
// Why this cannot be bought, or ''. covered: the part of the reserve that this very thing is.
function broke(cost, covered = 0, walls) {
  if (cost > s.money) return poor();
  if (s.classes.length || covered >= cost) return '';
  return s.money - cost < reserve(walls) - covered ? 'Оставь монеты на класс' : '';
}

/* ---------- floor, walls, doors ---------- */
export const cells = f => Object.keys(s.floors[f]?.cells || {}).length;
export function perimeter(f) { // the same list until the building changes: do not modify it
  if (edges[f]) return edges[f]; const r = [];
  for (const k in s.floors[f]?.cells || {}) { const [x, z] = k.split(',').map(Number); for (const [dx, dz] of DIRS) if (!isFloor(f, x + dx, z + dz)) r.push({ k: edgeKey(x, z, dx, dz), x, z, dx, dz }); }
  return edges[f] = r;
}
export const wallsDone = f => cells(f) > 0 && perimeter(f).every(e => s.floors[f].walls[e.k]);
export const canFloor = f => f === 0 || !!s.floors[f] || (f < MAXF && !!s.stairs && wallsDone(f - 1));
export function openFloor(f) { // the stairwell comes for free, the child draws the rest
  if (f === 0 || s.floors[f] || !canFloor(f)) return;
  const { x, z } = s.stairs, fl = { cells: {}, walls: {} };
  each(x, z, 2, 4, (a, b) => { if (isFloor(f - 1, a, b)) fl.cells[a + ',' + b] = 1; });
  s.floors[f] = fl;
  s.rooms.push({ id: s.id++, type: 'stairs', f, x, z, w: 2, h: 3, door: { x: x + 1, z: z + 2, dx: 0, dz: 1 } });
  clearUndo(); rebuild();
}
export function floorPlan(f, x, z, w, h) {
  if (!s.floors[f]) return { ...no(s.stairs ? 'Сначала подними все стены' : 'Нужна лестница'), cost: 0, list: [] };
  const list = []; let msg = '';
  each(x, z, w, h, (a, b) => {
    if (isFloor(f, a, b)) return;
    if (f > 0) { if (isFloor(f - 1, a, b)) list.push([a, b]); return; }
    if (a < 1 || b < 1 || a > GX - 2 || b > GZ - 5) msg = 'Строй дальше от края';
    else if (thingAt(0, a, b)) msg = 'Сначала убери вещи';
    else if (s.doors.some(d => d.x + d.dx === a && d.z + d.dz === b)) msg = 'Тут выход. Рисуй рядом';
    list.push([a, b]);
  });
  const cost = list.length * PRICE.floor;
  if (!msg && !list.length) msg = f ? 'Рисуй над нижним этажом' : 'Пол есть. Рисуй рядом';
  if (!msg && cells(f) && !list.some(([a, b]) => DIRS.some(([dx, dz]) => isFloor(f, a + dx, b + dz)))) msg = 'Рисуй рядом со школой';
  if (!msg && f === 0 && s.doors.length) { // the way from the street to the doors stays open
    for (const [a, b] of list) floorG[ci(0, a, b)] = 1;
    const D = reach(); if (!roomsReached(D) || s.doors.some(d => D[ci(0, d.x + d.dx, d.z + d.dz)] < 0)) msg = 'Не загораживай вход';
    for (const [a, b] of list) floorG[ci(0, a, b)] = 0;
  }
  if (!msg) {
    const N = new Set(list.map(([a, b]) => a + ',' + b)), full = (a, b) => isFloor(f, a, b) || N.has(a + ',' + b);
    const walls = f ? undefined : missingWalls(0).filter(e => !N.has((e.x + e.dx) + ',' + (e.z + e.dz))).length + sum(list.map(([a, b]) => DIRS.filter(([dx, dz]) => !full(a + dx, b + dz)).length));
    msg = broke(cost, 0, walls);
  }
  return { ok: !msg, msg, cost, list };
}
export function addFloor(f, x, z, w, h) {
  const p = floorPlan(f, x, z, w, h); if (!p.ok) return p;
  return commit(p.cost, () => { for (const [a, b] of p.list) { s.floors[f].cells[a + ',' + b] = 1; delete s.paths[a + ',' + b]; } rebuild(); trimWalls(f); });
}
function trimWalls(f) { const P = new Set(perimeter(f).map(e => e.k)), W = s.floors[f].walls; for (const k in W) if (!P.has(k)) delete W[k]; }
const nearest = (list, px, pz, max) => { let b = null, bd = max; for (const e of list) { const d = Math.hypot(e.x + .5 + e.dx * .5 - px, e.z + .5 + e.dz * .5 - pz); if (d < bd) { bd = d; b = e; } } return b; };
export const missingWalls = f => perimeter(f).filter(e => !s.floors[f].walls[e.k]);
export function wallPlan(f, px, pz) { // one click builds a whole straight side
  const miss = missingWalls(f), e = nearest(miss, px, pz, 5);
  if (!e) return { ok: false, msg: miss.length ? 'Подведи мышку к краю пола' : cells(f) ? 'Все стены готовы' : 'Сначала нарисуй пол', list: [] };
  const at = (i) => miss.find(m => m.dx === e.dx && m.dz === e.dz && m.x === e.x + (e.dz ? i : 0) && m.z === e.z + (e.dx ? i : 0));
  const list = [e]; for (const d of [1, -1]) for (let i = d, m; (m = at(i)); i += d) list.push(m);
  const cost = list.length * PRICE.wall;
  return { ok: cost <= s.money, msg: cost > s.money ? poor() : '', cost, list };
}
export function addWall(f, px, pz) { const p = wallPlan(f, px, pz); return p.ok ? commit(p.cost, () => p.list.forEach(e => s.floors[f].walls[e.k] = 1)) : p; }
export function doorPlan(px, pz) {
  const e = nearest(perimeter(0).filter(e => s.floors[0].walls[e.k] && !s.doors.some(d => edgeKey(d.x, d.z, d.dx, d.dz) === e.k)), px, pz, 4);
  if (!e) return no('Поставь дверь в стену');
  if (roomAt(0, e.x, e.z)) return { ...no('Нужен коридор'), e };
  if (thingAt(0, e.x + e.dx, e.z + e.dz)) return { ...no('Сначала убери вещи'), e };
  if (reach()[ci(0, e.x + e.dx, e.z + e.dz)] < 0) return { ...no('Нужен выход на улицу'), e };
  const msg = broke(PRICE.door, s.doors.length ? 0 : PRICE.door);
  return { ok: !msg, msg, cost: PRICE.door, e };
}
export function addDoor(px, pz) { const p = doorPlan(px, pz); return p.ok ? commit(p.cost, () => s.doors.push({ x: p.e.x, z: p.e.z, dx: p.e.dx, dz: p.e.dz })) : p; }

/* ---------- rooms ---------- */
// A door in the back wall must leave room for what has to stand there.
function wallFits(type, x, z, w, [dx, dz]) {
  const free = dz === z ? [dx - x, x + w - 1 - dx] : [w];
  return Object.entries(ROOMS[type].need).filter(([t]) => ITEMS[t].wall).flatMap(([t, n]) => Array(n).fill(ITEMS[t].w)).sort((a, b) => b - a)
    .every(n => { const i = free.findIndex(q => q >= n); if (i < 0) return false; free[i] -= n; return true; });
}
export function roomPlan(type, f, x, z, w, h) {
  const R = ROOMS[type], fixed = type === 'stairs';
  if (fixed) { w = 2; h = 3; }
  const cost = fixed ? PRICE.stairs : w * h * PRICE.room, bad = msg => ({ ok: false, msg, cost, x, z, w, h });
  if (fixed && s.stairs) return bad('Лестница уже есть');
  if (!wallsDone(f)) return bad('Сначала подними все стены');
  if (!s.doors.length) return bad('Сначала поставь входную дверь');
  let miss = false, busy = false;
  each(x, z, w, h, (a, b) => { if (!isFloor(f, a, b)) miss = true; else if (roomAt(f, a, b) || thingAt(f, a, b)) busy = true; });
  if (miss) return bad('Строй внутри школы');
  if (busy) return bad('Место занято. Выбери другое');
  const [a, b] = R.min;
  if (!fixed && !(w >= a && h >= b || w >= b && h >= a)) return bad(`Нужно место ${a} на ${b}`);
  each(x, z, w, h, (p, q) => roomG[ci(f, p, q)] = -7);
  const D = reach(); let cut = false; // cut: a corridor is there, but no way leads to it
  const out = (X, Z, dx, dz) => { const k = ci(f, X + dx, Z + dz); if (!isFloor(f, X + dx, Z + dz) || roomG[k]) return false; if (D[k] < 0) cut = true; return D[k] >= 0; };
  let door = null; const c = [];
  if (fixed) c.push([x + 1, z + 2, 0, 1]);
  else {
    for (let i = w - 1; i >= 0; i--) c.push([x + i, z + h - 1, 0, 1]);
    for (let i = h - 1; i >= 0; i--) c.push([x + w - 1, z + i, 1, 0], [x, z + i, -1, 0]);
    for (let i = w - 1; i >= 0; i--) c.push([x + i, z, 0, -1]);
  }
  for (const e of c) if (out(...e) && wallFits(type, x, z, w, e)) { door = { x: e[0], z: e[1], dx: e[2], dz: e[3] }; break; }
  const others = roomsReached(D) && s.rooms.every(r => { const k = ci(r.f, r.door.x + r.door.dx, r.door.z + r.door.dz); return !roomG[k]; });
  const entry = s.doors.every(d => !roomG[ci(0, d.x, d.z)]);
  each(x, z, w, h, (p, q) => roomG[ci(f, p, q)] = 0);
  if (!entry) return bad('Не загораживай вход');
  if (!door && cut && f === 0) return bad('Поставь сюда входную дверь');
  if (!door) return bad(fixed ? 'Перед лестницей нужен коридор' : 'Оставь рядом коридор');
  if (!others) return bad('Другой комнате нужен коридор');
  const [mw, mh] = ROOMS.class.min, m = broke(cost, type === 'class' && !count('class') ? mw * mh * PRICE.room + 300 : 0); if (m) return bad(m);
  return { ok: true, cost, x, z, w, h, door };
}
export function addRoom(type, f, x, z, w, h) {
  const p = roomPlan(type, f, x, z, w, h); if (!p.ok) return p; let id;
  commit(p.cost, () => { id = s.id++; s.rooms.push({ id, type, f, x: p.x, z: p.z, w: p.w, h: p.h, door: p.door }); if (type === 'stairs') s.stairs = { x: p.x, z: p.z }; });
  return { ok: true, id, cost: p.cost };
}
export const itemsIn = r => s.items.filter(i => i.f === r.f && i.x >= r.x && i.x < r.x + r.w && i.z >= r.z && i.z < r.z + r.h);
export const have = (r, t) => itemsIn(r).filter(i => i.t === t).length;
export const furnished = r => Object.entries(ROOMS[r.type].need).every(([t, n]) => have(r, t) >= n);
export const readyRooms = type => s.rooms.filter(r => r.type === type && furnished(r));
export const count = type => s.rooms.filter(r => r.type === type).length;
export const ready = type => readyRooms(type).length;
export const outs = p => s.out.filter(p).length;
export const classOf = r => s.classes.find(c => c.room === r.id);

export function itemPlan(t, f, x, z, free) {
  const D = ITEMS[t], r = roomAt(f, x, z);
  if (!isFloor(f, x, z)) return { ...no('Ставь внутри школы'), x, z };
  if (r) { // keep the whole thing inside the room, so near a wall it still fits
    x = Math.max(r.x, Math.min(x, r.x + r.w - D.w)); z = Math.max(r.z, Math.min(z, r.z + r.h - D.d));
    if (D.wall) z = r.z;
  }
  const bad = msg => ({ ok: false, msg, x, z, cost: D.cost });
  if (!D.any && !(r && D.rooms.includes(r.type))) return bad('Поставь ' + ROOMS[D.rooms.find(count) || D.rooms[0]].to);
  let b = '';
  each(x, z, D.w, D.d, (a, c) => {
    if (!isFloor(f, a, c) || roomAt(f, a, c) !== r) b = 'Тут мало места';
    else if (thingAt(f, a, c)) b = 'Место занято';
    else if (r && r.door.x === a && r.door.z === c || s.rooms.some(q => q.f === f && q.door.x + q.door.dx === a && q.door.z + q.door.dz === c) || f === 0 && s.doors.some(d => d.x === a && d.z === c)) b = 'Не загораживай дверь';
  });
  if (r?.type === 'stairs') b = 'Лестница. Ставь рядом';
  if (b) return bad(b);
  const m = free ? '' : broke(D.cost, r && r === bestClass() && have(r, t) < (ROOMS.class.need[t] || 0) ? D.cost : 0); if (m) return bad(m);
  return { ok: true, x, z, cost: D.cost };
}
export function addItem(t, f, x, z) { const p = itemPlan(t, f, x, z); return p.ok ? commit(p.cost, () => s.items.push({ id: s.id++, t, f, x: p.x, z: p.z })) : p; }

// "Do it for me": fills a room with everything it needs.
export function furnish(r) {
  const keep = snap(), start = s.money; let cost = 0, n = 0;
  const put = (t, x, z) => {
    if (ITEMS[t].cost > s.money - cost) return false;
    const p = itemPlan(t, r.f, x, z, true); if (!p.ok || p.x !== x || p.z !== z) return false;
    s.items.push({ id: s.id++, t, f: r.f, x, z }); cost += ITEMS[t].cost; n++; rebuild(); return true;
  };
  const spots = [];
  for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) spots.push([x, z]);
  const need = Object.entries(ROOMS[r.type].need);
  for (const [t, want] of [...need, ...Object.entries(ROOMS[r.type].auto)]) { // the needed things first
    if (!furnished(r) && want !== ROOMS[r.type].need[t]) break; // no coins for them yet: keep their place free
    let left = want - have(r, t); const D = ITEMS[t], seat = ['desk', 'chair', 'bench'].includes(t);
    let order = spots.filter(([, z]) => D.wall ? z === r.z : seat ? z >= r.z + 2 : t === 'tdesk' ? z === r.z : true);
    const mid = r.x + (r.w - D.w) / 2;
    if (t === 'board' || t === 'piano' || t === 'hoop') order.sort((a, b) => Math.abs(a[0] - mid) - Math.abs(b[0] - mid));
    if (seat) order = [...order.filter(([x]) => (x - r.x) % 2 === 0), ...order.filter(([x]) => (x - r.x) % 2)];
    if (t === 'table') order = [...order.filter(([x, z]) => (x - r.x) % 3 === 0 && (z - r.z) % 3 === 0), ...order];
    if (t === 'plant') order.reverse();
    if (t === 'mat') order.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    if (t === 'tdesk') order = [...order, ...spots];
    for (const [x, z] of order) { if (left <= 0) break; if (put(t, x, z)) left--; }
  }
  if (!n) return no(start < 20 ? poor() : 'Тут уже всё есть');
  undoStack.push({ b: keep, cost }); s.money -= cost; rebuild();
  return { ok: true, cost };
}

/* ---------- outside ---------- */
export function outPlan(t, x, z) {
  const D = OUT[t]; x = Math.max(0, Math.min(x, GX - D.w)); z = D.road ? GZ - D.d : Math.max(0, Math.min(z, GZ - D.d));
  const bad = msg => ({ ok: false, msg, x, z, cost: D.cost }); let b = '';
  if (t === 'path') { if (isFloor(0, x, z) || s.paths[x + ',' + z]) b = 'Место занято'; }
  else each(x, z, D.w, D.d, (a, c) => {
    if (isFloor(0, a, c)) b = 'Ставь это на улице'; else if (thingAt(0, a, c)) b = 'Место занято';
    else if (s.doors.some(d => d.x + d.dx === a && d.z + d.dz === c)) b = 'Не загораживай вход';
  });
  b ||= broke(D.cost); if (b) return bad(b);
  return { ok: true, x, z, cost: D.cost };
}
export function addOut(t, x, z) {
  const p = outPlan(t, x, z); if (!p.ok) return p;
  return commit(p.cost, () => t === 'path' ? s.paths[p.x + ',' + p.z] = 1 : s.out.push({ id: s.id++, t, x: p.x, z: p.z }));
}

/* ---------- removing: always gives the money back ---------- */
function onePiece(f) { // a storey never falls apart into islands
  const base = f * FL, first = floorG.subarray(base, base + FL).indexOf(1); if (first < 0) return true;
  const seen = new Set([first]); for (const c of seen) for (const [dx, dz] of DIRS) { const x = c % GX + dx, z = Math.floor(c / GX) + dz; if (isFloor(f, x, z)) seen.add(z * GX + x); }
  return seen.size === cells(f) - 1; // one cell is being taken away
}
export function erasePlan(f, x, z) {
  const it = thingAt(f, x, z);
  if (it) return { ok: true, what: 'thing', it, cost: -(ITEMS[it.t] || OUT[it.t]).cost, name: (ITEMS[it.t] || OUT[it.t]).name };
  const r = roomAt(f, x, z);
  if (r) {
    if (classOf(r)) return { ...no('Сначала закрой класс ' + className(classOf(r))), r };
    if (r.type === 'stairs') return s.floors.length > 1 ? { ...no('Лестница нужна. Сверху этаж'), r } : { ok: true, what: 'room', r, cost: -PRICE.stairs, name: 'Лестница' };
    return { ok: true, what: 'room', r, cost: -(r.w * r.h * PRICE.room), name: ROOMS[r.type].name };
  }
  if (f === 0 && s.paths[x + ',' + z]) return { ok: true, what: 'path', cost: -OUT.path.cost, name: 'Дорожка' };
  if (isFloor(f, x, z)) {
    if (isFloor(f + 1, x, z)) return no('Сначала убери верхний этаж');
    if (f === 0 && s.doors.some(d => d.x === x && d.z === z)) return { ok: true, what: 'door', cost: -PRICE.door, name: 'Дверь' };
    floorG[ci(f, x, z)] = 0; const okay = onePiece(f) && !s.rooms.some(q => q.f === f && q.door.x + q.door.dx === x && q.door.z + q.door.dz === z) && roomsReached(reach()); floorG[ci(f, x, z)] = 1;
    return okay ? { ok: true, what: 'floor', cost: -PRICE.floor, name: 'Пол' } : no('Тут ходят. Оставь проход');
  }
  return no('');
}
export function erase(f, x, z) {
  const p = erasePlan(f, x, z); if (!p.ok) return p;
  if (p.what === 'door' && s.rooms.length) {
    const all = s.doors, gone = all.filter(d => d.x === x && d.z === z).map(d => '0' + edgeKey(d.x, d.z, d.dx, d.dz));
    s.doors = all.filter(d => !(d.x === x && d.z === z)); gone.forEach(k => doorSet.delete(k));
    const okay = s.doors.length && roomsReached(reach()); s.doors = all; gone.forEach(k => doorSet.add(k));
    if (!okay) return no('Эта дверь нужна');
  }
  if (p.what === 'room') { const list = itemsIn(p.r); p.cost -= sum(list.map(i => ITEMS[i.t].cost)); }
  const r = commit(p.cost, () => {
    if (p.what === 'thing') { s.items = s.items.filter(i => i !== p.it); s.out = s.out.filter(i => i !== p.it); }
    if (p.what === 'room') { const list = itemsIn(p.r); s.items = s.items.filter(i => !list.includes(i)); s.rooms = s.rooms.filter(q => q !== p.r); if (p.r.type === 'stairs') s.stairs = null; }
    if (p.what === 'path') delete s.paths[x + ',' + z];
    if (p.what === 'door') s.doors = s.doors.filter(d => !(d.x === x && d.z === z));
    if (p.what === 'floor') { delete s.floors[f].cells[x + ',' + z]; rebuild(); trimWalls(f); }
  });
  return r;
}

/* ---------- people ---------- */
const SKIN = ['#ffd9b8', '#f6c39a', '#e0a878', '#b97f55', '#8d5a3b'], HAIR = ['#3b2a20', '#6b4426', '#a8672f', '#e0b04f', '#c7522a', '#22222b'];
const SHIRT = ['#ff6b5e', '#4f9df0', '#ffc43d', '#5cc46a', '#b07be8', '#ff8fc0', '#38b8b0', '#ff9640'], PANTS = ['#36568f', '#4d4f63', '#7a5238', '#2f7d78'];
function look(girl) { return { skin: pick(SKIN), hair: pick(HAIR), style: girl ? pick([1, 2]) : pick([0, 0, 3]), shirt: pick(SHIRT), pants: pick(PANTS), skirt: girl && Math.random() < .6 ? 1 : 0 }; }
function kid(taken = []) { const g = Math.random() < .5, all = g ? NAMES.girl : NAMES.boy, free = all.filter(n => !taken.includes(n)); return { name: pick(free.length ? free : all), look: look(g) }; }
function teacher(subj) { const w = Math.random() < .6, skill = pick([1, 1, 2, 2, 3]); return { id: s.id++, name: pick(w ? NAMES.woman : NAMES.man), subj, skill, pay: 30 + skill * 20, look: look(w) }; }
export const subjects = () => Object.keys(SUBJ).filter(k => k !== 'work' || unlocked('work'));
export function newCands() { // subjects nobody teaches yet come first
  const n = k => s.teachers.filter(t => t.subj === k).length;
  s.cands = subjects().map(k => [n(k) + Math.random() * .9, k]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(e => teacher(e[1]));
}
export function hire(id) { const t = s.cands.find(c => c.id === id); if (!t) return; s.teachers.push(t); newCands(); }
export function hireWorker(role) { const w = Math.random() < .5, l = look(w); l.shirt = { washer: '#8fd0e8', cook: '#ffffff', cleaner: '#ff9640' }[role]; l.skirt = 0; if (role === 'cook') l.hat = 1; s.workers.push({ id: s.id++, role, name: pick(w ? NAMES.woman : NAMES.man), look: l }); }
export function fire(id) {
  s.teachers = s.teachers.filter(t => t.id !== id); s.workers = s.workers.filter(t => t.id !== id);
  for (const c of s.classes) c.plan = c.plan.map(p => p?.t === id ? null : p);
}
export const className = c => c.grade + c.letter;
export const grades = () => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(g => g === 1 || unlocked('g' + g));
export const nextLetter = g => [...'ABCD'].find(l => !s.classes.some(c => c.grade === g && c.letter === l));
export function openClass(r, grade) {
  if (classOf(r) || !furnished(r) || r.type !== 'class') return null; const letter = nextLetter(grade); if (!letter) return null;
  const c = { id: s.id++, grade, letter, room: r.id, happy: 60, smart: 45, plan: Array(SLOTS).fill(null), kids: [] };
  s.classes.push(c); syncKids(c); clearUndo(); return c;
}
export function closeClass(c) { s.classes = s.classes.filter(k => k !== c); }
export function syncKids(c) { const r = s.rooms.find(q => q.id === c.room), n = Math.min(CLASS_MAX, have(r, 'desk')); while (c.kids.length < n) c.kids.push(kid(c.kids.map(k => k.name))); c.kids.length = Math.min(c.kids.length, n); }
export const kids = () => sum(s.classes.map(c => c.kids.length));

/* ---------- the plan of the day ---------- */
export const teacherById = id => s.teachers.find(t => t.id === id);
const subjAt = (c, i) => c.plan[i]?.k === 'lesson' ? teacherById(c.plan[i].t)?.subj : null;
export function lessonRoom(c, i) { // which special room a class gets; older classes choose first
  const type = SUBJ[subjAt(c, i)]?.room; if (!type) return null;
  const q = s.classes.filter(k => SUBJ[subjAt(k, i)]?.room === type).sort((a, b) => (b.grade >= 5) - (a.grade >= 5));
  return readyRooms(type)[q.indexOf(c)] || null;
}
export function canTeach(c, i, t) {
  const S = SUBJ[t.subj], other = s.classes.find(k => k !== c && k.plan[i]?.t === t.id);
  if (other) return no('Сейчас в ' + className(other));
  if (S.min && c.grade < S.min) return no(`С ${S.min} класса`);
  if (S.room && c.grade >= 5) {
    if (!ready(S.room)) return no('Построй: ' + ROOMS[S.room].name);
    if (s.classes.filter(k => k !== c && k.grade >= 5 && SUBJ[subjAt(k, i)]?.room === S.room).length >= ready(S.room)) return no(ROOMS[S.room].name + ': занято');
  }
  return { ok: true };
}
export function autoPlan(c) {
  c.plan = Array(SLOTS).fill(null); const used = {}, max = s.teachers.length < 3 ? 3 : 2;
  ['L', 'L', 'play', 'L', 'lunch', 'L'].forEach((k, i) => {
    if (k !== 'L') return c.plan[i] = { k };
    const t = s.teachers.filter(t => canTeach(c, i, t).ok).sort((a, b) => (used[a.subj] || 0) - (used[b.subj] || 0) || b.skill - a.skill)[0];
    if (t && (used[t.subj] || 0) < max) { used[t.subj] = (used[t.subj] || 0) + 1; c.plan[i] = { k: 'lesson', t: t.id }; } else c.plan[i] = { k: 'free' };
  });
}
export const kitchen = () => { // which kitchen feeds the school today
  if (!ready('canteen') || !outs(o => o.t === 'truck')) return null;
  if (ready('kitchen') && s.workers.some(w => w.role === 'cook')) return 'kitchen';
  if (ready('dish') && s.workers.some(w => w.role === 'washer')) return 'dish';
  return null;
};
export const foodCost = () => { const k = kitchen(); return k ? Math.round(FOOD[s.food].cost * (k === 'dish' ? 1.5 : 1)) : 0; };

// What makes a class happy. The same list is shown to the child in the evening.
export function mood(c) {
  const r = [], add = (d, icon, text) => { if (d) r.push({ d: Math.round(d), icon, text }); };
  const n = k => c.plan.filter(p => p?.k === k).length, play = n('play'), lessons = n('lesson');
  add(play ? Math.min(2, play) * 12 : -18, '🛝', play ? 'Дети играли' : 'Не было игр');
  if (play) add(Math.min(12, sum(s.out.map(o => OUT[o.t].play ? 3 : 0))), '🎠', 'Есть площадка');
  if (n('lunch')) kitchen() ? add(12 + FOOD[s.food].joy, FOOD[s.food].icon, 'Вкусный обед') : add(4, '🥪', 'Ели бутерброды'); else add(-18, '🍽️', 'Дети голодные');
  let run = 0, max = 0; c.plan.forEach(p => { run = p?.k === 'lesson' ? run + 1 : 0; max = Math.max(max, run); });
  if (max > 3) add(-12, '🥱', 'Много уроков подряд');
  if (s.un.g2 && !ready('wc')) add(-10, '🚽', 'Нет туалета');
  add(Math.min(10, s.out.filter(o => OUT[o.t].decor).length + s.items.filter(i => ITEMS[i.t].decor).length), '🌷', 'В школе красиво');
  add(-Math.min(25, s.litter.length * 1.5), '🗑️', 'Много мусора');
  return { list: r, target: Math.max(0, Math.min(100, 48 + sum(r.map(e => e.d)))), lessons };
}
export function smartTarget(c) {
  const t = c.plan.map(p => p?.k === 'lesson' && teacherById(p.t)).filter(Boolean); if (!t.length) return 0;
  return Math.min(100, new Set(t.map(e => e.subj)).size * 13 + sum(t.map(e => e.skill)) / t.length * 11 + c.happy * .3 + (c.plan.some(p => p?.k === 'lunch') && kitchen() ? FOOD[s.food].smart : 0));
}
export const mark = c => 1 + c.smart / 25; // 1..5, exact. For the screen use stars.
const whole = v => Math.max(1, Math.min(5, Math.round(v)));
export const stars = c => whole(mark(c));
export const avgStars = () => s.classes.length ? whole(avgMark()) : 0;
export const happyStars = c => whole(1 + c.happy / 25);
export const avgHappyStars = () => s.classes.length ? whole(1 + avgHappy() / 25) : 0;
export const avgMark = () => s.classes.length ? sum(s.classes.map(mark)) / s.classes.length : 0;
export const avgHappy = () => s.classes.length ? sum(s.classes.map(c => c.happy)) / s.classes.length : 60;
export const DAY_MIN = 200, CLEAN = 3; // least coins a day brings; litter that still counts as clean
export function endDay() {
  const rows = s.classes.map(c => { const m = mood(c), was = c.smart; c.happy += (m.target - c.happy) * .6; c.smart += (smartTarget(c) - c.smart) * .4; return { c, mood: m.list, up: c.smart - was }; });
  const eaters = kitchen() ? sum(s.classes.filter(c => c.plan.some(p => p?.k === 'lunch')).map(c => c.kids.length)) : 0;
  let state = 200 + kids() * 30; const bonus = Math.max(0, avgStars() - 2) * 50;
  const pay = sum(s.teachers.map(t => t.pay)) + sum(s.workers.map(w => WORKERS[w.role].pay)), food = eaters * foodCost();
  const help = Math.max(0, DAY_MIN - (state + bonus - pay - food)); state += help; // every day brings something, whatever was hired
  s.money += state + bonus - pay - food; s.day++; s.clean = s.litter.length <= CLEAN ? (s.clean || 0) + 1 : 0; s.classes.forEach(syncKids); newCands(); clearUndo();
  return { rows, state, bonus, pay, food, help };
}
export function litterChance() {
  const o = s.opts.litter; if (o === 'none') return 0;
  const bins = s.items.filter(i => i.t === 'bin').length + outs(o => o.t === 'obin');
  return (o === 'lots' ? .6 : Math.min(.5, .03 + s.day * .02)) * (1 - Math.min(.6, bins * .12));
}

/* ---------- small surprises ---------- */
const view = e => ({ id: e.id, icon: e.icon, text: e.text, choices: e.choices.map(c => ({ icon: c.icon, text: c.text, money: c.money || 0, ok: s.money + (c.money || 0) >= 0 })) });
// Ask once each morning. Returns the open question, sometimes a new one, mostly null.
export function rollEvent(rnd = Math.random) {
  const E = s.ev; if (E.now) { const e = EVENTS.find(q => q.id === E.now); if (e) return view(e); E.now = null; }
  if (!s.classes.length || s.day < 4 || s.day - E.day < 3 || rnd() > .35) return null;
  let left = EVENTS.filter(e => !E.seen.includes(e.id)); if (!left.length) { E.seen = E.seen.slice(-1); left = EVENTS.filter(e => !E.seen.includes(e.id)); }
  const e = left[Math.floor(rnd() * left.length)]; E.now = e.id; E.day = s.day; E.seen.push(e.id); return view(e);
}
export function answerEvent(i) {
  const c = EVENTS.find(e => e.id === s.ev.now)?.choices[i]; if (!c) return no('');
  const { money = 0, happy = 0, smart = 0 } = c; if (s.money + money < 0) return no(poor());
  const add = (v, d) => Math.max(0, Math.min(100, v + d));
  s.money += money; for (const k of s.classes) { k.happy = add(k.happy, happy); k.smart = add(k.smart, smart); }
  s.ev.now = null; clearUndo(); return { ok: true, icon: c.icon, text: c.after, money, happy, smart };
}

/* ---------- tasks ---------- */
const self = { cells, wallsDone, count, ready, outs, avgMark, kids, stars, avgStars, avgHappyStars };
export const task = () => TASKS[s.task];
export function progress() { const t = task(); if (!t) return null; const [a, b] = t.check(s, self); return { a: Math.min(a, b), b, done: a >= b }; }
export function claim() {
  if (!progress()?.done) return 0; const pay = task().pay; s.money += pay; s.task++;
  while (task()?.skip?.(s)) { task().unlock.forEach(k => s.un[k] = 1); s.task++; }
  task()?.unlock.forEach(k => s.un[k] = 1); clearUndo(); return pay;
}
