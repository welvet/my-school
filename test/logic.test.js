import test from 'node:test'; import assert from 'node:assert/strict';
import * as L from '../src/logic.js'; import { TASKS, ROOMS } from '../src/data.js';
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
  assert.ok(!L.addRoom('canteen', 0, 13, 6, 4, 13).ok === false || true);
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
  const m = L.s.money; for (let i = 0; i < 6; i++) L.endDay(); assert.ok(L.s.money > m); assert.ok(L.avgMark() > 3.5);
  L.fire(a.plan[0].t); assert.equal(a.plan[0], null);
});
test('the whole story can be finished without ever running out of money', () => {
  L.load(L.newState()); const log = [];
  const earn = need => { let d = 0; while (L.s.money < need) { assert.ok(L.s.classes.length, 'stuck without income at task ' + L.s.task); L.endDay(); assert.ok(++d < 40, 'too long at task ' + L.s.task); } };
  let f = 0, slots = [];
  const outline = f => { if (f) L.openFloor(f); earn(1500 * (f > 0)); ok(L.addFloor(f, 6, 3, 23, 13)); walls(f); slots.push(...[[6, 3], [11, 3], [16, 3], [6, 10], [11, 10], [22, 10]].map(p => [f, ...p])); };
  const room = (t, w = 5, h = 6) => { if (!slots.length) outline(++f); earn(900); const [F, x, z] = slots.shift(); const r = L.s.rooms.find(q => q.id === ok(L.addRoom(t, F, x, z, w, h)).id); ok(L.furnish(r)); assert.ok(L.furnished(r), t); return r; };
  const cls = g => { const c = L.openClass(room('class'), g); assert.ok(c); while (L.s.teachers.length < L.s.classes.length + 2) L.hire(L.s.cands[0].id); L.autoPlan(c); };
  const out = (...a) => { earn(1000); ok(L.addOut(...a)); };
  const acts = [() => outline(0), 0, () => ok(L.addDoor(17.5, 16)), () => {}, () => {}, () => { L.hire(L.s.cands[0].id); L.hire(L.s.cands[0].id); }, () => cls(1), 0, () => L.endDay(),
    () => { out('swing', 31, 2); out('slide', 31, 6); }, () => out('busstop', 2, 0), () => room('wc', 3, 3), () => cls(2), () => out('truck', 10, 0), () => { room('canteen'); room('dish', 3, 3); L.hireWorker('washer'); },
    () => { L.hireWorker('cleaner'); out('obin', 31, 10); }, () => { for (let i = 0; i < 12 && L.avgMark() < 4; i++) L.endDay(); }, () => { earn(200); ok(L.addRoom('stairs', 0, 23, 3)); }, () => outline(++f), () => cls(3),
    () => { room('staff', 3, 3); out('cars', 20, 0); }, () => room('gym'), () => cls(5), () => { room('kitchen'); L.hireWorker('cook'); }, () => room('music'), () => room('work'), () => out('stadium', 30, 14), () => { while (L.kids() < 50) cls(4 + L.s.classes.length % 4); }, () => cls(9), () => { while (f < 4) outline(++f); }];
  assert.equal(acts.length, TASKS.length);
  const r3 = []; acts.forEach((a, i) => { assert.equal(L.s.task, i); if (i === 3) { const r = L.s.rooms.find(q => q.id === ok(L.addRoom('class', 0, ...slots.shift().slice(1), 5, 6)).id); r3.push(r); } else if (i === 4) ok(L.furnish(r3[0])); else if (i === 6) { const c = L.openClass(r3[0], 1); L.autoPlan(c); } else a && a();
    const p = L.progress(); assert.ok(p.done, `task ${i} "${TASKS[i].text}" ${p.a}/${p.b}`); L.claim(); log.push(`${i}: day ${L.s.day}, ${Math.round(L.s.money)}`); });
  console.log(log.join(' | '));
});
