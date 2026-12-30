import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import * as L from '../src/logic.js'; import { TASKS, ROOMS, ITEMS, OUT, SUBJ, ACT, FOOD, WORKERS, EVENTS } from '../src/data.js';
const ok = r => { assert.ok(r?.ok, r?.msg); return r; };
const walk = (a, b) => { let c = a, n = 0; while (c !== b) { c = L.nextCell(c, b); assert.ok(c >= 0, 'no way'); assert.ok(++n < 400, 'loop'); } return n; };
const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; ok(L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } assert.ok(L.wallsDone(f)); };
function school(opts) { L.load(L.newState(opts)); ok(L.addFloor(0, 8, 6, 20, 13)); walls(0); ok(L.addDoor(18.5, 19)); }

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
test('rooms never block each other', () => {
  school({ all: true }); ok(L.addRoom('class', 0, 8, 6, 5, 5));
  assert.ok(!L.addRoom('class', 0, 8, 11, 20, 8).ok, 'entrance blocked');
  ok(L.addRoom('canteen', 0, 13, 6, 5, 5)); for (const r of L.s.rooms) walk(L.ci(0, 0, 31), L.ci(0, r.door.x, r.door.z));
});
test('auto furniture makes every room usable at its smallest size', () => {
  for (const t in ROOMS) if (t !== 'stairs') { school({ all: true }); const [w, h] = ROOMS[t].min; const r = ok(L.addRoom(t, 0, 9, 7, w, h)), room = L.s.rooms.find(q => q.id === r.id); ok(L.furnish(room)); assert.ok(L.furnished(room), t); 
    school({ all: true }); const r2 = ok(L.addRoom(t, 0, 9, 7, h, w)), q = L.s.rooms.find(e => e.id === r2.id); ok(L.furnish(q)); assert.ok(L.furnished(q), t + ' turned'); }
});
test('children can walk to every desk, also on floor 3', () => {
  school({ all: true }); ok(L.addRoom('stairs', 0, 20, 6)); const start = L.ci(0, 0, 31);
  for (let f = 0; f < 3; f++) {
    if (f) { L.openFloor(f); ok(L.addFloor(f, 8, 6, 20, 13)); walls(f); }
    const id = ok(L.addRoom('class', f, 8, 6, 5, 6)).id, r = L.s.rooms.find(q => q.id === id); ok(L.furnish(r));
    for (const i of L.itemsIn(r)) { walk(start, L.ci(f, i.x, i.z)); walk(L.ci(f, i.x, i.z), start); }
  }
});
test('a teacher cannot be in two classes at once; days pay money', () => {
  school({ all: true }); const mk = x => { const id = ok(L.addRoom('class', 0, x, 6, 5, 5)).id, r = L.s.rooms.find(q => q.id === id); ok(L.furnish(r)); return L.openClass(r, 1); };
  const a = mk(8), b = mk(14); for (let i = 0; i < 4; i++) L.hire(L.s.cands[0].id);
  L.autoPlan(a); L.autoPlan(b);
  for (let i = 0; i < 6; i++) if (a.plan[i].t) assert.notEqual(a.plan[i].t, b.plan[i].t);
  const m = L.s.money; for (let i = 0; i < 6; i++) L.endDay(); assert.ok(L.s.money > m); assert.ok(L.avgStars() >= 4);
  L.fire(a.plan[0].t); assert.equal(a.plan[0], null);
});

/* ---------- a player who only uses what the game offers ---------- */
const seeded = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const build = (...a) => { const { id } = ok(L.addRoom(...a)); return L.s.rooms.find(r => r.id === id); };
const noCoins = r => /^Мало монет|^Оставь монеты/.test(r.msg);
// Does it, waiting for coins day by day. false: not possible here, whatever the money.
function buy(f) {
  for (let d = 0; d < 60; d++) { const r = f(); if (r.ok) return r; if (!noCoins(r)) return false; if (!L.unlocked('day')) return false; L.endDay(); }
  assert.fail('waited 60 days for coins at task ' + L.s.task);
}
const wallAll = f => { if (!f && !L.cells(0)) DO['Нарисуй пол школы'](); while (!L.wallsDone(f)) { const e = L.missingWalls(f)[0]; if (!buy(() => L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2))) return false; } return true; };
function grow() { // more floor: beside the school, else upstairs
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
  if (!L.cells(0)) DO['Нарисуй пол школы'](); if (!L.s.doors.length) DO['Поставь входную дверь'](); // undone after the reward
  const [a, b] = ROOMS[t].min;
  for (let n = 0; n < 12; n++) {
    let doorless = false;
    for (let f = 0; f < L.s.floors.length; f++) {
      if (!wallAll(f)) return false;
      const sizes = t === 'class' ? [[5, 6], [5, 5], [a, b]] : [[a, b], [b, a]];
      for (const [w, h] of sizes) for (let z = 1; z < 26; z++) for (let x = 1; x < 43; x++) {
        if (!L.isFloor(f, x, z)) continue;
        const p = L.roomPlan(t, f, x, z, w, h); if (p.msg === 'Поставь сюда входную дверь') doorless = true; if (!p.ok && !noCoins(p)) continue;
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
const fill = r => { for (let i = 0; i < 40 && !L.furnished(r); i++) { L.furnish(r); if (!L.furnished(r)) { if (!L.unlocked('day')) return false; L.endDay(); } } return L.furnished(r); };
const have = t => { if (L.ready(t)) return true; const r = L.s.rooms.find(q => q.type === t) || room(t); if (!r) return false; if (fill(r)) return true; if (!L.classOf(r)) for (const i of L.itemsIn(r)) L.erase(i.f, i.x, i.z); return fill(r); };
function out(t) { for (let z = 0; z < 30; z++) for (let x = 43; x >= 0; x--) { const p = L.outPlan(t, x, z); if ((p.ok || noCoins(p)) && buy(() => L.addOut(t, x, z))) return true; } return false; }
const plans = () => { while (L.s.teachers.length < L.s.classes.length + 3) L.hire(L.s.cands[0].id); for (const c of [...L.s.classes].sort((a, b) => b.grade - a.grade)) c.plan = Array(6).fill(null); for (const c of L.s.classes) L.autoPlan(c); };
function open(g) {
  const r = L.s.rooms.find(q => q.type === 'class' && !L.classOf(q)) || room('class'); if (!r || !fill(r)) return false;
  const grade = g || L.grades().find(q => L.nextLetter(q)); assert.ok(L.openClass(r, grade)); plans(); return true;
}
const days = (n, done) => { for (let i = 0; i < n && !done(); i++) { plans(); L.endDay(); } return done(); };
const isDone = () => L.progress().done;
const until = f => { for (let i = 0; i < 12 && !isDone(); i++) if (!f()) return false; return isDone(); };
// What the evening list of reasons tells a child to repair.
const repair = () => { L.s.litter = []; if (!L.s.classes.length) open(1); if (L.unlocked('g2')) have('wc'); if (L.unlocked('canteen')) { L.outs(o => o.t === 'truck') || out('truck'); have('canteen') && have('dish'); if (!L.kitchen()) L.hireWorker('washer'); } return true; };
function upper(f) { // a storey of 21 cells or more, round the stairs; the storeys below must carry it
  if (!L.s.stairs && !room('stairs') || !wallAll(f - 1)) return false; L.openFloor(f); const { x, z } = L.s.stairs, x0 = Math.max(1, Math.min(x - 3, 34)), z0 = Math.max(1, Math.min(z - 1, 18));
  if (L.cells(f) < 21) for (let g = 0; g <= f; g++) {
    const p = L.floorPlan(g, x0, z0, 9, 8); if (p.ok || noCoins(p)) { buy(() => L.addFloor(g, x0, z0, 9, 8)); if (!wallAll(g)) return false; }
  }
  for (let n = 0; n < 9 && L.cells(f) < 21; n++) for (let g = 1; g <= f; g++) for (let z = 1; z < 26; z += 3) for (let x = 1; x < 43; x += 3) if (L.floorPlan(g, x, z, 7, 5).list.length) buy(() => L.addFloor(g, x, z, 7, 5));
  for (let g = 1; g < f; g++) wallAll(g);
  return L.cells(f) > 20 && wallAll(f);
}
const DO = {
  'Нарисуй пол школы': () => until(() => L.addFloor(0, 8, 6, 20, 13).ok || grow()), 'Подними все стены': () => wallAll(0),
  'Поставь входную дверь': () => wallAll(0) && L.perimeter(0).some(e => L.addDoor(e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2).ok),
  'Построй первый класс': () => !!room('class'), 'Поставь доску, стол и 4 парты': () => have('class'), 'Найми двух учителей': () => { while (L.s.teachers.length < 2) L.hire(L.s.cands[0].id); return true; },
  'Нажми на класс. Открой 1A': () => open(1), 'План: 3 урока и игры': () => { if (!L.s.classes.length) open(1); plans(); return true; }, 'Начни первый день': () => { L.endDay(); return true; },
  'Поставь 2 игры во дворе': () => until(() => out(L.s.out.some(o => o.t === 'swing') ? 'slide' : 'swing')), 'Построй остановку для автобуса': () => out('busstop'), 'Сделай туалет с раковиной': () => have('wc'),
  'Открой ещё один класс': () => until(open), 'Построй парковку для грузовика': () => out('truck'),
  'Столовая, маленькая кухня и мойщик': () => { L.hireWorker('washer'); return have('canteen') && have('dish'); }, 'Найми уборщика и поставь урну': () => { L.hireWorker('cleaner'); return out('obin'); },
  'Коммуна просит: 5 звёзд за учёбу': () => repair() && days(15, isDone), 'Построй лестницу': () => !!room('stairs'),
  'Построй второй этаж': () => upper(1),
  'Пусть будет 3 класса': () => until(open), 'Построй учительскую и парковку машин': () => have('staff') && (L.outs(o => o.t === 'cars') > 0 || out('cars')),
  'Коммуна просит: настроение 5 звёзд': () => { repair(); L.s.food = 'pizza'; while (L.outs(o => OUT[o.t].play) < 4) if (!out('sandbox')) return false; for (let i = 0; i < 10; i++) out('flowers'); return days(15, isDone); },
  'Построй спортзал': () => have('gym'), 'Открой класс 5A': () => open(5), 'Большая кухня и повар': () => { L.hireWorker('cook'); return have('kitchen'); }, 'Коммуна просит: 2 чистых дня': () => { L.s.litter = []; return days(3, isDone); },
  'Построй кабинет музыки': () => have('music'), 'Построй мастерскую': () => have('work'), 'Построй стадион': () => out('stadium'), 'Пусть учатся 50 детей': () => until(open),
  'Коммуна просит: всем 4 звезды': () => repair() && days(20, isDone), 'Открой класс 9A': () => open(9),
  'Построй все 5 этажей': () => [1, 2, 3, 4].every(upper),
};
// Takes down everything that may be taken down, top floor first. Every coin comes back.
function clean() {
  for (const o of [...L.s.out]) L.erase(0, o.x, o.z); for (const k in L.s.paths) L.erase(0, ...k.split(',').map(Number));
  for (const i of [...L.s.items]) { const r = L.roomAt(i.f, i.x, i.z); if (!r || !L.classOf(r)) L.erase(i.f, i.x, i.z); }
  for (const r of [...L.s.rooms]) if (!L.classOf(r)) L.erase(r.f, r.x, r.z);
  for (let n = 0; n < 5; n++) for (let f = 4; f >= 0; f--) for (const k of Object.keys(L.s.floors[f]?.cells || {})) { const [x, z] = k.split(',').map(Number); if (L.cells(f) > 60 && !L.roomAt(f, x, z)) L.erase(f, x, z); }
}
let cleaned = 0;
function solve() {
  const t = L.task(); if (isDone()) return; const act = DO[t.text]; assert.ok(act, 'test does not know: ' + t.text);
  if (act() !== false && isDone()) return;
  cleaned++; clean(); if (!isDone()) act(); assert.ok(isDone(), `stuck at ${L.s.task} "${t.text}" ${JSON.stringify(L.progress())}, coins ${L.s.money}`);
}
const legal = () => { assert.ok(Number.isInteger(L.s.money) && L.s.money >= 0, 'coins ' + L.s.money); for (const r of L.s.rooms) assert.ok(L.nextCell(L.ci(0, 0, 31), L.ci(r.f, r.door.x, r.door.z)) >= 0, 'closed room'); };

for (const litter of ['none', 'grow']) test('the whole story, litter ' + litter, () => {
  L.load(L.newState({ litter })); cleaned = 0; const log = [], day = {}, free = [];
  while (L.task()) { const i = L.s.task; if (isDone()) free.push(i); solve(); L.claim(); legal(); log.push(`${i}: day ${L.s.day}, ${L.s.money}`); (day[L.s.day] ||= []).push(i); }
  assert.equal(cleaned, 0); assert.equal(L.s.task, TASKS.length); assert.ok(L.s.day < 60, 'too slow: day ' + L.s.day);
  if (litter === 'grow') console.log(log.join(' | '), 'done at once:', free.join());
});
test('clumsy play: silly things at every step, and still a way on', () => {
  const real = Math.random; let helped = 0;
  try { for (let seed = 1; seed <= 10; seed++) {
    const rnd = Math.random = seeded(seed), R = n => Math.floor(rnd() * n); L.load(L.newState({ litter: ['none', 'grow', 'lots'][seed % 3] }));
    while (L.task()) {
      cleaned = 0;
      for (let n = R(25); n > 0; n--) { // only things that are unlocked, like in the interface
        const f = R(L.s.floors.length), x = R(44), z = R(30), can = o => Object.keys(o).filter(L.unlocked), one = a => a[R(a.length)], k = R(14), c = L.s.classes[R(L.s.classes.length || 1)];
        if (k < 1) L.addFloor(f, x, z, 1 + R(14), 1 + R(10));
        else if (k < 2 && L.unlocked('wall')) L.addWall(f, x, z); else if (k < 3 && L.unlocked('door')) L.addDoor(x, z);
        else if (k < 5 && can(ROOMS).length) L.addRoom(one(can(ROOMS)), f, x, z, 2 + R(6), 2 + R(6));
        else if (k < 6 && can(ITEMS).length) { const r = one(L.s.rooms), t = one(can(ITEMS)); r ? L.addItem(t, r.f, r.x + R(r.w), r.z + R(r.h)) : L.addItem(t, f, x, z); }
        else if (k < 8 && can(OUT).length) for (let i = 0; i < 6; i++) L.addOut(one(can(OUT)), R(44), R(30));
        else if (k < 9) L.erase(f, x, z); else if (k < 10) L.undo();
        else if (k < 11 && L.unlocked('c:people')) { for (let i = R(6); i > 0; i--) L.hire(L.s.cands[0].id); if (can(WORKERS).length) L.hireWorker(one(can(WORKERS))); }
        else if (k < 12 && L.s.teachers.length) L.fire(one(L.s.teachers).id);
        else if (k < 13 && L.unlocked('day')) { if (c) c.plan = Array(6).fill(null); L.s.litter = Array(R(20)).fill({}); const m = L.s.money; L.endDay(); assert.ok(L.s.money >= m + L.DAY_MIN); }
        else { if (L.rollEvent(rnd)) L.answerEvent(R(2)); if (c && rnd() < .2) L.closeClass(c); }
        legal();
      }
      solve(); L.claim(); legal(); helped += cleaned;
    }
  } } finally { Math.random = real; }
  console.log('clumsy: 10 stories done, had to take things down', helped, 'times');
});
test('all coins gone on trees, no teachers, no lunch: the days still pay', () => {
  L.load(L.newState()); while (L.s.task < 10) { solve(); L.claim(); }
  for (const t of [...L.s.teachers]) L.fire(t.id); for (let x = 0; x < 44; x++) for (let z = 0; z < 30; z++) L.addOut('tree', x, z);
  L.s.money = 0; for (let d = 0; d < 5; d++) L.endDay(); assert.ok(L.s.money >= 1000); solve();
});
test('before the first class the coins for it cannot be wasted', () => {
  L.load(L.newState()); let msg = ''; for (let i = 0; i < 9 && !msg; i++) msg = L.addFloor(0, 1 + i * 4, 1, 4, 25).msg || ''; assert.match(msg, /^Оставь монеты/);
  while (L.s.task < 9) { solve(); L.claim(); }
});
test('surprises: rare, always a free answer, survive saving', () => {
  school({ all: true }); assert.equal(L.rollEvent(() => 0), null); have('class'); open(1); L.s.day = 5;
  for (const e of EVENTS) { assert.equal(e.choices.length, 2); assert.ok(e.choices.some(c => !(c.money < 0)), e.id); }
  const seen = new Set(); for (let i = 0; i < 6; i++) { const e = L.rollEvent(() => 0); assert.ok(e); seen.add(e.id); L.load(JSON.parse(JSON.stringify(L.s))); assert.deepEqual(L.rollEvent(), e);
    assert.ok(L.answerEvent(1).ok || L.answerEvent(0).ok); assert.equal(L.rollEvent(() => 0), null); L.s.day += 3; } assert.equal(seen.size, 6);
  L.s.money = 0; L.s.ev.now = 'window'; assert.ok(!L.answerEvent(0).ok); assert.ok(L.answerEvent(1).ok);
});
test('furnish always leaves a usable room, whatever stood there before', () => {
  const real = Math.random; try { let bought = 0; for (let n = 0; n < 600; n++) {
    const r = Math.random = seeded(n), R = k => Math.floor(r() * k), types = Object.keys(ROOMS).filter(t => t !== 'stairs'), t = types[n % types.length], [a, b] = ROOMS[t].min;
    school({ all: true }); const q = build(t, 0, 9, 7, n % 2 ? a : b, n % 2 ? b : a), mine = Object.keys(ITEMS).filter(k => ITEMS[k].any || ITEMS[k].rooms.includes(t));
    for (let i = R(30); i > 0; i--) L.addItem(mine[R(mine.length)], 0, q.x + R(q.w), q.z + R(q.h));
    const worth = L.s.money + L.itemsIn(q).reduce((v, i) => v + ITEMS[i.t].cost, 0), p = L.furnish(q); assert.ok(L.furnished(q), `${t} ${n}: ${p.msg}`); if (p.ok) bought++;
    assert.equal(L.s.money + L.itemsIn(q).reduce((v, i) => v + ITEMS[i.t].cost, 0), worth); const cells = new Set(); for (const i of L.itemsIn(q)) for (let x = 0; x < ITEMS[i.t].w; x++) for (let z = 0; z < ITEMS[i.t].d; z++) { const k = (i.x + x) + ',' + (i.z + z); assert.ok(!cells.has(k), 'two things in one place'); cells.add(k); }
  } assert.ok(bought > 100); } finally { Math.random = real; }
  school({ all: true }); const q = build('class', 0, 9, 7, 4, 4); L.s.money = 50; const p = L.furnish(q); assert.ok(!p.ok); assert.match(p.msg, /Доска|Стол|Парта/);
});
test('moving is free, keeps the rules, can be undone', () => {
  school({ all: true }); have('class'); const d = L.s.items.find(i => i.t === 'desk'), b = L.s.items.find(i => i.t === 'board'), m = L.s.money, was = [d.x, d.z], r = L.roomAt(0, d.x, d.z);
  assert.ok(!L.moveThing(d.id, 0, b.x, b.z).ok); assert.ok(L.movePlan(b.id, 0, b.x, b.z).ok, 'back to its own place'); assert.deepEqual([d.x, d.z], was); assert.ok(L.thingAt(0, ...was));
  let to; for (let z = r.z + r.h - 1; z >= r.z; z--) for (let x = r.x; x < r.x + r.w; x++) if (!to && L.movePlan(d.id, 0, x, z).ok && (x !== d.x || z !== d.z)) to = [x, z];
  ok(L.moveThing(d.id, 0, ...to)); assert.equal(L.s.money, m); assert.equal(L.thingAt(0, ...to).id, d.id); assert.equal(L.thingAt(0, ...was), null); L.undo(); assert.equal(L.thingAt(0, ...was).id, d.id);
  L.s.money = 1000; ok(L.addOut('swing', 33, 5)); L.s.money = 0; const o = L.s.out[0]; ok(L.moveThing(o.id, 0, 34, 5)); assert.equal(L.s.money, 0); assert.ok(!L.moveThing(o.id, 0, 10, 8).ok);
});
test('advice names the worst thing first; auto plan says how many teachers are missing', () => {
  school({ all: true, litter: 'none' }); have('class'); open(1); assert.equal(L.advice().filter(a => a.key === 'lessons').length, 0);
  for (let i = 0; i < 3; i++) open(1); for (const t of L.s.teachers.slice(3)) L.fire(t.id); let last; for (const c of L.s.classes) c.plan = Array(6).fill(null); for (const c of L.s.classes) last = L.autoPlan(c);
  assert.ok(!last.ok && last.need >= 1); assert.equal(L.advice()[0].key, 'teachers'); assert.deepEqual(L.advice()[0].point, ['people']);
  while (L.advice()[0]?.key === 'teachers') { L.hire(L.s.cands[0].id); for (const c of L.s.classes) c.plan = Array(6).fill(null); for (const c of L.s.classes) last = L.autoPlan(c); } for (const c of L.s.classes) assert.ok(c.plan.filter(p => p?.k === 'lesson').length >= 3, 'what advice asks for is enough'); assert.ok(L.s.teachers.length <= 5);
  const c = L.s.classes[0]; c.plan = Array(6).fill({ k: 'play' }); assert.equal(L.advice()[0].cls, c.id); assert.ok(L.mood(c).list.some(e => e.text === 'Не было уроков')); L.endDay();
});
test('lunches are spread; a crowded canteen is named', () => {
  school({ all: true }); have('canteen'); for (let i = 0; i < 4; i++) open(); const { have: h, need } = L.seats(); assert.ok(need <= Math.max(h, 16), need + ' in ' + h);
  for (const c of L.s.classes) c.plan[4] = { k: 'lunch' }; assert.ok(L.seats().need > L.seats().have); assert.ok(L.advice().some(a => a.key === 'crowded')); assert.ok(L.mood(L.s.classes[0]).list.some(e => e.text === 'В столовой тесно'));
});
test('hiring keeps the other candidates; undo works after a reward; the feast comes once', () => {
  L.load(L.newState()); const c = L.s.cands.map(t => t.id); L.hire(c[1]); assert.deepEqual([0, 2, 3].map(i => L.s.cands[i].id), [c[0], c[2], c[3]]); assert.equal(L.s.cands.length, 4);
  L.addFloor(0, 8, 6, 20, 13); assert.ok(L.claim()); assert.ok(L.canUndo()); L.undo(); assert.equal(L.cells(0), 0);
  assert.equal(L.finale(), false); L.s.task = TASKS.length; assert.equal(L.finale(), true); assert.equal(L.finale(), false);
});
test('refusals say where; the finger finds good places', () => {
  school({ all: true }); const r = build('class', 0, 9, 7, 5, 6);
  for (const [x, z] of [[8, 7], [9, 7], [10, 6], [13, 7]]) assert.ok(L.itemPlan('board', 0, x, z).ok, 'board at ' + [x, z]); ok(L.addItem('board', 0, 10, 7)); assert.equal(L.itemPlan('board', 0, 10, 10).msg, 'Доска висит на дальней стене');
  ok(L.addRoom('kitchen', 0, 16, 7, 3, 4)); assert.equal(L.itemPlan('sink', 0, 25, 17).msg, 'Поставь в большую кухню');
  for (const k in OUT) if (k !== 'path') { const p = L.spot('out', k); assert.ok(p && L.outPlan(k, p.x, p.z).ok, k); if (!OUT[k].road) for (let z = p.z + p.h; z < 28; z++) assert.ok(!L.isFloor(0, p.x, z), k + ' is behind the school'); }
  ok(L.addRoom('stairs', 0, 24, 7)); L.openFloor(1); assert.equal(L.floorPlan(1, 12, 15, 1, 1).msg, 'Тяни от лестницы'); const p = L.spot('floor', null, 1); ok(L.addFloor(1, p.x, p.z, p.w, p.h)); assert.equal(L.cells(1), L.cells(0));
});
test('stars are whole, 1 to 5', () => { school({ all: true }); have('class'); open(1); const c = L.s.classes[0]; for (const v of [0, 33.3, 71, 100]) { c.smart = c.happy = v; for (const n of [L.stars(c), L.avgStars(), L.happyStars(c), L.avgHappyStars()]) assert.ok([1, 2, 3, 4, 5].includes(n)); } });
test('texts are short', () => {
  const words = t => t.split(/[\s]+/).filter(w => /[\wа-яё]/i.test(w)).length, max = (t, n) => assert.ok(words(t) <= n, `${words(t)} words: ${t}`);
  TASKS.forEach(t => max(t.text, 6)); for (const o of [ROOMS, ITEMS, OUT, SUBJ, ACT, FOOD, WORKERS]) for (const k in o) { max(o[k].name, 2); if (o[k].about) max(o[k].about, 8); }
  EVENTS.forEach(e => { max(e.text, 5); e.choices.forEach(c => { max(c.text, 2); max(c.after, 5); }); });
  const src = fs.readFileSync(new URL('../src/logic.js', import.meta.url), 'utf8'); for (const [, t] of src.matchAll(/['`]([^'`\n]*[а-яё][^'`\n]*)['`]/gi)) max(t, 5);
});
