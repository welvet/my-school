// Rules of the game. No graphics here, so everything can be tested with node.
import { ROOMS, ITEMS, OUT, PRICE, SUBJ, FOOD, WORKERS, START, OPENINGS, OLD_TASKS, OLD_FIRST, NAMES, EVENTS, LIKES, FLOOR_GOOD, BREAKS, FESTIVE, SEASONS, GUESTS, SIGN, SEASON_DAYS, FEAST_DAY, DECORATE_FROM, VISIT_DAYS, FEAST_GOAL, FEAST_COINS, VISIT_COINS } from './data.js';
export const GX = 44, GZ = 30, NZ = 32, MAXF = 5, SLOTS = 6, CLASS_MAX = 8, QUEUE_MAX = 8;
const FL = GX * NZ, ALL = FL * MAXF;
export const ci = (f, x, z) => f * FL + z * GX + x;
export const cxyz = c => ({ f: Math.floor(c / FL), z: Math.floor((c % FL) / GX), x: c % GX });
const DIRS = [[0, 1], [1, 0], [-1, 0], [0, -1]];
export const edgeKey = (x, z, dx, dz) => dx ? `v${dx > 0 ? x + 1 : x},${z}` : `h${x},${dz > 0 ? z + 1 : z}`;
const pick = a => a[Math.floor(Math.random() * a.length)];
const sum = a => a.reduce((x, y) => x + y, 0);

export let s;              // the whole saved state
export let version = 0;    // grows with every building change
const HEART = { maypole: (x, z) => x === 1 && z === 1, flowerarch: (x, z) => x + z !== 1 }; // one walks round the pole and through the middle of the arch
let edges = [], blocksB = [], bldG, linkG, floorG, roomG, itemG, solidG, blockG, doorSet, openSet, sideG, reachG, fields, wayG = new Map(), fitG = new Map(), undoStack = [], redoStack = [];

// Things that break: now: [{ id, t, day, min, called?, by? }], lots: when today, n: how many today, from: the first day with lots, last: kinds lately, fixed: mended since the last evening.
const mendNew = () => ({ now: [], lots: [], day: 0, n: null, from: null, last: [], fixed: 0 });
// all: everything is open, else things open with time (OPENINGS). breaks false: nothing ever breaks. un: what is open, opened: the ids of the openings that are done, fresh: what was opened and not looked at yet.
export function newState({ money = 5000, ...opts } = {}) {
  return { v: 2, opts: { litter: 'grow', all: false, breaks: true, ...opts }, money, day: 1, un: {}, opened: [], fresh: {}, floors: [{ cells: {}, walls: {} }],
    doors: [], rooms: [], items: [], wall: [], out: [], paths: {}, stairs: null, classes: [], queue: null, teachers: [], workers: [], cands: [], food: 'soup', litter: [], today: null, min: null, ev: { now: null, day: 0, seen: [] }, dry: [], mend: mendNew(), box: {}, year: yearNew(1), id: 1 };
}
// undo: what undoData() gave when this very state was saved.
export function load(state, undo) {
  const v1 = (state.v || 1) < 2, old = !state.opened; s = state; undoStack = Array.isArray(undo) && s.v === 2 ? undo : []; redoStack = []; lifted = 0; s.ev ||= { now: null, day: 0, seen: [] }; s.today ??= null; s.min ??= null; if ((s.v || 1) < 2) fromV1(); for (const d of s.doors) d.id ||= s.id++;
  // Canteens from before the basin stay ready without one, also those that undo brings back.
  s.dry ||= [...s.rooms, ...undoStack.flatMap(u => u.b ? JSON.parse(u.b).rooms : [])].filter(r => r.type === 'canteen').map(r => r.id).filter((id, i, l) => l.indexOf(id) === i);
  s.mend ||= mendNew(); s.box ||= {}; s.year ||= yearNew(s.day); // an old save begins its year today
  if (s.min != null) s.part = s.day; // goes on in the middle: the simulation counts clean hands from here on only
  const known = s.queue && taking(); s.opts.breaks ??= true; s.fresh ||= {}; if (old) { s.opened = []; for (const [k, D] of Object.entries({ ...ITEMS, ...OUT })) if (D.thing && !D.unlock) s.un[k] = 1; } // before the openings all these were there from the start
  for (const k of START) s.un[k] = 1;
  for (const o of OPENINGS) { if (s.opened.includes(o.id)) for (const k of o.unlock) s.un[k] = 1; else if (!pictures(o).length) { for (const k of o.unlock) s.un[k] = 1; s.opened.push(o.id); } } // what belongs to an opening may grow; one that brings nothing new is done without a word
  if (!s.cands.length && s.day === 1 && !s.teachers.length) for (let i = 0; i < 3; i++) applicant(); rename(); inOrder(); loadQueue(known);
  rebuild(); if (!s.had && s.day > 1) s.had = now(); planVisits(); if (old) payOld(v1);
}
// A save with tasks: the reward that was earned and not yet taken, then nothing of the tasks is left.
function payOld(v1) {
  const t = s.at ? OLD_TASKS.find(t => t.at.includes(s.at)) : v1 ? OLD_TASKS[OLD_FIRST[s.task]] : s.task < 38 ? OLD_TASKS[s.task] : null; // without a text and that far: all done
  if (t?.done(s, self)) s.money += t.pay; for (const k of ['task', 'at', 'feast', 'clean']) delete s[k]; delete s.mend.first; delete s.mend.wait;
}
// The first version had square rooms with a door each, windows in every outer wall and nothing turned. It must look and work as before.
function fromV1() {
  s.v = 2; s.wall = []; for (const i of [...s.items, ...s.out]) i.rot = 0;
  for (const r of s.rooms) { const keys = []; each(r.x, r.z, r.w, r.h, (x, z) => keys.push(keyOf(x, z))); shape(r, keys); }
  const doors = s.rooms.filter(r => r.type !== 'stairs' && r.door).map(r => ({ id: s.id++, t: 'door', f: r.f, x: r.door.x, z: r.door.z, dx: r.door.dx, dz: r.door.dz })); rebuild();
  for (const w of doors) if (wallCanHold(w) && !sidesOf(w).some(k => sideG.has(k))) { s.wall.push(w); rebuild(); }
  s.floors.forEach((_, f) => { for (const e of perimeter(f)) { const w = { id: s.id++, t: 'window', f, x: e.x, z: e.z, dx: e.dx, dz: e.dz }; if (wallCanHold(w) && !sidesOf(w).some(k => sideG.has(k))) s.wall.push(w); } }); rebuild();
}
// Keys of START and OPENINGS. A thing from src/things that stands in neither: free from the start, or together with its `unlock`. 'door' is the entrance; the door of a room comes with 'c:walls'.
// Things of festivals and guests have shelves of their own: feastShelf(), guestThing().
const LATER = new Set(OPENINGS.flatMap(o => o.unlock));
const idle = k => k === 'cleaner' && s.opts.litter === 'none' && !s.opts.breaks; // no litter and nothing breaks: nobody needs a caretaker
export const unlocked = k => !FESTIVE[k] && !idle(k) && !!(s.opts.all || s.un[k] || k !== 'door' && !LATER.has(k) && (ITEMS[k] || OUT[k])?.thing && (!(ITEMS[k] || OUT[k]).unlock || s.un[(ITEMS[k] || OUT[k]).unlock]));

/* ---------- grids ---------- */
export function rebuild() {
  version++; edges = [];
  floorG = new Uint8Array(ALL); roomG = new Int32Array(ALL); itemG = new Int32Array(ALL); solidG = new Uint8Array(ALL); blockG = new Uint8Array(ALL);
  doorSet = new Set(); openSet = new Set(); sideG = new Map(); reachG = null; fields = new Map(); wayG = new Map(); fitG = new Map();
  s.floors.forEach((fl, f) => { for (const k in fl.cells) { const [x, z] = k.split(',').map(Number); floorG[ci(f, x, z)] = 1; } });
  for (const r of s.rooms) {
    for (const k in r.cells) roomG[ci(r.f, ...split(k))] = r.id;
    if (r.type === 'stairs') { blockG[ci(r.f, r.x, r.z + 1)] = 1; const k = r.f + edgeKey(r.x + 1, r.z + 2, 0, 1); doorSet.add(k); openSet.add(k); }
  }
  for (const w of s.wall) { if (w.t === 'door') doorSet.add(w.f + edgeKey(w.x, w.z, w.dx, w.dz)); for (const k of sidesOf(w)) sideG.set(k, w.id); }
  for (const r of s.rooms) r.door = doorsOf(r)[0] || null;
  for (const d of s.doors) { doorSet.add('0' + edgeKey(d.x, d.z, d.dx, d.dz)); sideG.set(sideKey(0, d.x, d.z, d.dx, d.dz), -1); }
  for (const i of s.items) { const D = ITEMS[i.t]; if (D.hang) for (const e of backSides(i.f, i.x, i.z, i.t, i.rot || 0)) sideG.set(sideKey(...e), i.id); each(i.x, i.z, ...dims(i.t, i.rot), (x, z) => { itemG[ci(i.f, x, z)] = i.id; if (!D.thin && !D.flat) solidG[ci(i.f, x, z)] = 1; }); }
  for (const o of s.out) { const D = OUT[o.t]; each(o.x, o.z, ...dims(o.t, o.rot), (x, z) => { itemG[ci(0, x, z)] = o.id; if (D.solid || D.play && o.t !== 'stadium' || HEART[o.t]?.(x - o.x, z - o.z)) solidG[ci(0, x, z)] = 1; }); }
  sortOut(); s.stairs = (B => B ? { x: B.x, z: B.z } : null)(blocksB.flatMap(b => b.stairs)[0]); // kept for reading: the stairs of the main building, else the first there are
}
/* ---------- buildings: floor that hangs together on the ground, with everything above it ---------- */
function sortOut() {
  bldG = new Int16Array(FL); linkG = new Map(); const list = [], S = s.rooms.filter(r => r.type === 'stairs'), at = new Set(S.map(r => ci(r.f, r.x, r.z)));
  for (const r of S) if (at.has(ci(r.f + 1, r.x, r.z)) && r.f + 1 < MAXF) { const a = ci(r.f, r.x, r.z + 2), b = ci(r.f + 1, r.x, r.z); linkG.set(a, [...(linkG.get(a) || []), b]); linkG.set(b, [...(linkG.get(b) || []), a]); }
  for (const k in s.floors[0].cells) { const [x, z] = split(k); if (bldG[ci(0, x, z)]) continue; list.push(spread([[x, z]], (a, b) => isFloor(0, a, b) && !bldG[ci(0, a, b)], (a, b) => { bldG[ci(0, a, b)] = list.length + 1; })); }
  const d = s.doors[0], m = d ? Math.max(0, bldG[ci(0, d.x, d.z)] - 1) : 0, all = list.length ? [list[m], ...list.filter((_, i) => i !== m)] : [];
  blocksB = all.map((cells, n) => { const xs = cells.map(c => c[0]), zs = cells.map(c => c[1]), x = Math.min(...xs), z = Math.min(...zs); for (const c of cells) bldG[ci(0, ...c)] = n + 1; return { n, main: !n, cells, x, z, w: Math.max(...xs) - x + 1, h: Math.max(...zs) - z + 1, doors: [], stairs: [], height: 1 }; });
  for (const d of s.doors) buildingAt(d.x, d.z)?.doors.push(d); for (const r of S) if (!r.f) buildingAt(r.x, r.z)?.stairs.push({ x: r.x, z: r.z, top: Math.max(...S.filter(q => q.x === r.x && q.z === r.z).map(q => q.f)) });
  s.floors.forEach((fl, f) => { if (f) for (const k in fl.cells) { const b = buildingAt(...split(k)); if (b) b.height = Math.max(b.height, f + 1); } });
}
// All cells that hang together with `from`: in(x, z) says where one may go, mark(x, z) must make it say no there.
function spread(from, can, mark) { const q = []; for (const c of from) if (can(...c)) { mark(...c); q.push(c); } for (const [x, z] of q) for (const [dx, dz] of DIRS) { const a = x + dx, b = z + dz; if (inside(a, b) && can(a, b)) { mark(a, b); q.push([a, b]); } } return q; }
// The main one first: { n, main, cells, x, z, w, h, doors, stairs: [{ x, z, top }], height }. The same list until something is built.
export const buildings = () => blocksB;
export const buildingAt = (x, z) => inside(x, z) && blocksB[bldG[ci(0, x, z)] - 1] || null;
const B = b => typeof b === 'number' ? blocksB[b] : b, inB = (b, x, z) => !b || bldG[ci(0, x, z)] === b.n + 1;
// Finished storeys of all buildings together: one tall house or many low ones, it is the same. A ground floor needs an entrance, a storey above some floor round its stairs.
export const storeys = () => sum(blocksB.map(b => s.floors.filter((_, f) => wallsDone(f, b) && (f ? cells(f, b) > 20 : b.doors.length)).length));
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
const NONE = [];
function stairLink(c) {
  return linkG.get(c) || NONE;
}
// Steps from every cell to the first of `starts`. A room is never a passage: going into one that is not the goal's (stairs excepted)
// costs more than any way round, so it happens only when there is no other way. `later` holds those entries, cheapest first.
const THROUGH = 10000;
function flood(starts, throughFurniture) {
  const d = new Int32Array(ALL).fill(-1), own = roomG[starts[0]], stairs = new Set(s.rooms.filter(r => r.type === 'stairs').map(r => r.id)); let q = [...starts], later = [], first = true;
  starts.forEach(c => d[c] = 0);
  while (q.length || later.length) {
    const wait = later.sort((a, b) => a[0] - b[0]); let w = 0; later = [];
    for (let i = 0; i < q.length || w < wait.length; ) {
      if (w < wait.length && (i >= q.length || wait[w][0] <= d[q[i]])) { const [v, n] = wait[w++]; if (d[n] < 0) { d[n] = v; q.splice(i, 0, n); } continue; }
      const c = q[i++], p = cxyz(c);
      if (!(first && i <= starts.length) && solidG[c] && !throughFurniture) continue; // may stand here, may not walk through
      for (const [dx, dz] of DIRS) {
        if (!inside(p.x + dx, p.z + dz)) continue;
        const n = ci(p.f, p.x + dx, p.z + dz), r = roomG[n];
        if (d[n] >= 0 || !pass(c, n, p.f, p.x, p.z, dx, dz)) continue;
        if (r && r !== roomG[c] && r !== own && !stairs.has(r)) later.push([d[c] + 1 + THROUGH, n]); else { d[n] = d[c] + 1; q.push(n); }
      }
      for (const n of stairLink(c)) if (d[n] < 0) { d[n] = d[c] + 2; q.push(n); }
    }
    q = []; first = false;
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
/* ---------- undo and money ---------- */
const PART = ['floors', 'doors', 'rooms', 'items', 'wall', 'out', 'paths', 'stairs', 'box'];
const snap = () => JSON.stringify(Object.fromEntries(PART.map(k => [k, s[k]])));
function commit(cost, fn, classes) {
  redoStack = []; const u = { b: snap(), n: s.id, cost, classes: classes?.length ? classes : null }; undoStack.push(u); if (undoStack.length > 40) undoStack.shift();
  const was = festive(); fn(); rebuild(); u.cost -= settle(); s.money -= u.cost; unbox(was);
  return { ok: true, cost: u.cost, ...told('Убрано: ', 'В коробке: ') }; // lost: what found no wall any more, its price is back
}
const low = t => t[0].toLowerCase() + t.slice(1);
export const canUndo = () => undoStack.length > 0;
// The last steps back, to save beside the state (about 15 KB each). Taken and loaded together with it.
export const undoData = (n = 10) => undoStack.slice(-n);
export const clearUndo = () => { undoStack = []; redoStack = []; };
// A step that is no building: a change of the plan { plan: { cls, i, was, now } }, or somebody who had to go { who: { t, at, lessons: [[class, place]] } }.
function step(u) { redoStack = []; undoStack.push({ cost: 0, ...u }); if (undoStack.length > 40) undoStack.shift(); }
function flip({ plan, who }, back) {
  const of = id => s.classes.find(c => c.id === id);
  if (plan) { const c = of(plan.cls), p = back ? plan.was : plan.now; if (c) c.plan[plan.i] = p?.k === 'lesson' && !(teacherById(p.t) && canTeach(c, plan.i, teacherById(p.t)).ok) ? null : p; return { ok: true, msg: back ? 'План как раньше' : 'План изменён' }; }
  if (!back) return gone(who.t); const { t } = who; (t.role ? s.workers : s.teachers).splice(who.at, 0, t);
  for (const [id, i] of who.lessons) { const c = of(id); if (c && !c.plan[i] && canTeach(c, i, t).ok) c.plan[i] = { k: 'lesson', t: t.id }; } return { ok: true, msg: 'Снова в школе: ' + t.name };
}
// Looks how things would be after fn, then puts everything back as it was. fn may change the building only.
function trial(fn) {
  const keep = PART.map(k => s[k]), v = version, id = s.id, fit = fitG; Object.assign(s, JSON.parse(snap())); rebuild();
  try { return fn(); } finally { PART.forEach((k, i) => { s[k] = keep[i]; }); s.id = id; rebuild(); version = v; fitG = fit; }
}
// Would the building b take the room, a needed thing or the way from one of these classes?
function harms(b, classes) {
  const now = classes.map(c => { const r = home(c); return [r.id, furnished(r), linked(r)]; }); if (!now.length) return '';
  return trial(() => { Object.assign(s, JSON.parse(b)); rebuild(); return now.some(([id, f, l]) => { const r = s.rooms.find(q => q.id === id); return !r || f && !furnished(r) || l && !linked(r); }); }) ? 'Тут уже учатся дети' : '';
}
// What a step back or forth did, for the child: «Убрано: столовая». a, b: the building before and after.
function changed(a, b, back) {
  const named = i => nameOf(i).called || nameOf(i).name, cells = p => sum(p.floors.map(f => Object.keys(f.cells).length)), walls = p => sum(p.floors.map(f => Object.keys(f.walls).length)), paths = p => Object.keys(p.paths).length;
  const list = (k, name) => { const less = a[k].find(i => !b[k].some(q => q.id === i.id)), more = b[k].find(i => !a[k].some(q => q.id === i.id)); return less ? [-1, low(name(less))] : more ? [1, low(name(more))] : null; }, size = (f, name) => f(a) === f(b) ? null : [f(b) - f(a), name];
  const e = list('rooms', r => ROOMS[r.type].name) || size(cells, 'пол') || list('items', named) || list('out', named) || list('wall', named) || list('doors', () => 'вход') || size(walls, 'стены') || size(paths, 'дорожка');
  if (e) return e[0] < 0 ? 'Убрано: ' + e[1] : 'Вернулось: ' + e[1];
  return a.rooms.some(r => Object.keys(r.cells).length !== Object.keys(b.rooms.find(q => q.id === r.id).cells).length) ? 'Размер комнаты изменён' : back ? 'Вещь на старом месте' : 'Вещь на новом месте';
}
// Why the last step cannot be taken back, or ''. A class opened after that step (its id is younger) needs its room as it is.
// The list begins anew after an evening and after a reward: what was rewarded stays.
export const undoMsg = () => { const u = undoStack.at(-1); return !u ? 'Дальше нельзя' : u.b ? harms(u.b, s.classes.filter(c => c.id >= u.n)) : ''; };
export const canRedo = () => redoStack.length > 0;
export function redoMsg() { const r = redoStack.at(-1); return !r?.b ? '' : r.u.cost > s.money ? poor() : harms(r.b, s.classes.filter(c => !r.u.classes?.some(k => k.id === c.id))); }
// The step that undo took back, once more. Any new building ends this.
export function redo() {
  if (!redoStack.length || redoMsg()) return false; hold(); if (!redoStack.at(-1).b) { const { u } = redoStack.pop(); undoStack.push(u); return flip(u, false); } const { b, u } = redoStack.pop(), was = JSON.parse(snap()), gone = s.classes.filter(c => u.classes?.some(k => k.id === c.id));
  s.classes = s.classes.filter(c => !gone.includes(c)); for (const c of gone) toQueue(c.kids, c.grade, true); u.classes = gone.length ? gone : null; u.n = s.id; undoStack.push(u);
  Object.assign(s, JSON.parse(b)); s.money -= u.cost; rebuild(); return { ok: true, msg: changed(was, s) };
}
// { ok, msg: what it did }, or false: nothing to take back, or undoMsg() says why not.
export function undo() { if (undoMsg()) return false; hold(); const u = undoStack.pop(); if (!u.b) { redoStack.push({ u }); return flip(u, true); } const b = snap(); redoStack.push({ b, u }); Object.assign(s, JSON.parse(u.b)); s.money += u.cost;
  for (const c of u.classes || []) if (!s.classes.some(k => k.id === c.id)) {
    const all = c.kids.length; c.kids = c.kids.filter(k => !s.classes.some(o => o.kids.some(q => q.id === k.id))); // some may sit in another class by now
    if (s.classes.some(o => o.grade === c.grade && o.letter === c.letter)) c.letter = nextLetter(c.grade); if (all && !c.kids.length || !c.letter) continue;
    s.queue = s.queue.filter(q => !c.kids.some(k => k.id === q.id)); c.plan = c.plan.map((p, i) => p?.k === 'lesson' && (!teacherById(p.t) || s.classes.some(k => k.plan[i]?.t === p.t)) ? null : p); s.classes.push(c); }
  inOrder(); rebuild(); return { ok: true, msg: changed(JSON.parse(b), s, true) };
}
const no = msg => ({ ok: false, msg });
const poor = () => unlocked('day') ? 'Мало монет. Начни день' : 'Мало монет. Сотри лишнее';
// Until the first class is open there is no income, so the coins for it must stay in the purse.
// Ordinary classes only: 1A comes first, and the förskoleklass opens after it.
const lacks = r => sum(Object.entries(ROOMS.class.need).map(([t, n]) => Math.max(0, n - (r ? have(r, t) : 0)) * ITEMS[t].cost));
const bestClass = () => s.rooms.filter(r => r.type === 'class').sort((a, b) => lacks(a) - lacks(b))[0];
// shells: [{ walls: missing pieces, door: has it an entrance, n }] of the buildings; one of them is enough, the cheapest.
const shells = () => { const l = blocksB.map(b => ({ n: b.n, walls: missingWalls(0, b).length, door: b.doors.length > 0, big: holds(b.cells.map(c => keyOf(...c)), ROOMS.class.min) })); return l.some(e => e.big) ? l.filter(e => e.big) : l; };
const shellCost = e => e.walls * PRICE.wall + (e.door ? 0 : PRICE.door);
const bestShell = () => shells().sort((a, b) => shellCost(a) - shellCost(b))[0];
function reserve(shell) {
  const r = bestClass(), [w, h] = ROOMS.class.min, own = r && buildingAt(r.x, r.z) || r && buildingAt(...split(Object.keys(r.cells)[0])), e = own ? { walls: missingWalls(0, own).length, door: own.doors.length } : shell || bestShell() || { walls: 0, door: false };
  return shellCost(e) + lacks(r) + (r ? 0 : w * h * PRICE.room + 300);
}
// How many coins are missing to buy this. covered: the part of the reserve that this very thing is.
function lack(cost, covered = 0, shell) {
  if (cost > s.money) return cost - s.money;
  return s.classes.length || covered >= cost ? 0 : Math.max(0, reserve(shell) - covered - (s.money - cost));
}
// The same in words, or ''.
const broke = (cost, covered, shell) => !lack(cost, covered, shell) ? '' : cost > s.money ? poor() : 'Оставь монеты на класс';

/* ---------- floor, walls, doors ---------- */
export const cells = (f, b) => b === undefined ? Object.keys(s.floors[f]?.cells || {}).length : f ? sum(B(b).cells.map(([x, z]) => isFloor(f, x, z) ? 1 : 0)) : B(b).cells.length;
export function perimeter(f, b) { // the same list until the building changes: do not modify it. b: only of this building
  if (b !== undefined) return perimeter(f).filter(e => inB(B(b), e.x, e.z)); if (edges[f]) return edges[f]; const r = [];
  for (const k in s.floors[f]?.cells || {}) { const [x, z] = k.split(',').map(Number); for (const [dx, dz] of DIRS) if (!isFloor(f, x + dx, z + dz)) r.push({ k: edgeKey(x, z, dx, dz), x, z, dx, dz }); }
  return edges[f] = r;
}
export const wallsDone = (f, b) => { const P = perimeter(f, b); return P.length > 0 && P.every(e => s.floors[f].walls[e.k]); };
const rising = (f, b) => b.stairs.filter(q => q.top === f - 1); // the stairs that could lead one storey higher, to f
export const canFloor = (f, b) => b === undefined ? f === 0 || !!s.floors[f] || blocksB.some(q => canFloor(f, q)) : f === 0 || B(b).height > f || f < MAXF && rising(f, B(b)).length > 0 && wallsDone(f - 1, b);
// The first floor of a storey, for the building b, else for the first that is ready for it.
export function openFloor(f, b) { // the stairwell comes for free, the child draws the rest
  const o = b === undefined ? s.floors[f] ? null : blocksB.find(q => canFloor(f, q)) : B(b); if (f === 0 || !o || o.height > f || !canFloor(f, o)) return;
  openWell(f, rising(f, o)[0]); clearUndo(); rebuild();
}
const wellOf = (f, { x, z }) => { const l = []; each(x, z, 2, 4, (a, b) => { if (isFloor(f - 1, a, b)) l.push([a, b]); }); return l; };
function openWell(f, q) {
  const fl = s.floors[f] ||= { cells: {}, walls: {} }, keys = []; for (const e of wellOf(f, q)) fl.cells[keyOf(...e)] = 1; each(q.x, q.z, 2, 3, (a, b) => keys.push(keyOf(a, b))); s.rooms.push(shape({ id: s.id++, type: 'stairs', f, door: null }, keys));
}
// What would find no wall any more after this step: { lost: [names], lostMsg } and how many coins come back. near: is anything there that could? It is tried out only then.
function losing(p, near, fn) {
  if (!p.ok || !near) return p; const [back, l] = trial(() => { fn(); rebuild(); return [settle(), told()]; }); return { ...p, cost: p.cost - back, ...l };
}
const told = (say = 'Уберу: ', box = 'В коробку: ') => { const all = [...new Set(lostNow)], lost = all.map(t => ITEMS[t].name); return all.length ? { lost, lostMsg: (FESTIVE[all[0]]?.feast ? box : say) + low(lost[0]) } : {}; };
// Does anything that needs a wall touch these cells?
const leaning = (f, list) => { const S = new Set(list.map(e => keyOf(...e))), by = (x, z) => S.has(keyOf(x, z)) || DIRS.some(([dx, dz]) => S.has(keyOf(x + dx, z + dz))); return s.wall.some(w => w.f === f && wallPieces(w).some(p => by(p.x, p.z))) || s.items.some(i => { let hit = false; if (i.f === f && ITEMS[i.t].back) each(i.x, i.z, ...dims(i.t, i.rot), (x, z) => { hit ||= by(x, z); }); return hit; }); };
const layFloor = (f, list, opens = []) => { for (const q of opens) openWell(f, q); for (const [a, b] of list) { s.floors[f].cells[a + ',' + b] = 1; delete s.paths[a + ',' + b]; } rebuild(); trimWalls(f); };
export function floorPlan(f, x, z, w, h) {
  const p = f ? floorAbove(f, x, z, w, h) : floorGround(x, z, w, h), { list, opens = [], shell } = p; delete p.shell; const cost = list.length * PRICE.floor; let msg = p.msg, few = 0;
  if (!msg) { msg = broke(cost, 0, shell); few = lack(cost, 0, shell); }
  return losing({ ...p, ok: !msg, msg, f, cost, list, ...(few ? { poor: few } : {}) }, leaning(f, list), () => layFloor(f, list, opens)); // poor: only so many coins are missing, the place is good
}
export const NEW_HOUSE = 3, GAP = 2; // the least size of a new building; free cells between two
function floorGround(x, z, w, h) {
  const list = []; let msg = '';
  each(x, z, w, h, (a, b) => {
    if (isFloor(0, a, b)) return;
    if (a < 1 || b < 1 || a > GX - 2 || b > GZ - 5) msg = 'Строй дальше от края';
    else if (thingAt(0, a, b)) msg = 'Сначала убери вещи';
    else if (s.doors.some(d => d.x + d.dx === a && d.z + d.dz === b)) msg = 'Тут выход. Рисуй рядом';
    list.push([a, b]);
  });
  if (!msg && !list.length) msg = 'Пол есть. Рисуй рядом'; if (msg) return { msg, list };
  // How the buildings would be then: part, the number of the building of every cell.
  const N = new Set(list.map(e => keyOf(...e))), full = (a, b) => isFloor(0, a, b) || N.has(keyOf(a, b)), part = new Int16Array(FL), parts = [], close = new Map();
  for (const c of [...list, ...blocksB.map(b => b.cells[0])]) if (!part[ci(0, ...c)]) { const n = parts.length + 1; parts.push(spread([c], (a, b) => full(a, b) && !part[ci(0, a, b)], (a, b) => { part[ci(0, a, b)] = n; })); }
  for (const [a, b] of list) each(a - GAP, b - GAP, GAP * 2 + 1, GAP * 2 + 1, (i, j) => { if (inside(i, j) && full(i, j) && part[ci(0, i, j)] !== part[ci(0, a, b)]) close.set(keyOf(i, j), [i, j]); });
  if (close.size) return { msg: 'Соедини или отступи 2 клетки', list, close: [...close.values()] };
  if (blocksB.length && parts.some(p => p.every(e => N.has(keyOf(...e))) && !holds(p.map(e => keyOf(...e)), [NEW_HOUSE, NEW_HOUSE]))) return { msg: `Нужно место ${NEW_HOUSE} на ${NEW_HOUSE}`, list };
  if (cutsOff(list, true)) return { msg: 'Не загораживай вход', list };
  const all = parts.map(p => { const P = new Set(p.map(e => keyOf(...e))); return { door: s.doors.some(d => P.has(keyOf(d.x, d.z))), walls: sum(p.map(([a, b]) => DIRS.filter(([dx, dz]) => !full(a + dx, b + dz) && !s.floors[0].walls[edgeKey(a, b, dx, dz)]).length)), big: holds([...P], ROOMS.class.min) }; }), good = all.some(e => e.big) ? all.filter(e => e.big) : all;
  return { msg: '', list, shell: good.sort((a, b) => shellCost(a) - shellCost(b))[0] };
}
// Would things or floor on these cells of the ground shut the way over the yard to an entrance that is open now? Nobody should have to climb over a bench.
function cutsOff(list, floor) {
  if (!s.doors.length) return false; const S = new Set(list.map(e => keyOf(...e))), yard = no => { const seen = new Uint8Array(FL); spread([[0, NZ - 1]], (a, b) => { const c = ci(0, a, b); return !seen[c] && !floorG[c] && !(solidG[c] && itemG[c]) && !(no && S.has(keyOf(a, b))); }, (a, b) => { seen[ci(0, a, b)] = 1; }); return s.doors.map(d => seen[ci(0, d.x + d.dx, d.z + d.dz)]); };
  const was = yard(false), now = yard(true); if (was.some((v, i) => v && !now[i])) return true; if (!floor) return false;
  for (const e of list) floorG[ci(0, ...e)] = 1; const D = reach(); for (const e of list) floorG[ci(0, ...e)] = 0; return s.doors.some(d => D[ci(0, d.x + d.dx, d.z + d.dz)] < 0);
}
// Upstairs: only over the storey below, and joined to the stairs of the same building. A building that is ready for this storey gets its stairwell with the first floor.
function floorAbove(f, x, z, w, h) {
  const over = new Map(), list = [], opens = []; let no = null; each(x, z, w, h, (a, b) => { if (!isFloor(f, a, b) && isFloor(f - 1, a, b)) { const o = buildingAt(a, b); over.set(o, [...(over.get(o) || []), [a, b]]); } });
  const why = b => { const low = b ? b.stairs.length : blocksB.some(q => q.stairs.length), g = b ? Math.min(f, b.height) - 1 : s.floors.length - 1, at = low && wallGap(g, b || undefined); return { msg: low ? 'Сначала подними все стены' : 'Нужна лестница', list: [], ...(at ? { at } : {}) }; };
  if (!over.size) return s.floors[f] ? { msg: 'Рисуй над нижним этажом', list } : why(buildingAt(x + (w >> 1), z + (h >> 1)));
  for (const [b, own] of over) {
    const has = b.height > f, can = rising(f, b), hit = q => own.some(([a, c]) => a >= q.x && a < q.x + 2 && c >= q.z && c < q.z + 4), near = q => Math.min(...own.map(([a, c]) => Math.hypot(a - q.x - 1, c - q.z - 3)));
    const open = [...new Set([...can.filter(hit), ...(has ? [] : [...can].sort((p, q) => near(p) - near(q)).slice(0, 1))])];
    if (!has && !open.length || open.length && !wallsDone(f - 1, b)) { no ||= why(b); continue; }
    const well = new Set(open.flatMap(q => wellOf(f, q)).map(e => keyOf(...e))), mine = own.filter(e => !well.has(keyOf(...e))), foot = new Set(open.flatMap(q => [keyOf(q.x, q.z + 3), keyOf(q.x + 1, q.z + 3)]).filter(k => well.has(k))), by = (a, c) => DIRS.some(([dx, dz]) => foot.has(keyOf(a + dx, c + dz)));
    if (mine.length && !mine.some(([a, c]) => by(a, c) || DIRS.some(([dx, dz]) => isFloor(f, a + dx, c + dz)))) return { msg: cells(f, b) > 8 ? 'Рисуй рядом с полом' : 'Тяни от лестницы', list: mine };
    if (!mine.length || !joins(f, mine, (a, c) => by(a, c) || stairFoot(f, a, c))) return { msg: 'Тяни от лестницы', list: mine }; // behind the stairs nobody could walk there
    list.push(...mine); opens.push(...open.map(({ x, z }) => ({ x, z })));
  }
  return list.length ? { msg: '', list, ...(opens.length ? { opens } : {}) } : no;
}
export function addFloor(f, x, z, w, h) {
  const p = floorPlan(f, x, z, w, h); if (!p.ok) return p;
  return commit(p.list.length * PRICE.floor, () => layFloor(f, p.list, p.opens));
}
function trimWalls(f) { const P = new Set(perimeter(f).map(e => e.k)), W = s.floors[f].walls; for (const k in W) if (!P.has(k)) delete W[k]; }
const nearest = (list, px, pz, max) => { let b = null, bd = max; for (const e of list) { const d = Math.hypot(e.x + .5 + e.dx * .5 - px, e.z + .5 + e.dz * .5 - pz); if (d < bd) { bd = d; b = e; } } return b; };
export const missingWalls = (f, b) => perimeter(f, b).filter(e => !s.floors[f].walls[e.k]);
// A missing piece of the outer wall, to point at: { f, x, z, dx, dz } or null.
export const wallGap = (f, b) => { const e = s.floors[f] ? missingWalls(f, b)[0] : null; return e ? { f, x: e.x, z: e.z, dx: e.dx, dz: e.dz } : null; };
export function wallPlan(f, px, pz) { // one click builds a whole straight side
  const miss = missingWalls(f), e = nearest(miss, px, pz, 5);
  if (!e) return { ok: false, msg: miss.length ? 'Подведи мышку к краю пола' : cells(f) ? 'Все стены готовы' : 'Сначала нарисуй пол', f, list: [] };
  const at = (i) => miss.find(m => m.dx === e.dx && m.dz === e.dz && m.x === e.x + (e.dz ? i : 0) && m.z === e.z + (e.dx ? i : 0));
  const list = [e]; for (const d of [1, -1]) for (let i = d, m; (m = at(i)); i += d) list.push(m);
  const cost = list.length * PRICE.wall;
  // Before the first class the walls of another house may not eat its coins.
  const best = !s.classes.length && blocksB.length > 1 && bestShell(), b = buildingAt(e.x, e.z), msg = best && (f || b !== blocksB[best.n]) ? broke(cost) : cost > s.money ? poor() : '';
  return { ok: !msg, msg, f, cost, list };
}
export function addWall(f, px, pz) { const p = wallPlan(f, px, pz); return p.ok ? commit(p.cost, () => p.list.forEach(e => s.floors[f].walls[e.k] = 1)) : p; }
export function doorPlan(px, pz, free) {
  const e = nearest(perimeter(0).filter(e => s.floors[0].walls[e.k] && !s.doors.some(d => d.id !== free && edgeKey(d.x, d.z, d.dx, d.dz) === e.k)), px, pz, 4), bad = msg => ({ ...no(msg), f: 0, e, cost: PRICE.door });
  if (!e) return bad('Поставь дверь в стену');
  if (roomAt(0, e.x, e.z)) return bad('Нужен коридор');
  if (sideG.has(sideKey(0, e.x, e.z, e.dx, e.dz)) && !s.doors.some(d => d.id === free && edgeKey(d.x, d.z, d.dx, d.dz) === e.k)) return bad('Стена занята');
  if (thingAt(0, e.x, e.z) || thingAt(0, e.x + e.dx, e.z + e.dz)) return bad('Сначала убери вещи');
  if (reach()[ci(0, e.x + e.dx, e.z + e.dz)] < 0) return bad('Нужен выход на улицу');
  const here = buildingAt(e.x, e.z), msg = free ? '' : broke(PRICE.door, here.doors.length || !s.classes.length && bestShell().n !== here.n ? 0 : PRICE.door);
  return { ok: !msg, msg, f: 0, cost: PRICE.door, e };
}
export function addDoor(px, pz) { const p = doorPlan(px, pz); let id; return p.ok ? { ...commit(p.cost, () => s.doors.push({ id: id = s.id++, x: p.e.x, z: p.e.z, dx: p.e.dx, dz: p.e.dz })), id } : p; }
// The entrance nearest to a point on the ground, or null. Its id works in movePlan, moveThing, erasePlan and erase.
export const entranceAt = (px, pz) => nearest(s.doors, px, pz, .9);

/* ---------- rooms: any connected shape ---------- */
const split = k => k.split(',').map(Number), keyOf = (x, z) => x + ',' + z;
export const inRoom = (r, x, z) => !!r?.cells[keyOf(x, z)];
const roomSize = r => Object.keys(r.cells).length;
function shape(r, keys) { // sets the cells and the box round them
  r.cells = Object.fromEntries(keys.map(k => [k, 1])); const c = keys.map(split), xs = c.map(e => e[0]), zs = c.map(e => e[1]);
  r.x = Math.min(...xs); r.z = Math.min(...zs); r.w = Math.max(...xs) - r.x + 1; r.h = Math.max(...zs) - r.z + 1; return r;
}
function connected(keys) { // splits a set of cells into its separate parts
  const left = new Set(keys), parts = [];
  while (left.size) { const q = [left.values().next().value]; left.delete(q[0]); for (const k of q) { const [x, z] = split(k); for (const [dx, dz] of DIRS) { const n = keyOf(x + dx, z + dz); if (left.delete(n)) q.push(n); } } parts.push(q); }
  return parts;
}
function holds(keys, [a, b]) { // does a rectangle of a x b, or turned, fit inside?
  const S = new Set(keys), full = (x, z, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (!S.has(keyOf(x + i, z + j))) return false; return true; };
  return keys.some(k => { const [x, z] = split(k); return full(x, z, a, b) || full(x, z, b, a); });
}
const tooSmall = type => `Нужно место ${ROOMS[type].min[0]} на ${ROOMS[type].min[1]}`;
// The cells before the entrance and the stairs stay free.
function blocks(f, list) {
  const has = (a, b) => list.some(e => e[0] === a && e[1] === b);
  if (f === 0 && s.doors.some(d => has(d.x, d.z))) return 'Не загораживай вход';
  return s.rooms.some(q => q.f === f && q.type === 'stairs' && has(q.x + 1, q.z + 3)) ? 'Не загораживай лестницу' : '';
}
// Over a room of the same type, or beside it with a piece too small to be a room of its own: that room grows (plan.grow = its id).
// list: the cells that become part of the room.
export const roomPlan = (...a) => roomLoss(a[0], roomAsked(...a));
const roomLoss = (type, p) => losing(p, leaning(p.f, p.list), () => layRoom(type, p.f, p, s.id++));
function roomAsked(type, f, x, z, w, h, lax) { // the same without what would be lost: quick, for trying many places. lax: walls and entrance may still be missing
  const fixed = type === 'stairs'; if (fixed) { w = 2; h = 3; }
  const list = [], over = new Map(); let miss = false, other = false, things = false;
  each(x, z, w, h, (a, b) => { const q = roomAt(f, a, b); if (!isFloor(f, a, b)) miss = true; else if (q) { if (q.type === type && !fixed) over.set(q, (over.get(q) || 0) + 1); else other = true; } else { list.push([a, b]); if (thingAt(f, a, b)) things = true; } });
  const small = !fixed && !holds(list.map(e => keyOf(...e)), ROOMS[type].min);
  let grow = [...over].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!grow && small) grow = s.rooms.find(q => q.f === f && q.type === type && list.some(([a, b]) => DIRS.some(([dx, dz]) => inRoom(q, a + dx, b + dz))));
  const cost = fixed ? PRICE.stairs : list.length * PRICE.room, plan = { f, cost, x, z, w, h, list, ...(grow ? { grow: grow.id } : {}) }, bad = msg => ({ ok: false, msg, ...plan });
  let house = blocksB.length > 1 ? null : blocksB[0]; if (blocksB.length > 1) each(x, z, w, h, (a, b) => { if (!house && isFloor(f, a, b)) house = buildingAt(a, b); }); if (!house && blocksB.length > 1) return bad('Тут стена. Подвинь');
  if (fixed && house?.stairs.length) return bad('Лестница уже есть');
  if (!lax && (!house || !wallsDone(f, house))) return { ...bad('Сначала подними все стены'), at: house ? wallGap(f, house) : null };
  if (!lax && !house.doors.length) return bad('Сначала поставь входную дверь');
  if (miss) return bad('Тут стена. Подвинь');
  if (other || over.size > 1) return bad('Место занято');
  if (grow && !list.length) return bad('Тут уже эта комната');
  if (things) return bad('Сначала убери вещи');
  if (!grow && small) return bad(tooSmall(type));
  if (grow && connected([...Object.keys(grow.cells), ...list.map(e => keyOf(...e))]).length > 1) return bad('Рисуй одним куском');
  const way = blocks(f, list); if (way) return bad(way);
  if (fixed && house?.doors.length && isFloor(f, x + 1, z + 3) && !roomAt(f, x + 1, z + 3) && reach()[ci(f, x + 1, z + 3)] < 0) return bad('Сначала сделай сюда дверь'); // nobody could walk to them; roomFits() counts such a place: floor is not what is missing
  if (fixed && (!isFloor(f, x + 1, z + 3) || roomAt(f, x + 1, z + 3))) return bad('Перед лестницей нужен коридор');
  const was = s.rooms.filter(q => q !== grow && linked(q)); // nobody may lose the way to a door
  for (const [a, b] of list) roomG[ci(f, a, b)] = grow ? grow.id : -7; const D = reach(); for (const [a, b] of list) roomG[ci(f, a, b)] = 0;
  if (was.some(q => D[ci(q.f, ...split(Object.keys(q.cells)[0]))] < 0)) return bad('Нужен коридор');
  const walk = (a, b) => D[ci(f, a, b)] >= 0 && roomAt(f, a, b)?.type !== 'stairs'; // no door could ever lead there
  if (!fixed && !joins(f, list, walk) && Object.keys(s.floors[f].cells).some(k => walk(...split(k)))) return bad('Нужен коридор');
  const [mw, mh] = ROOMS.class.min, own = type === 'class' && !count('class') ? mw * mh * PRICE.room + 300 : 0, few = lack(cost, own); if (few) return { ...bad(broke(cost, own)), poor: few };
  return { ok: true, msg: '', ...plan };
}
function layRoom(type, f, p, id) {
  const keys = p.list.map(e => keyOf(...e)); if (p.grow) { const r = s.rooms.find(q => q.id === p.grow); return shape(r, [...Object.keys(r.cells), ...keys]); }
  s.rooms.push(shape({ id, type, f, door: null }, keys));
}
// Is there a place for a new room of this kind? Coins, walls and the entrance do not count: they are not a lack of floor.
export function roomFits(type, f) {
  const [p, q] = type === 'stairs' ? [2, 3] : ROOMS[type].min, room = /^(Тут стена|Место занято|Тут уже|Нужно место|Сначала убери вещи|Не загораживай|Перед лестницей|Рисуй одним|Нужен коридор)/;
  for (const k in s.floors[f]?.cells) { const [x, z] = split(k); for (const [w, h] of p === q || type === 'stairs' ? [[p, q]] : [[p, q], [q, p]]) { const r = roomAsked(type, f, x, z, w, h, true); if (r.ok ? !r.grow : !room.test(r.msg)) return true; } }
  return false;
}
// What a click without a pull gives: the good size round the cell x,z, else the largest that fits and still covers that cell.
// The answer is that of roomPlan (type 'floor': of floorPlan) with x, z, w, h. Nothing fits: the smallest one there, and why not.
export function fitPlan(type, f, x, z) {
  const floor = type === 'floor', [gw, gh] = floor ? FLOOR_GOOD : ROOMS[type].good, [mw, mh] = floor ? [1, 1] : ROOMS[type].min, sizes = [], seen = new Set();
  const plan = (a, b, w, h) => ({ ...(floor ? floorPlan(f, a, b, w, h) : roomAsked(type, f, a, b, w, h)), x: a, z: b, w, h }), mid = (w, h) => [x - Math.floor((w - 1) / 2), z - Math.floor((h - 1) / 2)];
  const here = !floor && roomAt(f, x, z); if (here) return { ...plan(...mid(mw, mh), mw, mh), ok: false, msg: here.type === type ? 'Тут уже эта комната' : 'Место занято', poor: undefined };
  for (let w = gw; w > 0; w--) for (let h = gh; h > 0; h--) if (w >= mw && h >= mh || type !== 'stairs' && w >= mh && h >= mw) sizes.push([w, h]);
  sizes.sort((a, b) => b[0] * b[1] - a[0] * a[1] || Math.abs(a[0] - a[1]) - Math.abs(b[0] - b[1]));
  for (const [w, h] of sizes) {
    const [cx, cz] = mid(w, h), at = []; each(x - w + 1, z - h + 1, w, h, (a, b) => at.push([a, b])); at.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cz) - Math.hypot(b[0] - cx, b[1] - cz));
    for (const [a, b] of at) { if (!onFree(floor, f, a, b, w, h)) continue; const p = plan(a, b, w, h); if ((p.ok || p.poor) && !p.grow) return floor ? p : roomLoss(type, p); if (floor) break; }
  }
  return plan(...mid(mw, mh), mw, mh);
}
// A quick look before the full plan: is all of it on the ground, or on free floor?
const onFree = (floor, f, x, z, w, h) => { let ok = true; each(x, z, w, h, (a, b) => { if (!ok) return; ok = floor ? f > 0 ? inside(a, b) : a >= 1 && b >= 1 && a <= GX - 2 && b <= GZ - 5 : isFloor(f, a, b) && !roomG[ci(f, a, b)]; }); return ok; };
export function addRoom(type, f, x, z, w, h) {
  const p = roomPlan(type, f, x, z, w, h); if (!p.ok) return p; let id = p.grow;
  const c = commit(type === 'stairs' ? PRICE.stairs : p.list.length * PRICE.room, () => layRoom(type, f, p, id ||= s.id++));
  return { ...c, id, ...(p.grow ? { grow: p.grow } : {}) };
}
// Takes the cells of a rectangle away from a room; they become corridor.
export function shrinkPlan(id, x, z, w, h) {
  const r = s.rooms.find(q => q.id === id), list = []; if (!r) return { ...no(''), cost: 0, list };
  each(x, z, w, h, (a, b) => { if (inRoom(r, a, b)) list.push([a, b]); }); return { ...shrinkCells(r, list), x, z, w, h };
}
function shrinkCells(r, list) {
  const plan = { shrink: true, name: 'Меньше', cost: -list.length * PRICE.room, list, r, gone: list.map(([x, z]) => ({ f: r.f, x, z })) }, bad = msg => ({ ok: false, msg, ...plan }), left = Object.keys(r.cells).filter(k => !list.some(e => keyOf(...e) === k));
  if (r.type === 'stairs') return bad('Лестница не меняется');
  if (!list.length) return bad('Веди мышкой по комнате');
  if (!holds(left, ROOMS[r.type].min)) return bad(tooSmall(r.type));
  if (connected(left).length > 1) return bad('Комната должна быть целой');
  if (list.some(([a, b]) => thingAt(r.f, a, b))) return bad('Сначала убери вещи');
  return { ok: true, msg: '', ...plan };
}
const cutCells = p => { const gone = new Set(p.list.map(e => keyOf(...e))); return commit(p.cost, () => shape(p.r, Object.keys(p.r.cells).filter(k => !gone.has(k)))); };
export function shrinkRoom(id, x, z, w, h) { const p = shrinkPlan(id, x, z, w, h); return p.ok ? cutCells(p) : p; }
// Pulling the sides of a room. sides: { n, e, s, w } in cells, + out, - in. A side is its outermost row, however long that is.
// The answer: { ok, msg, cost (below 0: coins come back), list (cells that come), gone (cells that go), cells (all of them after), x, z, w, h, poor? }.
const SIDE = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
function pulled(r, sides) {
  const keys = new Set(Object.keys(r.cells)), row = d => { const [dx, dz] = SIDE[d], c = [...keys].map(split), v = ([x, z]) => x * dx + z * dz, m = Math.max(...c.map(v)); return c.filter(e => v(e) === m); };
  for (const d in SIDE) for (let i = 0; i < (sides[d] || 0); i++) for (const [x, z] of row(d)) keys.add(keyOf(x + SIDE[d][0], z + SIDE[d][1]));
  for (const d in SIDE) for (let i = 0; i < -(sides[d] || 0) && keys.size; i++) for (const e of row(d)) keys.delete(keyOf(...e));
  return [...keys];
}
export function sidesPlan(id, sides) {
  const r = s.rooms.find(q => q.id === id); if (!r) return { ...no(''), cost: 0, list: [], gone: [], cells: [] };
  const keys = pulled(r, sides), now = new Set(keys), box = keys.length ? shape({}, keys) : r, cells = keys.map(split), list = cells.filter(e => !inRoom(r, ...e)), gone = Object.keys(r.cells).filter(k => !now.has(k)).map(split);
  const plan = { f: r.f, cost: (list.length - gone.length) * PRICE.room, list, gone, cells, x: box.x, z: box.z, w: box.w, h: box.h }, bad = msg => ({ ok: false, msg, ...plan });
  if (r.type === 'stairs') return bad('Лестница не меняется');
  if (!keys.length || gone.length && !holds(keys, ROOMS[r.type].min)) return bad(tooSmall(r.type));
  if (connected(keys).length > 1) return bad('Комната должна быть целой');
  if (list.some(e => !isFloor(r.f, ...e))) return bad('Тут стена. Подвинь');
  if (list.some(e => roomAt(r.f, ...e))) return bad('Место занято');
  if ([...list, ...gone].some(e => thingAt(r.f, ...e))) return bad('Сначала убери вещи');
  const way = blocks(r.f, list); if (way) return bad(way);
  if (!list.length && !gone.length) return { ok: true, msg: '', ...plan };
  const others = s.rooms.filter(q => q !== r && linked(q)).map(q => q.id);
  const t = trial(() => { setSides(id, keys, sides); rebuild(); const back = settle(); return { back, told: told(), cut: s.rooms.some(q => others.includes(q.id) && !linked(q)) }; });
  if (t.cut) return bad('Нужен коридор');
  plan.cost -= t.back; Object.assign(plan, t.told); const few = plan.cost > 0 && lack(plan.cost); return few ? { ...bad(broke(plan.cost)), poor: few } : { ok: true, msg: '', ...plan };
}
// What hangs on a side goes along with it, where the new wall can hold it. The rest is for settle().
function setSides(id, keys, sides) {
  const r = s.rooms.find(q => q.id === id), go = [];
  for (const d in SIDE) if (sides[d]) {
    const [dx, dz] = SIDE[d], v = (x, z) => x * dx + z * dz, m = Math.max(...Object.keys(r.cells).map(k => v(...split(k)))), on = (x, z, a, b) => inRoom(r, x, z) && a === dx && b === dz && v(x, z) === m;
    for (const w of s.wall) if (w.f === r.f && (on(w.x, w.z, w.dx, w.dz) || ITEMS[w.t].through && on(w.x + w.dx, w.z + w.dz, -w.dx, -w.dz))) go.push([w, dx * sides[d], dz * sides[d]]);
  }
  shape(r, keys); s.wall = s.wall.filter(w => !go.some(g => g[0] === w)); rebuild();
  for (const [w, x, z] of go) {
    w.x += x; w.z += z; const free = wallCanHold(w) && !sidesOf(w).some(k => sideG.has(k)) && !(w.t === 'door' && (thingAt(w.f, w.x, w.z) || thingAt(w.f, w.x + w.dx, w.z + w.dz)));
    if (free) for (const k of sidesOf(w)) sideG.set(k, w.id); else w.x = -9; s.wall.push(w);
  }
}
export function resizeRoom(id, sides) {
  const p = sidesPlan(id, sides); if (!p.ok) return p; if (!p.list.length && !p.gone.length) return { ok: true, id, cost: 0 };
  return { ...commit((p.list.length - p.gone.length) * PRICE.room, () => setSides(id, p.cells.map(e => keyOf(...e)), sides)), id };
}
// The building a room stands in.
const houseOf = r => buildingAt(...split(Object.keys(r.cells)[0]));
export const itemsIn = r => s.items.filter(i => i.f === r.f && inRoom(r, i.x, i.z));
// Things on the walls of a room, seen from inside; doors and windows count for both sides.
export const wallIn = r => s.wall.filter(w => w.f === r.f && (inRoom(r, w.x, w.z) || ITEMS[w.t].through && inRoom(r, w.x + w.dx, w.z + w.dz)));
export const have = (r, t) => (ITEMS[t].place === 'wall' ? wallIn(r) : itemsIn(r)).filter(i => i.t === t && i.id !== lifted).length;
// What a room of this kind must have. A canteen of an old save (s.dry) does well without the basin.
const must = r => { const { basin, ...rest } = ROOMS[r.type].need; return basin && !s.dry.includes(r.id) ? ROOMS[r.type].need : rest; };
// What a room needs now: { thing: n }. Desks and low tables grow with the pupils who sit there.
export function needs(r) { const need = { ...must(r) }, c = classOf(r); if (c && isHome(r)) { const [t, each] = ROOMS[r.type].seats; need[t] = Math.max(need[t], Math.ceil(c.kids.length / each)); } return need; }
// Is there any place left in the room for this thing? Coins do not count. open: with nothing in front of it, nor it in front of a basin.
function canStand(r, t, open) {
  const D = ITEMS[t]; for (const rot of D.back ? [0, 1, 2, 3] : D.w === D.d ? [0] : [0, 1]) { const [w, d] = dims(t, rot); for (const k in r.cells) {
    const [x, z] = split(k); let ok = true; each(x, z, w, d, (a, b) => { if (!inRoom(r, a, b) || thingAt(r.f, a, b) || atDoor(r.f, a, b)) ok = false; });
    if (ok && (!D.back || backSides(r.f, x, z, t, rot).every(e => hasWall(...e) && !(D.hang && sideG.has(sideKey(...e))))) && (!open || before(t, x, z, rot).every(([a, b]) => inRoom(r, a, b) && !solidG[ci(r.f, a, b)]) && !itemsIn(r).some(i => i.t === 'basin' && before(i.t, i.x, i.z, i.rot).some(([a, b]) => a >= x && a < x + w && b >= z && b < z + d)))) return true;
  } } return false;
}
// The cells right in front of a thing.
function before(t, x, z, rot = 0) { const [w, d] = dims(t, rot), [dx, dz] = FRONT[rot], l = []; each(x, z, w, d, (a, b) => { if (a + dx < x || a + dx >= x + w || b + dz < z || b + dz >= z + d) l.push([a + dx, b + dz]); }); return l; }
// The first needed thing that fits nowhere in the room any more, or null.
export const tooTight = r => Object.entries(needs(r)).find(([t, n]) => have(r, t) < n && !canStand(r, t))?.[0] || null;
const TIGHT = 'Мало места. Увеличь комнату', MORE_FLOOR = 'Сначала построй ещё пол';
// The lowest storey with room for a new one of this kind, or -1.
function fitAt(type) { if (!fitG.has(type)) fitG.set(type, s.floors.findIndex((_, f) => roomFits(type, f))); return fitG.get(type); }
export const needFloor = type => fitAt(type) < 0;
// Adds f, the storey one has to be on for it. Nothing for the plan, people and the day.
function where(a) {
  const [p, k] = a.point || []; if (a.f !== undefined || !p || /^(plan|people|kids|day)$/.test(p)) return a;
  const id = a.room || s.classes.find(c => c.id === a.cls)?.room, r = s.rooms.find(q => q.id === id), top = s.floors.length - 1, spare = () => blocksB.some(b => b.height > top && cells(top, b) < cells(top - 1, b));
  const f = r ? r.f : p === 'out' || k === 'door' && p === 'build' ? 0 : p === 'rooms' && k ? fitAt(k) : p === 'build' && k === 'floor' ? top && spare() ? top : 0 : -1; return f < 0 ? a : { ...a, f };
}
const floorFirst = a => where(a.point?.[0] === 'rooms' && a.point[1] && !a.room && needFloor(a.point[1]) ? { ...a, text: MORE_FLOOR, point: ['build', 'floor'] } : a);
export const furnished = r => Object.entries(must(r)).every(([t, n]) => have(r, t) >= n);
// The ways into a room: [{ x, z, dx, dz }], x,z is the cell inside, dx,dz looks out.
export const doorsOf = r => r.type === 'stairs' ? [{ x: r.x + 1, z: r.z + 2, dx: 0, dz: 1 }]
  : s.wall.filter(w => w.t === 'door' && w.f === r.f).flatMap(w => inRoom(r, w.x, w.z) ? [{ x: w.x, z: w.z, dx: w.dx, dz: w.dz }] : inRoom(r, w.x + w.dx, w.z + w.dz) ? [{ x: w.x + w.dx, z: w.z + w.dz, dx: -w.dx, dz: -w.dz }] : []);
// Can one walk from the street into this room?
export const linked = r => { reachG ||= reach(); return reachG[ci(r.f, ...split(Object.keys(r.cells)[0]))] >= 0; };
// Where one more door brings the way from the street to this room: { x, z, f, room }: x, z as spot('hang', 'door') gives it, on storey f, in a wall of that room;
// it may be on a storey below, when the stairs there cannot be reached. Else { msg, f, at? }: what to do when no door can. at { f, x, z, dx, dz }: the wall where one would go if its place were free.
// null: one can walk there already, or the school has no entrance. When it takes several doors this is the first, on the side of the room.
export function wayDoor(r) {
  if (r.type === 'stairs' || !s.doors.length || linked(r)) return null; if (!wayG.has(r.id)) wayG.set(r.id, findDoor(r)); return wayG.get(r.id);
}
function findDoor(r) {
  if (!houseOf(r)?.doors.length) return { msg: 'Сначала поставь входную дверь', f: 0, entrance: true };
  const part = new Int32Array(ALL).fill(-1), D = reach(), from = [], all = []; let n = 1, busy = null; s.floors.forEach((_, f) => each(0, 0, GX, NZ, (x, z) => { if (isFloor(f, x, z)) all.push([f, x, z]); }));
  for (const c of all) if (D[ci(...c)] >= 0) part[ci(...c)] = 0; // part 0 can be reached
  for (const c of all) if (part[ci(...c)] < 0) { const F = flood([ci(...c)], true); for (const e of all) if (F[ci(...e)] >= 0 && part[ci(...e)] < 0) part[ci(...e)] = n; n++; }
  const own = part[ci(r.f, ...split(Object.keys(r.cells)[0]))], low = new Map(); for (const c of [...all].reverse()) low.set(part[ci(...c)], c[0]); // the lowest storey of every part
  for (const [f, x, z] of all) for (const [dx, dz] of DIRS) {
    const a = part[ci(f, x, z)], b = isFloor(f, x + dx, z + dz) ? part[ci(f, x + dx, z + dz)] : a; if (a === b || !wallCanHold({ t: 'door', f, x, z, dx, dz })) continue;
    const m = wallMiddle({ t: 'door', x, z, dx, dz }), p = wallThingPlan('door', f, m.x - dx * .12, m.z - dz * .12, true), here = f === r.f && inRoom(r, x, z);
    const v = (here ? 0 : f === r.f ? 200 : 400) + (roomAt(f, x + dx, z + dz) ? 100 : 0) + (f === r.f ? Math.hypot(m.x - r.x - r.w / 2, m.z - r.z - r.h / 2) : 0);
    if (!p.ok || p.x !== x || p.z !== z || p.dx !== dx || p.dz !== dz) { if (a === own && !b && !p.ok && !(busy?.v <= v)) busy = { v, msg: p.msg, f, at: { f, x, z, dx, dz } }; continue; }
    from.push({ a, b, v, door: { x: m.x - dx * .12, z: m.z - dz * .12, f, room: (roomAt(f, x, z) || roomAt(f, x + dx, z + dz)).id } });
  }
  from.sort((p, q) => p.v - q.v); const seen = new Set([own]);
  for (let q = [[own, null]]; q.length;) { const next = []; for (const [k, first] of q) for (const e of from) if (e.a === k && !seen.has(e.b)) { const g = first || e.door; if (!e.b) return g; seen.add(e.b); next.push([e.b, g]); } q = next; }
  if (busy) { const { v, ...w } = busy; return w; } const f = Math.min(...[...seen].map(k => low.get(k))); return { msg: f ? 'Нужен коридор к лестнице' : 'Нужен коридор ко входу', f };
}
// Do these cells hang together with one of the goals over the floor? The stairs are no passage to the side.
function joins(f, list, goal) {
  const own = new Set(list.map(e => keyOf(...e))), q = [...list], seen = new Set(own); for (const [x, z] of q) { if (goal(x, z)) return true; for (const [dx, dz] of DIRS) { const a = x + dx, b = z + dz, k = keyOf(a, b); if (!seen.has(k) && isFloor(f, a, b) && roomAt(f, a, b)?.type !== 'stairs') { seen.add(k); q.push([a, b]); } } } return false;
}
export const readyRooms = type => s.rooms.filter(r => r.type === type && furnished(r) && linked(r));
export const count = type => s.rooms.filter(r => r.type === type).length;
export const ready = type => readyRooms(type).length;
export const outs = p => s.out.filter(p).length;
export const classOf = r => s.classes.find(c => c.room === r.id);

/* ---------- things on the floor ---------- */
// rot 0..3: looks south, east, north, west. dims: size on the floor after turning.
export const FRONT = [[0, 1], [1, 0], [0, -1], [-1, 0]];
export const dims = (t, rot = 0) => { const D = ITEMS[t] || OUT[t]; return rot % 2 ? [D.d, D.w] : [D.w, D.d]; };
let lifted = 0; // the thing in the hand while it is being moved
function without(id, fn) { // as if it stood nowhere
  const cells = [], sides = []; itemG.forEach((v, k) => { if (v === id) { cells.push(k); itemG[k] = 0; } }); for (const [k, v] of sideG) if (v === id) { sides.push(k); sideG.delete(k); }
  lifted = id; try { return fn(); } finally { lifted = 0; for (const k of cells) itemG[k] = id; for (const k of sides) sideG.set(k, id); }
}
const sideKey = (f, x, z, dx, dz) => `${f}:${x},${z},${dx},${dz}`;
// Is there a wall between this floor cell and the next one?
export function hasWall(f, x, z, dx, dz) {
  if (!isFloor(f, x, z)) return false; const k = edgeKey(x, z, dx, dz);
  return isFloor(f, x + dx, z + dz) ? roomG[ci(f, x, z)] !== roomG[ci(f, x + dx, z + dz)] && !openSet.has(f + k) : !!s.floors[f].walls[k];
}
function backSides(f, x, z, t, rot) { const [w, d] = dims(t, rot), [dx, dz] = FRONT[rot], r = []; each(x, z, w, d, (a, b) => { if (a - dx < x || a - dx >= x + w || b - dz < z || b - dz >= z + d) r.push([f, a, b, -dx || 0, -dz || 0]); }); return r; }
const atDoor = (f, x, z) => DIRS.some(([dx, dz]) => doorSet.has(f + edgeKey(x, z, dx, dz)));
// The room a thing is for: one that lacks it, one that stands, one that may be built.
function homeOf(t) {
  const R = ITEMS[t].rooms;
  return s.rooms.find(q => R.includes(q.type) && have(q, t) < (must(q)[t] || 0))?.type || R.find(count) || R.find(unlocked) || R[0];
}
// x,z: the corner, for a thing of the size dims(t, rot). It goes to the nearest place where it fits, and a thing with a back to the nearest wall.
// The answer says where and how it is turned.
export function itemPlan(t, f, x, z, free, rot) {
  const D = ITEMS[t], price = priceOf(t), [w0, d0] = dims(t, rot || 0), cx = x + w0 / 2, cz = z + d0 / 2, bad = (msg, r) => ({ ok: false, msg: r && have(r, t) < (needs(r)[t] || 0) && !canStand(r, t) ? TIGHT : msg, f, x, z, rot: rot || 0, cost: price });
  const shut = early(t); if (shut) return bad(shut);
  if (D.place === 'wall') return wallThingPlan(t, f, cx, cz, free);
  const fits = q => q && q.type !== 'stairs' && (!D.rooms || D.rooms.includes(q.type)) && welcomes(q, t), tries = []; each(x, z, w0, d0, (a, b) => tries.push([a, b])); each(x - 1, z - 1, w0 + 2, d0 + 2, (a, b) => tries.push([a, b]));
  let r = null, hall = false; const near = tries.slice(0, w0 * d0);
  if (!D.rooms) { const c = near.find(([a, b]) => isFloor(f, a, b)); if (c) { r = roomAt(f, ...c); hall = !r; } }
  else for (const c of tries) { const q = roomAt(f, ...c); if (fits(q)) { r = q; break; } }
  if (r?.type === 'stairs') return bad('Лестница. Ставь рядом');
  if (!r && !hall) return bad(D.guest ? guestHint(t, 'Поставь') : D.rooms ? 'Поставь ' + ROOMS[homeOf(t)].to : 'Ставь внутри школы');
  if (r && D.max && have(r, t) >= D.max) return bad('Тут уже есть: ' + D.name);
  const id = r ? r.id : 0, own = (a, b) => isFloor(f, a, b) && roomG[ci(f, a, b)] === id, region = []; let best = null;
  if (r) for (const k in r.cells) region.push(split(k)); else each(x - 4, z - 4, 9, 9, (a, b) => region.push([a, b]));
  for (const q of D.back && rot == null ? [0, 1, 2, 3] : [rot || 0]) { const [w, d] = dims(t, q);
    for (const [a, b] of region) {
      let v = Math.hypot(a + w / 2 - cx, b + d / 2 - cz) + q * .01; if (best && v >= best.v) continue;
      let ok = true; each(a, b, w, d, (i, j) => { if (!own(i, j)) ok = false; });
      if (ok && D.back && !backSides(f, a, b, t, q).every(e => hasWall(...e))) ok = false;
      if (ok && D.hang && backSides(f, a, b, t, q).some(e => sideG.has(sideKey(...e)))) { v += 1.5; if (best && v >= best.v) ok = false; } // rather beside the window
      if (ok) best = { v, x: a, z: b, rot: q };
    } }
  if (!best) return bad(D.back ? 'Поверни или ставь к стене' : 'Тут мало места', r);
  ({ x, z, rot } = best); let b = '';
  each(x, z, ...dims(t, rot), (a, c) => { if (thingAt(f, a, c)) b = 'Место занято'; else if (atDoor(f, a, c)) b = 'Не загораживай дверь'; });
  if (!b && D.hang && backSides(f, x, z, t, rot).some(e => sideG.has(sideKey(...e)))) b = 'Стена занята'; if (b) return bad(b, r);
  b ||= free ? '' : broke(price, r && r === bestClass() && have(r, t) < (ROOMS.class.need[t] || 0) ? price : 0);
  return b ? bad(b) : { ok: true, msg: '', f, x, z, rot, cost: price };
}
export function addItem(t, f, x, z, rot) { const p = itemPlan(t, f, x, z, false, rot); if (!p.ok) return p; if (ITEMS[t].place === 'wall') return hang(p); let id; const c = commit(p.cost, () => s.items.push({ id: id = s.id++, t, f, x: p.x, z: p.z, rot: p.rot })); return { ...c, id }; }

/* ---------- things on the walls ---------- */
// The wall pieces a thing covers; x,z is the first one, further ones go east or south.
export const wallPieces = w => Array.from({ length: ITEMS[w.t].w }, (_, i) => ({ x: w.x + (w.dz ? i : 0), z: w.z + (w.dx ? i : 0), dx: w.dx, dz: w.dz }));
const sidesOf = w => wallPieces(w).flatMap(p => [sideKey(w.f, p.x, p.z, p.dx, p.dz), ...(ITEMS[w.t].through ? [sideKey(w.f, p.x + p.dx, p.z + p.dz, -p.dx || 0, -p.dz || 0)] : [])]);
// The middle of it, on the wall line.
export const wallMiddle = w => { const n = ITEMS[w.t].w; return { x: w.x + (w.dz ? n / 2 : .5) + w.dx / 2, z: w.z + (w.dx ? n / 2 : .5) + w.dz / 2 }; };
// A window is hung on an outer wall; one that hangs already (it has an id) stays when floor comes behind it.
function wallCanHold(w) {
  const D = ITEMS[w.t], P = wallPieces(w), id = isFloor(w.f, w.x, w.z) ? roomG[ci(w.f, w.x, w.z)] : -1;
  return P.every(p => { const X = p.x + p.dx, Z = p.z + p.dz, out = !isFloor(w.f, X, Z);
    if (!hasWall(w.f, p.x, p.z, p.dx, p.dz) || roomG[ci(w.f, p.x, p.z)] !== id) return false;
    if (D.outer && !w.id) return out; if (D.outer && out) return true; if (D.through) return !out && roomAt(w.f, p.x, p.z)?.type !== 'stairs' && roomAt(w.f, X, Z)?.type !== 'stairs'; return true; });
}
// px,pz: the exact point under the mouse. The nearest wall piece, on the side where the mouse is.
// own: the thing itself while it is moved. Its old place is always good, also for a window in an inner wall.
export function wallThingPlan(t, f, px, pz, free, own) {
  const D = ITEMS[t], price = priceOf(t), X = Math.floor(px), Z = Math.floor(pz); let best = null, wrong = false; const fit = [], old = w => !!own && ['f', 'x', 'z', 'dx', 'dz'].every(k => w[k] === own[k]);
  each(X - 3, Z - 3, 7, 7, (x, z) => { if (isFloor(f, x, z)) for (const [dx, dz] of DIRS) {
    const w = { t, f, x, z, dx, dz }, m = wallMiddle(w), v = Math.hypot(m.x - dx * .12 - px, m.z - dz * .12 - pz); if (v > 2.6 || D.w < 2 && best && v >= best.v || !old(w) && !wallCanHold(w)) continue;
    const q = roomAt(f, x, z); if (!old(w) && D.rooms && !(q && D.rooms.includes(q.type) && welcomes(q, t))) { wrong = true; continue; } fit.push({ v, w }); if (!best || v < best.v) best = { v, w };
  } });
  const bad = (msg, w) => ({ ok: false, msg, t, f, cost: price, ...w }), shut = early(t); if (shut) return bad(shut);
  if (!best) return bad(wrong ? D.guest ? guestHint(t, 'Повесь') : 'Повесь ' + ROOMS[homeOf(t)].to : D.outer ? 'Окно вешай на наружную стену' : D.through ? 'Дверь ставят в стену комнаты' : 'Подведи мышку к стене');
  const busy = w => sidesOf(w).some(k => sideG.has(k)), line = a => [a.dx, a.dz, a.dz ? a.z : a.x, roomG[ci(f, a.x, a.z)]].join();
  if (D.w > 1 && busy(best.w)) best = fit.filter(e => line(e.w) === line(best.w) && !busy(e.w)).sort((a, b) => a.v - b.v)[0] || best; // a wide one slides along its wall to the nearest gap
  const w = best.w, r = roomAt(f, w.x, w.z); if (old(w)) return { ok: true, msg: '', cost: price, ...w };
  if (busy(w)) return bad('Стена занята', w);
  if (D.max && r && have(r, t) >= D.max) return bad('Тут уже есть: ' + D.name, w);
  if (t === 'door' && (thingAt(f, w.x, w.z) || thingAt(f, w.x + w.dx, w.z + w.dz))) return bad('Сначала убери вещи', w);
  const m = free ? '' : broke(price); return m ? bad(m, w) : { ok: true, msg: '', cost: price, ...w };
}
function hang(p) { let id; const { t, f, x, z, dx, dz } = p, c = commit(p.cost, () => s.wall.push({ id: id = s.id++, t, f, x, z, dx, dz })); return { ...c, id }; }
export function addWallThing(t, f, px, pz) { const p = wallThingPlan(t, f, px, pz); return p.ok ? hang(p) : p; }
// The thing on the wall nearest to a point, or null.
export function wallThingAt(f, px, pz) {
  let b = null, bd = .75; for (const w of s.wall) if (w.f === f) for (const p of wallPieces(w)) { const through = ITEMS[w.t].through ? 0 : .12, d = Math.hypot(p.x + .5 + p.dx * (.5 - through) - px, p.z + .5 + p.dz * (.5 - through) - pz); if (d < bd) { bd = d; b = w; } } return b;
}
// After every change: what lost its wall finds a new one, or its price comes back.
let lostNow = [];
function settle() {
  let back = 0; lostNow = [];
  for (const i of [...s.items]) if (ITEMS[i.t].back && !backSides(i.f, i.x, i.z, i.t, i.rot).every(e => hasWall(...e))) {
    const p = without(i.id, () => itemPlan(i.t, i.f, i.x, i.z, true)); if (p.ok && Math.hypot(p.x - i.x, p.z - i.z) < 9) Object.assign(i, { x: p.x, z: p.z, rot: p.rot }); else { back += valueOf(i.t); s.items = s.items.filter(q => q !== i); lostNow.push(i.t); }
    rebuild();
  }
  const gone = s.wall.filter(w => !wallCanHold(w)); if (gone.length) { lostNow.push(...gone.map(w => w.t)); back += sum(gone.map(w => valueOf(w.t))); s.wall = s.wall.filter(w => !gone.includes(w)); rebuild(); }
  return back;
}

// Picking something up and putting it elsewhere: free, the same rules as placing. On walls x,z is the exact point under the mouse.
// rot left out: it keeps its turn, a thing with a back takes the nearest wall.
export function movePlan(id, f, x, z, rot) {
  const d = s.doors.find(q => q.id === id); if (d) { // the entrance: the answer looks like that of a wall thing, and has e as in doorPlan
    const p = f ? no('Вход бывает только внизу') : doorPlan(x, z, id), to = p.e && { x: p.e.x, z: p.e.z, dx: p.e.dx, dz: p.e.dz };
    if (to && ['x', 'z', 'dx', 'dz'].every(k => to[k] === d[k])) { p.ok = true; p.msg = ''; } else if (p.ok && !doorsDo(s.doors.map(q => q === d ? to : q))) { p.ok = false; p.msg = 'Комнатам нужен этот вход'; }
    return { ...p, t: 'door', f: 0, cost: 0, ...to };
  }
  const w = s.wall.find(q => q.id === id), i = s.items.find(q => q.id === id), o = s.out.find(q => q.id === id), it = w || i || o; if (!it) return { ...no(''), x, z, cost: 0 };
  if (o && f !== 0) return { ...no('Ставь это на улице'), x, z, rot: o.rot || 0, cost: 0 };
  if (!w && x === it.x && z === it.z && f === (it.f ?? 0) && (rot ?? (it.rot || 0)) === (it.rot || 0)) return { ok: true, msg: '', f, x, z, rot: it.rot || 0, cost: 0 }; // back where it was
  const p = without(id, () => w ? wallThingPlan(w.t, f, x, z, true, w) : i ? itemPlan(i.t, f, x, z, true, rot ?? (ITEMS[i.t].back ? undefined : i.rot)) : outPlan(o.t, x, z, true, rot ?? o.rot));
  return { ...p, cost: 0 };
}
export function moveThing(id, f, x, z, rot) {
  const p = movePlan(id, f, x, z, rot); if (!p.ok) return p; const all = [...s.doors, ...s.wall, ...s.items, ...s.out], it = all.find(q => q.id === id), to = {};
  for (const k of ['x', 'z', 'rot', 'dx', 'dz']) if (p[k] !== undefined) to[k] = p[k]; if (it.f !== undefined) to.f = f;
  if (Object.keys(to).every(k => it[k] === to[k])) return { ok: true, cost: 0 };
  return commit(0, () => { Object.assign([...s.doors, ...s.wall, ...s.items, ...s.out].find(q => q.id === id), to); });
}

/* ---------- outside ---------- */
export function outPlan(t, x, z, free, rot) { const p = outAsked(t, x, z, free, rot); return p.ok && shuts(t, p) ? { ...p, ok: false, msg: 'Не загораживай вход' } : p; }
function shuts(t, p) { const D = OUT[t], l = []; if (!D.solid && (!D.play || t === 'stadium')) return false; each(p.x, p.z, ...dims(t, p.rot), (a, b) => l.push([a, b])); return cutsOff(l); }
function outAsked(t, x, z, free, rot) {
  const D = OUT[t], price = priceOf(t); rot = D.road || D.paint ? 0 : rot || 0; const [w, d] = dims(t, rot); x = Math.max(0, Math.min(x, GX - w)); z = D.road && z >= GZ - d - 5 ? GZ - d : Math.max(0, Math.min(z, GZ - d)); // beside the road it goes to the road
  const bad = msg => ({ ok: false, msg, f: 0, x, z, rot, cost: price }); let b = early(t); if (b) return bad(b);
  if (FESTIVE[t] && D.main && s.out.some(o => o.t === t && o.id !== lifted)) return bad('Тут уже есть: ' + D.name);
  if (D.road && z !== GZ - d) return bad('Ставь у дороги');
  if (t === 'path') { if (isFloor(0, x, z) || s.paths[x + ',' + z]) b = 'Место занято'; }
  else each(x, z, w, d, (a, c) => {
    if (isFloor(0, a, c)) b = isFloor(0, x + (w >> 1), z + (d >> 1)) ? 'Ставь это на улице' : 'Мало места. Ставь дальше'; else if (thingAt(0, a, c)) b = 'Место занято';
    else if (s.doors.some(d => d.x + d.dx === a && d.z + d.dz === c)) b = 'Не загораживай вход';
  });
  if (!free) b ||= broke(price); if (b) return bad(b);
  return { ok: true, msg: '', f: 0, x, z, rot, cost: price };
}
// The nearest place where it can stand: { x, z, w, h }, or null.
export function nearestOut(t, x, z) {
  const { w, d } = OUT[t], all = [];
  for (let b = OUT[t].road ? GZ - d : 0; b <= GZ - d; b++) for (let a = 0; a <= GX - w; a++) { const v = Math.hypot(a - x, b - z); if (outAsked(t, a, b, true).ok) all.push({ v, x: a, z: b, w, h: d }); }
  const best = all.sort((a, b) => a.v - b.v).find(p => outPlan(t, p.x, p.z, true).ok); if (!best) return null; const { v, ...p } = best; return p;
}
export function addOut(t, x, z, rot) {
  const p = outPlan(t, x, z, false, rot); if (!p.ok) return p; let id;
  const c = commit(p.cost, () => t === 'path' ? s.paths[p.x + ',' + p.z] = 1 : s.out.push({ id: id = s.id++, t, x: p.x, z: p.z, rot: p.rot })); return { ...c, id };
}

// A good place to point at: { x, z, w, h } or null. For 'hang' (door, window, any wall thing): the exact point { x, z } on storey f. For 'floor' on storey f, and for 'out' where it can be seen, never behind the school.
export function spot(tool, key, f = 0) {
  if (tool === 'floor') {
    if (f === 0) return cells(0) ? null : { x: 15, z: 8, w: 14, h: 10 };
    for (const b of blocksB) if (canFloor(f, b)) {
      const c = b.cells.filter(e => isFloor(f - 1, ...e)), xs = c.map(e => e[0]), zs = c.map(e => e[1]), x = Math.min(...xs), z = Math.min(...zs), near = b.stairs.map(q => ({ x: Math.max(0, q.x - 3), z: Math.max(0, q.z - 1), w: 8, h: 7 }));
      const good = [{ x, z, w: Math.max(...xs) - x + 1, h: Math.max(...zs) - z + 1 }, ...near].find(q => floorPlan(f, q.x, q.z, q.w, q.h).ok); if (good) return good;
    }
    return null;
  }
  if (tool === 'hang') {
    const R = s.rooms.filter(r => r.f === f && r.type !== 'stairs'), D = ITEMS[key], hole = r => key === 'door' ? !linked(r) : key === 'window' ? isHome(r) && !have(r, 'window') : !have(r, key), mids = []; reachG ||= reach();
    const from = [...R.filter(r => hole(r) && r.type === 'class'), ...R.filter(hole), ...(key === 'window' ? R.filter(isHome) : []), ...R], seen = new Set();
    for (const r of from) { if (seen.has(r)) continue; seen.add(r);
      for (const k in r.cells) { const [x, z] = split(k); for (const [dx, dz] of DIRS) { const m = wallMiddle({ t: key, x, z, dx, dz }), p = wallThingPlan(key, f, m.x - dx * .12, m.z - dz * .12, true); if (!p.ok || !inRoom(r, p.x, p.z) || p.x !== x || p.z !== z || p.dx !== dx || p.dz !== dz) continue;
        const way = key === 'door' && reachG[ci(f, x + dx, z + dz)] < 0 ? 100 : 0, mid = Math.hypot(m.x - r.x - r.w / 2, m.z - r.z - r.h / 2), v = way + (key === 'window' ? -mid * .3 : mid) /* the board needs the middle */ + (key === 'door' ? (dz > 0 ? 0 : 3) : dz < 0 ? 0 : dz > 0 ? 6 : 3); mids.push([v, m.x - dx * .12, m.z - dz * .12]); } }
      if (mids.length) { const b = mids.sort((a, b) => a[0] - b[0])[0]; return { x: b[1], z: b[2] }; }
    }
    return null;
  }
  if (tool !== 'out') return null;
  const D = OUT[key], low = Array(GX).fill(-1), d = s.doors[0]; for (const k in s.floors[0].cells) { const [x, z] = k.split(',').map(Number); low[x] = Math.max(low[x], z); }
  const cx = d ? d.x + d.dx * 3 : GX / 2, cz = d ? d.z + d.dz * 3 : GZ / 2; const all = [];
  for (let z = 0; z <= GZ - D.d; z++) for (let x = 0; x <= GX - D.w; x++) {
    const seen = low.slice(x, x + D.w).every(q => q < z), way = d && x <= d.x + d.dx && x + D.w > d.x + d.dx && z > d.z;
    const v = Math.hypot(x + D.w / 2 - cx, z + D.d / 2 - cz) + (seen ? 0 : 1000) + (way ? 8 : 0) + (!D.road && z + D.d > GZ - 4 ? 20 : 0);
    const p = outAsked(key, x, z, true); if (p.ok) all.push([v, { x, z: p.z, w: D.w, h: D.d }]);
  }
  return all.sort((a, b) => a[0] - b[0]).find(([, p]) => outPlan(key, p.x, p.z, true).ok)?.[1] || null;
}

/* ---------- removing: always gives the money back ---------- */
// Taking floor cells away. On the ground a building may part into several; only crumbs go along: too small for a house, without rooms, entrance or storey.
// Upstairs everything goes that hangs on no stairs any more, and what stood above it. Never anything of another building.
// Returns { gone: [{ f, x, z }], rooms, classes, things, cost, parts: what is left of the buildings that part }.
function fall(f, list) {
  const gone = [], left = [], out = (g, keys) => {
    const S = new Set(keys), drop = p => { for (const k of p) { S.add(k); const [a, b] = split(k); gone.push({ f: g, x: a, z: b }); } }; drop(keys);
    if (!g) for (const b of blocksB) {
      const own = b.cells.map(e => keyOf(...e)); if (!own.some(k => S.has(k))) continue; const parts = connected(own.filter(k => !S.has(k))); if (parts.length < 2) continue;
      const doors = p => b.doors.some(d => p.includes(keyOf(d.x, d.z))), full = p => p.some(k => { const [x, z] = split(k); return roomAt(0, x, z) || isFloor(1, x, z); }), worth = p => (doors(p) ? 1e6 : 0) + (full(p) ? 1e5 : 0) + p.length;
      parts.sort((a, b) => worth(b) - worth(a)); left.push(parts.filter((p, i) => { const stays = !i || doors(p) || full(p) || holds(p, [NEW_HOUSE, NEW_HOUSE]); if (!stays) drop(p); return stays; }));
    } else for (const p of connected(Object.keys(s.floors[g].cells).filter(k => !S.has(k)))) if (!p.some(k => roomAt(g, ...split(k))?.type === 'stairs')) drop(p);
    if (s.floors[g + 1]) { const above = Object.keys(s.floors[g + 1].cells).filter(k => S.has(k)); if (above.length) out(g + 1, above); }
  };
  out(f, list);
  const G = new Set(gone.map(e => e.f + ':' + keyOf(e.x, e.z))), hit = (g, a, b) => G.has(g + ':' + keyOf(a, b));
  const rooms = s.rooms.filter(r => Object.keys(r.cells).some(k => hit(r.f, ...split(k)))), things = [];
  for (const i of s.items) { let h = rooms.some(r => r.f === i.f && inRoom(r, i.x, i.z)); each(i.x, i.z, ...dims(i.t, i.rot), (a, b) => { h ||= hit(i.f, a, b); }); if (h) things.push(i); }
  const doors = s.doors.filter(d => hit(0, d.x, d.z)), walls = s.wall.filter(w => rooms.some(r => r.f === w.f && inRoom(r, w.x, w.z)) || hit(w.f, w.x, w.z));
  const cost = -(gone.length * PRICE.floor + sum(rooms.map(roomPrice)) + sum(things.map(i => valueOf(i.t))) + sum(walls.map(w => valueOf(w.t))) + doors.length * PRICE.door);
  return { gone, rooms, classes: rooms.map(classOf).filter(Boolean), things, walls, doors, cost, parts: left };
}
const roomPrice = r => r.type === 'stairs' ? (r.f ? 0 : PRICE.stairs) : roomSize(r) * PRICE.room;
const nameOf = i => ITEMS[i.t] || OUT[i.t], worth = list => -sum(list.map(i => valueOf(i.t)));
// Would every room still be reached if the entrances were these? Looks only, changes nothing.
function doorsDo(list) {
  const was = s.rooms.filter(linked), keep = [s.doors, doorSet, reachG], key = d => '0' + edgeKey(d.x, d.z, d.dx, d.dz), old = new Set(s.doors.map(key));
  doorSet = new Set([...[...doorSet].filter(k => !old.has(k)), ...list.map(key)]); s.doors = list; reachG = null;
  try { return was.every(linked); } finally { [s.doors, doorSet, reachG] = keep; }
}
function doorsOff(list) { // the plan of taking entrances away; walls: for drawing them
  const left = s.doors.filter(d => !list.includes(d)), last = blocksB.some(b => b.doors.length && b.doors.every(d => list.includes(d)) && s.rooms.some(r => houseOf(r) === b)), msg = last ? 'Нужен один вход' : doorsDo(left) ? '' : 'Комнатам нужен этот вход';
  return { ok: !msg, msg, what: 'door', name: ITEMS.door.name, cost: -PRICE.door * list.length, doors: list, gone: [], walls: list.map(d => ({ ...d, t: 'door', f: 0 })) };
}
function floorOff(f, list) { // list: the cells as keys
  const F = fall(f, list), lost = F.gone.filter(e => e.f === f).length;
  // Cut off from its entrance, the bigger part with all the rooms would go: that is never meant.
  if (s.rooms.length && F.rooms.length === s.rooms.length && lost > cells(f) - lost) return { ...no('Оставь проход ко входу'), what: 'floor' };
  if (F.parts.flat().some(p => s.doors.some(d => p.includes(keyOf(d.x, d.z))) && !holds(p, [NEW_HOUSE, NEW_HOUSE]))) return { ...no('Оставь проход ко входу'), what: 'floor' };
  for (const l of F.parts) { // the houses that a building parts into: a way between them, and an entrance for each that has rooms
    const P = l.map(p => new Set(p)); if (P.some((p, i) => [...p].some(k => { const [x, z] = split(k); let near = false; each(x - GAP, z - GAP, GAP * 2 + 1, GAP * 2 + 1, (a, b) => { near ||= P.some((q, j) => j !== i && q.has(keyOf(a, b))); }); return near; }))) return { ...no('Сотри хотя бы 2 клетки'), what: 'floor' };
    if (P.some(p => !s.doors.some(d => p.has(keyOf(d.x, d.z))) && s.rooms.some(r => p.has(Object.keys(r.cells)[0])))) return { ...no('Сначала сделай второй вход'), what: 'floor' };
  }
  return { ok: true, what: 'floor', name: F.gone.length > list.length ? 'Часть школы' : 'Пол', ...F };
}
const stairFoot = (f, x, z) => s.rooms.some(q => q.type === 'stairs' && q.f === f && q.x + 1 === x && q.z + 3 === z);
// What one click takes. id: the thing on the wall, or the entrance, under the mouse. gone, rooms, classes: everything that goes with it.
export function erasePlan(f, x, z, id) {
  const w = id && s.wall.find(q => q.id === id); if (w) return { ok: true, what: 'wall', it: w, cost: worth([w]), name: ITEMS[w.t].name };
  const d = id && s.doors.find(q => q.id === id); if (d) return { ...doorsOff([d]), it: d };
  const it = thingAt(f, x, z);
  if (it) return { ok: true, what: 'thing', it, cost: worth([it]), name: nameOf(it).name };
  const r = roomAt(f, x, z);
  if (r) {
    if (r.type === 'stairs' && (f || houseOf(r).stairs.some(q => q.top && q.x === r.x && q.z === r.z))) return { ...no('Лестница нужна. Сверху этаж'), r };
    const c = classOf(r), list = itemsIn(r), on = s.wall.filter(q => q.f === f && inRoom(r, q.x, q.z));
    return { ok: true, what: 'room', r, rooms: [r], classes: c ? [c] : [], things: list, walls: on, cost: worth([...list, ...on]) - roomPrice(r), name: c ? 'Класс ' + className(c) : ROOMS[r.type].name };
  }
  if (f === 0 && s.paths[keyOf(x, z)]) return { ok: true, what: 'path', paths: [keyOf(x, z)], cost: -OUT.path.cost, name: 'Дорожка' };
  if (!isFloor(f, x, z)) return no('');
  const here = f ? [] : s.doors.filter(d => d.x === x && d.z === z); if (here.length) return doorsOff(here);
  if (isFloor(f + 1, x, z)) return no('Сначала убери верхний этаж');
  if (stairFoot(f, x, z)) return no('Тут ходят. Оставь проход');
  return floorOff(f, [keyOf(x, z)]);
}
// Rubbing: the whole stroke is one plan and one undo. cells: [[x, z, id?], ...] in the order of the mouse, id as in erasePlan; jumps are filled.
// what: the `what` of erasePlan at the first cell (left out: found here). Only that kind goes, everything else under the mouse stays:
// windows take windows, doors take doors, things on the walls take each other.
export function eraseManyPlan(f, list, what) {
  if (!list.length) return no(''); const first = erasePlan(f, ...list[0]); what ||= first.what; if (!what || list.length === 1 && first.what === what) return first;
  const trail = [], seen = new Set(), step = (x, z) => { const k = keyOf(x, z); if (!seen.has(k)) { seen.add(k); trail.push([x, z]); } };
  let [x, z] = list[0]; step(x, z); for (const [a, b] of list) while (x !== a || z !== b) { if (Math.abs(a - x) >= Math.abs(b - z)) x += Math.sign(a - x); else z += Math.sign(b - z); step(x, z); }
  const nothing = first.ok ? no('') : first, many = (l, one) => l.length > 1 ? 'Убрать: ' + l.length : one;
  if (what === 'wall') {
    const ids = list.map(c => c[2]).filter(Boolean), kind = w => ITEMS[w.t].through ? w.t : 'decor', on = ids.map(i => s.wall.find(w => w.id === i)).filter(Boolean), go = [...new Set(on)].filter(w => kind(w) === kind(on[0]));
    return go.length ? { ok: true, what, walls: go, gone: [], cost: worth(go), name: many(go, nameOf(go[0]).name) } : nothing;
  }
  if (what === 'door') { const go = s.doors.filter(d => list.some(c => c[2] ? c[2] === d.id : f === 0 && c[0] === d.x && c[1] === d.z)); return go.length ? doorsOff(go) : nothing; }
  if (what === 'thing') { const go = [...new Set(trail.map(c => thingAt(f, ...c)).filter(Boolean))]; return go.length ? { ok: true, what, things: go, gone: [], cost: worth(go), name: many(go, nameOf(go[0]).name) } : nothing; }
  if (what === 'path') { const go = f ? [] : trail.filter(c => s.paths[keyOf(...c)] && !thingAt(0, ...c)); return go.length ? { ok: true, what, paths: go.map(c => keyOf(...c)), gone: go.map(([x, z]) => ({ f, x, z })), cost: -OUT.path.cost * go.length, name: 'Дорожка' } : nothing; }
  if (what === 'room') { const r = roomAt(f, ...list[0]); return r ? { ...shrinkCells(r, trail.filter(c => inRoom(r, ...c))), what } : nothing; }
  const go = trail.filter(([a, b]) => isFloor(f, a, b) && !roomAt(f, a, b) && !thingAt(f, a, b) && !isFloor(f + 1, a, b) && !stairFoot(f, a, b) && !(f === 0 && s.doors.some(d => d.x === a && d.z === b)));
  return go.length ? floorOff(f, go.map(c => keyOf(...c))) : nothing;
}
// Does so much go with it that the child should be asked first? A room with things or a class in it, not an empty one.
export const asksFirst = p => !!(p.ok && !p.shrink && p.rooms?.length && (p.classes?.length || p.rooms.some(r => itemsIn(r).length || wallIn(r).some(w => !ITEMS[w.t].through))));
export function eraseMany(f, list, what) { const p = eraseManyPlan(f, list, what); return !p.ok ? p : p.shrink ? cutCells(p) : take(p); }
export function erase(f, x, z, id) { const p = erasePlan(f, x, z, id); return p.ok ? take(p) : p; }
function take(p) {
  // Which buildings had walls all round, but for what goes: their wall closes again by itself.
  const G = new Set((p.gone || []).map(e => e.f + ':' + keyOf(e.x, e.z))), open = s.floors.map((_, g) => new Set(missingWalls(g).filter(e => !G.has(g + ':' + keyOf(e.x, e.z))).map(e => bldG[ci(0, e.x, e.z)]))), was = bldG, out = k => new Set([...(p[k] || []), p.it]), things = out('things'), walls = out('walls'), rooms = out('rooms'), doors = out('doors'), classes = p.classes || []; if (classes.length) hold();
  return commit(p.cost, () => {
    s.items = s.items.filter(i => !things.has(i)); s.out = s.out.filter(i => !things.has(i)); s.wall = s.wall.filter(w => !walls.has(w)); s.doors = s.doors.filter(d => !doors.has(d));
    s.rooms = s.rooms.filter(r => !rooms.has(r)); s.classes = s.classes.filter(c => !classes.includes(c)); for (const c of classes) toQueue(c.kids, c.grade, true);
    for (const k of p.paths || []) delete s.paths[k];
    if (p.what === 'floor') {
      for (const e of p.gone) delete s.floors[e.f].cells[keyOf(e.x, e.z)];
      while (s.floors.length > 1 && !Object.keys(s.floors.at(-1).cells).length) s.floors.pop();
      rebuild(); s.floors.forEach((_, g) => { trimWalls(g); for (const e of perimeter(g)) if (!open[g].has(was[ci(0, e.x, e.z)])) s.floors[g].walls[e.k] = 1; });
    }
  }, classes);
}

/* ---------- things that break ---------- */
const FIRST_LOT = 540, LAST_LOT = 780, CALM = 150, STALE = 20, FEW = 2, THANKS = 5; // minutes of the day: never the first hour, never the last; hours between two; a lot missed by so much is forgotten; at once; coins for a click
const placed = id => [s.items, s.wall, s.out].reduce((o, l) => o || l.find(i => i.id === id), null);
export function isBroken(o) { const id = o?.id ?? o; return s.mend.now.some(b => b.id === id) && !!placed(id); }
// What is broken now, the oldest first: [{ id, t, it, f, room, how, y, tool, text, broke, day, min, called, by }]. A thing that is gone is not in it.
export const broken = () => s.mend.now.map(b => { const it = placed(b.id); return it && { called: false, by: 0, ...b, it, f: it.f || 0, room: s.out.includes(it) ? 0 : roomAt(it.f, it.x, it.z)?.id || 0, ...BREAKS[it.t] }; }).filter(Boolean);
// Something that may break now: the caretaker can walk to it, and its kind was not there lately. free(thing) false: not this one.
function mayBreak(free = () => true) {
  reachG ||= reach(); const all = [...s.items, ...s.wall, ...s.out].filter(o => BREAKS[o.t] && !isBroken(o) && o.id !== lifted && reachG[ci(o.f || 0, o.x, o.z)] >= 0 && free(o)), kinds = [...new Set(all.map(o => o.t))], fresh = kinds.filter(t => !s.mend.last.includes(t));
  const t = pick(fresh.length ? fresh : kinds); return t ? pick(all.filter(o => o.t === t)) : null;
}
function breakIt(o) {
  const M = s.mend; M.now.push({ id: o.id, t: o.t, day: s.day, min: s.min }); M.last = [...M.last, o.t].slice(-4); if (o.t === 'basin') M.wet = s.day; return broken().find(b => b.id === o.id);
}
// For the simulation, often during the day: the thing that breaks at this very minute, like in broken(), or null. The lots are drawn once a day and saved.
export function breakNow(min, free) {
  const M = s.mend; if (!s.opts.breaks || !s.classes.length || calendar().kind !== 'school') return null;
  if (M.from == null) { if (unlocked('cleaner')) M.from = s.day + 2; return null; } // it begins quietly, two days after there is a caretaker to hire
  if (s.day < M.from) return null;
  if (M.day !== s.day) {
    const k = Math.random(), span = n => Math.floor(Math.random() * (n + 1)); M.day = s.day; M.n = M.n == null ? 1 : M.n === 2 ? 0 : M.n ? k < .2 ? 0 : k < .8 ? 1 : 2 : k < .8 ? 1 : 2; // about one a day; after two a quiet day, never two quiet days
    const a = FIRST_LOT + span(LAST_LOT - FIRST_LOT - (M.n - 1) * CALM); M.lots = M.n === 2 ? [a, a + CALM + span(LAST_LOT - CALM - a)] : M.n ? [a] : [];
  }
  while (M.lots.length && M.lots[0] <= min) {
    if (min - M.lots[0] > STALE || broken().length >= FEW) { M.lots.shift(); continue; }
    const o = mayBreak(free); if (!o) return null; M.lots.shift(); return breakIt(o);
  }
  return null;
}
// The next job of the caretaker with this id, or null: what the child called for goes first, then the nearest. dist(job): how far, Infinity: no way there.
// It stays his until it is done; another takes the next one. Saved, so ask again after loading.
export function takeJob(who, dist = () => 0) {
  const all = broken(), own = all.find(b => b.by === who), here = working('cleaner').map(w => w.id), free = all.filter(b => b.by !== who && !here.includes(b.by) && dist(b) < Infinity), urgent = free.filter(b => b.called);
  if (own && dist(own) < Infinity && (own.called || !urgent.length)) return own; const mine = id => { for (const b of s.mend.now) if (b.id === id) b.by = who; else if (b.by === who) b.by = 0; };
  const best = (urgent.length ? urgent : free).sort((a, b) => dist(a) - dist(b))[0]; mine(best?.id); return best ? { ...best, by: who } : null;
}
// The child pressed the broken thing: { ok, first, msg }. first: not yet called before. Without a caretaker ok is false, with the point to hire one; the thanks are kept.
export function callFix(id) {
  const b = s.mend.now.find(b => b.id === id); if (!b || !placed(id)) return no(''); const first = !b.called; b.called = true;
  return working('cleaner').length ? { ok: true, first, msg: 'Мастер уже бежит' } : { ...no('Найми мастера'), first, point: ['people', 'cleaner'] };
}
// Mended: { ok, id, coins, star }. The thanks come once, only for a thing the child called for.
export function fixed(id, called) {
  const M = s.mend, b = M.now.find(b => b.id === id); if (!b) return no(''); M.now = M.now.filter(o => o !== b); if (!placed(id)) return no('');
  M.fixed++; if (b.t === 'basin') M.wet = s.day; const coins = called || b.called ? THANKS : 0; s.money += coins; return { ok: true, id, coins, star: coins ? 1 : 0 };
}
// Nobody is there to mend it.
function fixTip() { const b = !working('cleaner').length && broken()[0]; return b ? { key: 'fix', icon: '🧹', text: b.broke + '. Нужен мастер', point: ['people', 'cleaner'], thing: b.id } : null; }

/* ---------- people ---------- */
const SKIN = ['#ffd9b8', '#f6c39a', '#e0a878', '#b97f55', '#8d5a3b'], HAIR = ['#3b2a20', '#6b4426', '#a8672f', '#e0b04f', '#c7522a', '#22222b'];
const SHIRT = ['#ed695c', '#579adc', '#f9ca56', '#61b873', '#ac88d4', '#f7a1b8', '#50b7b7', '#f8a05b'], PANTS = ['#41598d', '#4d4d68', '#98684b', '#387e7e'];
function look(girl) { return { skin: pick(SKIN), hair: pick(HAIR), style: girl ? pick([1, 2]) : pick([0, 0, 3]), shirt: pick(SHIRT), pants: pick(PANTS), skirt: girl && Math.random() < .6 ? 1 : 0 }; }
function kid(taken = []) { const g = Math.random() < .5, all = g ? NAMES.girl : NAMES.boy, free = all.filter(n => !taken.includes(n)), name = pick(free.length ? free : all); return { id: s.id++, name, look: look(g), like: pick(LIKES) }; }
// No two adults of one school have the same name. Also not one who was just sent away: undo may bring that one back.
const adults = () => [...s.teachers, ...s.workers, ...s.cands, ...Object.values(s.next || {}), ...undoStack.map(u => u.who?.t).filter(Boolean)];
function adultName(w, taken = adults().map(a => a.name)) {
  const all = w ? NAMES.woman : NAMES.man, free = all.filter(n => !taken.includes(n)); if (free.length) return pick(free);
  for (const a of 'АБВГДЕКЛМНПРСТ') for (const n of all) if (!taken.includes(n + ' ' + a + '.')) return n + ' ' + a + '.'; return pick(all);
}
function teacher(subj) { const w = Math.random() < .6, skill = pick([1, 1, 2, 2, 3]), name = adultName(w); return { id: s.id++, name, subj, skill, pay: 30 + skill * 20, look: look(w) }; }
// Older saves have namesakes: the later one gets another name.
function rename() { const seen = []; for (const a of adults()) { if (seen.includes(a.name)) a.name = adultName([1, 2].includes(a.look?.style), [...seen, ...adults().map(q => q.name)]); seen.push(a.name); } }
export const subjects = () => Object.keys(SUBJ).filter(k => k !== 'work' || unlocked('work'));
const WAIT = 4; // at most so many applicants
function applicant() { // the subject that is rarest among teachers and applicants
  const n = k => s.teachers.filter(t => t.subj === k).length * 1.5 + s.cands.filter(t => t.subj === k).length * 2;
  s.cands.push(teacher(subjects().map(k => [n(k) + Math.random() * .9, k]).sort((a, b) => a[0] - b[0])[0][1]));
}
function morningCands() { // one or two new ones; when the room is full, the one who waited longest leaves
  const k = Math.random() < .5 ? 1 : 2; for (let i = 0; i < k; i++) { if (s.cands.length >= WAIT) { if (i) break; s.cands.shift(); } applicant(); }
}
export function hire(id) { const t = s.cands.find(c => c.id === id); if (!t) return no(''); s.cands = s.cands.filter(c => c !== t); s.teachers.push(t); return { ok: true, id }; }
export const helpersWanted = role => { const W = WORKERS[role]; return role === 'cleaner' && s.opts.litter === 'none' && !s.mend.last.length || W.room && ![].concat(W.room).some(count) ? 0 : W.from.filter(n => s.classes.length >= n).length; };
const working = role => s.workers.filter(w => w.role === role);
export const canHireWorker = role => working(role).length < helpersWanted(role);
// Who would come: the card shows this very person. Kept until hired; then it is the one who works here, until another is wanted.
export function nextWorker(role) {
  const all = s.next ||= {}, here = working(role); if (here.length && !canHireWorker(role)) return here.at(-1); if (all[role]) return all[role];
  const w = Math.random() < .5, name = adultName(w), l = look(w); l.shirt = { washer: '#8ecfe9', cook: '#f9f6f2', cleaner: '#f8a05b', rektor: '#41598d' }[role]; l.skirt = 0; if (role === 'cook') l.hat = 1;
  return all[role] = { role, name, look: l };
}
export function hireWorker(role) {
  if (!canHireWorker(role)) return no(helpersWanted(role) || working(role).length ? 'Больше не нужно' : role === 'cleaner' ? 'Пока всё цело' : role === 'rektor' ? 'Сначала кабинет' : 'Сначала кухня');
  const id = s.id++; s.workers.push({ id, ...nextWorker(role) }); delete s.next[role]; return { ok: true, id };
}
function gone(t) {
  s.teachers = s.teachers.filter(q => q.id !== t.id); s.workers = s.workers.filter(q => q.id !== t.id);
  for (const c of s.classes) c.plan = c.plan.map(p => p?.t === t.id ? null : p); return { ok: true, msg: 'Больше не работает: ' + t.name };
}
// undo() right after it brings the person back with all the lessons.
export function fire(id) {
  const list = s.teachers.some(t => t.id === id) ? s.teachers : s.workers, at = list.findIndex(t => t.id === id), t = list[at]; if (!t) return no('');
  step({ who: { t, at, lessons: s.classes.flatMap(c => c.plan.map((p, i) => p?.t === id ? [c.id, i] : null).filter(Boolean)) } }); return gone(t);
}
// The way for the child to change the plan, one place at a time: p is { k: 'lesson', t }, { k } or null. It can be undone.
export function setPlan(c, i, p) {
  c = s.classes.find(q => q === c || q.id === c); if (!c || !(i >= 0 && i < SLOTS)) return no(''); const was = c.plan[i] || null, t = p?.k === 'lesson' && teacherById(p.t);
  if (p?.k === 'lesson') { if (!t) return no(''); const can = canTeach(c, i, t); if (!can.ok) return can; }
  if (was?.k !== p?.k || was?.t !== p?.t) { c.plan[i] = p || null; step({ plan: { cls: c.id, i, was, now: c.plan[i] } }); } return { ok: true, msg: '' };
}
// A room where a class can live.
export const isHome = r => !!ROOMS[r?.type]?.seats;
// Grade 0 is the förskoleklass: FA, FB. It is a real grade, so never test a grade with || or !.
export const isF = c => c.grade === 0;
export const className = c => (isF(c) ? 'F' : c.grade) + c.letter;
// The grades that may move in: only 0 in a fklass, never 0 anywhere else. Without a room: those of an ordinary class.
export const grades = r => r && r.type === 'fklass' ? [0] : r && !isHome(r) ? [] : [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(g => g === 1 || unlocked('g' + g));
export const nextLetter = g => [...'ABCD'].find(l => !s.classes.some(c => c.grade === g && c.letter === l));
function newClass(r, grade) {
  hold();
  const c = { id: s.id++, grade, letter: nextLetter(grade), room: r.id, happy: 60, smart: 45, plan: Array(SLOTS).fill(null), kids: [] }; s.classes.push(c); inOrder(); planVisits(); return c;
}
// F, 1A, 1B, 2A: the same order everywhere.
const inOrder = () => s.classes.sort((a, b) => a.grade - b.grade || (a.letter < b.letter ? -1 : 1));
// Opens a class and fills it at once, first from the queue. For tests and show pages; the child uses accept().
export function openClass(r, grade) {
  if (classOf(r) || !furnished(r) || !linked(r) || !isHome(r) || !Number.isInteger(grade) || (grade === 0) !== (r.type === 'fklass') || !nextLetter(grade)) return null;
  const c = newClass(r, grade), n = seatsIn(r); for (const k of waiting(grade).slice(0, n)) sit(k, c); while (c.kids.length < n) c.kids.push(kid(c.kids.map(k => k.name))); return c;
}
// The children stand first in the queue again, so the same faces come back.
export function closeClass(c) { if (!s.classes.includes(c)) return; hold(); s.classes = s.classes.filter(k => k !== c); toQueue(c.kids, c.grade, true); undoStack = undoStack.filter(u => u.plan?.cls !== c.id); redoStack = redoStack.filter(r => r.u.plan?.cls !== c.id); }
const seatsIn = r => { const [t, each] = ROOMS[r.type].seats; return Math.min(CLASS_MAX, have(r, t) * each); };
// Only takes away: who has lost the desk stands first in the queue again. Gives these children.
export function syncKids(c) { const out = c.kids.splice(seatsIn(home(c))); toQueue(out, c.grade, true); return out; }

/* ---------- the queue: children who live nearby and want to come ---------- */
// s.queue: [{ id, name, look, like, grade, day }], first come first. like: a key of ITEMS or OUT. day: since when the child waits.
const PATIENT = 4, FEW_KIDS = 4; // days before anybody goes elsewhere; so many of one grade always wait
export const waiting = grade => s.queue.filter(k => grade === undefined || k.grade === grade);
const taking = () => [...grades(), ...(unlocked('fklass') ? [0] : [])]; // the grades this school has
const allFull = g => !nextLetter(g) && s.classes.every(c => c.grade !== g || c.kids.length >= CLASS_MAX);
function newcomer(grade) { const k = { ...kid([...waiting(grade), ...s.classes.filter(c => c.grade === grade).flatMap(c => c.kids)].map(k => k.name)), grade, day: s.day }; s.queue.push(k); return k; }
function toQueue(list, grade, first) { const l = list.map(k => ({ ...k, grade, day: s.day })); s.queue = first ? [...l, ...s.queue] : [...s.queue, ...l]; }
const siblings = known => { for (const g of taking()) if (!known.includes(g)) for (let i = 0; i < 6; i++) newcomer(g); }; // a new grade: older brothers and sisters are there at once
function enoughKids() { // one more class can always be opened; the first one is for first-graders
  const came = [], g = s.classes.length ? grades().filter(g => !allFull(g)).sort((a, b) => waiting(b).length - waiting(a).length)[0] : 1;
  if (g !== undefined && !allFull(g)) while (waiting(g).length < FEW_KIDS) came.push(newcomer(g)); return came;
}
function loadQueue(known) { // a save from before the queue gets a short one, and its children a thing they like
  const back = undoStack.flatMap(u => u.classes || []), hash = t => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
  for (const k of [...s.classes, ...back].flatMap(c => c.kids)) { k.id ||= s.id++; if (!ITEMS[k.like] && !OUT[k.like]) k.like = LIKES[hash(k.name) % LIKES.length]; }
  if (known) siblings(known); else { const fresh = s.queue === null; s.queue = []; for (const g of taking()) if (!allFull(g)) for (let i = fresh ? (g === 1 ? 8 : 4) : g === 1 ? 4 : 2; i > 0; i--) newcomer(g); }
  enoughKids();
}
function eveningKids() { // as many new ones as the school has stars for joy, each to the shortest queue
  const joined = [], left = [];
  for (let i = avgHappyStars(); i > 0; i--) for (const g of taking().filter(g => !allFull(g)).sort((a, b) => waiting(a).length - waiting(b).length)) {
    const q = waiting(g); if (q.length >= QUEUE_MAX) { const old = q.reduce((a, b) => b.day < a.day ? b : a); if (s.day - old.day < PATIENT) continue; s.queue = s.queue.filter(k => k !== old); left.push(old); }
    joined.push(newcomer(g)); break;
  }
  return { joined: [...joined, ...enoughKids()], left };
}
// Places of a class, or of an empty room where one can live.
// More children than places, or a needed place missing: «Нужна ещё 1 парта», else ''.
export function seatHint(c) {
  const r = home(c), [t] = ROOMS[r.type].seats, n = needs(r)[t] - have(r, t); if (n < 1) return '';
  return t === 'desk' ? n === 1 ? 'Нужна ещё 1 парта' : `Нужно ещё ${n} ${n < 5 ? 'парты' : 'парт'}` : n === 1 ? 'Нужен ещё 1 низкий стол' : `Нужно ещё ${n} низких стола`;
}
export const places = c => { const r = c.kids ? home(c) : c, n = seatsIn(r); return { have: n, free: Math.max(0, n - (c.kids?.length || 0)) }; };
const lives = (r, grade) => isHome(r) && (grade === 0) === (r.type === 'fklass');
// The tabs of the board «Дети», ids only: { cls, grade, letter } a class, { room, grade, letter } an empty room where one can open, { grade, letter } no room for it yet.
export function kidTabs() {
  const all = [...new Set([...taking(), ...s.classes.map(c => c.grade)])].sort((a, b) => a - b);
  return all.flatMap(grade => {
    const own = s.classes.filter(c => c.grade === grade), tabs = own.map(c => ({ cls: c.id, grade, letter: c.letter })), letter = nextLetter(grade); if (!letter || !waiting(grade).length) return tabs;
    const r = s.rooms.find(r => lives(r, grade) && !classOf(r) && furnished(r) && linked(r)); if (r) tabs.push({ room: r.id, grade, letter }); else if (own.every(c => !places(c).free)) tabs.push({ grade, letter }); return tabs;
  });
}
function sit(k, c) { s.queue = s.queue.filter(q => q !== k); const { grade, day, ...child } = k; c.kids.push(child); }
// Where a child of this grade would sit: { c } or { r }, or { msg }.
function seatFor(target, grade) {
  const r = s.rooms.find(q => q.id === target.room), c = target.cls ? s.classes.find(q => q.id === target.cls) : r && classOf(r); if (!c && !r) return no('');
  if (c && c.grade !== grade || !c && !lives(r, grade)) return no(grade === 0 ? 'Выбери нулевой класс' : c && c.grade ? `Выбери ${grade} класс` : 'Выбери обычный класс');
  if (c) return places(c).free ? { c } : no(`В ${className(c)} мест нет`);
  return !furnished(r) ? no('Сначала поставь мебель') : !linked(r) ? no('Нужна дверь в класс') : nextLetter(grade) ? { r } : no('Уже 4 таких класса');
}
// target: a tab of kidTabs(), or just { cls } or { room }. The first child opens the class. The answer has the id of the class.
export function accept(kidId, target) {
  const k = s.queue.find(q => q.id === kidId); if (!k) return no(''); const to = seatFor(target, k.grade); if (to.msg !== undefined) return to;
  const c = to.c || newClass(to.r, k.grade); sit(k, c); return { ok: true, msg: '', cls: c.id, opened: !to.c };
}
// The first ones for all free places. With { room } the target needs its grade.
export function acceptAll(target) {
  const grade = s.classes.find(c => c.id === target.cls)?.grade ?? target.grade, list = waiting(grade); if (grade === undefined) return no(''); if (!list.length) return no('Никто не ждёт'); let first = null; const kids = [];
  for (const k of list) { const a = accept(k.id, first ? { cls: first.cls } : target); if (!a.ok) { if (!first) return a; break; } first ||= a; kids.push(k.id); }
  return { ...first, kids };
}
export function sendBack(kidId) { // to the end of the queue
  const c = s.classes.find(c => c.kids.some(k => k.id === kidId)); if (!c) return no(''); if (c.kids.length < 2) return no('Последний. Можно закрыть класс');
  const k = c.kids.find(k => k.id === kidId); c.kids = c.kids.filter(q => q !== k); toQueue([k], c.grade); return { ok: true, msg: '', cls: c.id };
}
export const kids = () => sum(s.classes.map(c => c.kids.length));

/* ---------- the plan of the day ---------- */
export const teacherById = id => s.teachers.find(t => t.id === id);
const subjAt = (c, i) => c.plan[i]?.k === 'lesson' ? teacherById(c.plan[i].t)?.subj : null;
export function lessonRoom(c, i) { // which special room a class gets; older classes choose first
  const type = SUBJ[subjAt(c, i)]?.room; if (!type) return null;
  if (isF(c)) return null; // the smallest stay at home or in the yard
  const q = s.classes.filter(k => !isF(k) && SUBJ[subjAt(k, i)]?.room === type).sort((a, b) => (b.grade >= 5) - (a.grade >= 5));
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
// The day of a förskoleklass: two games and two or three lessons. What is too much for them, in one short line, or ''. For the plan and the evening.
export const planHint = c => isF(c) && goodDay(c) > 3 ? 'Малышам хватит 3 уроков' : '';
const least = c => isF(c) ? 2 : 3; // lessons of a good day
const goodDay = c => c.plan.filter(p => p?.k === 'lesson').length;
const eatersAt = i => sum(s.classes.filter(c => c.plan[i]?.k === 'lunch').map(c => c.kids.length));
// Places in all canteens, and the most children who come to eat at the same time.
export const seats = () => ({ have: sum(readyRooms('canteen').map(r => have(r, 'table') * 4)), need: Math.max(...Array.from({ length: SLOTS }, (_, i) => eatersAt(i))) });
const crowded = c => ready('canteen') > 0 && c.plan.some((p, i) => p?.k === 'lunch' && eatersAt(i) > seats().have);
/* ---------- clean hands before lunch ---------- */
// Who eats in which canteen, as the simulation seats them: [{ r, kids, meals }]. Who finds no chair is not counted.
function dining() {
  const all = readyRooms('canteen').map(r => ({ r, kids: new Set(), meals: 0 }));
  if (all.length) for (let i = 0; i < SLOTS; i++) {
    for (const q of all) q.left = have(q.r, 'table') * 4; const most = () => all.reduce((p, q) => q.left > p.left ? q : p);
    for (const c of s.classes) if (c.plan[i]?.k === 'lunch') { const big = most(), whole = big.left >= c.kids.length; for (const k of c.kids) { const q = whole ? big : most(); if (q.left > 0) { q.left--; q.meals++; q.kids.add(k.id); } } }
  }
  return all.map(({ r, kids, meals }) => ({ r, kids: kids.size, meals }));
}
const basins = () => s.items.filter(i => i.t === 'basin').length;
// One basin for eight children, never more than four: in the simulation a fifth brings nothing, the children only stand in each other's way.
const enoughBasins = kids => Math.min(4, Math.ceil(kids / 8));
// The evening looks back: s.wash = { few, n, told, first }. few: clearly fewer washed than ate; n: basins that day; first: not yet said for this number.
function lookAtHands(lunch) {
  const ate = sum(dining().filter(q => have(q.r, 'basin')).map(q => q.meals)), whole = s.part !== s.day && s.mend.wet !== s.day && !broken().some(b => b.t === 'basin'), n = basins(), told = s.wash?.told;
  if (whole) { const few = ate - lunch > 2 && lunch < ate * .85; s.wash = { few, n, told: few ? n : told, first: few && told !== n }; }
  return !whole || !ate || lunch > ate / 2; // is it worth the star?
}
// What helps more children to wash, or null. A new basin is tried for a day before the next is asked for.
function washTip() {
  for (const r of s.rooms) if (r.type === 'canteen') for (const i of itemsIn(r)) if (i.t === 'basin') {
    const c = before(i.t, i.x, i.z, i.rot).find(([x, z]) => inRoom(r, x, z) && solidG[ci(r.f, x, z)]); if (c) return { key: 'tap', icon: '🧼', text: 'Освободи место у умывальника', point: ['items'], room: r.id, at: { f: r.f, x: c[0], z: c[1] } };
  }
  if (!s.wash?.few || basins() > s.wash.n) return null;
  const { r } = dining().map(q => ({ r: q.r, n: have(q.r, 'basin') && enoughBasins(q.kids) - have(q.r, 'basin') })).filter(q => q.n > 0).sort((a, b) => b.n - a.n)[0] || {}; if (!r) return null;
  return { key: 'basin', icon: '🧼', room: r.id, ...(canStand(r, 'basin', true) ? { text: 'Нужен ещё один умывальник', point: ['items', 'basin'] } : { text: 'Увеличь столовую для умывальника', point: ['room', r.id] }) };
}
export const kitchen = () => { // which kitchen feeds the school today
  if (!ready('canteen') || !outs(o => o.t === 'truck')) return null;
  if (ready('kitchen') && s.workers.some(w => w.role === 'cook')) return 'kitchen';
  if (ready('dish') && s.workers.some(w => w.role === 'washer')) return 'dish';
  return null;
};
// The cook has to wash up as well: lunch gives less joy.
const aloneCook = () => kitchen() === 'kitchen' && !working('washer').length, WASH_UP = 5;
export const foodCost = () => { const k = kitchen(); return k ? Math.round(FOOD[s.food].cost * (k === 'dish' ? 1.5 : 1)) : 0; };

const home = c => s.rooms.find(r => r.id === c.room);
// Decorations in the home room of a class, on the floor and on the walls.
export const decorIn = c => { const r = home(c); return [...itemsIn(r), ...wallIn(r)].filter(i => ITEMS[i.t].decor).length; };
const needWc = () => s.opts.all ? s.classes.length > 1 : s.un.g2; // not yet in the first days
// What makes a class happy. The same list is shown to the child in the evening.
export function mood(c) {
  const r = [], add = (d, icon, text) => { if (d) r.push({ d: Math.round(d), icon, text }); };
  const n = k => c.plan.filter(p => p?.k === k).length, play = n('play'), lessons = n('lesson');
  add(!play ? -18 : isF(c) ? 26 : Math.min(2, play) * 12, '🛝', play ? 'Дети играли' : 'Не было игр'); if (isF(c) && play === 1) add(-18, '🎠', 'Хотят ещё поиграть');
  if (play) add(Math.min(12, sum(s.out.map(o => OUT[o.t].play ? 3 : 0))), '🎠', 'Есть площадка');
  if (n('lunch')) kitchen() ? add(12 + FOOD[s.food].joy, FOOD[s.food].icon, 'Вкусный обед') : add(4, '🥪', 'Ели бутерброды'); else add(-18, '🍽️', 'Дети голодные');
  if (n('lunch') && aloneCook()) add(-WASH_UP, '🧼', 'Повар не успевает');
  if (crowded(c)) add(-8, '🪑', 'В столовой тесно');
  if (lessons < least(c)) add(lessons ? -5 : -14, '📚', lessons ? 'Мало уроков' : 'Не было уроков');
  let run = 0, max = 0; c.plan.forEach(p => { run = p?.k === 'lesson' ? run + 1 : 0; max = Math.max(max, run); });
  if (planHint(c)) add(-4, '🥱', planHint(c)); else if (max > 3) add(-12, '🥱', 'Много уроков подряд');
  if (needWc() && !ready('wc')) add(-10, '🚽', 'Нет туалета');
  add(Math.min(10, [...s.out, ...s.items, ...s.wall].filter(i => (ITEMS[i.t] || OUT[i.t]).decor).length), '🌷', 'В школе красиво');
  add(Math.min(6, decorIn(c) * 2), '🖼️', 'Уютный класс');
  if (!have(home(c), 'window') && outerRoom(home(c))) add(-6, '🪟', 'В классе темно');
  if (s.litter.length > CLEAN) add(-Math.min(25, s.litter.length * 1.5), '🗑️', 'Много мусора');
  return { list: r, target: Math.max(0, Math.min(100, 48 + sum(r.map(e => e.d)))), lessons };
}
const lessonsOf = c => c.plan.map(p => p?.k === 'lesson' && teacherById(p.t)).filter(Boolean);
// What a class learns towards, without the part that joy adds. The smallest learn by playing too, and a fourth lesson teaches them nothing.
const learning = (c, t = lessonsOf(c)) => {
  const kinds = new Set(t.map(e => e.subj)).size, play = c.plan.filter(p => p?.k === 'play').length; if (!t.length) return -99;
  return (isF(c) ? Math.min(3, kinds) * 13 + Math.min(2, play) * 8 : kinds * 14) + sum(t.map(e => e.skill)) / t.length * 11 + (c.plan.some(p => p?.k === 'lunch') && kitchen() ? FOOD[s.food].smart : 0) + (ready('rektor') && s.workers.some(w => w.role === 'rektor') ? 5 : 0);
};
export const smartTarget = c => Math.max(0, Math.min(100, learning(c) + c.happy * .3));
const PACE = .6; // so much of the way to its target a class goes in a day
export const mark = c => 1 + c.smart / 25; // 1..5, exact. For the screen use stars.
const whole = v => Math.max(1, Math.min(5, Math.round(v)));
export const stars = c => whole(mark(c));
export const avgStars = () => s.classes.length ? whole(avgMark()) : 0;
export const happyStars = c => whole(1 + c.happy / 25);
export const avgHappyStars = () => s.classes.length ? whole(1 + avgHappy() / 25) : 0;
export const avgMark = () => s.classes.length ? sum(s.classes.map(mark)) / s.classes.length : 0;
export const avgHappy = () => s.classes.length ? sum(s.classes.map(c => c.happy)) / s.classes.length : 60;
export const DAY_MIN = 100, GOOD_DAY = 200, CLEAN = 3; // least coins a day brings; below a good day the commune pays three quarters of what is missing; litter that still counts as clean
// washed: { wc, lunch }: how often children washed their hands today, counted by the simulation. A small joy for everybody, never a reproach.
export function endDay({ washed } = {}) {
  const day = calendar(), kind = day.kind, party = kind === 'feast' ? feastEvening() : null; if (kind !== 'school') washed = undefined;
  const visits = s.year.visits.filter(v => v.day === s.day && classById(v.cls)).map(v => { if (!v.over) visited(v.cls); return { cls: v.cls, guest: v.guest, ...v.over }; }), guest = c => visits.find(v => v.cls === c.id);
  const shine = washed && lookAtHands(washed.lunch || 0); if (kind !== 'school' && s.wash) s.wash.first = false; // said once is enough
  const add = (v, d) => Math.max(0, Math.min(100, v + d));
  const rows = kind === 'holiday' ? [] : s.classes.map(c => {
    const was = c.smart, before = stars(c); if (party) { c.happy = add(c.happy, party.joy); return { c, mood: [{ d: party.joy, icon: party.icon, text: 'Был праздник' }], up: 0, stars: before, more: 0 }; }
    const m = mood(c), v = guest(c); c.happy += (m.target - c.happy) * PACE; c.smart += (smartTarget(c) - c.smart) * PACE; if (v) { c.happy = add(c.happy, v.happy); c.smart = add(c.smart, v.smart); m.list.push({ d: v.happy, icon: GUESTS.find(g => g.id === v.guest).icon, text: 'Приходил гость' }); } return { c, mood: m.list, up: c.smart - was, stars: stars(c), more: stars(c) - before };
  });
  const clean = (washed?.wc || 0) + (washed?.lunch || 0), hands = clean > 0 && s.classes.length ? { n: clean, star: shine ? 1 : 0, icon: '🧼', text: 'Чистые руки' } : null; if (hands) for (const c of s.classes) c.happy = Math.min(100, c.happy + 2);
  const M = s.mend, mended = M.fixed ? { n: M.fixed, icon: '🔧', text: 'Починили: ' + M.fixed } : null; if (mended) for (const c of s.classes) c.happy = Math.min(100, c.happy + 2);
  M.fixed = 0; M.now = broken().map(b => M.now.find(o => o.id === b.id)); const fix = fixTip(); M.say = !!fix && M.told !== fix.thing; if (fix) M.told = fix.thing;
  const eaters = kind === 'school' && kitchen() ? sum(s.classes.filter(c => c.plan.some(p => p?.k === 'lunch')).map(c => c.kids.length)) : 0;
  // Holidays: no wages, no food, and what an ordinary poor day brings. The festival is paid like any other day.
  const off = kind === 'holiday'; let state = off ? GOOD_DAY : 200 + kids() * 35; const bonus = off ? 0 : Math.max(0, avgStars() - 2) * 50;
  const pay = off ? 0 : sum(s.teachers.map(t => t.pay)) + sum(s.workers.map(w => WORKERS[w.role].pay)), food = eaters * foodCost();
  const net = state + bonus - pay - food, help = net < GOOD_DAY ? Math.max(DAY_MIN, Math.round(GOOD_DAY - (GOOD_DAY - net) / 4)) - net : 0; state += help; // whoever is hired costs a little, but every day brings something
  s.money += state + bonus - pay - food + (party?.coins || 0); s.money = Math.min(PURSE, s.money); if (kind === 'school') lookAtWays(); const built = news(); s.day++; s.today = s.min = null; const back = s.classes.flatMap(c => syncKids(c)), { joined, left } = off ? { joined: enoughKids(), left: [] } : eveningKids(), seen = new Set(s.cands); if (!off) morningCands(); // on holidays nobody comes and nobody goes
  const boxed = tidy(); planVisits(); clearUndo();
  return { joined, left, back, hands, mended, broken: fix, rows, state, bonus, pay, food, help, kind, feast: party && { n: party.n, coins: party.coins, star: party.star, joy: party.joy }, visits, boxed, news: built, hint: hintF(), came: s.cands.filter(t => !seen.has(t)).length };
}
// Is there an outer wall, so that a window can be hung?
const outerRoom = q => Object.keys(q.cells).some(k => { const [x, z] = split(k); return DIRS.some(([dx, dz]) => !isFloor(q.f, x + dx, z + dz)); });
// Far ways: the simulation tells of every child who came too late because the toilet or the canteen was far. type: 'wc' | 'canteen'.
export function cameLate(type) { if (s.far?.day !== s.day) s.far = { ...s.far, day: s.day, n: {} }; s.far.n[type] = (s.far.n[type] || 0) + 1; }
const LATE = 4; // so many in one day are worth a word
function lookAtWays() { const t = s.far?.day === s.day && Object.keys(s.far.n).sort((a, b) => s.far.n[b] - s.far.n[a]).find(t => s.far.n[t] >= LATE); if (s.far) s.far = t ? { tell: t, had: count(t) } : null; }
// Said for one day, until one more is built.
const farTip = () => { const t = s.far?.tell; return t && count(t) <= s.far.had && unlocked(t) ? { key: 'far', icon: ROOMS[t].icon, text: t === 'wc' ? 'Далеко идти. Построй ещё туалет' : 'Далеко идти. Построй ещё столовую', point: ['rooms', t] } : null; };
const many = n => n === 1 ? 'учителя' : 'учителей';
// For the room q, which nobody can walk to. `for` is q; room and f are where the door goes, that may be elsewhere.
function doorTip(q) {
  const w = wayDoor(q), at = s.rooms.find(r => r.id === (w?.room || q.id)), more = { for: q.id, room: at.id, f: at.f };
  if (w?.entrance) return ['door', '🚪', w.msg, ['build', 'door'], { ...more, f: 0 }];
  if (w?.msg) return w.at ? ['door', '🚪', w.msg, ['room', busyRoom(w.at, q)], { ...more, room: busyRoom(w.at, q), f: w.f, at: w.at }] : ['door', '🚪', w.msg, ['build', 'floor'], { ...more, f: w.f }];
  return ['door', '🚪', at.f !== q.f ? 'Нужна дверь у лестницы' : (doorsOf(at).length ? 'Нужна ещё дверь: ' : 'Нужна дверь: ') + (classOf(at) ? className(classOf(at)) : ROOMS[at.type].name), ['walls', 'door'], more];
}
const busyRoom = ({ f, x, z, dx, dz }, q) => (roomAt(f, x, z) || roomAt(f, x + dx, z + dz) || q).id;
const cutOff = () => advice().find(a => a.key === 'door' && furnished(s.rooms.find(q => q.id === a.for))); // a finished room without a way
// What is wrong now and what to do, worst first: [{ key, icon, text, point, cls?, room? }].
export function advice() {
  const r = [], add = (key, icon, text, point, more) => r.push({ key, icon, text, point, ...more });
  for (const q of [...s.rooms].sort((a, b) => !!classOf(b) - !!classOf(a))) if (q.type !== 'stairs' && !linked(q)) add(...doorTip(q));
  for (const c of s.classes) if (c.kids.length > seatsIn(home(c))) add('seats', '🪑', seatHint(c), ['items', ROOMS[home(c).type].seats[0]], { cls: c.id, room: c.room });
  if (s.classes.length) {
    const poorOnes = s.classes.filter(c => goodDay(c) < least(c)).sort((a, b) => goodDay(a) - goodDay(b)), c = poorOnes[0];
    const want = Math.max(2, s.classes.length + 1), can = s.teachers.filter(t => s.classes.some(c => c.grade >= (SUBJ[t.subj].min || 0) && (!SUBJ[t.subj].room || c.grade < 5 || ready(SUBJ[t.subj].room)))).length;
    // Teachers are missing only when nobody is free to give the third lesson; else the plan is the trouble.
    const stuck = poorOnes.some(c => goodDay(c) + c.plan.filter((p, i) => p?.k !== 'lesson' && s.teachers.some(t => canTeach(c, i, t).ok)).length < least(c));
    const few = stuck ? Math.max(1, want - can) : 0; // one for each class, and one to spare
    const lessons = () => c && add('lessons', '📚', (goodDay(c) ? 'Мало уроков: ' : 'Нет уроков: ') + className(c), ['plan'], { cls: c.id, ...slotOf(freeing(c)) });
    const hire = () => { // never asks for the impossible
      const fit = s.cands.filter(t => s.classes.some(c => c.grade >= (SUBJ[t.subj].min || 0) && (!SUBJ[t.subj].room || c.grade < 5 || ready(SUBJ[t.subj].room)))).length, k = Math.min(few, fit);
      if (k) add('teachers', '🧑‍🏫', `Найми ещё ${k} ${many(k)}`, ['people']); else add('teachers', '🧑‍🏫', 'Завтра придут новые учителя', ['day']);
    };
    if (few) { hire(); lessons(); } else lessons();
    const { have, need } = seats(); if (ready('canteen') && need > have) add('crowded', '🪑', 'Тесно. Построй ещё столовую', ['rooms', 'canteen']);
    if (unlocked('canteen')) {
      const cook = ready('kitchen') && !ready('dish') ? 'cook' : 'washer', hungry = s.classes.find(c => !c.plan.some(p => p?.k === 'lunch'));
      if (!outs(o => o.t === 'truck')) add('lunch', '🚚', 'Нужна парковка для грузовика', ['out', 'truck']);
      else if (!count('canteen')) add('lunch', '🍽️', 'Нет обеда. Построй столовую', ['rooms', 'canteen']);
      else if (!count('dish') && !count('kitchen')) add('lunch', '🍽️', 'Нет обеда. Построй кухню', ['rooms', 'dish']);
      else if (ready('canteen') && (ready('dish') || ready('kitchen')) && !kitchen()) add('lunch', WORKERS[cook].icon, cook === 'cook' ? 'Нет обеда. Найми повара' : 'Нет обеда. Найми мойщика', ['people', cook]);
      if (hungry) add('lunch', '🍽️', 'Поставь обед: ' + className(hungry), ['plan'], { cls: hungry.id, ...slotOf(placeFor(hungry, { k: 'lunch' })) });
    }
  }
  if (s.litter.length > CLEAN && unlocked('cleaner') && !s.workers.some(w => w.role === 'cleaner')) add('litter', '🧹', 'Много мусора. Найми мастера', ['people', 'cleaner']);
  const fix = fixTip(); if (fix) r.push(fix);
  for (const q of s.rooms) if (tooTight(q)) add('tight', ROOMS[q.type].icon, TIGHT, ['room', q.id], { room: q.id }); else if (!furnished(q)) add('room', ROOMS[q.type].icon, 'Поставь мебель: ' + ROOMS[q.type].name, ['items', Object.keys(must(q)).find(t => have(q, t) < must(q)[t])], { room: q.id });
  for (const c of s.classes) { const q = home(c); if (!have(q, 'window') && outerRoom(q)) add('window', '🪟', 'Повесь окно: ' + className(c), ['walls', 'window'], { cls: c.id, room: q.id }); }
  for (const q of s.rooms) if (s.dry.includes(q.id) && furnished(q) && !have(q, 'basin')) canStand(q, 'basin') ? add('basin', '🧼', 'Поставь умывальник в столовую', ['items', 'basin'], { room: q.id }) : add('basin', '🧼', 'Увеличь столовую для умывальника', ['room', q.id], { room: q.id });
  const wash = washTip(); if (wash) r.push(wash);
  const far = farTip(); if (far) r.push(far);
  if (s.classes.length && unlocked('wc') && !count('wc')) add('wc', '🚽', 'Построй туалет', ['rooms', 'wc']);
  return r.map(floorFirst);
}
/* ---------- the evening ---------- */
const now = () => { // how many there are of everything, to tell in the evening what is new
  const n = {}, add = k => { n[k] = (n[k] || 0) + 1; }; for (const r of s.rooms) if (r.type !== 'stairs' || !r.f) add('room:' + r.type); for (const o of s.out) add('out:' + o.t); for (const i of s.items) add('item:' + i.t); for (const w of s.wall) add('wall:' + w.t); return n;
};
// What was built since the last evening: [{ kind: 'room'|'out'|'item'|'wall', key, name, n }], the biggest first.
function news() {
  const was = s.had || {}, is = s.had = now(), order = ['room', 'out', 'wall', 'item'];
  return Object.keys(is).filter(k => is[k] > (was[k] || 0)).map(k => { const [kind, key] = k.split(':'), D = kind === 'room' ? ROOMS[key] : kind === 'out' ? OUT[key] : ITEMS[key]; return { kind, key, name: D.name, n: is[k] - (was[k] || 0), v: D.cost || 0 }; })
    .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || b.v - a.v).map(({ v, ...e }) => e);
}
// Told once, on an evening after the first days: there is a room for the smallest. Where things open with time the opening has said it.
function hintF() {
  if (!s.opts.all || s.toldF || s.day < 4 || !unlocked('fklass') || !s.classes.length) return null; s.toldF = 1; return count('fklass') ? null : { icon: ROOMS.fklass.icon, text: 'Можно построить нулевой класс', point: ['rooms', 'fklass'] };
}
const withPlan = (c, plan, fn, extra) => { const was = c.plan, T = s.teachers; c.plan = plan; if (extra) s.teachers = [...T, extra]; try { return fn(); } finally { c.plan = was; s.teachers = T; } };
const joyOf = c => 48 + sum(mood(c).list.map(e => e.d)); // like the target of mood, without the ends of the scale
// The best place in the plan for one more thing: an empty one, else rest, else one that is there twice. { i, to: the plan then } or null.
// only(p): which places may be taken. extra: a teacher who is not hired yet.
function placeFor(c, what, only = () => true, extra) {
  const P = c.plan, plays = P.filter(p => p?.k === 'play').length, t = what.k === 'lesson' && (extra || teacherById(what.t)); let best = null;
  P.forEach((p, i) => {
    const twice = p?.k === 'lesson' && subjAt(c, i) && P.some((_, j) => j !== i && subjAt(c, j) === subjAt(c, i)), more = p?.k === 'play' && plays > 1 && !isF(c);
    if (!only(p) || !(!p || p.k === 'free' && what.k !== 'free' || twice || what.k !== 'play' && more || what.k !== 'lesson' && p.k === 'lesson') || t && !canTeach(c, i, t).ok) return;
    const to = P.map((q, j) => j === i ? what : q), v = (!p ? 200 : p.k === 'free' ? 100 : 0) + withPlan(c, to, () => joyOf(c) + learning(c), extra); if (!best || v > best.v) best = { v, i, to };
  });
  return best;
}
const slotOf = p => p ? { slot: p.i ?? p } : {};
const freeing = c => { for (const ok of [p => !p, p => p?.k === 'free']) { const i = c.plan.findIndex(ok); if (i >= 0) return { i }; } return null; }; // the first place that waits for something
const change = (c, i, name, text) => c.plan[i] ? `Поменяй место ${i + 1}: ${name}` : text;
const canDo = p => unlocked('c:' + p[0]) && (!p[1] || unlocked(p[1]));
// Everything that would make a class happier now: { d: points, icon, text, point, cls?, room? }.
function happier(c) {
  const r = [], name = className(c), n = k => c.plan.filter(p => p?.k === k).length, tip = k => advice().find(a => a.key === k), add = (d, icon, text, point, more) => { if (d > 0 && canDo(point)) r.push({ d, icon, text, point, ...more }); };
  const put = (d, icon, name, text, what, only) => { const p = placeFor(c, what, only); if (p) add(d, icon, change(c, p.i, name, text), ['plan'], { cls: c.id, slot: p.i, to: p.to }); };
  const spare = c.plan.some(p => !p || p.k === 'free'), play = n('play'), games = sum(s.out.map(o => OUT[o.t].play ? 3 : 0));
  const game = { k: 'play' }; if (!play) put((isF(c) ? 26 : 30) + Math.min(12, games), '🛝', 'Игры', 'Добавь игры: ' + name, game); else if (isF(c) && play < 2 || play < 2 && spare) put(isF(c) ? 18 : 12, '🛝', 'Игры', 'Добавь ещё игры: ' + name, game);
  const toy = Object.keys(OUT).find(k => OUT[k].play && OUT[k].cost <= s.money && canDo(['out', k]) && !outs(o => o.t === k)); if (play && games < 12 && toy) add(3, '🎠', 'Построй: ' + OUT[toy].name, ['out', toy]);
  if (!n('lunch')) put(kitchen() ? 30 + FOOD[s.food].joy : 22, '🍽️', 'Обед', 'Добавь обед: ' + name, { k: 'lunch' });
  else if (!kitchen()) { const a = tip('lunch'); if (a) add(8 + FOOD[s.food].joy, a.icon, a.text, a.point, a.cls ? { cls: a.cls } : {}); else { const q = s.rooms.find(q => ['canteen', 'dish', 'kitchen'].includes(q.type) && !furnished(q)); if (q) add(8 + FOOD[s.food].joy, ROOMS[q.type].icon, 'Поставь мебель: ' + ROOMS[q.type].name, ['items'], { room: q.id }); } }
  else { const best = Object.keys(FOOD).sort((a, b) => FOOD[b].joy - FOOD[a].joy)[0]; add(FOOD[best].joy - FOOD[s.food].joy, FOOD[best].icon, 'Дай на обед: ' + FOOD[best].name, ['rooms', 'canteen'], { room: readyRooms('canteen')[0].id, learn: FOOD[best].smart - FOOD[s.food].smart }); }
  if (n('lunch') && aloneCook()) add(WASH_UP, '🧼', 'Найми мойщика', ['people', 'washer']);
  if (crowded(c)) add(8, '🪑', 'Тесно. Построй ещё столовую', ['rooms', 'canteen']);
  let run = 0, max = 0; c.plan.forEach(p => { run = p?.k === 'lesson' ? run + 1 : 0; max = Math.max(max, run); }); if (planHint(c)) put(4, '🛝', 'Игры', '', game, p => p?.k === 'lesson'); else if (max > 3) put(12, '😌', 'Отдых', '', { k: 'free' }, p => p?.k === 'lesson');
  if (needWc() && !ready('wc')) { const q = s.rooms.find(q => q.type === 'wc'); add(10, '🚽', q ? 'Поставь мебель в туалет' : 'Построй туалет', ['rooms', 'wc'], q ? { room: q.id } : {}); }
  const pretty = [...s.out, ...s.items, ...s.wall].filter(i => (ITEMS[i.t] || OUT[i.t]).decor).length, own = decorIn(c), q = home(c);
  if (own < 3) add(6 - own * 2 + Math.max(0, Math.min(10, pretty + 3 - own) - pretty), '🖼️', 'Укрась класс ' + name, ['walls', 'poster'], { room: q.id }); else add(10 - pretty, '🌷', 'Укрась школу', ['walls', 'poster']);
  if (!have(q, 'window') && outerRoom(q)) add(6, '🪟', 'Повесь окно: ' + name, ['walls', 'window'], { room: q.id });
  if (s.litter.length > CLEAN) add(Math.min(25, s.litter.length * 1.5), '🧹', canHireWorker('cleaner') ? 'Много мусора. Найми мастера' : 'Поставь ещё мусорку', canHireWorker('cleaner') ? ['people', 'cleaner'] : ['out', 'obin']);
  return r;
}
// Everything that would teach a class more. joy, learn: how much is added to its two targets; to: the plan then; extra: the teacher to hire.
function smarter(c) {
  const r = [], T = lessonsOf(c), subj = new Set(T.map(t => t.subj)), add = (icon, text, point, more) => { if (canDo(point)) r.push({ icon, text, point, ...more }); };
  const fits = t => !subj.has(t.subj) && c.grade >= (SUBJ[t.subj].min || 0) && (!SUBJ[t.subj].room || c.grade < 5 || ready(SUBJ[t.subj].room)), full = isF(c) && T.length > 2;
  for (const t of full ? [] : s.teachers.filter(fits)) { const p = placeFor(c, { k: 'lesson', t: t.id }), n = SUBJ[t.subj].name; if (p) add(SUBJ[t.subj].icon, change(c, p.i, n, 'Добавь урок: ' + n), ['plan'], { cls: c.id, slot: p.i, to: p.to }); }
  if (!r.length && !full) for (const t of s.cands.filter(fits)) { const p = placeFor(c, { k: 'lesson', t: t.id }, undefined, t); if (p) add(SUBJ[t.subj].icon, 'Найми учителя: ' + SUBJ[t.subj].name, ['people'], { to: p.to, extra: t }); }
  if (kitchen() && c.plan.some(p => p?.k === 'lunch')) { const best = Object.keys(FOOD).sort((a, b) => FOOD[b].smart - FOOD[a].smart)[0]; if (best !== s.food) add(FOOD[best].icon, 'Дай на обед: ' + FOOD[best].name, ['rooms', 'canteen'], { room: readyRooms('canteen')[0].id, learn: FOOD[best].smart - FOOD[s.food].smart, joy: FOOD[best].joy - FOOD[s.food].joy }); }
  if (!ready('rektor')) { const q = s.rooms.find(q => q.type === 'rektor'); add('👔', q ? 'Поставь мебель в кабинет директора' : 'Построй кабинет директора', ['rooms', 'rektor'], { learn: 5, ...(q ? { room: q.id } : {}) }); } else if (canHireWorker('rektor')) add('👔', 'Найми директора', ['people', 'rektor'], { learn: 5 });
  return [...r, ...happier(c)];
}
// The days to come as endDay() counts them: { days: till `want` is reached (99: never so), end: what it is after two days }.
function ahead(c, kind, want, joy = 0, learn = 0) {
  const J = Math.max(0, Math.min(100, joyOf(c) + joy)), L = learning(c) + learn; let h = c.happy, v = c.smart, days = 99, end = 0, n = 0;
  for (let i = 1; i < 13 && n < 9; i++) { if (i > 1 ? calendar(s.day + i - 1).kind !== 'school' : calendar().kind !== 'school') continue; n++; h += (J - h) * PACE; v += (Math.max(0, Math.min(100, L + h * .3)) - v) * PACE; const is = kind === 'smart' ? v : h; if (n === 2) end = is; if (is >= want) days = Math.min(days, i); }
  return { days, end };
}
const effort = e => e.point[0] === 'plan' || e.learn !== undefined && e.point[1] === 'canteen' ? 0 : e.point[0] === 'people' ? 1 : e.point[0] === 'rooms' && !e.room ? s.money < 400 ? 9 : 3 : 2;
// What brings a class its next star, by the very sums of the evening: { of, kind, star, icon, text, ... , days }, soon when it comes by itself, or null.
function way(c, kind) {
  const n = kind === 'smart' ? stars(c) : happyStars(c), want = (n - .5) * 25, base = { of: c.id, kind, star: n + 1 }, now = ahead(c, kind, want); if (n > 4) return null;
  if (now.days <= 2) return { ...base, icon: '⭐', text: 'Скоро новая звезда! Так держать', soon: true, days: now.days };
  const best = (kind === 'smart' ? smarter(c) : happier(c)).map(e => ({ e, k: effort(e), ...(e.to ? withPlan(c, e.to, () => ahead(c, kind, want), e.extra) : ahead(c, kind, want, e.joy ?? e.d ?? 0, e.learn || 0)) }))
    .filter(e => e.days < now.days || e.end > now.end + .1).sort((a, b) => (a.k > 8) - (b.k > 8) || a.days - b.days || (a.days < 99 ? a.k - b.k : 0) || b.end - a.end)[0];
  if (best) { const { d, to, extra, joy, learn, ...e } = best.e; for (const q of ['cls', 'room']) if (!e[q]) delete e[q]; return floorFirst({ ...base, ...e, days: best.days }); }
  return now.days < 99 ? { ...base, icon: '⭐', text: 'Так держать! Звезда близко', soon: true, days: now.days } : null;
}
// The way to one more star: { of: class id, kind: 'smart' | 'happy', star: 4, icon, text, days, point?, cls?, room?, f?, slot?, soon? }, or null when all have five.
// soon: nothing is missing, the star comes by itself. slot: which place of the plan (from 0). days: how long it takes when this is done, 99: one more thing will be needed.
// A finished room nobody can walk to comes before everything: { key: 'door', icon, text, point, room, f }.
export function nextStep() {
  const shut = s.rooms.some(q => !linked(q)) && cutOff(); if (shut) return shut;
  const fix = s.mend.say && fixTip(); if (fix) return fix; // a broken thing and nobody to mend it: said first for one evening
  const wash = s.wash?.first && washTip(); if (wash) return where(wash); // said first for one day, then it waits among the advice
  const all = s.classes.flatMap(c => [{ c, kind: 'smart', is: c.smart, n: stars(c) }, { c, kind: 'happy', is: c.happy, n: happyStars(c) }]).filter(e => e.n < 5).sort((a, b) => a.n - b.n || (a.kind === 'happy') - (b.kind === 'happy') || b.is - a.is);
  let late = null; for (const { c, kind } of all) { const w = way(c, kind); if (w && (!w.soon || w.days <= 2)) return w; late ||= w; } return late;
}
export function litterChance() {
  const o = s.opts.litter; if (o === 'none') return 0;
  const bins = s.items.filter(i => i.t === 'bin').length + outs(o => o.t === 'obin');
  return o === 'lots' ? 1 - Math.min(.4, bins * .08) : Math.min(.5, .03 + s.day * .02) * (1 - Math.min(.6, bins * .12));
}

/* ---------- the year: seasons, festivals, guests (wiki/seasons.md) ---------- */
// s.year: { from: the day the first autumn began, season: for which the visits are made, visits: [{ cls, day, guest, over? }], met: { class: [guests it had] }, held? }. s.box: { thing: n }, decorations that wait for next year.
function yearNew(from) { return { from, season: -1, visits: [], met: {} }; }
const seasonOf = day => Math.floor((day - s.year.from) / SEASON_DAYS), classById = id => s.classes.find(c => c.id === id);
// { season, year, day: 1..12, kind: 'school' | 'feast' | 'holiday', decorate: may one put up decorations, left: days until the festival }. Without a class every day is a school day.
export function calendar(day = s.day) {
  const q = seasonOf(day), d = day - s.year.from - q * SEASON_DAYS + 1, held = day === s.day && s.year.held?.day === day && s.year.held.kind, open = day !== s.day || s.classes.length > 0;
  const kind = held || (open && d === FEAST_DAY ? 'feast' : open && d === SEASON_DAYS ? 'holiday' : 'school');
  return { season: SEASONS[(q % 4 + 4) % 4].id, year: Math.floor(q / 4) + 1, day: d, kind, decorate: open && d >= DECORATE_FROM && d <= FEAST_DAY, left: (FEAST_DAY - d + SEASON_DAYS) % SEASON_DAYS };
}
// A day that has begun stays what it is when the first class opens or the last one closes.
function hold() { if (s.min != null && s.year.held?.day !== s.day) s.year.held = { day: s.day, kind: calendar().kind }; }
const seasonNow = () => SEASONS.find(q => q.id === calendar().season), known = t => !!(ITEMS[t] || OUT[t]);

/* Guests: every class gets one a season. */
function guestFor(cls) { // one the class had least often, then one who was not here this season
  const met = s.year.met[cls] || [], had = g => met.filter(i => i === g.id).length, here = g => s.year.visits.filter(v => v.guest === g.id).length;
  return GUESTS.map(g => ({ g, v: had(g) * 100 + here(g) + Math.random() * .9 })).sort((a, b) => a.v - b.v)[0].g.id;
}
// On the first day of a season all classes get their day, evenly; a class that opens later takes the emptiest day that is left, two days ahead if possible.
function planVisits() {
  const Y = s.year, q = seasonOf(s.day), d = calendar().day, [a, b] = VISIT_DAYS, begin = s.day - d, put = (c, day) => { const guest = guestFor(c.id); Y.visits.push({ cls: c.id, day: begin + day, guest }); (Y.met[c.id] ||= []).push(guest); };
  if (Y.season !== q) { Y.season = q; Y.visits = []; for (const id in Y.met) if (!classById(+id)) delete Y.met[id]; if (d === 1) { const n = s.classes.length, l = s.classes.map(c => [Math.random(), c]).sort((p, q) => p[0] - q[0]); l.forEach(([, c], i) => put(c, a + Math.floor((i + .5) * (b - a + 1) / n))); } }
  for (const c of s.classes) if (!Y.visits.some(v => v.cls === c.id) && d < b) {
    const busy = day => Y.visits.filter(v => v.day === begin + day && classById(v.cls)).length, days = []; for (let i = Math.min(b, d + 2); i <= b; i++) days.push(i); put(c, days.sort((p, q) => busy(p) - busy(q) || p - q)[0]);
  }
}
// The guests who are announced, the nearest first: [{ cls, room, grade, day, in, guest, slot, needs: [{ t, done }], ready, over }]. in: days until it. slot: the first lesson of the class, where the visit is. over: it was today.
export function visits() {
  const q = seasonOf(s.day); return s.year.season !== q ? [] : s.year.visits.filter(v => v.day >= s.day && v.day <= s.day + 2 && classById(v.cls)).sort((a, b) => a.day - b.day).map(v => {
    const c = classById(v.cls), r = home(c), needs = [GUESTS.find(g => g.id === v.guest).thing, SIGN].filter(known).map(t => ({ t, done: have(r, t) > 0 }));
    return { cls: c.id, room: c.room, grade: c.grade, day: v.day, in: v.day - s.day, guest: v.guest, slot: Math.max(0, c.plan.findIndex(p => p?.k === 'lesson')), needs, ready: needs.length > 0 && needs.every(n => n.done), over: !!v.over };
  });
}
// The visit of today that still has to happen, or null.
export const visitOf = cls => visits().find(v => v.cls === cls && !v.in && !v.over) || null;
// The visit is over. Coins at once, joy and learning in the evening. Only once: { ok, ready, coins, happy, smart }.
export function visited(cls) {
  const v = visitOf(cls); if (!v) return no(''); const e = v.ready ? { ready: true, coins: VISIT_COINS, happy: 10, smart: 5 } : { ready: false, coins: 0, happy: 4, smart: 0 };
  s.year.visits.find(q => q.cls === cls).over = e; s.money += e.coins; return { ok: true, ...e };
}
// May this thing (or the sign) be put up in this class now?
export const guestThing = (t, cls) => visits().some(v => v.cls === cls && !v.over && v.needs.some(n => n.t === t));
const welcomes = (r, t) => !FESTIVE[t]?.guest || guestThing(t, classOf(r)?.id) || !!lifted && [...itemsIn(r), ...wallIn(r)].some(i => i.id === lifted);
function guestHint(t, verb) { const v = visits().find(v => guestThing(t, v.cls)); return v ? `${verb} в класс ${className(classById(v.cls))}` : 'Пока гостей не ждём'; }

/* Decorations: bought once, kept in the box, put up by hand every year. */
// Everything that stands and belongs to a festival: { id: t }.
function festive() { const m = new Map(); for (const i of [...s.items, ...s.wall, ...s.out]) if (FESTIVE[i.t]?.feast) m.set(i.id, i.t); return m; }
// After every step: what was put up leaves the box, what was taken down or lost its wall goes into it.
function unbox(was) {
  const is = festive(); for (const [id, t] of is) if (!was.has(id) && s.box[t]) s.box[t]--; for (const [id, t] of was) if (!is.has(id)) s.box[t] = (s.box[t] || 0) + 1;
}
const priceOf = t => FESTIVE[t]?.feast && s.box[t] ? 0 : (ITEMS[t] || OUT[t]).cost; // one from the box costs nothing
const valueOf = t => FESTIVE[t] ? 0 : (ITEMS[t] || OUT[t]).cost; // what comes back for it: a decoration goes into the box instead
// Why a decoration cannot be put up today, or ''. Moving is always possible.
function early(t) { const q = FESTIVE[t]?.feast; if (!q || lifted) return ''; const C = calendar(); return C.decorate && C.season === q ? '' : 'Не сейчас. Жди праздника'; }
// The shelf of the festival, the main thing first: [{ t, name, cost, owned, free, placed, main }]. free: so many wait in the box. Empty outside days 8 to 11.
export function feastShelf() {
  if (!calendar().decorate) return []; const F = seasonNow().feast, all = [...s.items, ...s.wall, ...s.out];
  return F.things.filter(known).map(t => { const placed = all.filter(i => i.t === t).length, free = s.box[t] || 0; return { t, name: (ITEMS[t] || OUT[t]).name, cost: priceOf(t), owned: placed + free, free, placed, main: t === F.main }; });
}
// The goal: { main, n, want, done }. n: decorations beside the main thing.
export function feastReady() {
  const F = seasonNow().feast, main = s.out.some(o => o.t === F.main), n = [...s.items, ...s.wall, ...s.out].filter(i => i.t !== F.main && F.things.includes(i.t)).length; return { main, n, want: FEAST_GOAL, done: main && n >= FEAST_GOAL };
}
function feastEvening() { const R = feastReady(); return { n: R.n + (R.main ? 1 : 0), coins: R.done ? FEAST_COINS : 0, star: R.done ? 1 : 0, joy: 6 + (R.main ? 4 : 0) + Math.min(10, R.n * 2), icon: seasonNow().feast.icon }; }
// In the evening, when the new day is there: what was for a guest who has been goes, and with a new season the decorations go into the box. Gives how many.
function tidy() {
  const wait = i => { const r = roomAt(i.f, i.x, i.z); return !FESTIVE[i.t]?.guest || !!r && guestThing(i.t, classOf(r)?.id); }, n = [...s.items, ...s.wall].length; s.items = s.items.filter(wait); s.wall = s.wall.filter(wait);
  let boxed = 0; if (calendar().day === 1) { const was = festive(), stay = i => !was.has(i.id); s.items = s.items.filter(stay); s.wall = s.wall.filter(stay); s.out = s.out.filter(stay); unbox(was); boxed = was.size; }
  if (boxed || n !== s.items.length + s.wall.length) rebuild(); return boxed;
}
const WHEN = ['Сегодня', 'Завтра', 'Послезавтра'];
// The small card: { kind: 'guest' | 'feast', icon, text, a, b, point, cls?, room?, f? } or null. a of b is done. point: where the next thing is, null when all is there.
export function side() {
  const all = visits().filter(v => !v.over && v.needs.length), v = all.find(v => !v.ready) || all[0];
  if (v) {
    const g = GUESTS.find(g => g.id === v.guest), c = classById(v.cls), n = v.needs.find(n => !n.done);
    return { kind: 'guest', guest: g.id, icon: g.icon, text: `${WHEN[v.in]} ${low(g.name)} придёт в ${className(c)}`, a: v.needs.filter(n => n.done).length, b: v.needs.length, point: n ? [ITEMS[n.t].place === 'wall' ? 'walls' : 'items', n.t] : null, cls: c.id, room: c.room, f: home(c).f };
  }
  const C = calendar(); if (!C.decorate) return null; const F = seasonNow().feast, R = feastReady(), next = F.things.filter(known).find(t => t === F.main ? !R.main : true);
  return { kind: 'feast', icon: F.icon, text: C.left ? `Скоро ${F.name}. Укрась школу` : 'Сегодня праздник!', a: (R.main ? 1 : 0) + Math.min(R.want, R.n), b: R.want + 1, point: R.done ? null : ['feast', R.main ? F.things.filter(known).find(t => t !== F.main) : next] };
}

/* ---------- small surprises ---------- */
const view = e => ({ id: e.id, icon: e.icon, text: e.text, choices: e.choices.map(c => ({ icon: c.icon, text: c.text, money: c.money || 0, ok: s.money + (c.money || 0) >= 0 })) });
// Ask once each morning. Returns the open question, sometimes a new one, mostly null.
export function rollEvent(rnd = Math.random) {
  const E = s.ev; if (E.now) { const e = EVENTS.find(q => q.id === E.now); if (e) return view(e); E.now = null; }
  const C = calendar(); if (!s.classes.length || s.day < 4 || s.day - E.day < 3 || C.day >= FEAST_DAY - 1 || visits().some(v => !v.in) || rnd() > .35) return null;
  const fits = EVENTS.filter(e => !e.old && (!e.breaks || s.opts.breaks) && (!e.season || e.season === C.season)), fresh = () => fits.filter(e => !E.seen.includes(e.id)); let left = fresh(); if (!left.length) { E.seen = E.seen.slice(-1); left = fresh(); }
  const e = left[Math.floor(rnd() * left.length)]; E.now = s.today = e.id; E.day = s.day; E.seen.push(e.id); return view(e);
}
export function answerEvent(i) {
  const c = EVENTS.find(e => e.id === s.ev.now)?.choices[i]; if (!c) return no('');
  const { money = 0, happy = 0, smart = 0 } = c; if (s.money + money < 0) return no(poor());
  const add = (v, d) => Math.max(0, Math.min(100, v + d));
  s.money += money; for (const k of s.classes) { k.happy = add(k.happy, happy); k.smart = add(k.smart, smart); }
  s.ev.now = null; clearUndo(); return { ok: true, icon: c.icon, text: c.after, money, happy, smart };
}

/* ---------- is the plan good? ---------- */
// Is the day of a class a good one? Three lessons (two in the förskoleklass), games, no empty place. a of b: how far it is.
export function planReady(c) {
  const must = least(c), full = c.plan.filter(Boolean).length, have = Math.min(must, lessonsOf(c).length), play = c.plan.some(p => p?.k === 'play') ? 1 : 0, a = have + play + Math.min(SLOTS - must - 1, full - have - play), k = must - have;
  const msg = k === 1 ? 'Нужен ещё 1 урок' : k ? `Нужно ${have ? 'ещё ' : ''}${k} урока` : !play ? 'Добавь игры' : a < SLOTS ? 'Заполни пустые места' : ''; return { ok: !msg, msg, a, b: SLOTS };
}
// What the morning asks about before the day begins, or null. The child may begin all the same.
export function dayCheck() {
  if (calendar().kind !== 'school') return null; // no lessons today: nothing to get ready
  if (!s.classes.length) return floorFirst({ key: 'class', icon: '🏫', text: 'Нет ни одного класса', point: ['rooms', 'class'] });
  const f = s.floors.findIndex((_, f) => cells(f) && !wallsDone(f)); if (f >= 0) return { key: 'walls', icon: '🏫', text: 'Подними все стены', point: ['build', 'wall'], f, at: wallGap(f) };
  const all = advice(), door = all.find(a => a.key === 'door' && s.classes.some(c => c.room === a.for)); if (door) return door;
  const c = s.classes.find(c => !planReady(c).ok); if (!c) return cutOff() || null;
  return all.find(a => /lessons|teachers/.test(a.key) && a.point[0] !== 'day') || { key: 'plan', icon: '📅', text: planReady(c).msg + ': ' + className(c), point: ['plan'], cls: c.id };
}
// Windows in the walls of a class. Where no class touches an outer wall, any window will do.
function classWindows() {
  const all = s.wall.filter(w => w.t === 'window'), own = all.filter(w => isHome(roomAt(w.f, w.x, w.z))).length; if (own > 1) return own;
  return sum(s.rooms.filter(isHome).flatMap(r => Object.keys(r.cells).map(k => { const [x, z] = split(k); return DIRS.filter(([dx, dz]) => !isFloor(r.f, x + dx, z + dz)).length; }))) < 2 ? all.length : own;
}
const self = { buildings, storeys, isBroken, planReady, classWindows, cells, wallsDone, count, ready, outs, kids, stars, avgStars, avgHappyStars, linked, decorIn }; // for the checks in data.js

/* ---------- things open by themselves (wiki/free-play.md) ---------- */
const closed = () => s.opts.all ? [] : OPENINGS.filter(o => !s.opened.includes(o.id)), met = o => { const [a, b] = o.check(s, self); return a >= b && (!o.after || s.opened.includes(o.after)); };
const pictures = o => o.unlock.filter(k => !s.un[k] && !idle(k) && !o.unlock.some(r => ROOMS[r]?.need[k])); // what is new; the furniture of a new room is no surprise of its own
// The reminder: { id, text, a, b, things }, or null when everything is open. What counts stars comes last.
export function nextOpening() { const l = closed(), o = l.find(o => !o.stars) || l[0]; if (!o) return null; const [a, b] = o.check(s, self); return { id: o.id, text: o.text, a: Math.min(a, b), b, things: pictures(o) }; }
const openKeys = () => [...Object.keys({ ...ROOMS, ...ITEMS, ...OUT, ...WORKERS }), ...[2, 3, 4, 5, 6, 7, 8, 9].map(g => 'g' + g)].filter(unlocked);
// Opens the first one in the list whose condition is met, one each call: { id, things }, else null. It is no step for undo.
export function open() {
  const o = closed().find(met); if (!o) return null; const had = new Set(openKeys()), known = taking(), things = pictures(o);
  for (const k of o.unlock) s.un[k] = 1; s.opened.push(o.id); for (const k of openKeys()) if (!had.has(k)) s.fresh[k] = 1;
  siblings(known); return { id: o.id, things };
}
// For the secret button in the menu. Undo and redo only move prices, so they leave these coins alone. Gives how many were added.
const PURSE = 9999999;
export function addMoney(n) { if (!Number.isInteger(n) || n < 1 || n > 1e6) return 0; n = Math.max(0, Math.min(n, PURSE - s.money)); s.money += n; return n; }
// The child has looked at these.
export function seen(keys) { for (const k of keys) delete s.fresh[k]; }
