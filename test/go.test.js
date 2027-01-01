import { when, invite } from './helpers.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import * as L from '../src/logic.js'; import { TASKS, ROOMS, ITEMS, OUT, WORKERS, FESTIVE, SEASONS, GUESTS, SIGN } from '../src/data.js'; import { where, wanted, missing, wantsHere, lacks, noDoor, blocked, stairsDoor, handsTip, firstBroken, houses, workAt, shellFor, wayTo } from '../src/ui/go.js'; import { SHELF, roomTabs, kindOf } from '../src/ui/tabs.js';
const saves = Object.values(JSON.parse(readFileSync(new URL('./old-saves.json', import.meta.url)))), copy = o => JSON.parse(JSON.stringify(o));
// Is the thing that the door names really there?
function there(t, f = 0) {
  const w = where(t, f), say = JSON.stringify(t); assert.ok(w, 'no home for ' + say); const has = (l, [tool, k]) => l.some(q => q[0] === tool && q[1] === k);
  if (w.home === 'shelf') { assert.ok(SHELF[w.tray], say); if (w.take) assert.ok(has(SHELF[w.tray], w.take), say + ' is not on ' + w.tray); if (w.take?.[0] === 'out') assert.ok(kindOf(w.take[1])); }
  else if (w.home === 'room') { const r = L.s.rooms.find(r => r.id === w.room); assert.ok(r || !w.room, say); const tabs = roomTabs(r); assert.ok(tabs[w.tab], say + ' has no tab ' + w.tab); if (w.take) assert.ok(has(tabs[w.tab], w.take), say + ' is not on ' + w.tab + ' of ' + r?.type); }
  else if (w.home === 'people') assert.ok(!t.point[1] || WORKERS[t.point[1]], say);
  else if (w.home === 'plan') assert.ok(!w.cls || L.s.classes.some(c => c.id === w.cls), say); else assert.ok(['day', 'view', 'size', 'thing'].includes(w.home), say);
  return w;
}
const states = () => [L.newState({ all: true }), ...saves.map(copy)];
test('every task, advice and next step leads to a home where the thing is', () => {
  for (const s of states()) { L.load(s); s.opts.all = true;
    for (let i = 0; i < TASKS.length; i++) { L.s.task = i; const t = TASKS[i], p = typeof t.point === 'function' ? t.point(L.s, L) : t.point; if (p) there({ point: p }); for (const f of L.s.floors.keys()) { const w = wanted(f); if (w) there(w, f); } }
    for (const a of L.advice()) there(a); const n = L.nextStep(); if (n?.point) there(n);
  }
});
test('the task of a new school: floor, walls, entrance, then the room', () => {
  L.load(L.newState()); const to = () => where(wanted(0)).take?.join(); assert.equal(to(), 'floor,floor'); L.addFloor(0, 12, 6, 14, 10); L.claim(); assert.equal(to(), 'wall,wall');
  for (const [x, z] of [[19, 6], [19, 16], [12, 11], [26, 11]]) L.addWall(0, x, z); L.claim(); assert.equal(to(), 'door,door'); L.addDoor(19.5, 16); L.claim(); assert.equal(to(), 'room,class');
  const id = L.addRoom('class', 0, 12, 6, 6, 5).id; L.claim(); let w = where(wanted(0)); assert.deepEqual([w.room, w.tab, ...w.take], [id, 'need', 'hang', 'door']); L.addWallThing('door', 0, 15.5, 10.9); assert.equal(missing(L.s.rooms[0])[1], 'board');
});
test('each thing of a room is on one tab, the door on two', () => {
  L.load(copy(saves[2])); L.s.opts.all = true; for (const type of Object.keys(ROOMS)) if (type !== 'stairs') { const T = roomTabs({ id: -1, type, f: 0, cells: {}, x: 0, z: 0, w: 1, h: 1 }), all = Object.values(T).flat().map(q => q[1]);
    for (const k of Object.keys(ITEMS)) if (!FESTIVE[k]) if (!ITEMS[k].rooms || ITEMS[k].rooms.includes(type)) assert.equal(all.filter(q => q === k).length, k === 'door' ? 2 : 1, type + ' ' + k); for (const k in ROOMS[type].need) assert.ok(T.need.some(q => q[1] === k)); }
});
test('a thing of a festival or a guest is on no usual shelf: the shelf of the festival or the card of the guest leads to it', () => {
  const seen = new Set(), usual = [...SHELF.out, ...SHELF.build, ...SHELF.rooms].map(q => q[1]); for (const k in FESTIVE) assert.ok(!usual.includes(k), k);
  const s = copy(saves[2]); s.opts.all = true; L.load(s); const c = L.s.classes[0], r = L.s.rooms.find(r => r.id === c.room); SEASONS.forEach((S, q) => { when(q, 9); const l = L.feastShelf(); assert.equal(l.length, 5); for (const { t } of l) { const w = where({ point: ['feast', t] }); assert.deepEqual([w.home, w.tray, w.take], ['shelf', 'feast', [OUT[t] ? 'out' : ITEMS[t].place === 'wall' ? 'hang' : 'item', t]]); seen.add(t); } assert.ok(where(L.side())); });
  when(0, 7); assert.equal(where({ point: ['feast'] }), null, 'no shelf before its time');
  for (const g of GUESTS) { when(0, 5); invite(c, g.id, false); const q = L.side(), T = roomTabs(r); assert.equal(q.cls, c.id); for (const k of [g.thing, SIGN]) { const w = where({ ...q, point: [ITEMS[k].place === 'wall' ? 'walls' : 'items', k] }); assert.deepEqual([w.home, w.room, w.tab, w.take[1]], ['room', r.id, 'guest', k]); assert.ok(T.guest.some(e => e[0] === w.take[0] && e[1] === k)); assert.equal(Object.values(T).flat().filter(e => e[1] === k).length, 1); seen.add(k); } assert.equal(where(q).take[1], g.thing); }
  for (const k in FESTIVE) assert.ok(seen.has(k), k + ' cannot be reached');
});
test('the task of the broken thing waits while a festival or holiday lasts', () => {
  for (const day of [11, 12]) { const s = copy(saves[2]); s.opts.all = true; L.load(s); L.s.opts.all = false; when(1, day); L.s.mend.now = []; L.s.mend.first = null; L.s.task = TASKS.findIndex(t => t.start); L.s.at = TASKS[L.s.task].text; L.breakFirst(); assert.equal(L.broken().length, 0); assert.equal(L.progress().done, false); assert.match(L.task().text, /скоро/); assert.deepEqual(wanted(0).point, ['day']); L.load(copy(L.s));
    while (L.calendar().kind !== 'school') { assert.equal(L.broken().length, 0); L.endDay(); } assert.equal(L.broken().length, 1); assert.match(L.task().text, /мастера/); assert.ok(!L.s.mend.wait); assert.equal(L.progress().done, false); }
});
test('one home for every job: what builds, hires or opens is called from one place', () => {
  const dir = new URL('../src/ui/', import.meta.url), src = readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'promise.js').map(f => readFileSync(new URL(f, dir), 'utf8')).join('\n');
  for (const f of ['addFloor', 'addWall', 'addDoor', 'addRoom', 'addItem', 'addWallThing', 'addOut', 'openFloor', 'hire', 'hireWorker', 'fire', 'openClass', 'closeClass', 'claim', 'undo', 'redo', 'resizeRoom', 'accept', 'acceptAll', 'sendBack']) { const n = src.split(new RegExp(`\\bL\\.${f}\\??\\.?\\(`)).length - 1; assert.ok(n < 2, `${f} is called ${n} times`); }
});
test('a full school: first more floor, then the room again', () => {
  L.load(L.newState({ all: true })); L.s.money = 1e5; L.addFloor(0, 12, 6, 6, 6); for (const [x, z] of [[15, 6], [15, 12], [12, 9], [18, 9]]) L.addWall(0, x, z); L.addDoor(15.5, 12); const id = L.addRoom('class', 0, 12, 6, 6, 5).id; assert.ok(id);
  L.s.classes.push({ id: 900, grade: 1, letter: 'A', room: id, happy: 60, smart: 45, plan: [], kids: [] }); L.s.task = TASKS.findIndex(t => t.text.startsWith('Построй комнату учителей')); assert.ok(L.needFloor('staff')); let w = wanted(0); assert.deepEqual(w.point, ['build', 'floor']); assert.equal(w.why, 'Сначала построй ещё пол');
  assert.ok(L.addFloor(0, 18, 6, 8, 6).ok); assert.deepEqual(wanted(0).point, ['build', 'wall'], 'the new floor gets its walls'); for (const e of [...L.missingWalls(0)]) L.addWall(0, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); w = wanted(0); assert.deepEqual(w.point, ['rooms', 'staff'], 'the same button comes back to the room');
});
test('every task with every kind of room, empty, with a door, finished: the board of the room never stumbles', () => {
  const types = Object.keys(ROOMS).filter(k => k !== 'stairs'); let seen = 0;
  for (const type of types) for (const state of ['empty', 'door', 'finished']) for (const cls of [false, true]) {
    L.load(L.newState({ all: true })); L.s.money = 1e6; L.addFloor(0, 12, 4, 20, 16); for (const [x, z] of [[22, 4], [22, 20], [12, 12], [32, 12]]) L.addWall(0, x, z); L.addDoor(21.5, 20);
    const id = L.addRoom(type, 0, 12, 4, 8, 8).id, r = L.s.rooms.find(r => r.id === id); assert.ok(r, type);
    if (state !== 'empty') assert.ok(L.addWallThing('door', 0, 17.5, 11.9).ok, type);
    if (state === 'finished') { let id2 = 5000; for (const [k, n] of Object.entries(ROOMS[type].need)) for (let i = 0; i < n; i++) L.s.items.push({ id: id2++, t: k, f: 0, x: 12 + (i + id2) % 7, z: 5 + i % 6, rot: 0 }); assert.equal(missing(r), null, type); }
    if (cls && L.isHome(r)) L.s.classes.push({ id: 900, grade: type === 'fklass' ? 0 : 1, letter: 'A', room: id, happy: 60, smart: 45, plan: [], kids: [] });
    for (let i = 0; i < TASKS.length; i++) { L.s.task = i; const t = TASKS[i], own = typeof t.point === 'function' ? t.point(L.s, L) : t.point;
      for (const g of [null, own && { point: own }, { point: [own?.[0] || 'items'] }, wanted(0), L.nextStep(), ...L.advice()]) if (!g || g.point) { const say = [i, type, state, g?.point].join(); assert.doesNotThrow(() => { wantsHere(r, g, 0, id); g && where(g, 0, id); roomTabs(r); L.tooTight(r); }, say); seen++; } }
  }
  assert.ok(seen > 5000); const r = L.s.rooms[0]; for (const k of [undefined, null, 'class', 'cleaner', 'swing', 'nonsense']) assert.equal(lacks(r, k), false);
});
test('«5 звёзд за учёбу» leads to the place in the plan with the subject, a storey to its own number', () => {
  const smart = TASKS.findIndex(t => /звёзд за учёбу/.test(t.text)); assert.ok(smart > 0); let plans = 0;
  for (const level of [30, 55, 68, 78]) for (const s of saves.map(copy)) { L.load(s); s.opts.all = true; L.s.task = smart; for (const c of L.s.classes) { c.smart = level; const one = c.plan.find(p => p?.k === 'lesson'); c.plan = c.plan.map(p => p?.k === 'lesson' ? { ...one } : p); } const h = L.smartHint(), w = where(wanted(0)); if (!h || L.progress()?.done) continue; if (h.soon) { assert.equal(w.home, 'day'); continue; }
    if (h.slot != null) { plans++; assert.deepEqual([w.home, w.cls, w.slot], ['plan', h.cls, h.slot]); assert.ok(h.text.endsWith(w.name), w.name); } }
  assert.ok(plans > 0); assert.equal(where({ point: ['build', 'floor'], f: 1 }, 0).f, 1); assert.equal(where({ point: ['out', 'swing'] }, 1).f, 0);
});
test('a finished room nobody can walk to: the door is needed once more, and «Позвать детей» waits', () => {
  L.load(L.newState({ all: true })); L.s.money = 1e5; L.addFloor(0, 10, 6, 14, 10); for (const e of [...L.missingWalls(0)]) L.addWall(0, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); L.addDoor(12.5, 16); assert.ok(L.wallsDone(0));
  const id = L.addRoom('class', 0, 10, 6, 6, 5).id, r = L.s.rooms.find(r => r.id === id), door = () => roomTabs(r).need[0].slice(2); assert.deepEqual(door(), [0, 1]); L.addWallThing('door', 0, 12.5, 10.9); assert.equal(noDoor(r), false); assert.deepEqual(door(), [1, 1]); assert.equal(blocked(r), null);
});
test('stairs in a pocket behind a room: «Показать» leads to the door that opens the way, then to the stairs', () => {
  L.load(L.newState({ all: true })); L.s.money = 1e5; const walls = () => { for (const e of [...L.missingWalls(0)]) L.addWall(0, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); };
  L.addFloor(0, 12, 6, 14, 6); walls(); L.addDoor(12.5, 12); assert.ok(L.addRoom('class', 0, 15, 6, 6, 6).ok); L.addWallThing('door', 0, 15.12, 8.5); assert.ok(L.linked(L.s.rooms[0]));
  for (const [x, z] of [[12, 6], [12, 9]]) L.addRoom('wc', 0, x, z, 2, 2); // no place on the near side
  L.s.classes.push({ id: 900, grade: 1, letter: 'A', room: L.s.rooms[0].id, happy: 60, smart: 45, plan: [], kids: [] }); L.s.task = TASKS.findIndex(t => t.text === 'Построй лестницу'); let w = wanted(0), n = 0;
  if (stairsDoor(0)) assert.deepEqual([w.point, w.why], [['walls', 'door'], 'Сначала сделай сюда дверь']);
  for (let q; (q = stairsDoor(0)) && n < 4; n++) assert.ok(L.addWallThing('door', q.f, q.x, q.z).ok); assert.ok(n > 0 && n < 4); assert.deepEqual(wanted(0).point, ['build', 'stairs']);
});
test('the basin of an old canteen: on the furniture tab when it is not needed there, and a full canteen grows first', () => {
  L.load(L.newState({ all: true, litter: 'none' })); L.s.money = 1e5; L.addFloor(0, 10, 6, 16, 6); for (const e of [...L.missingWalls(0)]) L.addWall(0, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); L.addDoor(24.5, 12);
  const id = L.addRoom('canteen', 0, 12, 6, 5, 5).id, r = L.s.rooms.find(r => r.id === id); L.addWallThing('door', 0, 16.88, 8.5); for (const z of [7, 9]) L.addItem('table', 0, 13, z); assert.equal(where({ point: ['items', 'basin'], room: id }).tab, 'need');
  L.s.dry = [id]; const tip = () => L.advice().find(a => a.key === 'basin'); assert.equal(missing(r), null); assert.deepEqual(there(tip()), { home: 'room', f: 0, room: id, tab: 'items', take: ['item', 'basin'] });
  for (let z = 6; z < 11; z++) for (let x = 12; x < 17; x++) L.addItem('plant', 0, x, z); assert.equal(tip().point[0], 'room'); assert.deepEqual(where(tip()), { home: 'size', f: 0, room: id });
  // a thing before a basin: the furniture of that canteen, nothing in the hand, and the place to point at
  L.s.items = []; L.s.dry = []; L.load(JSON.parse(JSON.stringify(L.s))); const q = L.s.rooms.find(q => q.id === id); L.addItem('basin', 0, 12, 6); const b = L.s.items[0], [dx, dz] = L.FRONT[b.rot]; for (let z = 9; z < 11; z++) for (let x = 12; x < 17; x++) L.addItem('table', 0, x, z);
  assert.equal(missing(q), null); assert.equal(handsTip(q), undefined); assert.ok(L.addItem('plant', 0, b.x + dx, b.z + dz).ok); assert.equal(handsTip(q).key, 'tap'); assert.ok(handsTip(q).at); assert.deepEqual(where(handsTip(q)), { home: 'room', f: 0, room: id, tab: 'items', take: null });
});
test('the broken thing of the task: first the hiring, then the thing; not when it was called or is whole', () => {
  L.load(copy(saves.at(-1))); L.s.opts.all = true; L.s.workers = L.s.workers.filter(w => w.role !== 'cleaner'); L.s.task = TASKS.findIndex(t => t.say); L.breakFirst(); const id = L.s.mend.first.id; assert.ok(L.isBroken(id));
  assert.deepEqual(wanted(0).point, ['people', 'cleaner']); assert.equal(firstBroken(), null); assert.equal(L.callFix(id).point[1], 'cleaner');
  L.s.mend.now[0].called = false; assert.ok(L.hireWorker('cleaner').ok); assert.deepEqual(wanted(0).point, ['thing', id]); const w = where(wanted(0)); assert.deepEqual([w.home, w.id], ['thing', id]); assert.ok(L.callFix(id).first); assert.equal(firstBroken().called, true);
  L.fixed(id); assert.equal(firstBroken(), null); assert.equal(wanted(0), null); assert.equal(where({ point: ['thing', id] }), null);
});
/* ---------- several houses ---------- */
const walls = b => { for (const f of L.s.floors.keys()) for (const e of [...L.missingWalls(f, b)]) L.addWall(f, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); };
const house = (x, z, w, h, shell = true) => { assert.ok(L.addFloor(0, x, z, w, h).ok); const b = () => L.buildingAt(x, z); if (shell) { walls(b()); assert.ok(L.addDoor(x + w / 2, z + h).ok); } return b; };
const ground = task => { L.load(L.newState({ all: true })); L.s.money = 1e5; workAt(); if (task) L.s.task = TASKS.findIndex(t => t.text.startsWith(task)); };
const firstClass = () => { const id = L.addRoom('class', 0, 3, 3, 5, 4).id; assert.ok(id); L.s.classes.push({ id: 900, grade: 1, letter: 'A', room: id, happy: 60, smart: 45, plan: [], kids: [] }); return id; };
test('the house of the last work is meant first, then its neighbours', () => {
  ground(); const a = house(3, 3, 8, 8), b = house(20, 3, 8, 8), c = house(32, 3, 8, 8); firstClass(); const order = () => houses(0).map(b => b.x).join(); assert.equal(order(), '3,20,32'); workAt(33, 4); assert.equal(order(), '32,20,3'); workAt(21, 4); assert.equal(order()[0], '2'); assert.ok(a() && b() && c());
});
test('walls that are missing in one house do not keep a room out of another', () => {
  ground(); house(3, 3, 14, 8); house(24, 3, 8, 8, false); firstClass(); workAt(25, 4); assert.equal(shellFor('wc', 0), null, 'the first house has place'); assert.equal(shellFor('gym', 0), null);
  ground(); house(3, 3, 8, 6); house(24, 3, 9, 9, false); firstClass(); const q = shellFor('gym', 0); assert.ok(q && !q.door && q.x >= 24, 'only the second has place for a gym: its walls first'); walls(); const d = shellFor('gym', 0); assert.ok(d.door && L.buildingAt(d.x, d.z).x === 24, 'then its entrance'); assert.deepEqual(where(wayTo(d)).take, ['door', 'door']); L.addDoor(28, 12); assert.equal(shellFor('gym', 0), null);
});
test('a room in a house without an entrance: the button leads to the entrance of that house', () => {
  ground('Построй комнату учителей'); house(3, 3, 8, 8); firstClass(); house(20, 3, 8, 8); const id = L.addRoom('staff', 0, 20, 3, 3, 3).id; assert.ok(id); L.addWallThing('door', 0, 21.5, 5.9); L.s.doors.pop(); L.load(L.s); const r = L.s.rooms.find(r => r.id === id), b = blocked(r); assert.equal(b.msg, 'Сначала поставь входную дверь'); assert.deepEqual(b.to.point, ['build', 'door']); assert.equal(b.to.room, id);
});
test('storeys: who builds low houses is shown a place for one more, who builds high the stairs; what is begun comes first', () => {
  ground('Построй все 5'); house(3, 3, 8, 8); house(20, 3, 8, 8); assert.deepEqual([wanted(0).point.join(), wanted(0).house], ['build,floor', true]); L.addFloor(0, 32, 3, 8, 8); assert.deepEqual(wanted(0).point, ['build', 'wall']); walls(); assert.deepEqual(wanted(0).point, ['build', 'door']); assert.ok(L.addDoor(36, 11).ok); assert.ok(wanted(0).house);
  assert.ok(L.addRoom('stairs', 0, 33, 4, 2, 3).ok); const w = wanted(0); assert.deepEqual([w.point.join(), w.f, w.house], ['build,floor', 1, undefined], 'its walls stand: up'); assert.ok(L.addFloor(1, 32, 3, 8, 8).ok); assert.deepEqual([wanted(0).point.join(), wanted(0).f], ['build,wall', 1]); walls(); assert.deepEqual([wanted(0).point.join(), wanted(0).f], ['build,floor', 2]);
  ground('Построй все 5'); house(3, 3, 10, 9); assert.deepEqual(wanted(0).point, ['build', 'stairs']);
});
