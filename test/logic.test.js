import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import * as L from '../src/logic.js'; import { START, OPENINGS, OLD_TASKS, FESTIVE, NAMES, ROOMS, ITEMS, OUT, SUBJ, ACT, FOOD, WORKERS, EVENTS, LIKES, BREAKS, SEASONS } from '../src/data.js'; import { seeded, when, furnish, autoPlan, giveDoor, giveWindows, makeRoom, staff, helper } from './helpers.js';
Math.random = seeded(7); // every run the same
const ok = r => { assert.ok(r?.ok, r?.msg); return r; };
const walk = (a, b) => { let c = a, n = 0; while (c !== b) { c = L.nextCell(c, b); assert.ok(c >= 0, 'no way'); assert.ok(++n < 400, 'loop'); } return n; };
const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; ok(L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } assert.ok(L.wallsDone(f)); };
function school(opts) { L.load(L.newState({ money: 20000, ...opts })); ok(L.addFloor(0, 8, 6, 20, 13)); walls(0); ok(L.addDoor(18.5, 19)); }
const roomBy = p => L.s.rooms.find(r => r.id === ok(p).id);

test('order: floor, walls, door, room', () => {
  L.load(L.newState());
  assert.ok(!L.addRoom('class', 0, 8, 6, 4, 4).ok);
  ok(L.addFloor(0, 8, 6, 12, 9)); assert.ok(!L.addRoom('class', 0, 8, 6, 4, 4).ok);
  walls(0); assert.ok(!L.addRoom('class', 0, 8, 6, 4, 4).ok);
  ok(L.addDoor(14.5, 15)); ok(L.addRoom('class', 0, 8, 6, 5, 5));
});
test('undo returns money and buildings', () => {
  school(); const m = L.s.money; ok(L.addRoom('class', 0, 8, 6, 5, 5)); L.undo(); assert.equal(L.s.money, m); assert.equal(L.s.rooms.length, 0);
});
test('every room is usable at its smallest size', () => {
  for (const t in ROOMS) if (t !== 'stairs') for (const turn of [0, 1]) { school({ all: true }); const [w, h] = ROOMS[t].min, r = makeRoom(t, 0, 9, 7, turn ? h : w, turn ? w : h); assert.ok(L.furnished(r) && L.linked(r) && L.ready(t), t); }
});
test('children can walk to every desk, also on floor 3', () => {
  school({ all: true }); ok(L.addRoom('stairs', 0, 20, 6)); const start = L.ci(0, 0, 31);
  for (let f = 0; f < 3; f++) {
    if (f) { L.openFloor(f); ok(L.addFloor(f, 8, 6, 20, 13)); walls(f); }
    const r = makeRoom('class', f, 8, 6, 5, 6);
    for (const i of L.itemsIn(r)) { walk(start, L.ci(f, i.x, i.z)); walk(L.ci(f, i.x, i.z), start); }
  }
});
test('a room is never a passage, unless it is the only way', () => {
  school({ all: true }); const r = build('class', 0, 12, 9, 6, 5), hang = (t, x, z) => ok(L.addWallThing(t, 0, x, z)); // a class right across the short way, corridor round it
  hang('door', 14.5, 9.2); hang('door', 14.5, 13.8); assert.equal(L.doorsOf(r).length, 2);
  const path = (a, b) => { const p = [a]; while (p.at(-1) !== b) { p.push(L.nextCell(p.at(-1), b)); assert.ok(p.at(-1) >= 0 && p.length < 200); } return p; }, inR = c => { const p = L.cxyz(c); return p.f === 0 && L.inRoom(r, p.x, p.z); };
  const N = L.ci(0, 14, 7), S = L.ci(0, 14, 15), I = L.ci(0, 15, 11), street = L.ci(0, 0, 31);
  for (const [a, b] of [[N, S], [S, N], [N, street], [street, N]]) assert.ok(!path(a, b).some(inR), 'walked through the class');
  assert.ok(path(N, I).length <= 6 && path(I, N).length <= 6 && path(S, I).length <= 6 && path(I, S).length <= 6, 'the nearest door in and out');
  const q = build('wc', 0, 18, 9, 3, 3); hang('door', 17.8, 10.5); assert.equal(L.doorsOf(q).length, 1); const W = L.ci(0, 19, 10), way = path(N, W); assert.ok(way.some(inR), 'only through the class'); assert.ok(L.linked(q)); assert.ok(path(W, S).some(inR));
  const enter = way.findIndex(inR), inside = way.filter(inR).length; assert.ok(way.slice(enter, enter + inside).every(inR), 'in and out once');
});
test('a teacher cannot be in two classes at once; days pay money', () => {
  school({ all: true }); const mk = x => L.openClass(makeRoom('class', 0, x, 6, 5, 5), 1);
  const a = mk(8), b = mk(14); staff(4);
  autoPlan(a); autoPlan(b);
  for (let i = 0; i < 6; i++) if (a.plan[i].t) assert.notEqual(a.plan[i].t, b.plan[i].t);
  const m = L.s.money; for (let i = 0; i < 6; i++) L.endDay(); assert.ok(L.s.money > m); assert.ok(L.avgStars() >= 4);
  L.fire(a.plan[0].t); assert.equal(a.plan[0], null);
});

/* ---------- a player who only uses what the game offers ---------- */
const build = (...a) => { const { id } = ok(L.addRoom(...a)); return L.s.rooms.find(r => r.id === id); };
const noCoins = r => /^Мало монет|^Оставь монеты/.test(r.msg);
let came = {}; // { opening: the day it came }
const look = () => { for (let o; (o = L.open());) { assert.ok(!(o.id in came)); came[o.id] = L.s.day; } };
const evening = () => { L.endDay(); look(); };
// Does it, waiting for coins day by day. false: not possible here, whatever the money.
function buy(f) {
  for (let d = 0; d < 60; d++) { const r = f(); if (r.ok) return r; if (!noCoins(r)) return false; evening(); }
  assert.fail('waited 60 days for coins, opened ' + L.s.opened);
}
const firstFloor = () => village ? buy(() => L.addFloor(0, 16, 8, 10, 8)) : buy(() => L.addFloor(0, 8, 6, 20, 13)), entrance = () => wallAll(0) && walled().some(b => doorIn(b));
const wallAll = f => { if (!f && !L.cells(0)) firstFloor();
  const raise = b => { while (!L.wallsDone(f, b)) { const e = L.missingWalls(f, b)[0]; if (!buy(() => L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2))) return false; } return true; };
  // Every house, the cheapest first; one that is finished will do.
  const n = L.buildings().filter(b => L.cells(f, b)).sort((a, b) => L.missingWalls(f, a).length - L.missingWalls(f, b).length).map(b => b.n).map(raise); return n.includes(true); };
const doorIn = b => !!b.doors.length || L.perimeter(0, b).some(e => buy(() => L.addDoor(e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)));
const walled = () => L.buildings().filter(b => L.wallsDone(0, b));
let village = false; // the robot builds ten small houses instead of a tall one
function newHouse() {
  for (const [w, h] of [[8, 7], [6, 6], [5, 5]]) for (let z = 1; z + h <= 26; z += 1) for (let x = 1; x + w <= 43; x += 1) {
    const n = L.buildings().length, p = L.floorPlan(0, x, z, w, h); if (!p.ok && !noCoins(p) || p.list.length < w * h || !buy(() => L.addFloor(0, x, z, w, h))) continue; if (L.buildings().length <= n) { L.undo(); continue; }
    wallAll(0); return doorIn(L.buildingAt(x, z));
  }
  return false;
}
function grow() { // more floor: beside the school, else upstairs
  if (village && L.buildings().length && newHouse()) return true;
  for (let f = 0; f < L.MAXF; f++) {
    if (f && !L.s.floors[f]) { if (!L.canFloor(f)) return false; L.openFloor(f); }
    for (const [w, h] of [[8, 7], [5, 5]]) for (let z = 1; z + h <= 26; z += 2) for (let x = 1; x + w <= 43; x += 2) {
      const p = L.floorPlan(f, x, z, w, h);
      if ((p.ok || noCoins(p)) && p.list.length >= w * h * .7 && buy(() => L.addFloor(f, x, z, w, h))) return wallAll(f);
    }
  }
  return false;
}
function room(t) {
  if (!L.cells(0)) firstFloor(); wallAll(0); if (!walled().some(b => b.doors.length)) entrance();
  const [a, b] = ROOMS[t].min, street = L.ci(0, 0, 31), way = (f, x, z, w, h) => { for (let i = 0; i < w; i++) for (const [p, q] of [[x + i, z - 1], [x + i, z + h]]) if (L.isFloor(f, p, q) && !L.roomAt(f, p, q) && !L.thingAt(f, p, q) && L.nextCell(street, L.ci(f, p, q)) >= 0) return true; return false; };
  for (let n = 0; n < 12; n++) {
    let doorless = false;
    for (let f = 0; f < L.s.floors.length; f++) {
      if (!wallAll(f)) return false;
      const sizes = t === 'class' ? [[5, 6], [5, 5], [a, b]] : [[a, b], [b, a]];
      for (const [w, h] of sizes) for (let z = 1; z < 26; z++) for (let x = 1; x < 43; x++) {
        if (!L.isFloor(f, x, z)) continue;
        const p = L.roomPlan(t, f, x, z, w, h); if (/сюда дверь/.test(p.msg)) doorless = true; if (!p.ok && !noCoins(p) || p.grow) continue; if (!way(f, x, z, w, h) && t !== 'stairs') { doorless = true; continue; }
        const r = buy(() => L.addRoom(t, f, x, z, w, h)); if (!r) continue;
        return L.s.rooms.find(q => q.id === r.id);
      }
      if (t === 'stairs') break;
    }
    if (doorless && L.perimeter(0).some(e => L.nextCell(L.ci(0, 0, 31), L.ci(0, e.x, e.z)) < 0 && buy(() => L.addDoor(e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)))) continue;
    if (!grow()) return false;
  }
  return false;
}
const fill = r => { for (let i = 0; i < 40 && !(L.furnished(r) && L.linked(r)); i++) { giveDoor(r); furnish(r); if (!L.furnished(r)) evening(); else if (!L.furnished(r) || !L.linked(r)) return false; } giveWindows(r); return L.furnished(r) && L.linked(r); };
const have = t => { if (L.ready(t)) return true; const all = L.s.rooms.filter(q => q.type === t && !L.classOf(q)); for (const r of all) { if (fill(r)) return true; for (const i of L.itemsIn(r)) L.erase(i.f, i.x, i.z); if (fill(r)) return true; } const r = room(t); return !!r && fill(r); };
function out(t) { for (let z = 0; z < 30; z++) for (let x = 43; x >= 0; x--) { const p = L.outPlan(t, x, z); if ((p.ok || noCoins(p)) && buy(() => L.addOut(t, x, z))) return true; } return false; }
const plans = () => { while (L.s.teachers.length < L.s.classes.length + 3 && L.s.cands.length) L.hire(L.s.cands[0].id); for (const c of [...L.s.classes].sort((a, b) => b.grade - a.grade)) c.plan = Array(6).fill(null); for (const c of L.s.classes) autoPlan(c); };
function open(g) {
  let r = L.s.rooms.find(q => q.type === 'class' && !L.classOf(q) && fill(q)); if (!r) { r = room('class'); if (!r || !fill(r)) return false; }
  const grade = g || L.grades().find(q => L.nextLetter(q)); assert.ok(L.openClass(r, grade)); plans(); return true;
}
// The same with the children who really wait: a room, then accept; a day goes by when nobody is there.
function invite(g) {
  for (let i = 0; i < 12; i++) {
    const tabs = L.kidTabs().filter(t => g ? t.grade === g : t.grade > 0).filter(t => L.waiting(t.grade).length), wait = t => -L.waiting(t.grade).length;
    const t = tabs.find(t => t.cls && !g && L.places(L.s.classes.find(c => c.id === t.cls)).free) || tabs.filter(t => t.room).sort((a, b) => wait(a) - wait(b))[0]; if (t) { ok(L.acceptAll(t)); plans(); return true; }
    if (!L.s.rooms.some(q => q.type === 'class' && !L.classOf(q) && fill(q))) { const r = room('class'); if (!r || !fill(r)) return false; } else evening();
  }
  return false;
}
// What a school needs of what is open, as the evening tells it.
const repair = () => {
  L.s.litter = []; if (L.unlocked('cleaner') && L.canHireWorker('cleaner')) L.hireWorker('cleaner'); if (L.unlocked('obin') && !L.outs(o => o.t === 'obin')) out('obin'); for (const b of L.broken()) L.fixed(b.id);
  if (L.unlocked('wc')) have('wc'); if (L.unlocked('canteen')) { L.outs(o => o.t === 'truck') || out('truck'); have('canteen') && have('dish'); if (!L.kitchen()) L.hireWorker('washer'); }
};
const comfort = () => { L.s.food = L.s.money > 1000 ? 'pizza' : 'soup'; if (L.outs(o => OUT[o.t].play) < 4) out('swing'); for (let i = 0; i < 4; i++) out('flowers'); };
// One day of a calm player: what the school needs, at most one new class, the plan, the day.
function oneDay() {
  look(); repair(); const o = L.nextOpening(); if (!L.s.classes.length || o && /класс|детей/.test(o.text)) invite(L.s.classes.length ? 0 : 1); else if (o && /звёзд/.test(o.text)) comfort(); look(); plans(); evening();
}
const begin = opts => { came = {}; L.load(L.newState(opts)); };
// Until everything is open.
function play(limit = 60) { while (L.nextOpening()) { oneDay(); legal(); assert.ok(L.s.day < limit, 'too slow: ' + JSON.stringify([L.s.day, L.s.money, L.nextOpening()])); } return came; }
function upper(f) { // a storey of 21 cells or more, round the stairs; the storeys below must carry it
  if (!L.s.stairs && !room('stairs') || !wallAll(f - 1)) return false; L.openFloor(f); const { x, z } = L.s.stairs, x0 = Math.max(1, Math.min(x - 3, 34)), z0 = Math.max(1, Math.min(z - 1, 18));
  if (L.cells(f) < 21) for (let g = 0; g <= f; g++) {
    const p = L.floorPlan(g, x0, z0, 9, 8); if (p.ok || noCoins(p)) { buy(() => L.addFloor(g, x0, z0, 9, 8)); if (!wallAll(g)) return false; }
  }
  // In front of the stairs only: behind them nobody could walk. When the entrance is in the way, it moves.
  const front = () => { for (let g = 0; g <= f; g++) for (const a of [-1, -4, 0, -6]) for (const h of [2, 6]) { buy(() => L.addFloor(g, x + a, z + 3, a < -3 ? 7 : 5, h)); if (!wallAll(g)) return; } }; if (L.cells(f) < 21) front();
  if (L.cells(f) < 21) for (const e of L.perimeter(0).filter(e => Math.hypot(e.x - x, e.z - z) > 8).slice(0, 40)) if (L.s.doors[0] && L.moveThing(L.s.doors[0].id, 0, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2).ok) { front(); break; }
  for (let n = 0; n < 9 && L.cells(f) < 21; n++) for (let g = 1; g <= f; g++) for (let z = 1; z < 26; z += 3) for (let x = 1; x < 43; x += 3) if (L.floorPlan(g, x, z, 7, 5).list.length) buy(() => L.addFloor(g, x, z, 7, 5));
  for (let g = 1; g < f; g++) wallAll(g);
  return L.cells(f) > 20 && wallAll(f);
}
// Takes down everything that may be taken down, top floor first. Every coin comes back.
function clean() {
  for (const o of [...L.s.out]) L.erase(0, o.x, o.z); for (const k in L.s.paths) L.erase(0, ...k.split(',').map(Number));
  for (const i of [...L.s.items]) { const r = L.roomAt(i.f, i.x, i.z); if (!r || !L.classOf(r)) L.erase(i.f, i.x, i.z); }
  for (const r of [...L.s.rooms]) if (!L.classOf(r)) L.erase(r.f, ...Object.keys(r.cells)[0].split(',').map(Number));
  for (let n = 0; n < 5; n++) for (let f = 4; f >= 0; f--) for (const k of Object.keys(L.s.floors[f]?.cells || {})) { const [x, z] = k.split(',').map(Number); if (L.cells(f) > 60 && !L.roomAt(f, x, z) && L.erasePlan(f, x, z).gone?.length === 1) L.erase(f, x, z); }
}
const legal = () => { assert.ok(Number.isInteger(L.s.money) && L.s.money >= 0, 'coins ' + L.s.money); const seen = new Set();
  for (const r of L.s.rooms) { const c = Object.keys(r.cells).map(k => k.split(',').map(Number)); assert.ok(c.length); for (const [x, z] of c) { assert.equal(L.roomAt(r.f, x, z), r); assert.ok(L.isFloor(r.f, x, z)); assert.ok(x >= r.x && z >= r.z && x < r.x + r.w && z < r.z + r.h); } }
  for (const i of [...L.s.items, ...L.s.out]) { const [w, d] = L.dims(i.t, i.rot); for (let x = i.x; x < i.x + w; x++) for (let z = i.z; z < i.z + d; z++) { const k = [i.f ?? 0, x, z].join(); assert.ok(!seen.has(k), 'two things in one place'); seen.add(k); assert.equal(L.isFloor(i.f ?? 0, x, z), !!ITEMS[i.t] && L.s.items.includes(i)); } }
  for (const w of L.s.wall) for (const p of L.wallPieces(w)) { assert.ok(L.hasWall(w.f, p.x, p.z, p.dx, p.dz), w.t + ' without a wall'); const k = 'w' + [w.f, p.x, p.z, p.dx, p.dz].join(); assert.ok(!seen.has(k), 'two things on one wall'); seen.add(k); }
  for (const c of L.s.classes) { assert.ok(L.s.rooms.some(r => r.id === c.room), 'class without a room'); assert.ok(c.kids.length <= L.CLASS_MAX); } assert.equal(new Set(L.s.classes.map(L.className)).size, L.s.classes.length, 'two classes of one name');
  const all = [...L.s.queue, ...L.s.classes.flatMap(c => c.kids)]; assert.equal(new Set(all.map(k => k.id)).size, all.length, 'a child in two places'); for (const k of all) assert.ok(k.id && k.name && k.look && LIKES.includes(k.like)); };

const everyKey = () => [...Object.keys({ ...ROOMS, ...ITEMS, ...OUT, ...WORKERS }).filter(k => !FESTIVE[k]), ...[2, 3, 4, 5, 6, 7, 8, 9].map(g => 'g' + g)];
for (const money of [5000, 20000, 100000]) for (const litter of ['grow', 'none', 'lots']) test(`the whole game with ${money} coins, litter ${litter}`, () => {
  begin({ money, litter }); play(); assert.deepEqual(Object.keys(came).sort(), OPENINGS.map(o => o.id).sort()); assert.deepEqual(everyKey().filter(k => !L.unlocked(k)), []); assert.equal(L.open(), null);
  assert.ok(came.first === 1 && came.day === 2 && came.two < 4, 'a slow beginning'); assert.ok(came.winter < 17, 'a slow end: day ' + came.winter); console.log(money, litter, Object.entries(came).map(e => e.join(' ')).join(', '), '| coins', L.s.money);
});
test('a village and a tower can be the whole game too', () => {
  const real = Math.random; try { for (const small of [true, false]) for (const seed of [1, 2, 3]) {
    Math.random = seeded(seed); village = small; begin(); play(); if (!small) { L.s.money = 1e6; assert.ok([1, 2, 3, 4].every(upper)); } parts(); legal(); console.log(small ? 'village:' : 'tower:', L.buildings().map(b => b.cells.length + 'x' + b.height).join(' '), 'all open on day', came.winter);
    assert.equal(L.s.stairs === null, small); assert.ok(small ? L.buildings().length > 4 && L.s.floors.length === 1 : L.buildings().length === 1 && L.s.floors.length === 5);
  } } finally { Math.random = real; village = false; }
});
test('clumsy play: silly things at every step, and still a way on', () => {
  const real = Math.random; let helped = 0;
  try { for (let seed = 1; seed <= 10; seed++) {
    const rnd = Math.random = seeded(seed), R = n => Math.floor(rnd() * n); begin({ litter: ['none', 'grow', 'lots'][seed % 3], breaks: seed % 4 > 0 });
    while (L.nextOpening()) {
      for (let n = R(25); n > 0; n--) { // only things that are unlocked, like in the interface
        const f = R(L.s.floors.length), x = R(44), z = R(30), can = o => Object.keys(o).filter(L.unlocked), one = a => a[R(a.length)], k = R(14), c = L.s.classes[R(L.s.classes.length || 1)];
        if (k < 1) L.addFloor(f, x, z, 1 + R(14), 1 + R(10));
        else if (k < 2 && L.unlocked('wall')) L.addWall(f, x, z); else if (k < 3 && L.unlocked('door')) L.addDoor(x, z);
        else if (k < 5 && can(ROOMS).length) L.addRoom(one(can(ROOMS)), f, x, z, 2 + R(6), 2 + R(6));
        else if (k < 6 && can(ITEMS).length) { const r = one(L.s.rooms), t = one(can(ITEMS)); r ? L.addItem(t, r.f, r.x + R(r.w), r.z + R(r.h), rnd() < .5 ? R(4) : undefined) : L.addItem(t, f, x, z); }
        else if (k < 8 && can(OUT).length) for (let i = 0; i < 6; i++) L.addOut(one(can(OUT)), R(44), R(30), R(4));
        else if (k < 9) { const w = rnd() < .4 && one(L.s.wall); if (rnd() < .3) { const w2 = one(L.s.wall), d = one(L.s.doors); rnd() < .5 ? L.eraseMany(f, [[x, z, rnd() < .5 && w2 ? w2.id : undefined], [x + R(5) - 2, z + R(5) - 2]]) : d && L.moveThing(d.id, 0, R(44) + .5, R(30) + .5); } else w ? L.erase(w.f, w.x, w.z, w.id) : L.erase(f, x, z); if (rnd() < .5) { L.undo(); } else if (rnd() < .3 && L.s.rooms.length) { const r = one(L.s.rooms); L.shrinkRoom(r.id, r.x + R(r.w), r.z + R(r.h), 1 + R(3), 1 + R(3)); } } else if (k < 10) L.undo();
        else if (k < 11 && L.unlocked('c:people')) { for (let i = R(6); i > 0 && L.s.cands.length; i--) L.hire(L.s.cands[0].id); if (can(WORKERS).length) L.hireWorker(one(can(WORKERS))); }
        else if (k < 12 && L.s.teachers.length) L.fire(one(L.s.teachers).id);
        else if (k < 13 && L.unlocked('day')) { if (c) c.plan = Array(6).fill(null); L.s.litter = Array(R(20)).fill({}); const m = L.s.money; L.endDay(); assert.ok(L.s.money >= m + L.DAY_MIN); }
        else { if (L.rollEvent(rnd)) L.answerEvent(R(2)); if (c && rnd() < .2) L.closeClass(c); else if (rnd() < .5) { const t = one(L.kidTabs()), q = one(L.s.queue); if (t && q) rnd() < .5 ? L.acceptAll(t) : L.accept(q.id, t); } else if (c?.kids.length) L.sendBack(one(c.kids).id); if (rnd() < .3 && L.s.rooms.length) L.resizeRoom(one(L.s.rooms).id, { n: R(5) - 2, e: R(5) - 2, s: R(5) - 2, w: R(5) - 2 }); }
        legal();
      }
      const { id } = L.nextOpening(); for (let d = 0; L.nextOpening()?.id === id; d++) { assert.ok(d < 40, 'stuck at ' + JSON.stringify(L.nextOpening()) + ', coins ' + L.s.money); if (d === 15) { clean(); helped++; } oneDay(); legal(); }
    }
  } } finally { Math.random = real; }
  console.log('clumsy: 10 stories done, had to take things down', helped, 'times');
});
test('all coins gone on trees, no teachers, no lunch: the days still pay', () => {
  begin(); oneDay();
  for (const t of [...L.s.teachers]) L.fire(t.id); for (let x = 0; x < 44; x++) for (let z = 0; z < 30; z++) L.addOut('tree', x, z);
  L.s.money = 0; for (let d = 0; d < 5; d++) L.endDay(); assert.ok(L.s.money >= 1000); for (const o of [...L.s.out]) if (o.t === 'tree') L.erase(0, o.x, o.z); play();
});
test('before the first class the coins for it cannot be wasted', () => {
  begin(); let msg = ''; for (let i = 0; i < 9 && !msg; i++) msg = L.addFloor(0, 1 + i * 4, 1, 4, 25).msg || ''; assert.match(msg, /^Оставь монеты/);
  invite(1); look(); assert.ok(came.first); assert.equal(L.s.day, 1);
});
test('surprises: rare, always a free answer, survive saving', () => {
  school({ all: true }); assert.equal(L.rollEvent(() => 0), null); have('class'); open(1); L.s.day = 21; L.load(copyOf(L.s)); // winter, after the guests: snow may fall
  for (const e of EVENTS) { assert.equal(e.choices.length, 2); assert.ok(e.choices.some(c => !(c.money < 0)), e.id); }
  const seen = new Set(); for (let i = 0; i < 5; i++) { const e = L.rollEvent(() => 0); assert.ok(e); seen.add(e.id); L.load(JSON.parse(JSON.stringify(L.s))); assert.deepEqual(L.rollEvent(), e);
    assert.ok(L.answerEvent(1).ok || L.answerEvent(0).ok); assert.equal(L.rollEvent(() => 0), null); L.s.ev.day -= 3; } assert.equal(seen.size, 5); assert.ok(seen.has('snow') && !seen.has('lucia'));
  L.s.money = 0; L.s.ev.now = 'window'; assert.ok(!L.answerEvent(0).ok); assert.ok(L.answerEvent(1).ok);
});
test('moving is free, keeps the rules, can be undone', () => {
  school({ all: true }); have('class'); const d = L.s.items.find(i => i.t === 'desk'), b = L.s.items.find(i => i.t === 'board'), m = L.s.money, was = [d.x, d.z], r = L.roomAt(0, d.x, d.z);
  assert.ok(!L.moveThing(d.id, 0, b.x, b.z).ok); assert.ok(L.movePlan(b.id, 0, b.x, b.z).ok, 'back to its own place'); assert.deepEqual([d.x, d.z], was); assert.ok(L.thingAt(0, ...was));
  let to; for (let z = r.z + r.h - 1; z >= r.z; z--) for (let x = r.x; x < r.x + r.w; x++) if (!to && L.movePlan(d.id, 0, x, z).ok && (x !== d.x || z !== d.z)) to = [x, z];
  ok(L.moveThing(d.id, 0, ...to)); assert.equal(L.s.money, m); assert.equal(L.thingAt(0, ...to).id, d.id); assert.equal(L.thingAt(0, ...was), null); L.undo(); assert.equal(L.thingAt(0, ...was).id, d.id);
  L.s.money = 1000; ok(L.addOut('swing', 33, 5)); L.s.money = 0; const o = L.s.out[0]; ok(L.moveThing(o.id, 0, 34, 5)); assert.equal(L.s.money, 0); assert.ok(!L.moveThing(o.id, 0, 10, 8).ok);
});
test('advice names the worst thing first and never asks for the impossible', () => {
  school({ all: true, litter: 'none' }); have('class'); open(1); L.s.cands = []; for (let i = 0; i < 3; i++) open(1); for (const t of L.s.teachers.slice(3)) L.fire(t.id); L.s.cands = [];
  const re = () => { for (const c of L.s.classes) c.plan = Array(6).fill(null); let q; for (const c of L.s.classes) q = autoPlan(c); return q; }; const last = re(); assert.ok(!last.ok && last.need >= 1);
  assert.equal(L.advice()[0].text, 'Завтра придут новые учителя'); L.endDay(); assert.match(L.advice()[0].text, /^Найми ещё/);
  for (let i = 0; i < 30 && L.advice()[0]?.key === 'teachers'; i++) { while (L.s.cands.length && L.advice()[0]?.key === 'teachers') { L.hire(L.s.cands[0].id); re(); } if (L.advice()[0]?.key === 'teachers') L.endDay(); }
  for (const c of L.s.classes) assert.ok(c.plan.filter(p => p?.k === 'lesson').length >= 3, 'what advice asks for is enough'); assert.ok(L.s.teachers.length <= 6);
  const c = L.s.classes[0]; c.plan = Array(6).fill({ k: 'play' }); assert.equal(L.advice()[0].cls, c.id); assert.ok(L.mood(c).list.some(e => e.text === 'Не было уроков'));
  const r = L.s.rooms.find(q => q.id === c.room), d = L.wallIn(r).find(w => w.t === 'door'); ok(L.erase(d.f, d.x, d.z, d.id)); assert.equal(L.advice()[0].key, 'door'); assert.equal(L.advice()[0].room, r.id); assert.equal(L.ready('class'), 3);
});
test('lunches are spread; a crowded canteen is named', () => {
  school({ all: true }); have('canteen'); for (let i = 0; i < 4; i++) open(); const { have: h, need } = L.seats(); assert.ok(need <= Math.max(h, 16), need + ' in ' + h);
  for (const c of L.s.classes) c.plan[4] = { k: 'lunch' }; assert.ok(L.seats().need > L.seats().have); assert.ok(L.advice().some(a => a.key === 'crowded')); assert.ok(L.mood(L.s.classes[0]).list.some(e => e.text === 'В столовой тесно'));
});
test('hiring: three at the start, no shuffle, new ones in the morning, at most four', () => {
  for (let n = 0; n < 50; n++) { L.load(L.newState()); assert.equal(new Set(L.s.cands.map(t => t.subj)).size, 3); }
  const c = L.s.cands.map(t => t.id); L.hire(c[1]); assert.deepEqual(L.s.cands.map(t => t.id), [c[0], c[2]]); L.hire(c[0]); L.hire(c[2]); assert.equal(L.s.cands.length, 0); assert.ok(!L.hire(c[0]).ok);
  for (let i = 0; i < 9; i++) { const was = L.s.cands.map(t => t.id); L.endDay(); const now = L.s.cands.map(t => t.id), fresh = now.filter(i => !was.includes(i)).length; assert.ok(now.length <= 4 && fresh >= 1 && fresh <= 2); }
  L.load(L.newState()); for (const t of [...L.s.cands]) { L.hire(t.id); L.fire(t.id); } L.endDay(); assert.ok(L.s.cands.length, 'somebody new in the morning');
  assert.equal(L.hireWorker('rektor').msg, 'Сначала кабинет'); assert.equal(L.s.workers.length, 0);
});
test('rooms of any shape: grow, shrink, stand side by side', () => {
  school({ all: true }); const r = roomBy(L.addRoom('class', 0, 9, 7, 4, 4)); assert.equal(r.door, null); assert.ok(!L.linked(r)); assert.equal(L.openClass(r, 1), null);
  const side = L.roomPlan('class', 0, 13, 7, 4, 4); assert.ok(side.ok && !side.grow, 'a class beside a class'); let p = L.roomPlan('class', 0, 11, 9, 4, 3); assert.equal(p.grow, r.id); assert.equal(p.list.length, 8); assert.equal(p.cost, 64);
  ok(L.addRoom('class', 0, 11, 9, 4, 3)); assert.equal(L.s.rooms.length, 1); assert.deepEqual([r.x, r.z], [9, 7]); const q = L.s.rooms[0]; assert.deepEqual([q.w, q.h], [6, 5]); assert.ok(!L.inRoom(q, 14, 7) && L.inRoom(q, 14, 11)); assert.equal(L.roomPlan('class', 0, 15, 11, 1, 1).grow, r.id, 'a small piece beside');
  ok({ ok: giveDoor(q) }); ok(furnish(q)); const c = L.openClass(q, 1); assert.ok(c); const m = L.s.money;
  const free = Object.keys(q.cells).map(k => k.split(',').map(Number)).find(([x, z]) => L.shrinkPlan(q.id, x, z, 1, 1).ok); if (free) { ok(L.shrinkRoom(q.id, ...free, 1, 1)); assert.equal(L.s.money, m + 8); L.undo(); assert.equal(L.s.money, m); }
  assert.equal(L.shrinkPlan(q.id, 9, 7, 6, 5).msg, 'Нужно место 4 на 4'); assert.ok(L.s.classes.includes(c)); legal();
  const d = L.s.wall.find(w => w.t === 'door'); assert.equal(L.doorsOf(L.s.rooms[0]).length, 1); L.erase(0, d.x, d.z, d.id); assert.equal(L.s.rooms[0].door, null);
});
test('things turn, find their wall, hang on both sides of a wall', () => {
  school({ all: true }); const r = roomBy(L.addRoom('class', 0, 12, 9, 6, 6)); assert.deepEqual([L.itemPlan('board', 0, 14, 9).rot, L.itemPlan('board', 0, 12, 12).rot, L.itemPlan('board', 0, 14, 14).rot, L.itemPlan('board', 0, 16, 11).rot], [0, 1, 2, 3]);
  const b = L.itemPlan('board', 0, 14, 11, false, 1); assert.ok(b.ok); assert.deepEqual([b.x, b.rot], [12, 1]); ok(L.addItem('board', 0, 14, 11, 1)); assert.equal(L.thingAt(0, 12, b.z + 1)?.t, 'board'); assert.match(L.itemPlan('board', 0, 14, 9).msg, /^Тут уже есть/);
  ok(L.addItem('desk', 0, 14, 12, 2)); const d = L.s.items.at(-1); assert.equal(d.rot, 2); ok(L.moveThing(d.id, 0, 15, 12)); assert.equal(L.s.items.at(-1).rot, 2, 'keeps its turn'); ok(L.moveThing(d.id, 0, 15, 12, 3)); assert.equal(L.s.items.at(-1).rot, 3);
  assert.equal(L.wallThingPlan('poster', 0, 12.4, b.z + .5).msg, 'Стена занята', 'behind the board'); ok(L.addWallThing('poster', 0, 14.5, 9.2)); assert.equal(L.s.wall.at(-1).dz, -1); ok(L.addWallThing('poster', 0, 14.5, 8.8)); assert.equal(L.s.wall.at(-1).dz, 1, 'the corridor side'); assert.ok(!L.addWallThing('poster', 0, 14.5, 9.2).ok); assert.equal(L.wallThingPlan('door', 0, 14.5, 9.2).msg, 'Стена занята');
  ok(L.addWallThing('door', 0, 13.5, 14.8)); assert.ok(L.linked(r)); assert.equal(L.itemPlan('desk', 0, 13, 14).msg, 'Не загораживай дверь'); const w = L.wallThingAt(0, 14.5, 9.2); ok(L.moveThing(w.id, 0, 16.5, 9.2)); assert.equal(L.wallThingAt(0, 16.5, 9.2).id, w.id); L.undo(); assert.equal(L.wallThingAt(0, 14.5, 9.2).id, w.id);
  assert.ok(!L.addWallThing('window', 0, 14.5, 12).ok, 'no outer wall here'); ok(L.addWallThing('window', 0, 20.5, 6.3)); const m = L.s.money; ok(L.erase(0, 0, 0, w.id)); assert.equal(L.s.money, m + ITEMS.poster.cost);
  ok(L.addRoom('class', 0, 12, 7, 6, 3)); assert.ok(!L.s.wall.some(e => e.t === 'poster'), 'no wall, no poster'); legal(); ok(L.addOut('swing', 33, 5, 1)); assert.deepEqual(L.dims('swing', 1), [2, 3]); legal();
});
test('taking the bridge away makes two houses, nothing is lost', () => {
  L.load(L.newState({ all: true })); ok(L.addFloor(0, 4, 5, 14, 12)); ok(L.addFloor(0, 18, 10, 1, 1)); ok(L.addFloor(0, 19, 5, 9, 12)); walls(0); ok(L.addDoor(10.5, 17)); staff(3);
  const a = makeRoom('class', 0, 20, 5, 5, 6), c = L.openClass(a, 1); autoPlan(c);
  assert.equal(L.buildings().length, 1); assert.equal(L.erasePlan(0, 18, 10).msg, 'Сотри хотя бы 2 клетки', 'houses stand two cells apart');
  L.load(L.newState({ all: true })); ok(L.addFloor(0, 4, 5, 12, 12)); ok(L.addFloor(0, 16, 10, 3, 1)); ok(L.addFloor(0, 19, 5, 9, 12)); walls(0); ok(L.addDoor(10.5, 17)); staff(3);
  const r = makeRoom('class', 0, 20, 5, 5, 6), k = L.openClass(r, 1), was = JSON.stringify([L.s.floors, L.s.rooms, L.s.items]), v = L.version; assert.equal(L.eraseManyPlan(0, [[16, 10], [18, 10]], 'floor').msg, 'Сначала сделай второй вход'); assert.equal(L.version, v);
  ok(L.addDoor(23.5, 17)); const m2 = L.s.money, p = L.eraseManyPlan(0, [[16, 10], [18, 10]], 'floor'); ok(p); assert.equal(p.gone.length, 3); assert.deepEqual([p.rooms, p.classes], [[], []]);
  ok(L.eraseMany(0, [[16, 10], [18, 10]], 'floor')); assert.equal(L.buildings().length, 2); assert.equal(L.s.classes[0], k); assert.ok(L.linked(r)); assert.ok(L.buildings().every(b => L.wallsDone(0, b)), 'both walls close by themselves'); assert.equal(L.s.money, m2 - p.cost); legal();
  assert.ok(L.undo()); assert.equal(L.buildings().length, 1); assert.equal(JSON.stringify([L.s.floors, L.s.rooms, L.s.items]), was); legal();
});
test('a building that parts keeps its storeys and stairs', () => {
  L.load(L.newState({ all: true })); ok(L.addFloor(0, 4, 5, 13, 10)); ok(L.addFloor(0, 17, 8, 2, 1)); ok(L.addFloor(0, 19, 5, 8, 10)); walls(0); ok(L.addDoor(10.5, 15)); ok(L.addRoom('stairs', 0, 20, 5)); L.openFloor(1); ok(L.addFloor(1, 19, 5, 8, 10)); walls(1); makeRoom('class', 1, 22, 5, 4, 4); ok(L.addDoor(24.5, 15));
  const p = L.eraseManyPlan(0, [[17, 8], [18, 8]], 'floor'); assert.deepEqual([p.gone.length, p.rooms.length], [2, 0]); ok(L.eraseMany(0, [[17, 8], [18, 8]], 'floor')); assert.deepEqual(L.buildings().map(b => [b.height, b.stairs.length]).sort(), [[1, 0], [2, 1]]); assert.ok(L.s.rooms.every(L.linked)); legal(); L.undo(); assert.equal(L.buildings().length, 1); assert.equal(L.s.floors.length, 2); legal();
});
const state = () => JSON.stringify([L.s.money, L.s.floors, L.s.doors, L.s.rooms, L.s.items, L.s.wall, L.s.out, L.s.paths, L.s.classes.map(c => c.id)]);
test('the entrance moves like a thing on the wall', () => {
  school({ all: true }); const d = L.s.doors[0], was = state(), v = L.version; assert.ok(d.id); assert.equal(L.entranceAt(18.5, 19).id, d.id); assert.equal(L.entranceAt(10, 10), null);
  const p = L.movePlan(d.id, 0, 12.4, 19.2); ok(p); assert.deepEqual([p.t, p.x, p.z, p.dz, p.cost, p.e.x], ['door', 12, 18, 1, 0, 12]); assert.equal(L.version, v, 'looking changes nothing'); assert.equal(state(), was);
  ok(L.moveThing(d.id, 0, 12.4, 19.2)); assert.equal(L.s.doors.length, 1); assert.equal(L.s.doors[0].x, 12); assert.ok(L.nextCell(L.ci(0, 0, 31), L.ci(0, 12, 18)) >= 0); L.undo(); assert.equal(state(), was);
  assert.ok(L.movePlan(d.id, 0, 18.5, 19).ok, 'its own place'); assert.ok(!L.movePlan(d.id, 1, 18.5, 19).ok); ok(L.addWallThing('window', 0, 12.5, 18.8)); assert.equal(L.movePlan(d.id, 0, 12.5, 19).msg, 'Стена занята');
  ok(L.erase(0, 18, 18, d.id)); L.undo(); makeRoom('class', 0, 9, 7, 5, 5); assert.equal(L.erasePlan(0, 18, 18, d.id).msg, 'Нужен один вход'); assert.equal(L.erase(0, 18, 18).msg, 'Нужен один вход'); ok(L.addDoor(24.5, 19)); ok(L.erase(0, 18, 18, d.id)); assert.equal(L.s.doors.length, 1);
});
test('the entrance stays where the rooms need it', () => { // two corridors with a wall of rooms between them
  school({ all: true }); ok(L.addDoor(18.5, 6)); ok(L.addRoom('work', 0, 8, 10, 10, 4)); const r = roomBy(L.addRoom('class', 0, 9, 14, 4, 4)); ok(L.addWallThing('door', 0, 10.5, 17.8)); assert.ok(L.linked(r)); ok(L.addRoom('gym', 0, 18, 10, 10, 6));
  const south = L.s.doors[0], p = L.movePlan(south.id, 0, 12.5, 6); assert.equal(p.msg, 'Комнатам нужен этот вход'); assert.equal(L.erasePlan(0, 18, 18, south.id).msg, 'Комнатам нужен этот вход'); ok(L.erase(0, 18, 6));
});
test('rubbing: the first thing touched decides, one undo for the stroke', () => {
  school({ all: true }); const r = makeRoom('class', 0, 9, 7, 6, 5, 0), hang = (t, x, z) => ok(L.addWallThing(t, 0, x, z)).id, w = [9, 11, 13].map(x => hang('window', x + .5, 18.8)), po = hang('poster', 12.5, 18.8);
  const many = (cells, what) => { const was = state(), v = L.version, p = L.eraseManyPlan(0, cells, what); assert.equal(L.version, v); const m = L.s.money, q = ok(L.eraseMany(0, cells, what)); assert.equal(L.s.money, m - p.cost); legal(); const now = state(); L.undo(); assert.equal(state(), was, 'one undo'); return p; };
  let p = many([[9, 18, w[0]], [11, 18, w[1]], [12, 18, po], [13, 18, w[2]], [14, 18]]); assert.deepEqual([p.what, p.walls.length], ['wall', 3]);
  p = many([[12, 18, po], [13, 18, w[2]]]); assert.equal(p.walls[0].id, po); assert.equal(p.walls.length, 1);
  p = many([[9, 14], [16, 14]]); assert.deepEqual([p.what, p.gone.length], ['floor', 8], 'jumps are filled'); ok(L.addItem('plant', 0, 12, 14)); p = many([[9, 14], [16, 14]]); assert.ok(!p.gone.some(e => e.x === 12)); assert.equal(p.things.length, 0);
  p = many([[17, 12], [12, 9]]); assert.ok(p.gone.every(e => !L.inRoom(r, e.x, e.z)), 'a stroke on the floor leaves the class'); const n = L.itemsIn(r).length; p = many(Object.keys(r.cells).filter(k => L.thingAt(0, ...k.split(',').map(Number))).map(k => k.split(',').map(Number))); assert.equal(p.what, 'thing'); assert.equal(p.things.length, n);
  for (let x = 10; x < 14; x++) ok(L.addOut('path', x, 22)); p = many([[10, 22], [15, 22]]); assert.deepEqual([p.what, p.paths.length], ['path', 4]); assert.equal(L.eraseManyPlan(0, [[17, 18], [19, 18]], 'floor').gone.some(e => e.x === 18), false, 'the cell of the entrance stays');
  p = L.eraseManyPlan(0, [[8, 13], [27, 13]], 'floor'); if (p.ok) many([[8, 13], [27, 13]], 'floor'); assert.equal(L.eraseManyPlan(0, [[17, 18], [17, 17], [19, 17], [19, 18]], 'floor').msg, 'Оставь проход ко входу');
  const big = roomBy(L.addRoom('gym', 0, 20, 7, 7, 8)); p = many([[20, 7], [20, 14]]); assert.deepEqual([p.what, p.list.length], ['room', 8]); assert.equal(many([[20, 7]]).rooms[0].id, big.id);
});
test('wide things on a wall slide to the nearest gap', () => {
  school({ all: true }); roomBy(L.addRoom('class', 0, 12, 9, 6, 6)); ok(L.addWallThing('door', 0, 13.5, 9.2)); const p = L.wallThingPlan('hatshelf', 0, 14.5, 9.4); assert.ok(p.ok); assert.deepEqual([p.x, p.z, p.dz], [14, 9, -1]); const q = L.wallThingPlan('hatshelf', 0, 13.5, 9.4); assert.ok(q.ok); assert.equal(q.x, 14);
  for (const x of [15.5, 17.5]) ok(L.addWallThing('poster', 0, x, 9.2)); assert.equal(L.wallThingPlan('hatshelf', 0, 14.5, 9.4).msg, 'Стена занята', 'no gap is wide enough'); assert.equal(L.wallThingPlan('poster', 0, 13.5, 9.2).msg, 'Стена занята', 'a narrow one says so');
});
test('undo is still there after a reload', () => {
  school({ all: true }); const r = makeRoom('class', 0, 9, 7, 5, 5); staff(2); const c = L.openClass(r, 1); autoPlan(c); const was = state(); const [x, z] = Object.keys(r.cells).map(k => k.split(',').map(Number)).find(c => !L.thingAt(0, ...c)); ok(L.erase(0, x, z)); assert.equal(L.s.classes.length, 0); const save = JSON.stringify([L.s, L.undoData()]), [a, b] = JSON.parse(save); L.load(a, b); assert.ok(L.canUndo()); L.undo(); assert.equal(state(), was); assert.equal(L.s.classes[0].id, c.id); L.load(JSON.parse(save)[0]); assert.ok(!L.canUndo());
});
test('the evening: what is new, and a true way to the next star', () => {
  const seen = new Set(); for (let seed = 1; seed <= 12; seed++) {
    Math.random = seeded(seed); school({ all: true, litter: 'none' }); staff(2 + seed % 3); const r = makeRoom('class', 0, 9, 7, 5, 5, seed % 2), c = L.openClass(r, 1); if (seed % 4) autoPlan(c);
    let e = L.endDay(); assert.ok(e.news.some(n => n.key === 'class' && n.n === 1) && e.news.some(n => n.key === 'desk')); assert.ok(e.came >= 1); ok(L.addOut('swing', 33, 6)); e = L.endDay(); assert.deepEqual(e.news.map(n => n.key), ['swing']); assert.deepEqual(L.endDay().news, []);
    for (let day = 0, promised = 0; day < 60; day++) {
      const q = L.nextStep(); if (!q) break; seen.add(q.text.split(':')[0]); assert.ok(q.text.split(' ').length <= 5, q.text); assert.equal(q.of, c.id); const val = () => q.kind === 'smart' ? L.stars(c) : L.happyStars(c), goal = () => q.kind === 'smart' ? L.smartTarget(c) + L.mood(c).target * .1 : L.mood(c).target; assert.equal(q.star, val() + 1);
      if (q.soon) { let n = 0; while (val() < q.star && n++ < 9) L.endDay(); assert.ok(val() >= q.star, 'the promised star did not come'); promised++; continue; }
      assert.ok(q.point); const was = goal(), P = c.plan, put = v => { let i = P.findIndex(p => !p || p.k === 'free'); if (i < 0) i = P.findIndex((p, i) => p.k === 'lesson' && P.some((o, j) => j !== i && o?.k === 'lesson' && L.teacherById(o.t).subj === L.teacherById(p.t).subj)); if (i < 0) i = P.findIndex(p => p.k === 'lesson'); P[i] = v; };
      const t = q.text; let did = true; if (q.slot >= 0) { const T = L.s.teachers.find(T => t.endsWith(SUBJ[T.subj].name)); ok(L.setPlan(c, q.slot, T ? { k: 'lesson', t: T.id } : { k: /гр/.test(t) ? 'play' : /бед$|обед/.test(t) ? 'lunch' : 'free' })); } else if (/^Добавь (ещё )?игры/.test(t)) put({ k: 'play' }); else if (/^Добавь обед/.test(t)) put({ k: 'lunch' }); else if (/^Добавь урок/.test(t)) { const T = L.s.teachers.find(T => t.endsWith(SUBJ[T.subj].name)); put({ k: 'lesson', t: T.id }); } else if (/^Найми учителя/.test(t)) { const T = L.s.cands.find(T => t.endsWith(SUBJ[T.subj].name)); L.hire(T.id); assert.match(L.nextStep().text, /./); did = false; }
      else if (/^Повесь окно/.test(t)) giveWindows(L.s.rooms.find(q => q.id === c.room), 1); else if (/^Построй: /.test(t)) { const p = L.spot('out', q.point[1]); ok(L.addOut(q.point[1], p.x, p.z)); } else if (/^Найми директора/.test(t)) ok(L.hireWorker('rektor')); else if (/^Построй кабинет/.test(t)) { makeRoom('rektor', 0, 20, 7, 4, 4); did = false; } else if (/^Поставь отдых/.test(t)) { P[2] = { k: 'free' }; }
      else if (/^Укрась/.test(t)) { for (let i = 0; i < 40; i++) { const e = L.perimeter(0)[i], R = L.s.rooms.find(q => q.id === c.room), k = Object.keys(R.cells)[i % 25].split(',').map(Number); if (i < 25 ? L.addWallThing('poster', 0, k[0] + .5, k[1] + .1).ok : L.addWallThing('poster', 0, e.x + .5 + e.dx * .35, e.z + .5 + e.dz * .35).ok) if (goal() > was) break; } } else did = false;
      if (did) assert.ok(goal() > was, 'no use: ' + t); L.endDay();
    }
  }
  assert.ok(seen.size >= 5, [...seen].join()); console.log('next steps:', [...seen].join(', '));
});
test('an old save keeps its fountain', () => { const v = JSON.parse(fs.readFileSync(new URL('./v1-save.json', import.meta.url), 'utf8')); v.out = v.out.filter(o => o.t !== 'fountain' && !(o.x < 4 && o.z >= 13 && o.z < 18)); v.out.push({ id: v.id++, t: 'fountain', x: 0, z: 14 }); L.load(v); const o = L.s.out.find(o => o.t === 'fountain'); assert.deepEqual([L.dims('fountain'), OUT.fountain.solid, OUT.fountain.cost], [[3, 3], 1, 400]); assert.equal(L.thingAt(0, 1, 15), o); assert.equal(-L.erasePlan(0, 1, 15).cost, 400); legal(); });
test('an old save keeps looking and working as it did', () => {
  L.load(JSON.parse(fs.readFileSync(new URL('./v1-save.json', import.meta.url), 'utf8'))); assert.equal(L.s.v, 2); legal(); for (const r of L.s.rooms) assert.ok(L.linked(r) && L.furnished(r), r.type); assert.ok(L.s.wall.some(w => w.t === 'window'));
  assert.equal(L.s.classes.length, 3); const m = L.s.money; L.endDay(); assert.ok(L.s.money > m); L.load(JSON.parse(JSON.stringify(L.s))); came = {}; play(); assert.ok(came.winter && !came.wc && !came.first);
});
test('refusals say where; the finger finds good places', () => {
  school({ all: true }); const r = build('class', 0, 8, 6, 5, 6);
  for (const [x, z] of [[7, 6], [8, 6], [9, 5], [12, 6]]) assert.ok(L.itemPlan('board', 0, x, z).ok, 'board at ' + [x, z]); assert.equal(L.itemPlan('desk', 0, 25, 17).msg, 'Поставь в класс');
  ok(L.addRoom('kitchen', 0, 16, 7, 3, 4)); assert.equal(L.itemPlan('sink', 0, 25, 17).msg, 'Поставь в большую кухню');
  let q = L.spot('hang', 'door', 0), d = ok(L.addWallThing('door', 0, q.x, q.z)); assert.ok(L.linked(r)); q = L.spot('hang', 'window', 0); assert.ok(q); ok(L.addWallThing('window', 0, q.x, q.z)); assert.equal(L.have(r, 'window'), 1); const b = ok(L.addItem('board', 0, 10, 6)); assert.equal(L.itemPlan('desk', 0, b.x ?? 10, 6).msg, 'Место занято'); assert.ok(d);
  L.s.classes.push({ id: -1, kids: [], plan: [] });
  for (const k in OUT) if (k !== 'path') { const q = SEASONS.findIndex(q => q.id === OUT[k].feast); if (q >= 0) when(q, 9); /* what belongs to a festival has its days */ const p = L.spot('out', k); assert.ok(p && L.outPlan(k, p.x, p.z).ok, k); if (!OUT[k].road) for (let z = p.z + p.h; z < 28; z++) assert.ok(!L.isFloor(0, p.x, z), k + ' is behind the school'); } L.s.classes.pop(); when(0, 2);
  ok(L.addRoom('stairs', 0, 24, 7)); L.openFloor(1); assert.equal(L.floorPlan(1, 12, 15, 1, 1).msg, 'Тяни от лестницы'); const p = L.spot('floor', null, 1); ok(L.addFloor(1, p.x, p.z, p.w, p.h)); assert.equal(L.cells(1), L.cells(0));
});
test('stars are whole, 1 to 5', () => { school({ all: true }); have('class'); open(1); const c = L.s.classes[0]; for (const v of [0, 33.3, 71, 100]) { c.smart = c.happy = v; for (const n of [L.stars(c), L.avgStars(), L.happyStars(c), L.avgHappyStars()]) assert.ok([1, 2, 3, 4, 5].includes(n)); } });
test('texts are short', () => {
  const words = t => t.split(/[\s]+/).filter(w => /[\wа-яё]/i.test(w)).length, max = (t, n) => assert.ok(words(t) <= n, `${words(t)} words: ${t}`);
  OPENINGS.forEach(o => max(o.text, 4)); for (const o of [ROOMS, ITEMS, OUT, SUBJ, ACT, FOOD, WORKERS]) for (const k in o) { max(o[k].name, 2); if (o[k].about) max(o[k].about, 8); }
  EVENTS.forEach(e => { max(e.text, 5); e.choices.forEach(c => { max(c.text, 2); max(c.after, 5); }); });
  const src = fs.readFileSync(new URL('../src/logic.js', import.meta.url), 'utf8'); for (const [, t] of src.matchAll(/['`]([^'`\n]*[а-яё][^'`\n]*)['`]/gi)) max(t, 5);
});

test('a good plan: three lessons, games, no empty place', () => {
  L.load(L.newState({ all: true })); L.s.money = 1e5; L.addFloor(0, 8, 6, 20, 13); wallAll(0); L.addDoor(18.5, 19); open(1); staff(4); const c = L.s.classes[0], [a, b] = L.s.teachers, le = t => ({ k: 'lesson', t: t.id });
  c.plan = [{ k: 'lunch' }, le(a), { k: 'play' }, le(b), le(b), null]; assert.ok(!L.planReady(c).ok);
  c.plan = Array(6).fill({ k: 'play' }); assert.ok(!L.planReady(c).ok);
  for (const last of [{ k: 'free' }, { k: 'play' }, le(a)]) { c.plan = [{ k: 'lunch' }, le(a), { k: 'play' }, le(b), le(b), last]; assert.ok(L.planReady(c).ok); }
});
test('the eraser asks before a room with things or a class goes, never for an empty one', () => {
  L.load(L.newState({ all: true })); L.s.money = 1e5; L.addFloor(0, 8, 6, 20, 13); wallAll(0); L.addDoor(18.5, 19); L.addRoom('staff', 0, 9, 7, 3, 3); const p = () => L.erasePlan(0, 11, 9);
  assert.ok(!L.asksFirst(p())); L.addWallThing('door', 0, 10.5, 9.9); assert.equal(p().what, 'room'); assert.ok(!L.asksFirst(p())); assert.ok(L.addItem('plant', 0, 9, 7).ok); assert.ok(L.asksFirst(p())); assert.ok(!L.asksFirst(L.erasePlan(0, 9, 7))); assert.ok(!L.asksFirst(L.erasePlan(0, 25, 15)));
  assert.ok(open(1)); const r = L.s.rooms.find(r => L.classOf(r)), free = Object.keys(r.cells).map(k => k.split(',').map(Number)).find(([x, z]) => !L.thingAt(0, x, z)); assert.ok(L.asksFirst(L.erasePlan(0, ...free)));
});
test('the helper on the card is the one who comes, and a full school says that floor is missing', () => {
  L.load(L.newState({ all: true })); L.s.money = 1e5; const w = L.nextWorker('cleaner'); assert.equal(L.nextWorker('cleaner'), w); L.load(JSON.parse(JSON.stringify(L.s))); for (let i = 0; i < 10; i++) L.hireWorker('cleaner'); assert.equal(L.s.workers.length, 1, 'ten quick clicks hire one'); assert.deepEqual(L.s.workers[0].look, w.look); assert.equal(L.s.workers[0].name, w.name); assert.equal(L.nextWorker('cleaner'), L.s.workers[0], 'the same face stays');
  L.addFloor(0, 8, 6, 8, 8); assert.ok(L.roomFits('gym', 0)); wallAll(0); L.addDoor(12.5, 14); assert.ok(L.roomFits('gym', 0)); assert.ok(L.addRoom('gym', 0, 8, 6, 6, 6).ok); assert.ok(!L.roomFits('gym', 0)); L.addFloor(0, 16, 6, 10, 8); wallAll(0); assert.ok(L.roomFits('gym', 0));
});
const teach = (...subj) => { L.s.teachers = subj.map((k, i) => ({ id: 9000 + i, name: 'Анна', subj: k, skill: 2, pay: 70, look: {} })); return i => ({ k: 'lesson', t: 9000 + i }); };
const two = () => { school({ all: true, litter: 'none' }); return [makeRoom('fklass', 0, 8, 6, 5, 6), makeRoom('class', 0, 15, 6, 5, 5)]; };
test('förskoleklass: grade 0 lives only in its own room', () => {
  const [f, r] = two(); assert.equal(L.openClass(r, 0), null, 'grade 0 in a class room'); for (const g of [1, 5, undefined, null, '0']) assert.equal(L.openClass(f, g), null, 'grade ' + g + ' in the fklass'); assert.equal(L.s.classes.length, 0);
  assert.deepEqual(L.grades(f), [0]); assert.ok(!L.grades(r).includes(0) && !L.grades().includes(0));
  const a = L.openClass(f, 0); assert.equal(L.className(a), 'FA'); assert.equal(a.kids.length, 8); assert.equal(L.openClass(f, 0), null, 'one class in a room'); const one = L.openClass(r, 1); assert.equal(L.className(one), '1A'); assert.equal(L.kids(), 8 + one.kids.length);
  const b = L.openClass(makeRoom('fklass', 0, 22, 6, 5, 6), 0); assert.equal(L.className(b), 'FB'); assert.equal(L.nextLetter(0), 'C'); L.closeClass(a); assert.equal(L.nextLetter(0), 'A'); assert.equal(L.className({ grade: 0, letter: 'D' }), 'FD');
  assert.equal(L.count('class'), 1, 'not an ordinary class room'); assert.equal(L.decorIn(b), 1 + 0, 'the shelf; what the room needs is no decoration');
});
test('förskoleklass: children sit at the low tables, erase and undo keep the class', () => {
  const [f] = two(), a = L.openClass(f, 0); autoPlan(a); const was = state(), plan = JSON.stringify(a.plan); const t = L.itemsIn(f).find(i => i.t === 'lowtable'); ok(L.erase(0, t.x, t.z)); assert.equal(a.kids.length, 8, 'until the evening'); L.undo(); L.syncKids(a); assert.equal(a.kids.length, 8);
  const [x, z] = Object.keys(f.cells).map(k => k.split(',').map(Number)).find(c => !L.thingAt(0, ...c)), p = L.erasePlan(0, x, z); assert.deepEqual([p.name, p.classes.length], ['Класс FA', 1]); ok(L.erase(0, x, z)); assert.equal(L.s.classes.length, 0);
  const [st, un] = JSON.parse(JSON.stringify([L.s, L.undoData()])); L.load(st, un); L.undo(); assert.equal(state(), was); const b = L.s.classes[0]; assert.deepEqual([b.grade, L.className(b), JSON.stringify(b.plan)], [0, 'FA', plan]);
  L.load(JSON.parse(JSON.stringify(L.s))); assert.deepEqual([L.className(L.s.classes[0]), L.s.classes[0].kids.length], ['FA', 8]); L.endDay(); assert.equal(L.s.classes[0].grade, 0); legal();
});
test('förskoleklass: which lessons, where, and how a good day looks', () => {
  const [f, r] = two(), a = L.openClass(f, 0), one = L.openClass(r, 1), T = teach('math', 'read', 'nature', 'art', 'music', 'sport', 'eng', 'work'), t = L.s.teachers;
  for (const q of t) assert.equal(!!L.canTeach(a, 0, q).ok, !['eng', 'work'].includes(q.subj), q.subj); assert.equal(L.canTeach(a, 0, t[6]).msg, 'С 1 класса'); assert.ok(L.canTeach(one, 0, t[6]).ok);
  makeRoom('gym', 0, 20, 9, 6, 6); makeRoom('music', 0, 14, 13, 4, 4); a.plan[0] = T(5); a.plan[1] = T(4); assert.equal(L.lessonRoom(a, 0), null); assert.equal(L.lessonRoom(a, 1), null); a.plan[1] = null; one.plan[0] = T(5); assert.ok(L.lessonRoom(one, 0), 'FA does not keep the gym from 1A');
  one.plan.fill(null); assert.equal(L.canTeach(one, 0, t[5]).msg, 'Сейчас в FA'); const play = { k: 'play' }, lunch = { k: 'lunch' }, m = plan => { a.plan = plan; return [L.mood(a).target, L.smartTarget(a), L.planHint(a)]; };
  const good = m([T(0), play, T(1), lunch, T(2), play]), once = m([T(0), play, T(1), lunch, T(2), { k: 'free' }]), much = m([T(0), T(1), play, T(2), lunch, T(3)]); assert.ok(good[0] > once[0] + 10 && good[1] > once[1]); assert.ok(L.mood(a).list.some(e => e.text === much[2]));
  assert.deepEqual([good[2], once[2], much[2]], ['', '', 'Малышам хватит 3 уроков']); assert.ok(much[0] >= once[0] - 5, 'a hint, not a punishment'); assert.ok(much[1] <= once[1] + 3, 'a fourth lesson teaches them nothing');
  one.plan = [T(3), T(4), play, T(5), lunch, T(6)]; m([T(0), play, T(1), lunch, play, { k: 'free' }]); assert.ok(!L.advice().some(e => ['lessons', 'teachers'].includes(e.key)), 'two lessons are enough'); one.plan = [T(0), T(1), T(2), T(3), play, lunch]; assert.equal(L.planHint(one), '');
  for (let i = 0; i < 25; i++) { m([T(4), play, T(5), lunch, T(6 - 6 + 2), play]); L.endDay(); } assert.ok(L.stars(a) >= 4, 'four stars can be reached');
});
test('förskoleklass: counts like any class for money, food and evening', () => {
  const [f, r] = two(); staff(6); const one = L.openClass(r, 1); autoPlan(one); const paid = e => e.state - e.help, before = paid(L.endDay()); const a = L.openClass(f, 0); autoPlan(a); let e = L.endDay(); assert.equal(paid(e), before + 280); assert.equal(e.rows.length, 2); assert.ok(e.rows.some(q => q.c === a));
  a.plan = Array(6).fill(null); a.plan[3] = { k: 'lunch' }; assert.equal(L.seats().need >= 8, true); assert.ok(L.advice().some(q => /FA$/.test(q.text))); const seen = new Set(); for (let i = 0; i < 30; i++) { const q = L.nextStep(); if (!q) break; seen.add(q.of); assert.ok(!/undefined|0A/.test(q.text)); L.endDay(); } assert.ok(seen.has(a.id));
});
test('förskoleklass: opens with time, the evening tells once', () => {
  L.load(L.newState()); assert.ok(!L.unlocked('fklass') && !L.unlocked('ring')); for (let i = 0; i < 9; i++) assert.equal(L.endDay().hint, null);
  Math.random = seeded(5); school({ all: true }); staff(3); autoPlan(L.openClass(makeRoom('class', 0, 9, 7, 5, 5), 1)); const h = Array.from({ length: 8 }, () => L.endDay().hint).filter(Boolean); assert.equal(h.length, 1); assert.deepEqual(h[0].point, ['rooms', 'fklass']);
});
test('saves of every version open unchanged and have the förskoleklass', () => {
  const all = { 1: JSON.parse(fs.readFileSync(new URL('./v1-save.json', import.meta.url), 'utf8')), ...JSON.parse(fs.readFileSync(new URL('./old-saves.json', import.meta.url), 'utf8')) }; assert.deepEqual(Object.keys(all), ['1', '2', '3', '4', '5']);
  for (const v in all) {
    const a = all[v], b = JSON.parse(JSON.stringify(a)), pos = l => l.map(({ id, t, x, z }) => [id, t, x, z]); L.load(b); legal(); for (const k in a.un) assert.ok(L.unlocked(k) || k === 'kids', v + k); for (const k of ['dog', 'robot', 'clock']) assert.ok(L.unlocked(k)); assert.deepEqual(L.s.fresh, {}); for (const k of ['task', 'at', 'feast', 'clean']) assert.ok(!(k in L.s)); assert.equal(L.open()?.id, 'joy'); assert.ok(L.unlocked('fklass') && L.s.fresh.ring); assert.deepEqual([L.s.money, L.s.day], [a.money, a.day]); assert.deepEqual(pos(L.s.items), pos(a.items)); assert.deepEqual(pos(L.s.out), pos(a.out)); assert.deepEqual(L.s.classes.map(c => ({ ...c, kids: c.kids.map(({ name, look }) => ({ name, look })) })), [...a.classes].sort((p, q) => L.className(p) < L.className(q) ? -1 : 1)); assert.deepEqual(L.s.floors, a.floors); assert.deepEqual(L.s.rooms.map(r => [r.id, r.type]), a.rooms.map(r => [r.id, r.type]));
    if (a.v === 2) assert.deepEqual([L.s.wall, L.s.rooms.map(r => r.cells)], [a.wall, a.rooms.map(r => r.cells)]); for (const c of L.s.classes) { assert.match(L.className(c), /^[1-9][A-D]$/); L.mood(c); } L.s.money += 9000; const r = room('fklass'); assert.ok(r && fill(r), 'room for it in save ' + v); assert.equal(L.className(L.openClass(r, 0)), 'FA'); L.endDay(); legal();
  }
});

/* ---------- version 7: pupils, helpers, drafts ---------- */
const empty = (n = 2) => { school({ all: true, litter: 'none' }); return Array.from({ length: n }, (_, i) => makeRoom('class', 0, 8 + i * 6, 6, 5, 6)); };
const tab = (g, k) => L.kidTabs().filter(t => t.grade === g && (!k || t[k]));
const cls = id => L.s.classes.find(c => c.id === id);
test('the queue at the start: eight first-graders, or every grade', () => {
  L.load(L.newState()); assert.deepEqual([L.waiting(1).length, L.waiting().length], [8, 8]); assert.equal(new Set(L.s.queue.map(k => k.name)).size, 8); assert.deepEqual(L.kidTabs(), [{ grade: 1, letter: 'A' }]);
  L.load(JSON.parse(JSON.stringify(L.s))); assert.equal(L.waiting().length, 8, 'only once'); L.load(L.newState({ all: true })); for (let g = 0; g <= 9; g++) assert.equal(L.waiting(g).length, g === 1 ? 8 : 4, 'grade ' + g); assert.equal(L.kidTabs()[0].grade, 0, 'FA first');
  L.load(L.newState()); L.s.opened = OPENINGS.slice(0, 4).map(o => o.id); L.s.classes = [{ id: 1, grade: 1, letter: 'A', room: 0, happy: 99, smart: 50, kids: [], plan: [] }]; assert.equal(L.open().id, 'joy'); assert.equal(L.waiting(0).length, 6, 'brothers and sisters'); assert.equal(L.waiting(1).length, 8);
});
test('a class opens with its first child and grows only through accept', () => {
  const [a, b] = empty(), q = L.waiting(1), t = tab(1)[0]; assert.deepEqual(t, { room: a.id, grade: 1, letter: 'A' }); const r = ok(L.accept(q[2].id, t)); assert.ok(r.opened); const c = cls(r.cls); assert.deepEqual([L.className(c), c.room, c.kids[0].name, L.waiting(1).length], ['1A', a.id, q[2].name, 7]);
  assert.deepEqual(tab(1).map(t => [!!t.cls, t.room, t.letter]), [[true, undefined, 'A'], [false, b.id, 'B']]); const m = ok(L.acceptAll({ cls: c.id })); assert.deepEqual([m.opened, m.kids.length], [false, 7]); assert.deepEqual(L.places(c), { have: 8, free: 0 });
  L.waiting(2).forEach(k => assert.equal(L.accept(k.id, { cls: c.id }).msg, 'Выбери 2 класс')); L.endDay(); L.endDay(); const k = L.waiting(1)[0]; assert.equal(L.accept(k.id, { cls: c.id }).msg, 'В 1A мест нет'); assert.equal(L.acceptAll({ cls: c.id }).msg, 'В 1A мест нет');
  const d = L.itemsIn(b).filter(i => i.t === 'desk'); for (const i of d.slice(4)) ok(L.erase(0, i.x, i.z)); const two = ok(L.acceptAll(tab(2)[0])); assert.equal(cls(two.cls).kids.length, 4); assert.equal(L.className(cls(two.cls)), '2A'); furnish(b); for (let i = 0; i < 3; i++) L.endDay(); assert.equal(cls(two.cls).kids.length, 4, 'a new desk stays empty until somebody is accepted'); assert.equal(L.places(cls(two.cls)).free, 4);
});
test('accept refuses with words where nobody can sit', () => {
  school({ all: true, litter: 'none' }); const r = build('class', 0, 8, 6, 5, 6), f = makeRoom('fklass', 0, 14, 6, 5, 6), one = L.waiting(1)[0], small = L.waiting(0)[0], gym = build('gym', 0, 20, 6, 6, 6);
  assert.equal(L.accept(one.id, { room: r.id }).msg, 'Сначала поставь мебель'); furnish(r); assert.equal(L.accept(one.id, { room: r.id }).msg, 'Нужна дверь в класс'); assert.equal(L.accept(one.id, { room: f.id }).msg, 'Выбери обычный класс'); assert.equal(L.accept(small.id, { room: r.id }).msg, 'Выбери нулевой класс'); assert.ok(!L.accept(one.id, { room: gym.id }).ok); assert.ok(!L.accept(one.id, {}).ok); assert.ok(!L.accept(-1, { room: f.id }).ok); assert.equal(L.s.classes.length, 0); assert.equal(L.waiting(1).length, 8);
  const a = ok(L.acceptAll({ room: f.id, grade: 0 })); assert.equal(L.className(cls(a.cls)), 'FA'); assert.equal(L.acceptAll({ cls: a.cls }).msg, 'Никто не ждёт'); legal();
});
test('back to the queue: one child, a closed class, a lost desk, an erased room', () => {
  const [a] = empty(1), id = ok(L.acceptAll(tab(1)[0])).cls, c = cls(id), faces = c.kids.map(k => k.id), look = JSON.stringify(c.kids); L.closeClass(c); assert.deepEqual(L.waiting(1).slice(0, 8).map(k => k.id), faces, 'first in the queue'); assert.equal(L.s.classes.length, 0);
  const again = cls(ok(L.acceptAll(tab(1)[0])).cls); assert.equal(JSON.stringify(again.kids), look, 'the same faces'); const k = again.kids[3]; ok(L.sendBack(k.id)); assert.equal(L.waiting(1).at(-1).id, k.id); assert.equal(again.kids.length, 7); while (again.kids.length > 1) ok(L.sendBack(again.kids[0].id)); assert.match(L.sendBack(again.kids[0].id).msg, /^Последний/); assert.ok(!L.sendBack(-1).ok); L.acceptAll({ cls: again.id }); assert.equal(again.kids.length, 8);
  const d = L.itemsIn(a).filter(i => i.t === 'desk').at(-1), last = again.kids.at(-1); ok(L.erase(0, d.x, d.z)); assert.equal(again.kids.length, 8); L.undo(); let e = L.endDay(); assert.deepEqual([again.kids.length, e.back.length], [8, 0]); const p = L.itemsIn(a).filter(i => i.t === 'desk').at(-1); ok(L.erase(0, p.x, p.z)); e = L.endDay(); assert.deepEqual(e.back.map(k => k.id), [last.id]); assert.equal(L.waiting(1)[0].id, last.id); assert.equal(again.kids.length, 7);
  const n = L.waiting(1).length, was = again.kids.map(k => k.id), [x, z] = Object.keys(a.cells).map(k => k.split(',').map(Number)).find(c => !L.thingAt(0, ...c)); ok(L.erase(0, x, z)); assert.equal(L.waiting(1).length, n + 7); legal(); L.undo(); assert.equal(L.waiting(1).length, n); assert.deepEqual(L.s.classes[0].kids.map(k => k.id), was); legal();
});
test('undo after opening a class: never the room or a needed thing of it', () => {
  const [a] = empty(1); ok(L.addOut('swing', 33, 5)); const desk = L.s.items.find(i => i.t === 'desk'); assert.ok(L.canUndo()); const id = ok(L.acceptAll(tab(1)[0])).cls; assert.ok(L.canUndo(), 'the list is still there'); assert.equal(L.undoMsg(), ''); assert.ok(L.undo()); assert.equal(L.s.out.length, 0);
  let n = 0; while (L.undo()) n++; assert.equal(L.undoMsg(), 'Тут уже учатся дети'); const was = state(), v = L.version; assert.equal(L.undo(), false); L.undoMsg(); assert.equal(state(), was); assert.equal(L.version, v); assert.ok(L.furnished(L.s.rooms[0]) && L.linked(L.s.rooms[0])); legal();
  const b = L.itemsIn(L.s.rooms[0]).find(i => i.t === 'board'); ok(L.erase(0, b.x, b.z)); ok(L.addItem('board', 0, b.x, b.z)); assert.ok(L.undo(), 'what was done after the opening may be undone'); assert.ok(L.undo()); L.closeClass(cls(id)); assert.equal(L.undoMsg(), ''); assert.ok(L.undo()); assert.ok(a && desk);
  // an erased 1A comes back beside a new 1A
  const [p, q] = empty(2); const first = ok(L.acceptAll(tab(1)[0])).cls, [x, z] = Object.keys(p.cells).map(k => k.split(',').map(Number)).find(c => !L.thingAt(0, ...c)); ok(L.erase(0, x, z)); const k = L.waiting(1)[0]; ok(L.accept(k.id, { room: q.id })); assert.equal(L.className(L.s.classes[0]), '1A'); assert.ok(L.undo()); legal(); assert.deepEqual(L.s.classes.map(L.className).sort(), ['1A', '1B']); assert.equal(cls(first).kids.length, 7, 'who sits elsewhere by now stays there');
});
test('the queue grows by the stars, never above eight, and nobody leaves before four days', () => {
  empty(2); ok(L.acceptAll(tab(1)[0])); staff(4); let gone = 0; const since = new Map(L.s.queue.map(k => [k.id, L.s.day]));
  for (let d = 0; d < 25; d++) { plans(); const before = L.waiting().length, e = L.endDay(); assert.equal(e.joined.length <= L.avgHappyStars(), true); assert.equal(L.waiting().length, before + e.joined.length - e.left.length); for (const k of e.joined) { since.set(k.id, L.s.day); assert.ok(L.s.queue.some(q => q.id === k.id)); } for (const k of e.left) { gone++; assert.ok(L.s.day - since.get(k.id) >= 4); } if (d < 5) assert.equal(e.joined.length, L.avgHappyStars()); for (let g = 0; g <= 9; g++) assert.ok(L.waiting(g).length <= 8); legal(); }
  assert.ok(gone > 0, 'a full queue lets the oldest go'); const m = L.s.money; L.s.classes = []; assert.equal(L.endDay().left.length, 0, 'no school, nobody comes or goes'); assert.ok(L.s.money >= m);
});
test('twenty days: the queue never dries up, never overflows, one more class is always possible', () => {
  for (const grades of [1, 3, 5, 9]) for (let seed = 1; seed <= 3; seed++) {
    Math.random = seeded(seed); L.load(L.newState({ all: seed === 3, money: 1e6 })); for (let g = 2; g <= grades; g++) L.s.un['g' + g] = 1; L.s.queue = []; L.load(JSON.parse(JSON.stringify(L.s))); // the worst: nobody waits
    ok(L.addFloor(0, 2, 2, 40, 14)); walls(0); ok(L.addDoor(20.5, 16)); for (let n = 0; n < 8; n++) makeRoom('class', 0, 2 + n % 6 * 6, n < 6 ? 2 : 10, 5, 6); staff(5);
    for (let d = 0; d < 20; d++) {
      const max = g => L.waiting(g).length; assert.ok(!L.grades().some(L.nextLetter) || L.grades().some(g => max(g) >= 4), 'too few');
      const t = L.kidTabs().find(t => t.cls ? L.waiting(t.grade).length && L.places(cls(t.cls)).free : t.room); if (t && d > 2) ok(L.acceptAll(t)); plans(); L.endDay(); assert.ok(L.waiting().length >= 1 || !L.grades().some(L.nextLetter), 'dried up'); for (let g = 0; g <= 9; g++) assert.ok(max(g) <= 8, 'too many'); legal();
    }
    assert.ok(L.s.classes.length >= Math.min(8, grades * 4) - 1, 'classes ' + L.s.classes.length);
  }
  Math.random = seeded(7);
});
test('four full classes: nobody comes for that grade', () => {
  empty(0); for (let i = 0; i < 4; i++) L.openClass(makeRoom('class', 0, 8 + i * 5, 6, 5, 6), 1); assert.equal(L.kids(), 32); assert.equal(L.waiting(1).length, 0); assert.equal(tab(1).length, 4); for (let i = 0; i < 9; i++) assert.ok(L.endDay().joined.every(k => k.grade !== 1)); assert.equal(L.waiting(1).length, 0);
  const s = JSON.parse(JSON.stringify(L.s)); delete s.queue; L.load(s); assert.deepEqual([0, 1, 2, 9].map(g => L.waiting(g).length), [2, 0, 4, 2]);
});
test('an old save gets its queue once, and every child a thing it likes', () => {
  const all = { 1: JSON.parse(fs.readFileSync(new URL('./v1-save.json', import.meta.url), 'utf8')), ...JSON.parse(fs.readFileSync(new URL('./old-saves.json', import.meta.url), 'utf8')) }, copy = o => JSON.parse(JSON.stringify(o));
  for (const v in all) { L.load(copy(all[v])); legal(); for (const g of L.grades()) assert.ok(L.waiting(g).length >= (g === 1 ? 4 : 2), v); const likes = L.s.classes.map(c => c.kids.map(k => k.like)), n = L.waiting().length; L.load(copy(L.s)); assert.equal(L.waiting().length, n); L.load(copy(all[v])); assert.deepEqual(L.s.classes.map(c => c.kids.map(k => k.like)), likes, 'always the same'); L.endDay(); legal(); }
});
test('helpers: as many as the school needs, those of an old save stay', () => {
  empty(0); L.s.opts.litter = 'grow'; const want = () => ['cleaner', 'washer', 'cook', 'rektor'].map(L.helpersWanted); assert.deepEqual(want(), [1, 0, 0, 0]); assert.equal(L.hireWorker('washer').msg, 'Сначала кухня'); assert.equal(L.hireWorker('cook').msg, 'Сначала кухня'); for (const [t, x, w, h] of [['dish', 8, 2, 3], ['kitchen', 11, 3, 4], ['rektor', 15, 3, 3]]) build(t, 0, x, 6, w, h); assert.deepEqual(want(), [1, 1, 1, 1]);
  const names = []; for (const [n, w] of [[3, [1, 1, 1, 1]], [4, [2, 1, 1, 1]], [5, [2, 2, 2, 1]], [8, [3, 2, 2, 1]]]) { L.s.classes = Array.from({ length: n }, (_, i) => ({ id: -i, kids: [], grade: 1, letter: 'A' + i })); assert.deepEqual(want(), w); while (L.hireWorker('cleaner').ok) names.push(L.s.workers.at(-1).name); assert.equal(L.s.workers.length, w[0]); } assert.equal(new Set(names).size, 3);
  L.s.classes = []; assert.equal(L.s.workers.length, 3); assert.equal(L.hireWorker('cleaner').msg, 'Больше не нужно'); L.load(JSON.parse(JSON.stringify(L.s))); assert.equal(L.s.workers.length, 3); L.s.opts.litter = 'none'; assert.equal(L.helpersWanted('cleaner'), 0); helper('cook'); assert.equal(L.s.workers.at(-1).role, 'cook');
});
test('a draft: price, reason, missing coins, and nothing changes', () => {
  school({ all: true }); const still = f => { const was = state(), v = L.version, id = L.s.id, r = f(); assert.equal(state(), was); assert.equal(L.version, v); assert.equal(L.s.id, id); return r; }, fit = (...a) => still(() => L.fitPlan(...a));
  let p = fit('class', 0, 14, 10); assert.ok(p.ok); assert.deepEqual([p.w, p.h, p.cost], [6, 5, 240]); assert.ok(14 >= p.x && 14 < p.x + p.w && 10 >= p.z && 10 < p.z + p.h); p = fit('class', 0, 8, 6); assert.deepEqual([p.ok, p.x, p.z, p.w, p.h], [true, 8, 6, 6, 5], 'slides in from the corner');
  for (const t in ROOMS) if (t !== 'stairs') { const q = fit(t, 0, 14, 12); assert.ok(q.ok, t); assert.deepEqual([q.w, q.h], ROOMS[t].good, t); assert.ok(ROOMS[t].good[0] >= ROOMS[t].min[0] && ROOMS[t].good[1] >= ROOMS[t].min[1]); } assert.ok(fit('stairs', 0, 14, 12).ok);
  ok(L.addRoom('wc', 0, 13, 6, 4, 13)); p = fit('class', 0, 9, 8); assert.deepEqual([p.ok, p.w, p.h], [true, 5, 5], 'the largest that fits'); assert.equal(fit('class', 0, 14, 8).msg, 'Место занято'); assert.equal(fit('wc', 0, 14, 8).msg, 'Тут уже эта комната'); assert.equal(fit('class', 0, 2, 2).msg, 'Тут стена. Подвинь');
  L.s.money = 200; p = fit('class', 0, 22, 10); assert.deepEqual([p.ok, p.poor, p.cost], [false, 240 - 200, 240]); assert.equal(L.roomPlan('class', 0, 14, 8, 5, 5).poor, undefined);
  L.load(L.newState()); p = fit('floor', 0, 20, 12); assert.deepEqual([p.ok, p.w, p.h, p.cost], [true, 14, 10, 700]); p = fit('floor', 0, 1, 1); assert.deepEqual([p.ok, p.x, p.z, p.w, p.h], [true, 1, 1, 14, 10]); L.s.money = 100; assert.ok(L.floorPlan(0, 5, 5, 9, 9).poor >= 305); assert.ok(!fit('floor', 0, 0, 0).ok);
  assert.deepEqual(['desk', 'chair', 'plant', 'window', 'lowtable'].map(k => ITEMS[k].many), [1, 1, 1, 1, 1]); assert.deepEqual([OUT.tree.many, OUT.path.many, ITEMS.board.many, ITEMS.tdesk.many, OUT.swing.many, OUT.busstop.many], [1, 1, undefined, undefined, undefined, undefined]);
});
test('the sides of a room can be pulled, the door goes along', () => {
  school({ all: true, litter: 'none' }); const r = makeRoom('class', 0, 12, 8, 6, 6), id = r.id, now = () => L.s.rooms.find(q => q.id === id), m = L.s.money; let was = state(), v = L.version, p = L.sidesPlan(id, { s: 2 }); assert.deepEqual([p.ok, p.cost, p.list.length, p.gone.length, p.w, p.h, p.cells.length], [true, 96, 12, 0, 6, 8, 48]); assert.equal(state(), was); assert.equal(L.version, v);
  const d = L.s.wall.find(w => w.t === 'door'); assert.equal(L.doorsOf(r)[0].dz, 1, 'the door is in the south'); const c = L.openClass(r, 1); was = state(); ok(L.resizeRoom(id, { s: 2 })); assert.equal(L.s.money, m - 96); assert.equal(now().h, 8); assert.equal(L.doorsOf(now())[0].z, 15); assert.equal(L.s.wall.find(w => w.id === d.id).x, d.x); assert.ok(L.linked(now()) && L.furnished(now())); legal();
  ok(L.resizeRoom(id, { s: -2 })); assert.equal(L.s.money, m); assert.ok(L.linked(now())); legal(); L.undo(); assert.equal(now().h, 8); L.undo(); assert.equal(state(), was); assert.ok(L.s.classes.includes(c)); p = L.sidesPlan(id, { n: 1, e: 1, w: 1, s: 1 }); assert.deepEqual([p.w, p.h, p.cells.length], [8, 8, 64], 'corners too');
  assert.equal(L.sidesPlan(id, { n: 3 }).msg, 'Тут стена. Подвинь'); assert.equal(L.sidesPlan(id, { e: -4 }).msg, 'Нужно место 4 на 4'); assert.equal(L.sidesPlan(id, { n: -9 }).ok, false); assert.equal(L.sidesPlan(id, { n: -1 }).msg, 'Сначала убери вещи'); ok(L.addRoom('wc', 0, 19, 8, 3, 3)); assert.equal(L.sidesPlan(id, { e: 2 }).msg, 'Место занято'); L.s.money = 10; p = L.sidesPlan(id, { s: 1 }); assert.deepEqual([p.ok, p.poor, p.cost], [false, 38, 48]); L.s.money = 1000; assert.ok(L.resizeRoom(id, {}).ok);
  const two = L.addRoom('staff', 0, 22, 12, 5, 3).id; ok(L.addRoom('staff', 0, 22, 15, 2, 2)); p = L.sidesPlan(two, { s: 1 }); assert.deepEqual([p.ok, p.list.length], [true, 2], 'an L: the outermost row only'); assert.equal(L.sidesPlan(two, { s: -1, n: -1 }).gone.length, 7); ok(L.addWallThing('poster', 0, 24.5, 12.1)); const g = L.s.money; p = L.sidesPlan(two, { n: 1 }); ok(L.resizeRoom(two, { n: 1 })); assert.equal(L.s.money, g - p.cost, 'the price is exact'); legal();
});
test('one truth about the plan: board and morning', () => {
  const [f, r] = two(), T = teach('math', 'read', 'art', 'nature'), a = L.openClass(r, 1), fa = L.openClass(f, 0), play = { k: 'play' }, free = { k: 'free' }, say = (c, plan) => { c.plan = plan; const p = L.planReady(c); assert.equal(p.ok, p.a === p.b); assert.equal(p.ok, !p.msg); return p.msg; };
  fa.plan = [T(0), play, T(1), { k: 'lunch' }, play, free]; assert.ok(L.planReady(fa).ok, 'two lessons are enough for the smallest');
  assert.equal(say(a, Array(6).fill(play)), 'Нужно 3 урока'); let w = L.dayCheck(); assert.equal(w.cls, a.id); assert.equal(say(a, [T(3), play, play, play, play, play]), 'Нужно ещё 2 урока'); assert.equal(say(a, [T(3), T(2), play, play, play, play]), 'Нужен ещё 1 урок'); assert.equal(say(a, [T(3), T(2), T(3), free, free, free]), 'Добавь игры'); w = L.dayCheck(); assert.deepEqual([w.text, w.point[0], w.cls], ['Добавь игры: 1A', 'plan', a.id]); assert.equal(say(a, [T(3), T(2), T(3), play, null, free]), 'Заполни пустые места'); assert.equal(say(a, [T(3), T(2), T(3), play, free, free]), ''); assert.equal(L.dayCheck(), null);
  const d = L.s.wall.find(q => q.t === 'door' && L.inRoom(r, q.x, q.z) || q.t === 'door' && L.inRoom(r, q.x + q.dx, q.z + q.dz)); ok(L.erase(0, 0, 0, d.id)); assert.equal(L.dayCheck().key, 'door'); L.undo(); ok(L.addFloor(0, 28, 6, 2, 2)); w = L.dayCheck(); assert.deepEqual([w.text, w.point, w.f], ['Подними все стены', ['build', 'wall'], 0]); L.s.classes = []; assert.equal(L.dayCheck().key, 'class');
});
test('things for the road stand by the road, the answer is about the place under the mouse', () => {
  school({ all: true }); for (const k of ['busstop', 'truck', 'cars']) { const p = L.outPlan(k, 30, 4), z = L.GZ - OUT[k].d; assert.deepEqual([p.ok, p.msg, p.x, p.z], [false, 'Ставь у дороги', 30, 4]); assert.ok(!L.addOut(k, 30, 4).ok); assert.deepEqual([L.outPlan(k, 30, z - 2).ok, L.outPlan(k, 30, z - 2).z], [true, z]); const n = L.nearestOut(k, 30, 4); assert.deepEqual([n.x, n.z], [30, z]); const q = L.spot('out', k); assert.ok(L.outPlan(k, q.x, q.z).ok); }
  ok(L.addOut('truck', 30, 26)); assert.equal(L.outPlan('cars', 28, 26).msg, 'Место занято'); assert.equal(L.outPlan('stadium', 14, 10).msg, 'Ставь это на улице'); assert.equal(L.outPlan('stadium', 27, 8).msg, 'Мало места. Ставь дальше'); const n = L.nearestOut('stadium', 27, 8); assert.ok(L.outPlan('stadium', n.x, n.z).ok); assert.deepEqual([n.w, n.h], [13, 8]); for (let x = 0; x < 44; x += 5) for (let z = 0; z < 30; z += 3) L.addOut('tree', x, z); assert.equal(L.nearestOut('stadium', 27, 8), null);
});
test('no free floor: floor first, then back to the room', () => {
  L.load(L.newState({ all: true, litter: 'none' })); ok(L.addFloor(0, 8, 6, 6, 8)); walls(0); ok(L.addDoor(10.5, 14)); makeRoom('class', 0, 8, 6, 6, 6, 1); L.openClass(L.s.rooms[0], 1); ok(L.addOut('truck', 30, 26)); assert.ok(L.needFloor('canteen')); assert.ok(!L.needFloor('wc'));
  const v = L.version, a = L.advice(), more = a.filter(q => q.text === 'Сначала построй ещё пол'); assert.equal(L.version, v); assert.ok(more.length); for (const q of more) assert.deepEqual(q.point, ['build', 'floor']); assert.ok(!a.some(q => q.point[0] === 'rooms' && L.needFloor(q.point[1])));
  ok(L.addFloor(0, 14, 6, 10, 8)); walls(0); assert.ok(!L.needFloor('canteen')); assert.ok(L.advice().some(q => q.point[0] === 'rooms')); assert.ok(!L.advice().some(q => /ещё пол/.test(q.text))); L.undo(); L.load(L.newState()); assert.ok(L.needFloor('class'), 'bare ground');
});
// The furniture of a room put down without a thought, in any order and anywhere it is allowed.
function careless(r, rnd) {
  const R = n => Math.floor(rnd() * n), list = Object.entries(ROOMS[r.type].need).flatMap(([k, n]) => Array(n).fill(k)).sort(() => rnd() - .5);
  for (const k of list) { let p; for (let j = 0; j < 400 && !p?.ok; j++) p = L.addItem(k, 0, r.x + R(r.w), r.z + R(r.h), rnd() < .5 ? R(4) : undefined); if (!p.ok) return k; } return null;
}
test('in the smallest room everything needed fits, wherever the door is; else it says what to do', () => {
  const rnd = seeded(3); let tight = 0; for (const type in ROOMS) if (type !== 'stairs') for (const turned of [0, 1]) {
    const [a, b] = ROOMS[type].min, [w, h] = turned ? [b, a] : [a, b]; if (turned && a === b) continue; school({ all: true }); const id = ok(L.addRoom(type, 0, 14, 8, w, h)).id, r = () => L.s.rooms.find(q => q.id === id), doors = []; for (let x = 0; x < w; x++) doors.push([14.5 + x, 8.15], [14.5 + x, 7.85 + h]); for (let z = 0; z < h; z++) doors.push([14.15, 8.5 + z], [13.85 + w, 8.5 + z]);
    for (const d of doors) { const id = ok(L.addWallThing('door', 0, ...d)).id; let done = 0; for (let i = 0; i < 8; i++) { const k = careless(r(), rnd); if (!k) { done++; assert.ok(L.furnished(r())); assert.equal(L.tooTight(r()), null); } else { tight++; assert.equal(type, 'fklass', type + ' has no place for ' + k); assert.equal(L.tooTight(r()), k); assert.equal(L.itemPlan(k, 0, r().x + 2, r().z + 2).msg, 'Мало места. Увеличь комнату'); assert.ok(L.advice().some(q => q.key === 'tight' && q.room === r().id)); } for (const i of [...L.s.items]) L.erase(0, i.x, i.z); } assert.ok(done, type + ' ' + d); L.erase(0, 0, 0, id); }
  } assert.ok(tight, 'the refusal was seen');
});
test('a small class of an old save stays and may grow', () => {
  school({ all: true }); const m = ROOMS.class.min; ROOMS.class.min = [3, 3]; let r; try { r = makeRoom('class', 0, 12, 9, 3, 3); } finally { ROOMS.class.min = m; } L.load(JSON.parse(JSON.stringify(L.s))); assert.equal(L.ready('class'), 1); assert.ok(L.openClass(L.s.rooms[0], 1)); assert.ok(!L.addRoom('class', 0, 20, 9, 3, 3).ok); ok(L.resizeRoom(r.id, { e: 1 })); assert.equal(L.s.rooms[0].w, 4); legal();
});
test('a desk taken from under a child: the need grows, the evening tells', () => {
  const [a] = empty(1); const c = cls(ok(L.acceptAll(tab(1)[0])).cls); assert.equal(L.needs(a).desk, 8); assert.equal(L.seatHint(c), ''); const d = L.itemsIn(a).filter(i => i.t === 'desk'); ok(L.erase(0, d[0].x, d[0].z)); assert.equal(L.seatHint(c), 'Нужна ещё 1 парта'); assert.equal(L.needs(L.s.rooms[0]).desk, 8); const q = L.advice().find(q => q.key === 'seats'); assert.deepEqual([q.cls, q.room, q.point[1]], [c.id, c.room, 'desk']);
  ok(L.erase(0, d[1].x, d[1].z)); assert.equal(L.seatHint(c), 'Нужно ещё 2 парты'); L.undo(); const e = L.endDay(); assert.equal(e.back.length, 1); assert.equal(L.seatHint(c), ''); assert.equal(L.needs(L.s.rooms[0]).desk, 7);
  const [f] = two(), t = L.openClass(f, 0), lt = L.itemsIn(f).find(i => i.t === 'lowtable'); assert.equal(L.needs(f).lowtable, 2); ok(L.erase(0, lt.x, lt.z)); assert.equal(L.seatHint(t), 'Нужен ещё 1 низкий стол');
});
test('undo and redo say what they did', () => {
  school({ all: true, litter: 'none' }); staff(4); const back = [], msgs = []; ok(L.addRoom('canteen', 0, 20, 6, 5, 5)); ok(L.addItem('table', 0, 21, 7)); ok(L.resizeRoom(L.s.rooms[0].id, { s: 1 })); ok(L.moveThing(L.s.items[0].id, 0, 22, 8)); ok(L.addOut('swing', 33, 5)); ok(L.addOut('path', 33, 12)); ok(L.addFloor(0, 28, 6, 2, 13)); walls(0); ok(L.erase(0, 33, 5)); const end = state(); assert.ok(!L.canRedo());
  while (L.canUndo()) { back.push(state()); msgs.push(L.undo().msg); legal(); } const seen = [...new Set(msgs)]; assert.deepEqual(seen, ['Вернулось: качели', 'Убрано: стены', 'Убрано: пол', 'Убрано: дорожка', 'Убрано: качели', 'Вещь на старом месте', 'Размер комнаты изменён', 'Убрано: обеденный стол', 'Убрано: столовая', 'Убрано: вход', 'Убрано: стены'].filter((e, i, l) => l.indexOf(e) === i)); assert.equal(L.undo(), false);
  while (L.canRedo()) { const r = ok(L.redo()); assert.ok(r.msg); assert.equal(state(), back.pop()); legal(); } assert.equal(state(), end); assert.equal(L.redo(), false); L.undo(); assert.ok(L.canRedo()); ok(L.addOut('tree', 1, 1)); assert.ok(!L.canRedo(), 'building ends it');
});
test('undo calls both parking places «парковка»', () => { school({ all: true }); for (const k of ['truck', 'cars']) { ok(L.addOut(k, 30, 26)); assert.equal(L.undo().msg, 'Убрано: парковка'); assert.equal(L.redo().msg, 'Вернулось: парковка'); L.undo(); } });
test('redo with a class: it goes and comes, never under the children', () => {
  const [a, b] = empty(2), id = ok(L.acceptAll(tab(1)[0])).cls, n = L.waiting().length, [x, z] = Object.keys(a.cells).map(k => k.split(',').map(Number)).find(c => !L.thingAt(0, ...c)); ok(L.erase(0, x, z)); assert.equal(L.undo().msg, 'Вернулось: класс'); assert.equal(L.waiting().length, n); ok(L.redo()); assert.equal(L.waiting().length, n + 8); assert.equal(L.s.classes.length, 0); legal(); ok(L.undo()); assert.equal(cls(id).kids.length, 8); legal();
  const board = L.itemsIn(b).find(i => i.t === 'board'); L.clearUndo(); ok(L.erase(0, board.x, board.z)); L.undo(); ok(L.acceptAll(tab(2)[0])); assert.equal(L.redoMsg(), 'Тут уже учатся дети'); assert.equal(L.redo(), false); L.s.money = 5; L.clearUndo(); L.s.money = 1000; ok(L.addOut('swing', 33, 5)); L.undo(); L.s.money = 5; assert.match(L.redoMsg(), /^Мало монет/); assert.equal(L.redo(), false); L.endDay(); assert.ok(!L.canRedo());
});
test('a wish in the evening is no praise', () => { const [f] = two(), a = L.openClass(f, 0), m = p => { a.plan = p; return L.mood(a); }, play = { k: 'play' }, free = { k: 'free' }; const one = m([play, free, free, free, free, free]).list, e = one.find(e => e.text === 'Хотят ещё поиграть'); assert.ok(e.d < 0); assert.ok(one.find(e => e.text === 'Дети играли').d > 0); assert.ok(!m([play, play, free, free, free, free]).list.some(e => /Хотят/.test(e.text))); });
test('classes stand in the same order everywhere', () => {
  school({ all: true, litter: 'none' }); L.s.money = 1e6; const rooms = [0, 1, 2, 3].map(i => makeRoom(i ? 'class' : 'fklass', 0, 8 + (i ? 5 : 0) + Math.max(0, i - 1) * 5, 6, 5, 6)); for (const [i, g] of [[1, 2], [2, 1], [0, 0], [3, 1]]) L.openClass(rooms[i], g); const want = ['FA', '1A', '1B', '2A'], now = () => L.s.classes.map(L.className); assert.deepEqual(now(), want); assert.deepEqual(L.kidTabs().filter(t => t.cls).map(L.className), want); assert.deepEqual(L.endDay().rows.map(r => L.className(r.c)), want);
  const r = rooms[2], [x, z] = Object.keys(r.cells).map(k => k.split(',').map(Number)).find(c => !L.thingAt(0, ...c)); ok(L.erase(0, x, z)); L.undo(); assert.deepEqual(now(), want); L.s.classes.reverse(); L.load(JSON.parse(JSON.stringify(L.s))); assert.deepEqual(now(), want);
});

/* ---------- version 9: after the second playtest ---------- */
// Does what a hint for learning says, like a child who follows it. false: only the day has to be played.
function follow(h) {
  const c = cls(h.of); if (h.soon) return false; const name = h.text.split(': ')[1], put = p => ok(L.setPlan(c, h.slot, p));
  if (h.slot >= 0) { const T = L.s.teachers.find(T => SUBJ[T.subj].name === name && L.canTeach(c, h.slot, T).ok); put(T && /урок|место/.test(h.text) ? { k: 'lesson', t: T.id } : { k: /гр/.test(h.text) ? 'play' : /тдых/.test(h.text) ? 'free' : 'lunch' }); }
  else if (/^Дай на обед/.test(h.text)) L.s.food = Object.keys(FOOD).find(k => FOOD[k].name === name);
  else if (/^Найми учителя/.test(h.text)) { ok(L.hire(L.s.cands.find(T => SUBJ[T.subj].name === name).id)); return true; }
  else if (h.point[0] === 'out') { const p = L.spot('out', h.point[1]); ok(L.addOut(h.point[1], p.x, p.z)); }
  else if (h.point[1] === 'window') giveWindows(L.s.rooms.find(r => r.id === h.room), 1);
  else if (/^Построй кабинет/.test(h.text)) makeRoom('rektor', 0, 21, 13, 4, 4); else if (/^Найми директора/.test(h.text)) ok(L.hireWorker('rektor'));
  else if (/^Укрась/.test(h.text)) for (const e of L.perimeter(0)) { if (L.addWallThing('poster', 0, e.x + .5 + e.dx * .35, e.z + .5 + e.dz * .35).ok) break; }
  else return null;
  return true;
}
test('a full plan: the advice names the place to change', () => {
  school({ all: true }); const c = L.openClass(makeRoom('class', 0, 9, 7, 5, 5), 1), T = teach('math', 'read', 'art', 'nature'); c.happy = 80; c.smart = 65;
  c.plan = [T(0), T(1), { k: 'play' }, T(1), { k: 'lunch' }, { k: 'free' }]; let h = L.nextStep(); assert.equal(h.slot, 5); assert.match(h.text, /^Поменяй место 6: (Рисование|Природа)$/); const was = JSON.stringify(c.plan); follow(h); assert.notEqual(JSON.stringify(c.plan), was);
  c.plan = [T(0), T(1), { k: 'play' }, T(2), { k: 'lunch' }, null]; h = L.nextStep(); assert.equal(h.slot, 5); assert.equal(h.text, 'Добавь урок: Природа');
  c.plan = [T(0), T(1), T(2), T(0), T(3), { k: 'free' }]; c.happy = 40; h = L.nextStep(); assert.ok(h.slot >= 0 || h.point[0] !== 'plan'); for (const q of L.advice()) if (q.point[0] === 'plan' && /Поставь обед/.test(q.text)) assert.equal(q.slot, 5);
});
test('undo: plan and firing are steps too, redo goes through all of them', () => {
  const [a] = empty(1); staff(4); const c = L.openClass(a, 1); autoPlan(c); const full = () => JSON.stringify([L.s.money, L.s.classes.map(c => c.plan), L.s.teachers, L.s.workers, L.s.floors, L.s.out, L.s.items]); L.clearUndo(); const st = [full()], did = r => { ok(r); st.push(full()); };
  did(L.addOut('swing', 33, 5)); const one = c.plan.findIndex(p => p.k === 'lesson'); did(L.setPlan(c, one, { k: 'free' })); did(L.setPlan(c.id, one, null)); const t = L.s.teachers.find(t => c.plan.some(p => p?.t === t.id)), r = L.fire(t.id); assert.equal(r.msg, 'Больше не работает: ' + t.name); did(r); assert.ok(!c.plan.some(p => p?.t === t.id)); did(L.addOut('tree', 1, 1));
  const n = st.length - 1, msgs = []; for (let i = n - 1; i >= 0; i--) { msgs.push(L.undo().msg); assert.equal(full(), st[i]); } assert.deepEqual(msgs, ['Убрано: дерево', 'Снова в школе: ' + t.name, 'План как раньше', 'План как раньше', 'Убрано: качели']); assert.equal(L.undoMsg(), 'Дальше нельзя'); assert.equal(L.undo(), false);
  for (let i = 1; i <= n; i++) { assert.ok(L.canRedo()); ok(L.redo()); assert.equal(full(), st[i]); } assert.ok(!L.canRedo());
  L.undo(); L.undo(); const [s, u] = JSON.parse(JSON.stringify([L.s, L.undoData()])); L.load(s, u); assert.equal(L.undo().msg, 'План как раньше'); assert.equal(L.setPlan(L.s.classes[0], 9, null).ok, false); L.closeClass(L.s.classes[0]); assert.equal(L.undo().msg, 'Убрано: качели');
  L.s.opts.litter = 'grow'; const w = ok(L.hireWorker('cleaner')).id; L.fire(w); assert.equal(L.s.workers.length, 0); L.undo(); assert.equal(L.s.workers[0].id, w); L.endDay(); assert.equal(L.undoMsg(), 'Дальше нельзя'); assert.equal(L.fire(12345).ok, false);
});
test('a window stays when floor comes behind it, new ones only go outside', () => {
  school({ all: true }); const r = makeRoom('class', 0, 8, 6, 5, 5), c = L.openClass(r, 1), at = [[8.1, 7.5], [8.1, 9.5]]; for (const w of [...L.s.wall]) if (w.t === 'window') L.erase(0, 0, 0, w.id); for (const [x, z] of at) ok(L.addWallThing('window', 0, x, z)); L.clearUndo(); assert.equal(L.have(r, 'window'), 2); const was = state();
  const e = ok(L.addFloor(0, 3, 6, 5, 8)); assert.equal(e.lost, undefined); assert.equal(L.s.wall.filter(w => w.t === 'window').length, 2); assert.equal(L.have(r, 'window'), 2); assert.ok(!L.mood(c).list.some(q => /темно/.test(q.text))); assert.ok(!L.advice().some(q => q.key === 'window')); while (!L.wallsDone(0)) { const e = L.missingWalls(0)[0]; L.addWall(0, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); } legal();
  assert.equal(L.wallThingPlan('poster', 0, 7.9, 7.5).msg, 'Стена занята'); assert.equal(L.wallThingPlan('window', 0, 8.1, 8.5).ok && L.wallThingPlan('window', 0, 8.1, 8.5).x === 8 && L.wallThingPlan('window', 0, 8.1, 8.5).dx === -1, false); const one = L.s.wall.find(w => w.t === 'window'); assert.equal(L.erase(0, 0, 0, one.id).ok, true); L.undo(); const copy = JSON.parse(JSON.stringify(L.s)); L.load(copy); assert.equal(L.have(r, 'window'), 2);
  school({ all: true }); ok(L.addWallThing('window', 0, 8.1, 9.5)); const v = L.version, p = L.floorPlan(0, 3, 6, 5, 8); assert.equal(p.lostMsg, 'Уберу: окно'); assert.equal(p.cost, 200 - ITEMS.window.cost); assert.equal(L.version, v); assert.equal(L.floorPlan(0, 28, 6, 2, 2).lost, undefined); const m = L.s.money, f = ok(L.addFloor(0, 3, 6, 5, 8)); assert.equal(L.s.money, m - p.cost); assert.deepEqual(f.lost, ['Окно']); assert.equal(f.lostMsg, 'Убрано: окно'); L.undo(); assert.equal(L.s.wall.length, 1);
});
test('a window in an inner wall goes back to its own place, else only outside', () => {
  school({ all: true }); const r = makeRoom('class', 0, 8, 6, 5, 5); for (const w of [...L.s.wall]) if (w.t === 'window') L.erase(0, 0, 0, w.id); const id = ok(L.addWallThing('window', 0, 8.1, 8.5)).id; ok(L.addFloor(0, 3, 6, 5, 8)); while (!L.wallsDone(0)) { const e = L.missingWalls(0)[0]; L.addWall(0, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); }
  const win = () => L.s.wall.find(w => w.id === id), was = state(), v = L.version, m = L.s.money; L.clearUndo(); for (const x of [8.1, 7.9]) { const p = ok(L.movePlan(id, 0, x, 8.5)); assert.deepEqual([p.x, p.z, p.dx, p.dz], [8, 8, -1, 0]); ok(L.moveThing(id, 0, x, 8.5)); } assert.equal(state(), was); assert.equal(L.version, v); assert.ok(!L.canUndo(), 'nothing was done');
  const inner = p => L.isFloor(0, p.x + p.dx, p.z + p.dz); for (const z of [6.5, 7.5, 9.5, 10.5]) { const n = L.wallThingPlan('window', 0, 8.1, z); assert.ok(!n.ok || !inner(n)); const p = L.movePlan(id, 0, 8.1, z); assert.ok(!p.ok || !inner(p) || p.z === 8 && p.x === 8); }
  const to = L.spot('hang', 'window'); ok(L.moveThing(id, 0, to.x, to.z)); assert.ok(!inner(win())); assert.equal(L.s.money, m); const out = state(); legal(); assert.equal(L.movePlan(id, 0, 8.1, 8.5).ok && inner(L.movePlan(id, 0, 8.1, 8.5)), false, 'it is an outer window now');
  assert.ok(L.undo()); assert.equal(state(), was); ok(L.movePlan(id, 0, 8.1, 8.5)); ok(L.redo()); assert.equal(state(), out); L.undo(); assert.equal(state(), was); legal();
});
test('whatever is taken in the hand may go back where it was', () => {
  school({ all: true }); makeRoom('class', 0, 9, 7, 5, 5); makeRoom('wc', 0, 20, 7, 4, 4); makeRoom('canteen', 0, 9, 13, 5, 5); ok(L.addOut('swing', 33, 5)); ok(L.addOut('truck', 30, 26)); L.clearUndo(); const was = state();
  for (const t of [...L.s.items, ...L.s.out]) { ok(L.movePlan(t.id, 0, t.x, t.z)); ok(L.moveThing(t.id, 0, t.x, t.z, t.rot)); } for (const w of [...L.s.wall, ...L.s.doors]) { const q = w.t ? L.wallMiddle(w) : { x: w.x + .5 + w.dx / 2, z: w.z + .5 + w.dz / 2 }; ok(L.moveThing(w.id, 0, q.x - w.dx * .12, q.z - w.dz * .12)); } assert.equal(state(), was); assert.ok(!L.canUndo());
});
test('a room nobody can walk to: where the door goes, and that it is said', () => {
  school({ all: true }); const stairs = ok(L.addRoom('stairs', 0, 8, 6)); L.openFloor(1); ok(L.addFloor(1, 8, 6, 14, 10)); while (!L.wallsDone(1)) { const e = L.missingWalls(1)[0]; L.addWall(1, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); }
  const id = ok(L.addRoom('class', 1, 10, 6, 6, 9)).id, r = L.s.rooms.find(q => q.id === id), door = (x, z) => ok(L.addWallThing('door', 1, x, z)); furnish(r); for (const w of [...L.s.wall]) if (w.t === 'door' && w.f === 1) L.erase(1, 0, 0, w.id);
  ok(L.addRoom('wc', 1, 8, 10, 2, 6)); // the landing is 2 cells now, closed by the class and the toilet
  door(15.9, 8.5); assert.ok(!L.linked(r)); const was = state(), v = L.version, p = L.wayDoor(r); assert.equal(state(), was); assert.equal(L.version, v); assert.ok(p.x && p.z, JSON.stringify(p)); assert.ok(L.furnished(r));
  for (const n of [L.nextStep(), L.dayCheck(), L.advice()[0]]) if (n.key !== 'class') assert.deepEqual([n.key, n.text, n.point, n.room, n.f], ['door', 'Нужна ещё дверь: Класс', ['walls', 'door'], r.id, 1]);
  assert.equal(L.nextStep().key, 'door'); let k = 0; for (let w; (w = L.wayDoor(r)) && k < 3; k++) door(w.x, w.z); assert.ok(L.linked(r) && k > 0); assert.equal(L.wayDoor(r), null); assert.ok(L.nextStep()?.room !== r.id || L.nextStep().key !== 'door'); while (k--) L.undo();
  const near = L.itemsIn(r).find(i => i.x === 10 && i.z === 9); if (near) { ok(L.erase(1, 10, 9)); const q = L.wayDoor(r); door(q.x, q.z); assert.ok(L.linked(r), 'one door is enough'); L.undo(); L.undo(); }
  const wc = L.s.rooms.find(q => q.type === 'wc'); let n = 0; for (let w; (w = L.wayDoor(wc)) && n < 3; n++) door(w.x, w.z); assert.ok(L.linked(wc) && n > 0); legal(); L.s.doors = []; L.rebuild(); assert.equal(L.wayDoor(r), null);
});
test('when things stand where the only door could go, the answer says so', () => {
  school({ all: true }); ok(L.addRoom('stairs', 0, 8, 6)); L.openFloor(1); ok(L.addFloor(1, 8, 6, 5, 4)); ok(L.addFloor(1, 10, 10, 3, 3)); while (!L.wallsDone(1)) { const e = L.missingWalls(1)[0]; L.addWall(1, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); }
  const id = ok(L.addRoom('staff', 1, 10, 6, 3, 7)).id, r = L.s.rooms.find(q => q.id === id); ok(L.addItem('plant', 1, 10, 9)); let w = L.wayDoor(r); assert.deepEqual(w, { msg: 'Сначала убери вещи', f: 1, at: { f: 1, x: 10, z: 9, dx: -1, dz: 0 } }); const a = L.advice().find(q => q.key === 'door' && q.room === id); assert.deepEqual([a.text, a.point, a.f, a.at], [w.msg, ['room', id], 1, w.at]); ok(L.erase(1, 10, 9)); w = L.wayDoor(r); ok(L.addWallThing('door', 1, w.x, w.z)); assert.ok(L.linked(r)); assert.equal(L.wayDoor(r), null);
});
test('a pocket nobody can walk to: no stairs there, and the door may be needed on a storey below', () => {
  const pocket = () => { school({ all: true }); for (const [t, x, z, w, h] of [['staff', 18, 6, 4, 6], ['class', 18, 12, 4, 7]]) L.s.rooms.push({ id: L.s.id++, type: t, f: 0, x, z, w, h, cells: Object.fromEntries(Array.from({ length: w * h }, (_, i) => [(x + i % w) + ',' + (z + Math.floor(i / w)), 1])), door: null }); L.s.doors = []; L.rebuild(); ok(L.addDoor(12.5, 19)); };
  pocket(); let p = L.roomPlan('stairs', 0, 24, 8, 2, 3); assert.equal(p.msg, 'Сначала сделай сюда дверь'); ok(L.roomPlan('stairs', 0, 10, 8, 2, 3)); assert.ok(!L.needFloor('stairs'));
  // the door leads through the staff room, then the stairs may stand there
  const staff = L.s.rooms[0]; for (let w; (w = L.wayDoor(staff));) { assert.deepEqual([w.f, w.room], [0, staff.id]); ok(L.addWallThing('door', 0, w.x, w.z)); } ok(L.addWallThing('door', 0, 21.9, 8.5)); const far = L.s.wall.at(-1).id; ok(L.addRoom('stairs', 0, 24, 8)); L.openFloor(1); ok(L.addFloor(1, 18, 6, 10, 13)); walls(1);
  const id = ok(L.addRoom('class', 1, 18, 6, 5, 6)).id, up = L.s.rooms.find(r => r.id === id); furnish(up); giveDoor(up); assert.equal(L.wayDoor(up), null); ok(L.erase(0, 0, 0, far)); assert.ok(!L.linked(up)); const was = state(), v = L.version, w = L.wayDoor(up); assert.equal(state(), was); assert.equal(L.version, v); assert.equal(w.f, 0); const wall = L.s.rooms.find(r => r.id === w.room); assert.equal(wall.f, 0);
  const n = L.nextStep(); assert.deepEqual([n.key, n.text, n.point, n.room, n.f, n.for], ['door', 'Нужна дверь у лестницы', ['walls', 'door'], w.room, 0, id]); for (let q, i = 0; (q = L.wayDoor(up)) && i < 3; i++) ok(L.addWallThing('door', q.f, q.x, q.z)); assert.ok(L.linked(up)); legal();
});
test('upstairs: floor and rooms behind the stairs, where no door leads, are refused', () => {
  school({ all: true }); ok(L.addRoom('stairs', 0, 14, 9)); L.openFloor(1); assert.equal(L.floorPlan(1, 14, 7, 2, 2).msg, 'Тяни от лестницы'); ok(L.floorPlan(1, 14, 12, 6, 4)); ok(L.addFloor(1, 14, 12, 6, 4)); assert.equal(L.floorPlan(1, 14, 7, 2, 2).msg, 'Тяни от лестницы');
  L.s.floors[1].cells = { ...L.s.floors[1].cells, ...Object.fromEntries([4, 5, 6, 7, 8].flatMap(z => [12, 13, 14, 15, 16, 17].map(x => [x + ',' + (z + 1), 1]))) }; for (const k of ['12,9', '13,9', '16,9', '17,9']) delete L.s.floors[1].cells[k]; for (const k in L.s.floors[1].cells) if (+k.split(',')[1] < 6) delete L.s.floors[1].cells[k]; L.rebuild(); for (const e of L.missingWalls(1)) L.s.floors[1].walls[e.k] = 1; L.rebuild();
  assert.equal(L.roomPlan('wc', 1, 12, 6, 3, 3).msg, 'Нужен коридор');
});
test('a class with no outer wall is not asked for a window', () => {
  school({ all: true }); const r = makeRoom('class', 0, 14, 10, 5, 5), c = L.openClass(r, 1); L.s.wall = L.s.wall.filter(w => w.t !== 'window'); L.rebuild(); assert.ok(!L.mood(c).list.some(q => /темно/.test(q.text))); assert.ok(!L.advice().some(q => q.key === 'window'));
});
test('answers know the storey and the missing wall', () => {
  school({ all: true }); ok(L.addFloor(0, 28, 6, 3, 3)); const g = L.wallGap(0), near = p => assert.deepEqual(p.at, g); assert.ok(L.missingWalls(0).some(e => e.x === g.x && e.z === g.z && e.dx === g.dx && e.dz === g.dz)); near(L.roomPlan('stairs', 0, 9, 7, 2, 3)); near(L.fitPlan('class', 0, 14, 10)); assert.equal(L.roomPlan('class', 0, 9, 7, 5, 5).f, 0);
  L.undo(); assert.equal(L.wallGap(0), null); ok(L.addRoom('stairs', 0, 9, 7)); L.openFloor(1); ok(L.addFloor(1, 8, 6, 20, 13)); const up = L.wallGap(1); assert.equal(up.f, 1); assert.deepEqual(L.roomPlan('class', 1, 14, 9, 5, 5).at, up); const c = L.openClass(makeRoom('class', 0, 14, 7, 5, 5), 1); const d = L.dayCheck(); assert.deepEqual([d.key, d.f, d.at], ['walls', 1, up]);
  while (!L.wallsDone(1)) { const e = L.missingWalls(1)[0]; L.addWall(1, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); } ok(L.addRoom('class', 1, 14, 9, 5, 5)); const own = L.advice().filter(q => q.room === L.s.rooms.at(-1).id); assert.ok(own.length); for (const q of own) assert.equal(q.f, 1); for (const q of L.advice()) assert.ok(q.f >= 0 || /plan|people|day/.test(q.point[0]) || q.point[0] === 'walls', JSON.stringify(q)); for (const [p, f] of [[L.floorPlan(1, 8, 6, 2, 2), 1], [L.itemPlan('desk', 1, 15, 10), 1], [L.outPlan('tree', 1, 1), 0], [L.wallPlan(1, 8, 6), 1], [L.wallThingPlan('poster', 1, 15.5, 9.1), 1]]) assert.equal(p.f, f);
});
test('no two adults have one name', () => {
  for (let seed = 1; seed <= 25; seed++) { Math.random = seeded(seed); L.load(L.newState({ all: true })); const all = () => [...L.s.teachers, ...L.s.workers, ...L.s.cands, ...Object.values(L.s.next || {})]; for (let i = 0; i < 45; i++) { if (L.s.cands[0]) L.hire(L.s.cands[0].id); if (i % 9 === 0) for (const r of ['cook', 'washer', 'rektor']) L.nextWorker(r); if (i % 7 === 3) { L.fire(L.s.teachers[0].id); } L.endDay(); assert.equal(new Set(all().map(a => a.name)).size, all().length); } }
  const s = L.newState({ all: true }); L.load(s); while (L.s.teachers.length < 3) L.hire(L.s.cands[0].id); for (const t of s.teachers) t.name = 'Эрик'; L.load(JSON.parse(JSON.stringify(s))); assert.equal(new Set(L.s.teachers.map(t => t.name)).size, 3); assert.equal(L.s.teachers[0].name, 'Эрик');
});
test('a child or adult of any name may look any way; the hair style goes with the name', () => {
  Math.random = seeded(3); const seen = {}, see = a => { const q = seen[a.name] ||= { skin: new Set(), hair: new Set() }; q.skin.add(a.look.skin); q.hair.add(a.look.hair); assert.equal([...NAMES.girl, ...NAMES.woman].includes(a.name), [1, 2].includes(a.look.style), a.name); };
  for (let i = 0; i < 1500; i++) { L.load(L.newState({ all: true })); L.s.queue.forEach(see); L.s.cands.forEach(see); ['cook', 'washer', 'rektor'].forEach(r => see(L.nextWorker(r))); }
  for (const n of Object.values(NAMES).flat()) { assert.equal(seen[n]?.skin.size, 5, n); assert.equal(seen[n].hair.size, 6, n); }
});
test('money over 20 days: too many teachers cost a little, nobody gets stuck', () => {
  const run = (n, classes) => { Math.random = seeded(7); school({ all: true, litter: 'none' }); staff(n); for (let i = 0; i < classes; i++) autoPlan(L.openClass(makeRoom('class', 0, 9 + i * 6, 7, 5, 5), 1)); const m = L.s.money, days = []; for (let i = 0; i < 20; i++) { const was = L.s.money, e = L.endDay(); assert.equal(L.s.money, was + e.state + e.bonus - e.pay - e.food); assert.ok(L.s.money - was >= L.DAY_MIN && Number.isInteger(L.s.money)); days.push(L.s.money - was); } return (L.s.money - m) / 20; };
  for (const k of [1, 2]) { const a = [4, 5, 6, 8, 12, 25].map(n => run(n, k)); console.log('coins a day,', k, 'classes, 4 5 6 8 12 25 teachers:', a.join(' ')); const least = L.DAY_MIN + (L.GOOD_DAY - L.DAY_MIN) / 20; /* one of the 20 is a holiday */ a.forEach((v, i) => { if (i && a[i - 1] > least) assert.ok(v < a[i - 1], 'one more must cost something'); assert.ok(v >= L.DAY_MIN); }); assert.ok(a[0] - a[1] >= 10 && a[0] - a[1] <= 100); }
});

/* ---------- version 10: clean hands ---------- */
test('a new canteen needs a basin, a canteen of an old save stays ready without', () => {
  school({ all: true, litter: 'none' }); const small = ROOMS.canteen.min; ROOMS.canteen.min = [4, 5]; let id; try { id = ok(L.addRoom('canteen', 0, 20, 6, 4, 5)).id; } finally { ROOMS.canteen.min = small; } const r = () => L.s.rooms.find(q => q.id === id);
  giveDoor(r()); for (const z of [6, 9]) ok(L.addItem('table', 0, 20, z)); assert.equal(L.ready('canteen'), 0); assert.equal(L.needs(r()).basin, 1); const c = L.openClass(makeRoom('class', 0, 9, 7, 5, 5), 1); makeRoom('dish', 0, 9, 14, 3, 4); ok(L.addOut('truck', 30, 26)); helper('washer'); assert.equal(L.kitchen(), null);
  ok(L.erase(0, 20, 9)); const old = JSON.parse(JSON.stringify([L.s, L.undoData()])); delete old[0].dry; L.load(...old); L.undo(); assert.equal(L.ready('canteen'), 1); assert.equal(L.kitchen(), 'dish'); assert.equal(L.needs(r()).basin, undefined); assert.equal(L.tooTight(r()), null);
  const tip = () => L.advice().find(a => a.key === 'basin'); assert.deepEqual([tip().text, tip().point, tip().room, tip().f], ['Поставь умывальник в столовую', ['items', 'basin'], id, 0]); L.load(JSON.parse(JSON.stringify(L.s))); assert.equal(L.ready('canteen'), 1);
  c.plan = c.plan.map(() => ({ k: 'lunch' })); const m = L.mood(L.s.classes[0]).target; let put = false; for (let z = 6; z < 11 && !put; z++) for (let x = 20; x < 24 && !put; x++) put = L.addItem('basin', 0, x, z).ok; assert.ok(put); assert.equal(tip(), undefined); assert.equal(L.mood(L.s.classes[0]).target, m, 'it is no decoration and no reproach');
  const b = L.itemsIn(r()).find(i => i.t === 'basin'); ok(L.erase(0, b.x, b.z)); assert.equal(L.ready('canteen'), 1); for (let z = 6; z < 11; z++) for (let x = 20; x < 24; x++) L.addItem('plant', 0, x, z); assert.deepEqual([tip().text, tip().point], ['Увеличь столовую для умывальника', ['room', id]]); assert.ok(!LIKES.includes('basin')); assert.equal(ITEMS.basin.decor, undefined);
});
test('the evening: clean hands are a joy, never a reproach', () => {
  school({ all: true, litter: 'none' }); staff(4); const c = L.openClass(makeRoom('class', 0, 9, 7, 5, 5), 1); autoPlan(c); const start = JSON.stringify(L.s), end = a => { Math.random = seeded(5); L.load(JSON.parse(start)); const e = L.endDay(a); return [e.hands, L.s.classes[0].happy, L.s.money, e.rows[0].mood]; };
  const none = end(); assert.equal(none[0], null); assert.deepEqual(end({ washed: { wc: 0, lunch: 0 } }), none); const e = end({ washed: { wc: 5, lunch: 8 } }); assert.deepEqual(e[0], { n: 13, star: 1, icon: '🧼', text: 'Чистые руки' }); assert.equal(e[1], Math.min(100, none[1] + 2)); assert.equal(e[2], none[2]); assert.deepEqual(e[3], none[3]); assert.equal(end({ washed: { wc: 1 } })[0].n, 1);
});
test('who washes up: one kitchen is enough, the washer works in any, a cook alone gives less joy', () => {
  school({ all: true, litter: 'none' }); staff(4); const c = L.openClass(makeRoom('class', 0, 9, 7, 5, 5), 1); autoPlan(c); makeRoom('canteen', 0, 21, 7, 5, 6); ok(L.addOut('truck', 30, 26)); const joy = () => L.mood(c).target, rows = () => L.mood(c).list.map(e => e.text), alone = 'Повар не успевает'; c.happy = 40;
  assert.equal(L.hireWorker('washer').msg, 'Сначала кухня'); makeRoom('kitchen', 0, 9, 14, 4, 5); assert.equal(L.advice().find(a => a.key === 'lunch').text, 'Нет обеда. Найми повара'); assert.equal(L.helpersWanted('washer'), 1); const w = ok(L.hireWorker('washer')).id; assert.equal(L.kitchen(), null, 'somebody has to cook'); assert.equal(L.advice().find(a => a.key === 'lunch').text, 'Нет обеда. Найми повара');
  ok(L.hireWorker('cook')); assert.equal(L.kitchen(), 'kitchen'); const full = joy(), cost = L.foodCost(); assert.ok(!rows().includes(alone)); L.fire(w); assert.equal(L.kitchen(), 'kitchen', 'lunch goes on'); assert.ok(rows().includes(alone)); assert.equal(joy(), full - 5); assert.equal(L.foodCost(), cost);
  L.load(copyOf(L.s)); assert.equal(L.kitchen(), 'kitchen'); assert.ok(L.endDay().rows[0].mood.some(e => e.text === alone)); ok(L.hireWorker('washer')); makeRoom('dish', 0, 15, 14, 3, 4); assert.equal(L.kitchen(), 'kitchen'); for (const q of L.s.workers.filter(q => q.role === 'cook')) L.fire(q.id); assert.equal(L.kitchen(), 'dish', 'without a cook the small kitchen feeds them');
});
test('few clean hands: one more basin a day, a free place in front, and an end to it', () => {
  school({ all: true, litter: 'none' }); staff(6); for (let i = 0; i < 3; i++) autoPlan(L.openClass(makeRoom('class', 0, 8 + i * 5, 6, 5, 5), 1)); const lunch = n => { for (const c of L.s.classes) while (c.kids.length > n) c.kids.pop(); L.s.classes.forEach((c, n) => { c.plan = c.plan.map((p, i) => i === n + 2 ? { k: 'lunch' } : p?.k === 'lunch' ? { k: 'free' } : p); }); }; lunch(8);
  const id = ok(L.addRoom('canteen', 0, 8, 12, 10, 6)).id, r = () => L.s.rooms.find(q => q.id === id); giveDoor(r()); for (const x of [9, 12, 15]) ok(L.addItem('table', 0, x, 15)); const put = () => { for (let x = 8; x < 17; x++) { const p = L.addItem('basin', 0, x, 12, 0); if (p.ok) return p; } assert.fail('no place'); }; put(); assert.equal(L.ready('canteen'), 1);
  const say = () => L.advice().find(a => /умывальник/.test(a.text)), eve = (n, wc = 0) => L.endDay({ washed: { wc, lunch: n } }).hands; assert.equal(say(), undefined, 'nothing before the first evening');
  assert.equal(eve(22).star, 1); assert.equal(say(), undefined, 'one or two are no matter'); assert.equal(eve(0), null); assert.equal(eve(9).star, 0); lunch(8); assert.equal(eve(13).star, 1, 'more than half');
  assert.deepEqual([say().key, say().text, say().point, say().room, say().f], ['basin', 'Нужен ещё один умывальник', ['items', 'basin'], id, 0]); L.s.wash.told = 0; lunch(8); eve(13); assert.equal(L.nextStep().text, say().text, 'the evening says it first'); lunch(8); eve(13); assert.notEqual(L.nextStep()?.key, 'basin', 'only once'); assert.ok(say());
  const kept = JSON.parse(JSON.stringify(L.s)); put(); assert.equal(say(), undefined, 'a day to try it'); L.undo(); assert.ok(say()); put(); lunch(8); eve(18); assert.ok(L.nextStep().key === 'basin' && say()); put(); lunch(8); eve(5); assert.equal(say(), undefined, 'three are enough for 24');
  L.load(JSON.parse(JSON.stringify(kept))); assert.ok(say()); L.s.min = 700; L.s.wash.few = false; L.load(JSON.parse(JSON.stringify(L.s))); L.s.min = null; assert.equal(eve(2).star, 1, 'a day loaded in the middle counts only from there'); assert.equal(say(), undefined);
  L.load(JSON.parse(JSON.stringify(kept))); const b = L.itemsIn(r()).find(i => i.t === 'basin'); ok(L.addItem('plant', 0, b.x, b.z + 1)); assert.deepEqual([say().key, say().text, say().point, say().room, say().at], ['tap', 'Освободи место у умывальника', ['items'], id, { f: 0, x: b.x, z: b.z + 1 }]); L.undo(); assert.equal(say().key, 'basin');
  for (let z = 12; z < 18; z++) for (let x = 8; x < 18; x++) if (z !== b.z + 1 || x < b.x || x > b.x + 1) L.addItem('plant', 0, x, z); assert.deepEqual([say().text, say().point], ['Увеличь столовую для умывальника', ['room', id]]);
});

/* ---------- version 11: the caretaker and things that break ---------- */
const copyOf = o => JSON.parse(JSON.stringify(o));
const busySchool = (litter = 'none') => { school({ all: true, litter }); staff(5); const a = L.openClass(makeRoom('class', 0, 8, 6, 5, 5), 1), b = L.openClass(makeRoom('class', 0, 14, 6, 5, 5), 1); autoPlan(a); autoPlan(b); makeRoom('wc', 0, 9, 13, 3, 3); makeRoom('canteen', 0, 20, 6, 5, 6); ok(L.addOut('swing', 33, 5)); ok(L.addOut('tree', 33, 12)); ok(L.addOut('seat', 33, 15)); };
const dayOf = (free, from = 450) => { const l = []; for (let m = from; m < 860; m++) { L.s.min = m; const b = L.breakNow(m, free); if (b) l.push({ m, b }); } L.s.min = null; return l; };
test('what can break: many things everywhere, few ways, short words', () => {
  const at = { class: 0, canteen: 0, wc: 0, hall: 0, yard: 0 }; for (const [t, b] of Object.entries(BREAKS)) { const D = ITEMS[t] || OUT[t]; assert.ok(D, t); assert.ok(['spray', 'tilt', 'wobble', 'tumble', 'stuck', 'squeak', 'note'].includes(b.how), t); assert.ok(b.y > 0 && b.y < 1.7 && ['hammer', 'spanner'].includes(b.tool), t); for (const w of [b.text, b.broke]) assert.ok(w && w.split(' ').length <= 2, w); if (OUT[t]) at.yard++; else if (!D.rooms) at.hall++; else for (const r of D.rooms) if (r in at) at[r]++; }
  assert.ok(Object.keys(BREAKS).length >= 12); for (const k in at) assert.ok(at[k], 'nothing breaks: ' + k); for (const t of ['stove', 'fridge', 'toilet', 'window']) assert.ok(!BREAKS[t], t);
});
test('about one thing a day, in calm hours, never more than two, and nothing stops', () => {
  let n = 0, days = 0; const kinds = new Set(); for (let seed = 1; seed <= 8; seed++) { Math.random = seeded(seed); busySchool(); const rooms = L.s.rooms.map(r => [L.furnished(r), L.linked(r)]).join(); for (let i = 0; i < 2; i++) { assert.deepEqual(dayOf(), [], 'a quiet beginning'); L.endDay(); } let quiet = 0, two = 0;
    for (let d = 0; d < 25; d++) { if (L.calendar().kind !== 'school') { assert.deepEqual(dayOf(), [], 'festival and holidays'); L.endDay(); continue; } const l = dayOf(); days++; n += l.length; assert.ok(l.length <= 2); if (two) assert.equal(l.length, 0, 'a quiet day after two'); two = l.length === 2; quiet = l.length ? 0 : quiet + 1; assert.ok(quiet < 2, 'two quiet days'); for (const { m, b } of l) { assert.ok(m >= 540 && m <= 800, 'at ' + m); assert.ok(L.isBroken(b.it) && L.isBroken(b.id) && b.how && b.text); kinds.add(b.t); } if (l.length === 2) assert.ok(l[1].m - l[0].m >= 150); assert.equal(L.s.rooms.map(r => [L.furnished(r), L.linked(r)]).join(), rooms, 'a room stays ready'); for (const b of L.broken()) ok(L.fixed(b.id)); assert.equal(L.broken().length, 0); L.endDay(); } }
  assert.ok(n / days > .75 && n / days < 1.25, 'a day ' + n / days); assert.ok(kinds.size >= 7, [...kinds].join()); console.log('broken a day', (n / days).toFixed(2), 'kinds', kinds.size);
  busySchool(); L.s.mend.from = 1; for (let d = 0; d < 12; d++) { dayOf(); assert.ok(L.broken().length <= 2); L.endDay(); } assert.equal(L.broken().length, 2, 'nobody mends: two, not more');
  busySchool(); L.s.mend.from = 1; assert.deepEqual(dayOf(() => false), [], 'the simulation may say no'); assert.deepEqual(L.broken(), []); L.endDay(); assert.ok(dayOf(undefined, 700).every(q => q.m >= 700));
  busySchool(); L.s.classes = []; L.s.mend.from = 1; assert.deepEqual(dayOf(), []);
});
test('a broken thing: saved, moved, erased, undone, never a trace', () => {
  busySchool(); L.s.mend.from = 1; const got = () => { L.s.mend.now = []; for (let i = 0; i < 20; i++) { const l = dayOf(); if (l.length) return l[0].b; L.endDay(); } assert.fail('nothing broke'); };
  let b = got(); L.s.min = 700; L.load(copyOf(L.s)); assert.ok(L.isBroken(b.id)); assert.equal(L.broken()[0].text, b.text); const lots = copyOf(L.s.mend); L.load(copyOf(L.s)); assert.deepEqual(L.s.mend, lots); L.s.min = null;
  const swing = L.s.out.find(o => o.t === 'swing'); L.s.mend.now = [{ id: swing.id, t: 'swing', day: L.s.day, min: 600 }]; ok(L.moveThing(swing.id, 0, 36, 8)); assert.equal(L.broken()[0].it.x, L.s.out.find(o => o.id === swing.id).x); const at = L.s.out.find(o => o.id === swing.id);
  ok(L.erase(0, at.x, at.z)); assert.deepEqual(L.broken(), []); assert.ok(!L.isBroken(swing.id)); assert.equal(L.fixed(swing.id).ok, false); assert.deepEqual(L.s.mend.now, []); L.undo(); assert.ok(!L.isBroken(swing.id)); assert.equal(L.callFix(swing.id).ok, false); assert.equal(L.fixed(12345, true).ok, false);
});
test('the caretaker: called first, then the nearest, one job each; the thanks come once', () => {
  busySchool(); const [x, y, z] = ['swing', 'tree', 'seat'].map(t => L.s.out.find(o => o.t === t).id), far = { [x]: 5, [y]: 9, [z]: 1 }, d = b => far[b.id]; L.s.mend.now = [x, y, z].map(id => ({ id, t: L.s.out.find(o => o.id === id).t, day: 1, min: 600 }));
  let c = L.callFix(x); assert.deepEqual([c.ok, c.first, c.msg, c.point], [false, true, 'Найми мастера', ['people', 'cleaner']]); L.s.mend.now[0].called = undefined; const A = helper('cleaner'), B = helper('cleaner');
  assert.equal(L.takeJob(A, d).id, z); assert.equal(L.takeJob(B, d).id, x); assert.equal(L.takeJob(A, d).id, z, 'keeps it'); c = L.callFix(y); assert.deepEqual([c.ok, c.first, c.msg], [true, true, 'Мастер уже бежит']); assert.equal(L.callFix(y).first, false); assert.equal(L.takeJob(B, d).id, y, 'the call goes first'); L.load(copyOf(L.s)); assert.equal(L.takeJob(B, d).id, y); assert.equal(L.takeJob(A, d).id, z); L.fire(A); assert.equal(L.takeJob(B, b => b.id === y ? Infinity : d(b)).id, z, 'no way there');
  const m = L.s.money; assert.deepEqual(L.fixed(y), { ok: true, id: y, coins: 5, star: 1 }); assert.equal(L.s.money, m + 5); assert.equal(L.fixed(y, true).ok, false); assert.equal(L.s.money, m + 5); assert.deepEqual(L.fixed(z), { ok: true, id: z, coins: 0, star: 0 }); assert.equal(L.s.money, m + 5);
});
test('the evening: mended things are a joy, a missing caretaker is told once a thing, no fines', () => {
  busySchool(); for (const c of L.s.classes) c.happy = 50; const start = JSON.stringify(L.s), sink = L.s.items.find(i => i.t === 'sink').id, eve = fn => { Math.random = seeded(5); L.load(JSON.parse(start)); fn(); const e = L.endDay(); return [e, L.s.classes[0].happy, L.s.money]; }, brk = () => L.s.mend.now.push({ id: sink, t: 'sink', day: 1, min: 600 });
  const none = eve(() => {}); assert.equal(none[0].mended, null); assert.equal(none[0].broken, null); const good = eve(() => { L.s.mend.last = ['sink']; brk(); L.fixed(sink); }); assert.deepEqual(good[0].mended, { n: 1, icon: '🔧', text: 'Починили: 1' }); assert.equal(good[1], none[1] + 2); assert.equal(good[2], none[2]); assert.equal(L.endDay().mended, null);
  assert.equal(L.hireWorker('cleaner').ok, true); eve(() => {}); assert.equal(L.hireWorker('cleaner').msg, 'Пока всё цело'); const bad = eve(() => { L.s.mend.last = ['sink']; brk(); }); assert.deepEqual([bad[0].broken.text, bad[0].broken.point], ['Сломался кран. Нужен мастер', ['people', 'cleaner']]); assert.deepEqual(bad.slice(1), none.slice(1)); assert.equal(L.nextStep().key, 'fix'); assert.ok(L.advice().some(a => a.key === 'fix')); L.endDay(); assert.notEqual(L.nextStep()?.key, 'fix'); assert.ok(L.advice().some(a => a.key === 'fix')); ok(L.hireWorker('cleaner')); assert.ok(!L.advice().some(a => a.key === 'fix'));
});
test('things begin to break quietly, two days after there is a caretaker; or never', () => {
  const [a] = empty(1); autoPlan(L.openClass(a, 1)); L.s.opts.all = false; assert.deepEqual(dayOf(), []); assert.equal(L.s.mend.from, null, 'not before somebody can mend it'); L.s.un.cleaner = 1; assert.deepEqual(dayOf(), []); assert.equal(L.s.mend.from, L.s.day + 2);
  const old = copyOf(L.s); delete old.mend; old.day = 9; L.load(old); assert.deepEqual(dayOf(), []); assert.equal(L.s.mend.from, 11); assert.ok(L.unlocked('cleaner'));
  school({ all: true, litter: 'none', breaks: false }); autoPlan(L.openClass(makeRoom('class', 0, 8, 6, 5, 5), 1)); L.s.mend.from = 1; for (let i = 0; i < 20; i++) { assert.deepEqual(dayOf(), []); const e = L.rollEvent(() => .3); assert.notEqual(e?.id, 'window'); if (e) L.answerEvent(1); L.endDay(); } assert.equal(L.broken().length, 0); assert.ok(!L.unlocked('cleaner'), 'nobody offers a job that is not there'); assert.ok(!L.canHireWorker('cleaner'));
});

/* ---------- things open by themselves ---------- */
test('every key opens once, and nothing opens before what it needs', () => {
  const all = [...START, ...OPENINGS.flatMap(o => o.unlock)]; assert.equal(new Set(all).size, all.length, 'twice'); assert.equal(new Set(OPENINGS.map(o => o.id)).size, OPENINGS.length); L.load(L.newState());
  const check = () => { for (const o of OPENINGS) if (o.after && L.s.opened.includes(o.id)) assert.ok(L.s.opened.includes(o.after)); const un = L.unlocked, room = r => r && Object.keys(ROOMS[r].need).every(un);
    for (const r in ROOMS) if (un(r)) assert.ok(room(r), 'furniture of ' + r); for (const k in ITEMS) if (un(k) && ITEMS[k].rooms && !FESTIVE[k]) assert.ok(ITEMS[k].rooms.some(un), 'no room for ' + k);
    for (const w in WORKERS) if (un(w) && WORKERS[w].room) assert.ok([].concat(WORKERS[w].room).some(un), w); if (un('canteen')) assert.ok(un('truck') && un('dish') && un('washer'), 'lunch needs all of it'); if (un('g5')) assert.ok(un('gym') && un('music'), 'rooms of the fifth grade'); if (un('work')) assert.ok(un('g5')); };
  check(); for (const k of ['class', 'window', 'poster', 'swing', 'tree', 'day', 'c:people', 'c:plan']) assert.ok(L.unlocked(k), k); assert.deepEqual(L.s.fresh, {});
  for (const o of [...OPENINGS.filter(o => !o.stars), ...OPENINGS.filter(o => o.stars)]) { const n = L.nextOpening(); assert.deepEqual([n.id, n.text], [o.id, o.text]); assert.ok(n.a < n.b && n.a >= 0); assert.ok(n.things.length > 1 && n.things.length < 6, o.id + ' ' + n.things); for (const k of n.things) assert.ok(!L.unlocked(k) && (ROOMS[k] || ITEMS[k] || OUT[k] || WORKERS[k] || /^g[2-9]$/.test(k)), k); for (const k of o.unlock) L.s.un[k] = 1; L.s.opened.push(o.id); check(); }
  const real = OPENINGS.map(o => o.check); try { for (let seed = 1; seed <= 200; seed++) { // conditions met in any order at all
    Math.random = seeded(seed); L.load(L.newState()); const done = new Set(); OPENINGS.forEach(o => { o.check = () => [done.has(o.id) ? 1 : 0, 1]; });
    for (const o of OPENINGS.map(o => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map(e => e[1])) { done.add(o.id); while (L.open()) check(); } assert.equal(L.s.opened.length, OPENINGS.length); assert.equal(L.nextOpening(), null); L.load(L.newState());
  } } finally { OPENINGS.forEach((o, i) => { o.check = real[i]; }); } for (const o of OPENINGS) { for (const k of o.unlock) L.s.un[k] = 1; L.s.opened.push(o.id); }
  assert.equal(L.nextOpening(), null); assert.deepEqual(everyKey().filter(k => !L.unlocked(k)), []); L.load(L.newState({ all: true })); assert.equal(L.nextOpening(), null); assert.equal(L.open(), null); assert.deepEqual(everyKey().filter(k => !L.unlocked(k)), []);
});
test('a school that never has 4 stars gets everything but those two openings', () => {
  const stars = OPENINGS.filter(o => o.stars), real = stars.map(o => o.check); begin(); stars.forEach(o => { o.check = () => [3, 4]; });
  try { for (let d = 0; !L.nextOpening()?.id.match(/joy|smart/); d++) { assert.ok(d < 20, 'held back at ' + L.nextOpening().id); oneDay(); legal(); } assert.deepEqual(OPENINGS.filter(o => !(o.id in came)).map(o => o.id), ['joy', 'smart']); assert.deepEqual([L.nextOpening().id, L.nextOpening().a, L.nextOpening().b], ['joy', 3, 4]); }
  finally { stars.forEach((o, i) => { o.check = real[i]; }); } play(); assert.deepEqual(everyKey().filter(k => !L.unlocked(k)), []);
});
test('several conditions at once: one opening a call; fresh, undo, a save in the middle', () => {
  begin({ money: 1e5 }); assert.equal(L.open(), null); room('class'); invite(1); plans(); L.endDay(); L.endDay(); came = {}; L.s.opened = []; L.s.fresh = {}; L.s.un = Object.fromEntries(START.map(k => [k, 1])); ok(L.addOut('tree', 2, 2)); const coins = L.s.money, grown = L.waiting(0).length;
  assert.deepEqual([L.open().id, L.open().id], ['first', 'day']); assert.ok(L.s.fresh.wc && L.s.fresh.cleaner && !L.s.fresh.tree); assert.equal(L.s.money, coins); assert.deepEqual(L.nextOpening(), { id: 'two', text: '2 класса', a: 1, b: 2, things: ['canteen', 'dish', 'washer', 'truck'] });
  assert.ok(L.canUndo()); ok(L.undo()); assert.ok(L.unlocked('wc') && L.s.fresh.wc); L.seen(['wc', 'tree']); assert.ok(!L.s.fresh.wc && L.s.fresh.toilet); const s = copyOf(L.s); L.load(copyOf(s)); assert.deepEqual([L.s.opened, L.s.fresh, L.s.un, L.s.money], [s.opened, s.fresh, s.un, s.money]); assert.equal(L.nextOpening().id, 'two');
  const c = L.s.classes[0]; L.closeClass(c); assert.ok(L.unlocked('wc'), 'what is open stays open'); assert.equal(grown, 0);
  const more = copyOf(s); more.opened = more.opened.filter(id => id !== 'first'); delete more.un.clock; delete more.un.seat; L.load(more); assert.deepEqual([L.nextOpening().id, L.nextOpening().things], ['first', ['seat', 'clock']], 'one added later in the middle comes next'); // and shows only what is new
  const less = copyOf(s); less.opened = ['day']; L.load(less); assert.ok(L.s.opened.includes('first'), 'all its things are open: done without a word');
});
test('coins of the secret button: whole, limited, untouched by undo and redo, not in the evening sum', () => {
  school({ all: true }); const m = L.s.money; for (const n of [0, -5, 1.5, 1e6 + 1, NaN, Infinity, '50', null, undefined]) assert.equal(L.addMoney(n), 0); assert.equal(L.s.money, m);
  ok(L.addOut('swing', 33, 5)); const spent = m - L.s.money; assert.equal(L.addMoney(777), 777); ok(L.addOut('tree', 2, 2)); const end = L.s.money; ok(L.undo()); ok(L.undo()); assert.equal(L.s.money, m + 777); ok(L.redo()); assert.equal(L.s.money, m + 777 - spent); ok(L.redo()); assert.equal(L.s.money, end);
  const e = L.endDay(); assert.equal(L.s.money, end + e.state + e.bonus - e.pay - e.food); L.s.money = 9999990; assert.equal(L.addMoney(1e6), 9); assert.equal(L.addMoney(5), 0); L.endDay(); assert.equal(L.s.money, 9999999);
  begin(); L.addMoney(1e6); assert.equal(L.open(), null);
});
test('old saves: an earned reward is paid once, whatever the save calls the task', () => {
  begin({ money: 1e6 }); play(); for (const k of ['staff', 'gym', 'kitchen', 'rektor', 'music', 'work']) assert.ok(have(k), k); for (const w of ['cook', 'rektor']) assert.ok(L.hireWorker(w).ok || L.s.workers.some(q => q.role === w), w); for (const k of ['swing', 'slide', 'busstop', 'cars', 'stadium']) assert.ok(out(k), k); assert.ok([1, 2, 3, 4].every(upper)); assert.ok(invite(5) && invite(9)); for (const r of L.s.rooms) giveWindows(r);
  const c0 = L.s.rooms.find(r => r.id === L.s.classes[0].room); for (const p of Object.keys(c0.cells)) if (L.decorIn(L.s.classes[0]) < 3) { const [x, z] = p.split(',').map(Number); L.addItem('plant', c0.f, x, z); for (const [i, j] of [[.5, .1], [.5, .9], [.1, .5], [.9, .5]]) L.addWallThing('poster', c0.f, x + i, z + j); }
  plans(); for (const c of L.s.classes) c.happy = c.smart = 99; const rich = copyOf(L.s), poor = copyOf(L.newState({ money: 700 }));
  const as = (s, at, more) => { const o = { ...copyOf(s), at, task: 3, clean: 2, ...more }; delete o.opened; delete o.fresh; if (at === undefined) delete o.at; L.load(o); const m = L.s.money; L.load(copyOf(L.s)); assert.equal(L.s.money, m, 'only once'); return m - s.money; };
  assert.equal(OLD_TASKS.length, 39); for (const t of OLD_TASKS) for (const at of t.at) { assert.equal(as(rich, at), t.pay, at); if (!/чистых|сломалась/.test(at)) assert.equal(as(poor, at), 0, at); }
  assert.equal(as(rich, undefined, { task: 17 }), 250); assert.equal(as(rich, undefined, { task: 38 }), 0, 'all were done'); assert.equal(as(rich, undefined, { task: 39, feast: 1 }), 0); assert.equal(as(poor, 'Вещь сломалась! Нужен мастер', { mend: { ...poor.mend, wait: 1 } }), 0);
  const v1 = JSON.parse(fs.readFileSync(new URL('./v1-save.json', import.meta.url), 'utf8')), m = v1.money; for (const c of v1.classes) c.happy = 99; L.load(v1); assert.equal(L.s.money, m + 300);
  const all = { ...copyOf(rich), at: 'Построй спортзал', task: 27, opts: { litter: 'grow', all: true } }; delete all.opened; L.load(all); assert.equal(L.s.money, rich.money + 350); assert.equal(L.nextOpening(), null); assert.ok(L.s.opts.all && L.s.opts.breaks);
  const mid = copyOf(poor); mid.un = Object.fromEntries(['c:build', 'floor', 'wall', 'wc', 'toilet', 'sink', 'staff', 'sofa', 'bin', 'obin', 'cleaner', 'seat', 'slide'].map(k => [k, 1])); delete mid.opened; mid.at = 'Построй парковку для грузовика'; L.load(mid); assert.deepEqual(L.s.opened, ['first', 'day', 'garden', 'feasts'].filter(id => OPENINGS.find(o => o.id === id).unlock.every(k => L.s.un[k]))); assert.equal(L.nextOpening().id, 'two');
});

/* ---------- several buildings ---------- */
const empty14 = (opts = {}) => { L.load(L.newState({ all: true, ...opts })); L.s.money = 1e6; };
const house = (x, z, w = 8, h = 7) => { ok(L.addFloor(0, x, z, w, h)); const b = L.buildingAt(x, z); while (!L.wallsDone(0, L.buildingAt(x, z))) { const e = L.missingWalls(0, L.buildingAt(x, z))[0]; ok(L.addWall(0, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } ok(L.addDoor(x + b.w / 2 - .5, z + b.h)); return L.buildingAt(x, z); };
const TEN = [[1, 1], [11, 1], [21, 1], [31, 1], [1, 10], [11, 10], [21, 10], [31, 10], [1, 19], [11, 19]];
const parts = () => { // what must be true of every school
  const all = L.buildings(), cell = new Map(); all.forEach((b, n) => { assert.equal(b.n, n); assert.equal(b.main, !n); for (const c of b.cells) { assert.ok(!cell.has(c.join())); cell.set(c.join(), n); assert.equal(L.buildingAt(...c), b); } }); assert.equal(cell.size, L.cells(0));
  for (const [k, n] of cell) { const [x, z] = k.split(',').map(Number); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) assert.ok([undefined, n].includes(cell.get([x + i, z + j].join())), 'two houses too near at ' + k); }
  assert.equal(all.reduce((n, b) => n + b.doors.length, 0), L.s.doors.length); if (L.s.doors[0]) assert.equal(all[0], L.buildingAt(L.s.doors[0].x, L.s.doors[0].z));
  L.s.floors.forEach((fl, f) => { if (f) for (const k in fl.cells) assert.ok(L.s.floors[f - 1].cells[k], 'floor in the air'); }); assert.equal(L.s.floors.length, Math.max(1, ...all.map(b => b.height)));
  for (const b of all) for (let f = 1; f < b.height; f++) assert.ok(b.stairs.some(q => q.top >= f), 'a storey without stairs');
  for (const r of L.s.rooms) { const o = new Set(Object.keys(r.cells).map(k => L.buildingAt(...k.split(',').map(Number)))); assert.equal(o.size, 1); assert.ok(![...o].includes(null)); if (r.type !== 'stairs' && !L.linked(r) && L.s.doors.length) assert.ok(L.wayDoor(r), 'shut, and nobody says why'); }
};
test('ten small houses: a school like any other', () => {
  empty14(); const first = house(...TEN[0]); assert.ok(first.main); for (const [x, z] of TEN.slice(1)) house(x, z); assert.equal(L.buildings().length, 10); assert.equal(L.storeys(), 10); assert.equal(L.s.stairs, null); parts();
  const r = TEN.map(([x, z], i) => makeRoom(['class', 'class', 'wc', 'canteen', 'dish', 'staff', 'class', 'gym', 'class', 'class'][i], 0, x, z, 6, i === 7 ? 6 : 5)); assert.ok(r.every(L.linked)); parts(); legal();
  staff(8); for (const q of r.filter(q => q.type === 'class')) { const c = L.openClass(q, 1); if (c) autoPlan(c); } assert.ok(L.s.classes.length > 2); L.endDay(); legal();
  const go = (a, b) => { const p = [a]; while (p.at(-1) !== b) { const n = L.nextCell(p.at(-1), b); assert.ok(n >= 0 && p.length < 300); p.push(n); } return p; }, mid = q => L.ci(0, q.x + 2, q.z + 4); assert.ok(go(mid(r[0]), mid(r[9])).some(c => { const p = L.cxyz(c); return !L.isFloor(0, p.x, p.z); }), 'over the yard');
  const n = L.s.rooms.length, kept = L.s.rooms.filter(q => q !== r[4]); ok(L.erase(0, r[4].x, r[4].z, undefined)); for (const i of L.itemsIn(r[4])) L.erase(0, i.x, i.z); if (L.s.rooms.length === n) ok(L.erase(0, r[4].x, r[4].z)); assert.deepEqual(L.s.rooms, kept);
  const [x, z] = TEN[4], b = L.buildingAt(x, z); ok(L.erase(0, b.doors[0].x, b.doors[0].z)); ok(L.eraseMany(0, Array.from({ length: 7 }, (_, j) => Array.from({ length: 8 }, (_, i) => [x + (j % 2 ? 7 - i : i), z + j])).flat(), 'floor')); assert.equal(L.buildings().length, 9); assert.deepEqual(L.s.rooms, kept); parts(); L.undo(); assert.equal(L.buildings().length, 10); parts();
});
test('two houses touch or stand two cells apart', () => {
  empty14(); house(5, 5); const p = L.floorPlan(0, 14, 5, 6, 6); assert.equal(p.msg, 'Соедини или отступи 2 клетки'); assert.ok(p.close.some(([x]) => x === 12)); assert.ok(!L.floorPlan(0, 13, 12, 5, 5).ok, 'corner to corner is too near'); assert.ok(L.floorPlan(0, 15, 5, 6, 6).ok); assert.match(L.floorPlan(0, 25, 5, 2, 6).msg, /^Нужно место/); assert.ok(L.floorPlan(0, 13, 6, 1, 1).ok, 'the first house grows by any piece');
  house(15, 5, 8, 7); ok(L.addDoor(18.5, 5)); assert.equal(L.buildings().length, 2); assert.equal(L.floorPlan(0, 13, 7, 1, 1).msg, 'Соедини или отступи 2 клетки'); const was = JSON.stringify(L.s.rooms); ok(L.addFloor(0, 13, 7, 2, 2)); assert.equal(L.buildings().length, 1); assert.equal(L.buildings()[0].doors.length, 3); assert.equal(JSON.stringify(L.s.rooms), was); L.undo(); assert.equal(L.buildings().length, 2); parts();
});
test('every building has its own walls, stairs and height', () => {
  empty14(); house(3, 3, 9, 9); house(20, 3, 9, 9); const at = (x, z = 3) => L.buildingAt(x, z); ok(L.addRoom('stairs', 0, 4, 3)); assert.equal(L.addRoom('stairs', 0, 8, 3).msg, 'Лестница уже есть'); ok(L.addFloor(0, 35, 3, 5, 5)); // the third has no walls yet
  assert.ok(L.canFloor(1)); assert.ok(L.canFloor(1, at(3))); assert.ok(!L.canFloor(1, at(20))); assert.equal(L.floorPlan(1, 20, 3, 9, 9).msg, 'Нужна лестница'); const p = L.floorPlan(1, 3, 3, 9, 9); assert.ok(p.ok, p.msg); assert.deepEqual(p.opens, [{ x: 4, z: 3 }]); assert.equal(p.cost, p.list.length * 5); ok(L.addFloor(1, 3, 3, 9, 9)); assert.equal(L.cells(1), 81); assert.equal(at(3).height, 2); assert.equal(at(20).height, 1); parts();
  L.undo(); assert.equal(L.s.floors.length, 1); L.redo(); assert.equal(at(3).height, 2); ok(L.addRoom('stairs', 0, 21, 3)); assert.equal(at(20).stairs.length, 1); assert.equal(L.floorPlan(2, 3, 3, 9, 9).msg, 'Сначала подними все стены');
  ok(L.addFloor(1, 20, 3, 9, 9)); parts(); assert.equal(L.addRoom('class', 1, 23, 3, 5, 5).msg, 'Сначала подними все стены'); while (!L.wallsDone(1, at(20))) { const e = L.missingWalls(1, at(20))[0]; ok(L.addWall(1, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } const r = makeRoom('class', 1, 23, 3, 5, 5); assert.ok(L.linked(r)); assert.ok(!L.wallsDone(1, at(3)));
  assert.equal(L.erase(0, 21, 3).msg, 'Лестница нужна. Сверху этаж'); assert.equal(L.storeys(), 3); assert.deepEqual(L.s.stairs, { x: 4, z: 3 }, 'of the main building'); assert.equal(L.addRoom('class', 0, 35, 3, 4, 5).msg, 'Сначала подними все стены'); legal();
});
test('things in the yard never shut a house', () => {
  empty14(); const b = house(12, 8), d = b.doors[0]; for (let i = -1; i < 2; i++) L.addOut('tree', d.x + i, d.z + 2); L.addOut('tree', d.x - 2, d.z + 1); for (let x = 5; x < 26; x++) for (let z = 4; z < 22; z++) L.addOut('tree', x, z); makeRoom('class', 0, 12, 8, 5, 5); assert.ok(L.s.rooms.every(L.linked)); const c = L.ci(0, d.x, d.z + 1); assert.ok(L.nextCell(L.ci(0, 0, 31), c) >= 0); parts();
});
test('coming late from far away: a word, until one more is built', () => {
  empty14(); house(3, 3, 12, 12); house(28, 3, 12, 12); makeRoom('wc', 0, 3, 3, 3, 3); staff(4); const c = L.openClass(makeRoom('class', 0, 30, 3, 5, 5), 1); autoPlan(c); const far = () => L.advice().find(a => a.key === 'far');
  L.cameLate('wc'); L.endDay(); assert.ok(!far(), 'once is nothing'); for (let i = 0; i < 6; i++) L.cameLate('wc'); assert.ok(!far()); L.endDay(); assert.equal(far().text, 'Далеко идти. Построй ещё туалет'); L.load(JSON.parse(JSON.stringify(L.s))); assert.ok(far()); makeRoom('wc', 0, 36, 3, 3, 3); assert.ok(!far()); L.endDay(); assert.ok(!far());
});
// Draws, joins, parts, raises, erases at random: nothing is lost, and every shut room says why.
function anySchool(seed, steps = 120) {
  const rnd = Math.random = seeded(seed), R = n => Math.floor(rnd() * n), one = a => a[R(a.length)], snap = () => JSON.stringify([L.s.money, L.s.floors, L.s.doors, L.s.rooms, L.s.items, L.s.wall, L.s.out, L.s.paths, L.s.stairs, L.s.classes.map(c => [c.id, c.kids.length]).sort()]); empty14(); staff(6); const seen = { most: 0, high: 0, undone: 0 };
  for (let i = 0; i < steps; i++) {
    const f = R(L.s.floors.length + 1) % L.MAXF, x = R(42), z = R(26), k = R(16), was = snap(), kids = L.kids() + L.s.queue.length; let r = null;
    const up = L.buildings().filter(b => b.stairs.length); if (k < 1 && up.length) { const { x, z, w, h, height } = one(up), n = () => L.buildingAt(x, z) || L.buildings()[0]; while (!L.wallsDone(height - 1, n())) { const e = L.missingWalls(height - 1, n())[0]; if (!e || !L.addWall(height - 1, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2).ok) break; } if (height < 5) L.addFloor(height, x, z, w, h); }
    else if (k < 4) r = L.addFloor(rnd() < .5 ? 0 : f, x, z, 2 + R(10), 2 + R(9)); else if (k < 7) { const b = one(L.buildings()), g = b && R(b.height); if (b) { while (!L.wallsDone(g, L.buildingAt(b.x, b.z) || b) && rnd() < .99) { const e = L.missingWalls(g, L.buildings()[b.n])[0]; if (!e) break; L.addWall(g, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); } if (!b.doors.length) { const e = one(L.perimeter(0, L.buildings()[b.n])); L.addDoor(e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); } } }
    else if (k < 9) { const b = one(L.buildings()); if (b) { const [a, c] = one(b.cells); r = L.addRoom(rnd() < .35 ? 'stairs' : one(['class', 'wc', 'staff', 'gym']), rnd() < .6 ? 0 : R(b.height), a, c, 3 + R(3), 3 + R(3)); } }
    else if (k < 10) { const q = one(L.s.rooms); if (q && q.type !== 'stairs' && L.s.doors.length) { giveDoor(q); furnish(q); if (q.type === 'class' && !L.classOf(q) && L.linked(q)) L.openClass(q, 1); } }
    else if (k < 13) { const b = one(L.buildings()), [a, c] = b ? one(b.cells) : [x, z], g = b ? R(b.height) : 0, line = [[a, c], [a + (rnd() < .5 ? 0 : R(19) - 9), c + R(19) - 9]], n = L.s.rooms.length, p = L.eraseManyPlan(g, line); r = L.eraseMany(g, line); if (r.ok) assert.equal(L.s.rooms.length, n - (p.rooms || []).length); }
    else if (k < 14) { const d = one(L.s.doors); if (d) r = rnd() < .5 ? L.erase(0, d.x, d.z, d.id) : L.moveThing(d.id, 0, x + .5, z + .5); } else if (k < 15) r = L.addOut(one(Object.keys(OUT)), x, z, R(4)); else if (L.canUndo()) L.undo();
    if (r && !r.ok) assert.equal(snap(), was, 'a refusal changed something'); if (r?.ok && snap() !== was && L.canUndo() && rnd() < .3) { const now = snap(); L.undo(); assert.equal(snap(), was, 'undo ' + k); parts(); if (L.redo()) assert.equal(snap(), now); else assert.equal(L.redoMsg(), 'Тут уже учатся дети'); seen.undone++; }
    if (L.kids() + L.s.queue.length < kids) assert.fail('a child is lost'); parts(); legal(); L.advice(); seen.most = Math.max(seen.most, L.buildings().length); seen.high = Math.max(seen.high, ...L.buildings().map(b => b.height));
  }
  return seen;
}
test('any school at random: buildings begin, join, part and go', () => { const real = Math.random; let most = 0, high = 0; try { for (let seed = 1; seed <= 25; seed++) { let e; try { e = anySchool(seed); } catch (err) { err.message = `seed ${seed}: ${err.message}`; throw err; } most = Math.max(most, e.most); high = Math.max(high, e.high); } } finally { Math.random = real; } console.log('at random: houses', most, 'storeys', high); assert.ok(most > 3, 'houses ' + most); assert.ok(high > 2, 'storeys ' + high); });
test('old saves are one building and open as they were', () => {
  const all = { 1: JSON.parse(fs.readFileSync(new URL('./v1-save.json', import.meta.url), 'utf8')), ...JSON.parse(fs.readFileSync(new URL('./old-saves.json', import.meta.url), 'utf8')) };
  for (const [k, v] of Object.entries(all)) { const [st, undo] = Array.isArray(v) ? v : [v], was = copyOf(st), stairs = was.stairs || null; L.load(copyOf(st), undo && copyOf(undo)); assert.equal(L.buildings().length, 1, 'save ' + k); assert.deepEqual(L.s.stairs, stairs); assert.deepEqual(L.s.floors.map(f => Object.keys(f.cells).length), was.floors.map(f => Object.keys(f.cells).length)); assert.equal(L.buildings()[0].height, L.s.floors.length); assert.equal(L.s.far, undefined); parts(); while (L.canUndo() && L.undo()) parts(); }
});
