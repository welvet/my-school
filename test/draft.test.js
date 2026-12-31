import { test } from 'node:test'; import assert from 'node:assert/strict'; import * as L from '../src/logic.js'; import { ROOMS } from '../src/data.js'; import * as D from '../src/ui/draft.js';
const school = (w = 16, h = 11, money = 5000) => { L.load(L.newState({ all: true })); L.s.money = 9000; L.addFloor(0, 12, 6, w, h); for (const [x, z] of [[12 + w / 2, 6], [12 + w / 2, 6 + h], [12, 6 + h / 2], [12 + w, 6 + h / 2]]) L.addWall(0, x, z); L.addDoor(24.5, 6 + h); assert.ok(L.wallsDone(0) && L.s.doors.length); L.s.money = money; };
const min = ROOMS.class.min;
const box = d => [d.x, d.z, d.w, d.h];
test('draw, pull each corner, move: nothing is built or paid before the press', () => {
  school(); const money = L.s.money; let d = D.pull('class', 0, { x: 13, z: 7 }, { x: 18, z: 11 }); assert.deepEqual(box(d), [13, 7, 6, 5]); assert.ok(d.plan.ok); assert.equal(d.plan.cost, 240);
  d = D.corner(d, 1, 1, 20, 13); assert.deepEqual(box(d), [13, 7, 7, 6]); d = D.corner(d, -1, -1, 12, 6); assert.deepEqual(box(d), [12, 6, 8, 7]); d = D.corner(d, 1, -1, 18, 8); assert.deepEqual(box(d), [12, 8, 6, 5]); d = D.corner(d, -1, 1, 13, 12); assert.deepEqual(box(d), [13, 8, 5, 4]);
  d = D.corner(d, 1, 1, 0, 0); assert.deepEqual(box(d), [13, 8, ...min], 'stops at the smallest'); d = D.move(d, 15, 9); assert.deepEqual(box(d), [15, 9, ...min]); assert.equal(L.s.money, money); assert.equal(L.s.rooms.length, 0);
  const r = D.build(d); assert.ok(r.ok && r.id); assert.equal(L.s.rooms.length, 1); assert.equal(L.s.money, money - min[0] * min[1] * 8);
});
test('a pull in any direction, never too small; a click gives a sensible size', () => {
  school(); assert.deepEqual(box(D.pull('class', 0, { x: 18, z: 11 }, { x: 13, z: 7 })), [13, 7, 6, 5]); assert.deepEqual(box(D.pull('class', 0, { x: 18, z: 11 }, { x: 17, z: 11 })), [19 - min[0], 11, ...min]);
  const c = D.click('class', 0, 16, 9); assert.deepEqual([c.w, c.h], ROOMS.class.good); assert.ok(c.plan.ok); const s = D.click('stairs', 0, 20, 9); assert.deepEqual([s.w, s.h], [2, 3]);
});
test('a wrong place: the draft stays there and says why', () => {
  school(); let d = D.move(D.click('class', 0, 16, 9), 24, 8); assert.equal(d.x, 24); assert.equal(D.words(d).say, 'Тут стена. Подвинь'); assert.ok(!D.words(d).can); const n = L.s.rooms.length; assert.ok(!D.build(d).ok); assert.equal(L.s.rooms.length, n);
  D.build(D.pull('class', 0, { x: 12, z: 6 }, { x: 16, z: 10 })); d = D.pull('class', 0, { x: 18, z: 7 }, { x: 15, z: 10 }); assert.equal(D.words(d).say, 'Место занято', 'does not join by accident'); assert.ok(D.click('class', 0, 13, 7).msg);
  d = D.pull('class', 0, { x: 15, z: 8 }, { x: 18, z: 8 }); assert.ok(d.join && d.plan.ok, 'a pull from inside joins'); assert.equal(D.words(d).say, 'Станет больше');
});
test('too few coins: green, but it says how many are missing', () => {
  school(16, 11); D.build(D.click('class', 0, 15, 8)); L.s.classes.push({ id: 999, grade: 1, letter: 'A', room: L.s.rooms[0].id, happy: 60, smart: 45, plan: [], kids: [] }); L.s.money = 200; const d = D.pull('class', 0, { x: 20, z: 7 }, { x: 25, z: 11 }); assert.ok(d.plan.poor, d.plan.msg); assert.equal(D.words(d).say, 'Не хватает 40 монет'); assert.ok(!D.build(d).ok); L.s.money = 500; assert.ok(D.fresh(d).plan.ok); assert.ok(D.build(d).ok);
});
test('the first floor', () => { L.load(L.newState()); const d = D.click('floor', 0, 20, 12); assert.deepEqual([d.w, d.h], [14, 10]); assert.equal(d.plan.cost, 700); assert.ok(D.build(d).ok); assert.equal(L.cells(0), 140); });
test('a new size, also of an L-shaped room; undo gives it back', () => {
  school(); const r = D.build(D.pull('class', 0, { x: 13, z: 7 }, { x: 17, z: 10 })), room = () => L.s.rooms.find(q => q.id === r.id); let d = D.size(room()); assert.ok(!D.touched(d)); d = D.corner(d, 1, 1, 19, 12); assert.deepEqual(d.sides, { n: 0, e: 1, s: 1, w: 0 }); assert.equal(d.plan.cost, 80); const money = L.s.money; assert.ok(D.build(d).ok); assert.equal(room().w, 6); assert.equal(L.s.money, money - 80);
  d = D.corner(D.size(room()), 1, 1, 0, 0); assert.ok(d.plan.ok, 'stops before it is too small'); assert.ok(d.w >= min[0] && d.h >= min[1] && d.plan.cost < 0); L.undo(); assert.equal(room().w, 5);
  assert.ok(D.build(D.pull('class', 0, { x: 13, z: 8 }, { x: 14, z: 13 })).ok); assert.equal(Object.keys(room().cells).length, 26); d = D.corner(D.size(room()), 1, 1, 18, 15); assert.equal(d.plan.list.length, 2, 'the strip is as long as the outermost cells'); assert.ok(D.build(d).ok);
});
test('new floor before the entrance: the draft knows which one is in the way', () => {
  school(); const e = L.s.doors[0], d = D.pull('floor', 0, { x: 22, z: 17 }, { x: 26, z: 19 }); assert.equal(d.plan.ok, false); assert.equal(D.entranceIn(d)?.id, e.id); assert.equal(D.entranceIn(D.pull('floor', 0, { x: 13, z: 17 }, { x: 16, z: 19 })), null); assert.equal(D.entranceIn(D.pull('class', 0, { x: 13, z: 7 }, { x: 18, z: 11 })), null);
  assert.ok(L.moveThing(e.id, 0, 14.5, 17).ok); assert.ok(D.fresh(d).plan.ok); assert.equal(D.entranceIn(D.fresh(d)), null);
});
test('a second house: 3 x 3 at least, one cell only at a house; what is too near is painted', () => {
  school(16, 11, 9000); let d = D.pull('floor', 0, { x: 2, z: 20 }, { x: 2, z: 20 }); assert.deepEqual([d.w, d.h], [3, 3]); assert.ok(d.plan.ok); d = D.corner(d, 1, 1, 3, 21); assert.deepEqual([d.w, d.h], [3, 3], 'a corner stops there too');
  d = D.pull('floor', 0, { x: 28, z: 8 }, { x: 28, z: 9 }); assert.deepEqual([d.w, d.h], [1, 2], 'beside the wall one row is enough'); assert.ok(d.plan.ok);
  d = D.pull('floor', 0, { x: 29, z: 8 }, { x: 33, z: 12 }); assert.equal(D.words(d).say, 'Соедини или отступи 2 клетки'); assert.ok(D.paint(d).gone.length); assert.ok(!D.build(d).ok); d = D.pull('floor', 0, { x: 30, z: 8 }, { x: 34, z: 12 }); assert.ok(d.plan.ok); assert.equal(D.paint(d).gone.length, 0); D.build(d); assert.equal(L.buildings().length, 2);
  const c = D.click('class', 0, 32, 10); assert.equal(c.plan.msg, 'Сначала подними все стены'); const q = D.firstFor(c); assert.equal(L.buildingAt(q.x, q.z).x, 30, 'the button leads to the walls of that house');
  for (const e of [...L.missingWalls(0)]) L.addWall(0, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); const e = D.firstFor(D.click('class', 0, 32, 10)); assert.ok(e.door && L.buildingAt(e.x, e.z).x === 30);
});
test('a storey above one house while another is higher: the stairwell is painted with it', () => {
  school(16, 11, 9000); assert.ok(L.addRoom('stairs', 0, 14, 8, 2, 3).ok); const d = D.pull('floor', 1, { x: 12, z: 12 }, { x: 20, z: 15 }); assert.ok(d.plan.ok, d.plan.msg); const { cells } = D.paint(d); assert.ok(cells.some(([x, z]) => x === 14 && z === 8)); assert.equal(new Set(cells.map(String)).size, cells.length); assert.ok(D.build(d).ok); assert.equal(L.buildings()[0].height, 2);
});
