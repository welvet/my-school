import test, { beforeEach } from 'node:test'; import assert from 'node:assert/strict';
import { guests } from '../src/world/guests.js'; import * as L from '../src/logic.js'; import { createSim, FH } from '../src/sim.js'; import { size } from '../src/spots.js';
import { seeded, autoPlan, staff, giveDoor, giveWindows, furnish, helper, when, invite } from './helpers.js'; import { THINGS } from '../src/things/index.js'; import { bumps } from './bumps.js';
const SEED = +process.env.SEED || 1, sown = n => seeded(n + (SEED - 1) * 1e4); beforeEach(() => { Math.random = seeded(SEED * 7919); }); // names, looks and teachers come from Math.random: the same in every run. Others: SEED=2 node --test
const ok = r => { assert.ok(r?.ok, r?.msg); return r; };
const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; ok(L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } };
// A furnished room whose door opens to the corridor, not into another room.
function room(t, f, x, z, w, h) {
  const q0 = L.addRoom(t, f, x, z, w, h), id = q0.id; assert.ok(q0.ok, [t, f, x, z, w, h, q0.msg]); const r = L.s.rooms.find(q => q.id === id);
  for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) for (const k in r.cells) { const [a, b] = k.split(',').map(Number); if (!L.linked(r) && !L.inRoom(r, a + dx, b + dz) && L.isFloor(f, a + dx, b + dz) && !L.roomAt(f, a + dx, b + dz)) L.addWallThing('door', f, a + .5 + dx * .35, b + .5 + dz * .35); }
  assert.ok(L.linked(r), 'door of ' + t); furnish(r); assert.ok(L.furnished(r), t + ' furniture'); giveWindows(r); return r;
}
function school({ classes = 2, stop = true, canteen = true, play = true, litter = 'lots', tiny = 0 } = {}) { // tiny: how many of the classes are a förskoleklass
  L.load(L.newState({ all: true, litter })); L.s.money = 1e6; const made = []; let f = 0;
  while (made.length < classes) {
    if (f) L.openFloor(f); ok(L.addFloor(f, 6, 3, 24, 14)); walls(f);
    if (!f) { ok(L.addDoor(17.5, 17)); ok(L.addRoom('stairs', 0, 28, 3)); }
    const spots = [[6, 3, 5, 6], [11, 3, 5, 6], [16, 3, 5, 6], [11, 11, 5, 6], [6, 11, 5, 6], [22, 11, 6, 6]];
    if (!f) { if (canteen) { room('canteen', 0, 20, 10, 8, 7); room('dish', 0, 22, 3, 3, 4); spots.pop(); } room('wc', 0, 25, 3, 3, 3); }
    if (f === 1) { room('gym', 1, 21, 3, 6, 6); room('music', 1, 11, 11, 5, 6); room('work', 1, 22, 11, 6, 6); room('staff', 1, 6, 11, 5, 6); spots.length = 3; }
    for (const p of spots) if (made.length < classes) made.push(room(made.length < tiny ? 'fklass' : 'class', f, ...p)); f++;
  }
  if (play) for (const a of [['swing', 32, 2], ['slide', 36, 2], ['carousel', 32, 6], ['sandbox', 36, 6], ['stadium', 31, 10], ['seat', 14, 20], ['obin', 20, 20]]) ok(L.addOut(...a));
  if (stop) ok(L.addOut('busstop', 5, 28)); if (canteen) { ok(L.addOut('truck', 14, 26)); helper('washer'); } ok(L.addOut('cars', 24, 26)); helper('cleaner');
  helper('rektor'); staff(classes + 3);
  made.forEach((r, i) => assert.ok(L.openClass(r, i < tiny ? 0 : 1 + (i - tiny) % 9))); L.s.classes.forEach(autoPlan); return made;
}
/* Several houses. what: 'village' ten small ones over the whole ground, canteen in a corner; 'mix' a tall one and four small ones; 'tower' one narrow house with five storeys. */
function town(what, { classes = 9, paths = true, tiny = 1, stop = true, wcs = 2 } = {}) {
  L.load(L.newState({ all: true, litter: 'lots' })); L.s.money = 1e6; const made = [], place = (f, ...l) => { for (const [t, ...p] of l) { if (['class', 'fklass'].includes(t)) { if (made.length < classes) made.push(room(t, f, ...p)); } else room(t, f, ...p); } };
  const house = (x, z, l) => { ok(L.addFloor(0, x, z, 9, 7)); walls(0); ok(L.addDoor(x + 4.5, z + 7)); place(0, ...l.map(([t, a, b, w, h]) => [t, x + a, z + b, w, h])); }, two = (a = 'class', b = 'class') => [[a, 0, 0, 5, a === 'fklass' ? 6 : 5], [b, 5, 0, 4, 5]], col = [1, 12, 23, 34], row = [1, 10, 19];
  if (what === 'village') {
    house(col[0], row[0], [['canteen', 0, 0, 6, 5], ['dish', 6, 0, 3, 5]]); house(col[1], row[0], two(tiny ? 'fklass' : 'class')); house(col[3], row[0], two()); house(col[0], row[1], two()); house(col[2], row[1], two()); house(col[3], row[2], two());
    house(col[1], row[1], [['staff', 0, 0, 4, 5], ...wcs > 1 ? [['wc', 5, 0, 4, 4]] : []]); house(col[0], row[2], [['gym', 0, 0, 6, 6]]); house(col[1], row[2], [['music', 0, 0, 4, 5], ['work', 4, 0, 5, 5]]); house(col[3], row[1], [['rektor', 0, 0, 4, 5], ['wc', 5, 0, 4, 4]]);
    for (const a of [['swing', 24, 1], ['slide', 27, 1], ['sandbox', 24, 5], ['carousel', 28, 5], ['seat', 24, 20], ['obin', 29, 22]]) { const r = L.addOut(...a); assert.ok(r.ok, a + ' ' + r.msg); } if (paths) for (const x of [10, 21, 32]) for (let z = 0; z < 30; z++) L.addOut('path', x, z);
  } else if (what === 'tower') {
    for (let f = 0; f < 5; f++) { if (f) L.openFloor(f); ok(L.addFloor(f, 14, 4, 16, 14)); walls(f); if (!f) ok(L.addDoor(21.5, 18)); if (!f) ok(L.addRoom('stairs', 0, 28, 7)); place(f, ...f === 0 ? [['canteen', 14, 4, 8, 6], ['dish', 22, 4, 3, 4], ['wc', 25, 4, 3, 3], ['class', 14, 12, 5, 6]] : f === 1 ? [['gym', 14, 4, 6, 6], ['staff', 20, 4, 4, 5], ['rektor', 24, 4, 4, 5], ['work', 19, 13, 6, 5], ['music', 14, 13, 5, 5]] : [['class', 14, 4, 5, 5], ['class', 19, 4, 5, 5], ['class', 19, 13, 5, 5], ['class', 14, 13, 5, 5], ...f === 3 ? [['wc', 24, 4, 3, 3]] : []]); }
    for (const a of [['swing', 32, 2], ['slide', 36, 2], ['carousel', 32, 6], ['sandbox', 36, 6]]) ok(L.addOut(...a));
  } else {
    for (let f = 0; f < 3; f++) { if (f) L.openFloor(f); ok(L.addFloor(f, 1, 1, 18, 13)); walls(f); if (!f) ok(L.addDoor(9.5, 14)); if (!f) ok(L.addRoom('stairs', 0, 17, 1)); place(f, ...f === 0 ? [['wc', 1, 1, 3, 3], ['staff', 5, 1, 4, 4], ['class', 9, 1, 5, 4], ['class', 1, 9, 5, 5], ['class', 11, 9, 5, 5]] : [['class', 1, 1, 5, 5], ['class', 6, 1, 5, 5], ['class', 6, 9, 5, 5], ['class', 1, 9, 5, 5]]); }
    house(33, 1, [['canteen', 0, 0, 6, 5], ['dish', 6, 0, 3, 5]]); house(33, 12, [['gym', 0, 0, 6, 6]]); house(22, 1, [['music', 0, 0, 4, 5], ['work', 4, 0, 5, 5]]); house(22, 12, [...two(tiny ? 'fklass' : 'class').slice(0, 1), ['wc', 6, 0, 3, 4]]);
    for (const a of [['swing', 2, 17], ['slide', 6, 17], ['sandbox', 2, 21], ['carousel', 6, 21]]) ok(L.addOut(...a));
  }
  if (stop) ok(L.addOut('busstop', 5, 28)); ok(L.addOut('truck', 18, 26)); ok(L.addOut('cars', 24, 26)); helper('washer'); helper('cleaner'); helper('rektor'); staff(classes + 3);
  made.sort((a, b) => (b.type === 'fklass') - (a.type === 'fklass')); let g = 1; for (const r of made) assert.ok(L.openClass(r, r.type === 'fklass' ? 0 : g++ % 9 + 1)); L.s.classes.forEach(autoPlan); return made;
}
// Own idea of the walls, not the one the walkers use.
function mayCross(f, x0, z0, x1, z1) {
  const one = (x, z, X, Z) => { const A = L.isFloor(f, x, z), B = L.isFloor(f, X, Z); if (!A && !B) return f === 0; if (f && !(A && B)) return false; if (A && B && (L.roomAt(f, x, z)?.id || 0) === (L.roomAt(f, X, Z)?.id || 0)) return true;
    const k = L.edgeKey(x, z, X - x, Z - z), is = d => L.edgeKey(d.x, d.z, d.dx, d.dz) === k; return f === 0 && L.s.doors.some(is) || L.s.wall.some(d => d.t === 'door' && d.f === f && is(d)) || L.s.rooms.some(r => r.f === f && r.type === 'stairs' && is({ x: r.x + 1, z: r.z + 2, dx: 0, dz: 1 })); };
  if (Math.abs(x1 - x0) + Math.abs(z1 - z0) === 1) return one(x0, z0, x1, z1);
  return one(x0, z0, x1, z0) && one(x1, z0, x1, z1) || one(x0, z0, x0, z1) && one(x0, z1, x1, z1);
}
// One teacher in a teaching room at a time; one without a lesson there has 15 seconds to leave. New rooms get time to empty.
const lessonAt = (sim, c, i) => !sim.visits.here(c, i) && L.lessonRoom(c, i) || L.s.rooms.find(q => q.id === c.room); // a guest is received in the class's own room
function staffWatch(sim) {
  // Doors to two corridors that meet nowhere else on this storey, or only behind furniture: the way from one to the other leads through the room.
  const blocked = (f, x, z) => { const o = L.thingAt(f, x, z), D = o && size(o.t); return !!o && !D.flat && !D.thin; };
  const cuts = r => { const l = L.doorsOf(r).map(d => [d.x + d.dx, d.z + d.dz]).filter(([x, z]) => !L.roomAt(r.f, x, z)); if (l.length < 2) return false; const got = new Set([l[0].join()]), q = [l[0]]; for (const [x, z] of q) for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const X = x + a, Z = z + b, k = X + ',' + Z, o = L.roomAt(r.f, X, Z); if (X < 0 || Z < 0 || X > 43 || Z > 31 || got.has(k) || o && o.type !== 'stairs' || !mayCross(r.f, x, z, X, Z) || blocked(r.f, X, Z)) continue; got.add(k); q.push([X, Z]); } return l.some(p => !got.has(p.join())); };
  const passage = r => cuts(r) || L.s.wall.some(d => d.t === 'door' && d.f === r.f && L.inRoom(r, d.x, d.z) !== L.inRoom(r, d.x + d.dx, d.z + d.dz) && L.roomAt(d.f, d.x, d.z) && L.roomAt(d.f, d.x + d.dx, d.z + d.dz)); // the way to another room leads through it
  const sign = r => Object.keys(r.cells).length + JSON.stringify([L.doorsOf(r), L.s.classes.map(c => c.plan)]), signs = new Map(); let ver = '';
  const since = new Map(), idle = new Map(), bad = new Map(); let t = 0;
  return { bad, look(dt) {
    t += dt; const inn = new Map(); for (const id of since.keys()) if (!L.s.rooms.some(r => r.id === id)) since.set(id, t); /* erased, may come back with undo */ for (const r of L.s.rooms) if (!since.has(r.id)) since.set(r.id, t);
    const now = L.version + ':' + JSON.stringify(L.s.classes.map(c => c.plan)); if (now !== ver) { ver = now; for (const r of L.s.rooms) { const q = sign(r); if (signs.has(r.id) && signs.get(r.id) !== q) since.set(r.id, t); signs.set(r.id, q); } } // walls, doors or the plan were changed by hand: time to sort it out
    for (const a of sim.agents) if (a.kind === 'teacher' && !a.hidden) {
      const r = L.roomAt(a.f, Math.floor(a.x), Math.floor(a.z)); if (!r || !['class', 'fklass', 'gym', 'music', 'work'].includes(r.type) || passage(r) || since.get(r.id) > 0.5 && t - since.get(r.id) < 40) { idle.delete(a); continue; }
      const o = inn.get(r.id); if (o) { const k = `two in ${r.type}: ${[o.say, a.say].sort().join('+')}`; bad.set(k, (bad.get(k) || 0) + 1); } inn.set(r.id, a);
      const i = Math.max(0, sim.clock.slot), c = L.s.classes.find(c => c.plan[i]?.t === a.ref.id), own = sim.clock.on && c && lessonAt(sim, c, i)?.id === r.id;
      idle.set(a, own ? 0 : (idle.get(a) || 0) + dt); if (idle.get(a) > 15) { const k = 'no lesson, in class: ' + a.say; bad.set(k, (bad.get(k) || 0) + 1); }
    }
  } };
}
const chance2 = (r, p) => r() < p, keysOf = p => Object.keys(THINGS).filter(k => THINGS[k].place === p), WALL = keysOf('wall'), FLOOR = keysOf('floor'), YARD = keysOf('yard');
// A child of grade 1 to 3 on the pavement or beyond needs the own parent within reach.
const offLot = a => a.z >= 30.05 || a.x < 0 || a.x > 44;
function watcher(sim) {
  const last = new Map(), alone = new Map(), bad = [], anims = {}, says = {}; let jumps = 0;
  return { bad, anims, says, get jumps() { return jumps; }, look(built) {
    for (const a of sim.agents) {
      if (![a.x, a.y, a.z, a.rot].every(Number.isFinite)) bad.push('NaN ' + a.id);
      if (a.kind === 'kid' && a.c.grade < 4 && !a.hidden && !a.leaving && offLot(a) && !(a.tour?.leg === 1 && a.z < 31) /* between two houses, when the pavement is the only way */ && !sim.agents.some(p => p.kind === 'parent' && p.with === a.id && !p.hidden && Math.hypot(p.x - a.x, p.z - a.z) < 1.5)) { const n = (alone.get(a) || 0) + 1; alone.set(a, n); if (n === 15) bad.push(`small child alone ${a.id} ${a.say} ${a.x.toFixed(1)},${a.z.toFixed(1)}`); } else alone.delete(a);
      const p = last.get(a), x = Math.floor(a.x), z = Math.floor(a.z), puffs = a.jumped || 0;
      if (!a.hidden) { anims[a.anim] = (anims[a.anim] || 0) + 1; says[a.say] = (says[a.say] || 0) + 1; }
      if (p && !p.hidden && !a.hidden) {
        const d = Math.hypot(a.x - p.ax, a.z - p.az);
        if (puffs !== p.puffs) jumps++; else if (d > .9) bad.push(`teleport ${a.id} ${a.say} ${d.toFixed(1)}`);
        else if ((x !== p.x || z !== p.z) && a.anim !== 'passenger' /* sits on the bicycle; the parent is looked at */ && a.z < 32 && p.az < 32 && a.x >= 0 && a.x < 44 && p.ax >= 0 && p.ax < 44 && a.seg?.stair === undefined && p.f === a.f && !p.stair && Math.abs(x - p.x) < 2 && Math.abs(z - p.z) < 2 && !mayCross(a.f, p.x, p.z, x, z)) bad.push(`wall ${a.id} ${a.say} f${a.f} ${p.x},${p.z}>${x},${z}`);
        if (a.f && a.seg?.stair === undefined && !L.isFloor(a.f, x, z)) bad.push(`air ${a.id} ${a.say} ${x},${z}`);
      }
      last.set(a, { x, z, ax: a.x, az: a.z, f: a.f, hidden: a.hidden, puffs, stair: a.seg?.stair !== undefined });
    }
  } };
}
function day(sim, { dt = 1 / 30, w, each, min } = {}) { let done = null, t = 0; const off = sim.on('dayEnd', r => done = r); sim.startDay({ min }); const staff = staffWatch(sim); while (!done) { each?.(t); sim.step(dt); w?.look(); staff.look(dt); t += dt; assert.ok(t < 400, 'the day does not end'); } off(); if (w) w.staff = staff.bad; assert.deepEqual([...staff.bad], [], 'teachers'); return { done, t }; }

test('a whole day: bus, lessons, games, lunch, home', () => {
  school(); const sim = createSim({ rnd: sown(1) }), w = watcher(sim), bells = []; sim.on('bell', b => bells.push(b.slot));
  const kids = sim.agents.filter(a => a.kind === 'kid'); assert.equal(kids.length, 16); assert.ok(kids.every(k => k.hidden)); assert.ok(sim.agents.some(a => a.kind === 'teacher' && !a.hidden), 'staff is there in the evening');
  const seen = new Set(); let atDesk = 0; const { t, done } = day(sim, { w, each: () => { sim.vehicles.forEach(v => seen.add(v.kind)); if (sim.clock.slot === 0 && sim.clock.min > 510 && sim.clock.min < 510.2) atDesk = kids.filter(k => L.roomAt(k.f, Math.floor(k.x), Math.floor(k.z))?.id === k.c.room).length; } });
  assert.deepEqual(bells, [0, 1, 2, 3, 4, 5, 6]); assert.ok(done.rows); assert.deepEqual([...seen].sort(), ['bus', 'car', 'truck']); assert.ok(atDesk >= 14, 'in class at 8:30: ' + atDesk);
  assert.deepEqual(w.bad.slice(0, 9), []); assert.equal(w.jumps, 0); assert.ok(kids.every(k => k.hidden && !k.tray)); assert.ok(!sim.clock.on);
  for (const n of ['walk', 'run', 'sit', 'write', 'raise', 'teach', 'eat', 'wash', 'sweep']) assert.ok(w.anims[n], n);
  console.log('day', t.toFixed(0) + ' s', Object.entries(w.anims).map(e => e.join(' ')).join(', '));
});
test('no stop, no canteen, no playground, no teachers: still a day', () => {
  school({ classes: 1, stop: false, canteen: false, play: false }); L.s.teachers.slice().forEach(t => L.fire(t.id)); L.s.classes[0].plan = [null, { k: 'lunch' }, { k: 'play' }, { k: 'free' }, null, null];
  const sim = createSim({ rnd: sown(2) }), w = watcher(sim); day(sim, { w }); assert.deepEqual(w.bad.slice(0, 5), []); assert.ok(w.says.tag && w.says.alone && w.says.sandwich);
});
test('empty ground and an empty school do not break anything', () => {
  L.load(L.newState()); const sim = createSim({ rnd: sown(3) }); L.hire(L.s.cands[0].id); helper('cleaner'); helper('cook'); for (let i = 0; i < 900; i++) sim.step(.05); assert.ok(sim.agents.every(a => !a.hidden)); day(sim);
  L.load(L.newState()); sim.step(.1); assert.equal(sim.agents.length, 0);
  sim.sync(); assert.equal(sim.hop('no'), undefined); assert.equal(sim.pickLitter(5), false); assert.equal(typeof sim.thought('no').text, 'string');
});
test('nobody is stuck: every walk gets somewhere', () => {
  school({ classes: 9 }); const sim = createSim({ rnd: sown(4) }), w = watcher(sim), stuck = []; const hold = new Map();
  day(sim, { w, each: () => { for (const a of sim.agents) { if (a.hidden || !a.wait?.goal) { hold.delete(a); continue; } const h = hold.get(a); if (!h || h.g !== a.wait.goal) hold.set(a, { g: a.wait.goal, t: 0 }); else if ((h.t += 1 / 30) > 50) stuck.push(a.id + ' ' + a.say); } } });
  assert.deepEqual(stuck.slice(0, 5), []); assert.deepEqual(w.bad.slice(0, 9), []); assert.equal(w.jumps, 0);
});
test('thoughts are short', () => { school(); const sim = createSim({ rnd: sown(5) }), all = new Set(); day(sim, { each: () => sim.agents.forEach(a => all.add(sim.thought(a.id).text)) }); for (const t of all) assert.ok(t.replace(/[?,.!]/g, '').split(' ').length <= 4, t); assert.ok(all.size > 15); });
test('building, erasing and firing in the middle of the day, 12 random days', () => {
  let edits = 0, jumps = 0; const chance = Math.random; // logic.js uses Math.random too: seeded here, so a bad day can be repeated
  try {
  for (let n = +process.env.FROM || 0; n < (+process.env.DAYS || 12); n++) {
    Math.random = seeded(5000 + n); const r = seeded(100 + n), R = (a, b) => a + Math.floor(r() * (b - a)); school({ classes: 3 + n % 6, tiny: n % 3 }); if (n % 2) { L.addOut('rink', 22, 20); L.addOut('climb', 1, 4); } L.s.today = [null, 'snow', 'moose'][n % 3]; const sim = createSim({ rnd: sown(n) }), w = watcher(sim); let next = 1;
    day(sim, { w, each: t => {
      if (t < next) return; next = t + r() * 1.6; edits++; const f = R(0, L.s.floors.length), x = R(0, 44), z = R(0, 30), k = R(0, 21);
      if (k < 4) L.erase(f, x, z); else if (k === 4) L.addItem(['desk', 'plant', 'bin', 'table', 'chair', 'ring', 'lowtable'][R(0, 7)], f, x, z); else if (k === 5) L.addOut(['tree', 'swing', 'sandbox', 'carousel', 'fountain', 'busstop', 'cars'][R(0, 7)], x, z);
      else if (k === 6) L.undo(); else if (k === 7) { const T = L.s.teachers; if (T.length) L.fire(T[R(0, T.length)].id); } else if (k === 8) L.s.cands[0] ? L.hire(L.s.cands[0].id) : staff(L.s.teachers.length + 1); else if (k === 9) { const p = L.s.rooms[R(0, L.s.rooms.length)]; if (p) L.erase(p.f, p.x + R(0, p.w), p.z + R(0, p.h)); }
      else if (k === 10) { const o = L.s.out[R(0, L.s.out.length)]; if (o) L.erase(0, o.x, o.z); } else if (k === 11) { L.addFloor(0, x, z, 3, 3); } else if (k === 12) L.addRoom(['wc', 'staff', 'class', 'rektor'][R(0, 4)], f, x, z, R(2, 5), R(2, 5));
      // doors, windows, pictures, decorations; rooms that shrink, grow and get a new class
      else if (k === 13 || k === 14) { const e = L.s.wall[R(0, L.s.wall.length)]; if (k === 14 && e) L.erase(e.f, e.x, e.z, e.id); else L.addWallThing(chance2(r, .6) ? 'door' : WALL[R(0, WALL.length)], f, x + r(), z + r()); }
      else if (k === 15) L.addItem(FLOOR[R(0, FLOOR.length)], f, x, z, R(0, 4)); else if (k === 16) L.addOut(YARD[R(0, YARD.length)], x, z, R(0, 4));
      else if (k === 17) { const p = L.s.rooms[R(0, L.s.rooms.length)]; if (p) L.shrinkRoom(p.id, p.x + R(0, p.w), p.z + R(0, p.h), 1, 2); } else if (k === 18) { const p = L.s.rooms[R(0, L.s.rooms.length)]; if (p) L.addRoom(p.type, p.f, p.x + R(-1, p.w), p.z + R(-1, p.h), 2, 2); }
      else if (k === 19) { const p = L.s.rooms.find(p => !L.linked(p)); if (p) giveDoor(p); const q = L.readyRooms('class').find(p => !L.classOf(p)); if (q) L.openClass(q, R(1, 4)); }
      else L.s.classes.forEach(autoPlan);
      if (n % 3 && seeded(edits + 77)() < .2) { const l = breakable().filter(o => !L.isBroken(o)), o = l[Math.floor(seeded(edits + 78)() * l.length)]; if (o && L.broken().length < 3) { snapIt(o); if (edits % 2) L.callFix(o.id); } } if (r() < .1) { const a = sim.agents[R(0, sim.agents.length)]; if (a) sim.hop(a.id); } if (n % 2) { const q = seeded(edits); if (q() < .15) sim.lure(q() * 44, q() * 36, 5 + q() * 9, 8); if (q() < .2) sim.lookAt(q() * 44, q() * 36, 2); } sim.step(0); for (const a of sim.agents) if (a.f === undefined) assert.fail();
    } }); jumps += w.jumps; assert.deepEqual(w.bad.slice(0, 9), [], 'day ' + n);
    // the same battered school, saved and loaded at some minute of the next day
    L.load(JSON.parse(JSON.stringify(L.s))); L.s.today = [null, 'snow', 'moose'][n % 3]; const min = 450 + r() * 395, two = createSim({ rnd: sown(n + 9000) }), v = watcher(two); two.on('bell', b => assert.ok(480 + b.slot * 60 >= min - 1)); two.step(.03);
    day(two, { w: v, min, each: t => { if (!t) assert.ok(two.agents.every(a => !a.hidden), 'all are there'); if (Math.abs(t - 6) < .01) L.addOut('tree', R(0, 44), R(0, 30)); } }); assert.deepEqual(v.bad.slice(0, 9), [], `day ${n} from ${min}`); assert.equal(L.s.min, null);
  }
  } finally { Math.random = chance; }
  console.log(edits, 'changes,', jumps, 'rescues');
});
test('72 children: step() stays under 2 ms', () => {
  school({ classes: 9 }); assert.equal(L.kids(), 72); const sim = createSim({ rnd: sown(6) }), ms = []; day(sim, { dt: 1 / 60 }); // warm up
  day(sim, { dt: 1 / 60, each: () => { const t = performance.now(); sim.step(0); ms.push(performance.now() - t); } }); ms.length = 0;
  let done = false; sim.on('dayEnd', () => done = true); sim.startDay(); while (!done) { const t = performance.now(); sim.step(1 / 60); ms.push(performance.now() - t); }
  ms.sort((a, b) => a - b); const mean = ms.reduce((a, b) => a + b) / ms.length, q = k => ms[Math.floor(ms.length * k)]; console.log(`step: mean ${mean.toFixed(3)} ms, 99% ${q(.99).toFixed(2)}, 99.9% ${q(.999).toFixed(2)}, max ${ms.at(-1).toFixed(2)}, agents ${sim.agents.length}`);
  assert.ok(mean < 1 && q(.99) < 2);
});

test('a day goes on after loading, everybody in place', () => {
  school({ classes: 6 }); for (const c of L.s.classes) c.plan[1] ||= { k: 'free' };
  for (const min of [470, 500, 560, 640, 700, 760, 842]) {
    const sim = createSim({ rnd: sown(min) }), bells = []; sim.on('bell', b => bells.push(b.slot)); let ended = 0; sim.on('dayEnd', () => ended++); sim.startDay({ min }); assert.equal(sim.clock.min, min); assert.deepEqual(bells, []);
    const i = sim.clock.slot; for (const a of sim.agents) if (a.kind === 'kid' && a.c.plan[i]?.k === 'lesson') { const want = (L.lessonRoom(a.c, i) || L.s.rooms.find(r => r.id === a.c.room)).id; assert.equal(L.roomAt(a.f, Math.floor(a.x), Math.floor(a.z))?.id, want, 'at ' + min); }
    for (const c of L.s.classes) if (c.plan[i]?.k === 'lesson') { const T = sim.agents.find(a => a.ref.id === c.plan[i].t && a.kind === 'teacher'), r = L.lessonRoom(c, i) || L.s.rooms.find(r => r.id === c.room); assert.equal(L.roomAt(T.f, Math.floor(T.x), Math.floor(T.z))?.id, r.id); }
    sim.step(.5); assert.equal(L.s.min, Math.floor(sim.clock.min)); for (let k = 0; k < 9000 && !ended; k++) sim.step(.05); assert.equal(ended, 1); assert.equal(L.s.min, null);
  }
});
// Lunch with clean hands. basins: 0 is an old canteen without one. once: all classes eat at the same time, before a lesson.
function lunchDay({ kids = 24, basins = 1, once = false, seed = 1, dt = 1 / 30, min, each } = {}) {
  school({ classes: Math.ceil(kids / 8) }); L.s.classes.at(-1).kids.splice(kids % 8 || 8); const can = L.s.rooms.find(r => r.type === 'canteen'); let n = 0;
  for (const i of L.itemsIn(can).filter(i => i.t === 'basin' || i.t === 'plant')) L.erase(i.f, i.x, i.z); if (!basins) L.s.dry.push(can.id);
  for (const k in can.cells) for (const rot of [0, 1, 2, 3]) if (n < basins && L.addItem('basin', 0, ...k.split(',').map(Number), rot).ok) n++; assert.equal(n, basins); assert.ok(L.furnished(can));
  if (once) for (const c of L.s.classes) { const i = c.plan.findIndex(p => p?.k === 'lunch'), l = c.plan.find((p, j) => p?.k === 'lesson' && j > 2); [c.plan[2], c.plan[i]] = [c.plan[i], c.plan[2]]; c.plan[3] = l || c.plan[3]; }
  const sim = createSim({ rnd: sown(seed) }), w = watcher(sim), washed = new Map(), kid = new Map(), order = []; let near = 9, line = 0, taps = 0, ended = null, k = 0; sim.on('dayEnd', () => ended = { ...sim.washed });
  sim.on('clean', e => { if (e.what !== 'lunch') return; washed.set(e.id, (washed.get(e.id) || 0) + 1); const a = sim.agents.find(a => a.id === e.id); if (a.tray) order.push('food before washing'); if (kid.get(e.id)?.t) order.push('ate before washing'); });
  day(sim, { w, dt, min, each: () => { each?.(sim); const { slot } = sim.clock; let at = 0, wait = 0; const still = [];
    for (const a of sim.agents) if (a.kind === 'kid' && !a.hidden) {
      const tap = a.place?.thing.t === 'basin', eats = slot >= 0 && slot < 6 && a.c.plan[slot]?.k === 'lunch'; if (tap && !eats && !(a.c.plan[a.early]?.k === 'lunch')) order.push('at the basin without a lunch ' + a.say); if (tap && a.anim === 'wash') at++;
      const there = a.place && !a.wait?.goal && Math.hypot(a.x - a.place.x, a.z - a.place.z) < .1; /* not one just called to a tap on the way */ if (a.say === 'hands' && a.place?.key?.startsWith('line') && there) { wait++; still.push(a); } if (tap && there) still.push(a);
      const o = kid.get(a.id) || { t: 0 }; kid.set(a.id, o); if (eats && a.sit && a.place?.thing.t === 'table') o.t += dt; else if (eats && o.t) o.full = true;
    }
    taps = Math.max(taps, at); line = Math.max(line, wait); if (k++ % 5 === 0) for (const a of still) for (const b of still) if (a !== b) near = Math.min(near, Math.hypot(a.x - b.x, a.z - b.z)); } });
  const l = [...kid.values()]; return { washed, share: washed.size / kids, twice: [...washed.values()].some(n => n > 1), count: ended.lunch, ate: l.filter(o => o.t > 1).length / kids, full: l.filter(o => o.full).length / kids, near, line, taps, order: [...new Set(order)], bad: w.bad.slice(0, 5), sim };
}
test('clean hands before lunch: wash, food, table; nobody goes hungry because of the line', () => {
  let taps = 0, line = 0; const rows = []; for (const [kids, basins, least] of [[6, 1, .8], [24, 1, .35], [24, 3, .85], [72, 1, .3], [72, 3, .6]]) for (const seed of [1, 2]) {
    const q = lunchDay({ kids, basins, seed: seed * 10 + basins }), at = kids + ' children, ' + basins + ' basins, seed ' + seed; rows.push([kids, basins, q.share.toFixed(2), q.full.toFixed(2), 'line ' + q.line].join(' '));
    assert.deepEqual(q.order, [], at); assert.deepEqual(q.bad, [], at); assert.ok(!q.twice, at); assert.equal(q.count, q.washed.size); assert.equal(q.ate, 1, at + ' ate ' + q.ate); assert.ok(q.full > .94, at + ' finished ' + q.full); assert.ok(q.share >= least, at + ' washed ' + q.share);
    assert.ok(q.near > .3, at + ' closest ' + q.near); taps = Math.max(taps, q.taps); line = Math.max(line, q.line);
  } console.log('washed before lunch (children, basins, washed, ate up):', rows.join(' | ')); assert.ok(taps >= 3, 'three at once'); assert.ok(line > 2, 'a line');
});
test('pressed at every step: everybody still gets where they were going, in the normal time', () => {
  // seconds each way takes, by its kind: from setting off to being there
  const ways = press => {
    const T = {}, sum = { kids: 0, ate: 0, wc: 0, lunch: 0, stops: 0, t: 0, m: 0 }; for (const n of [1, 2, 3]) {
      school({ classes: 4 }); for (const c of L.s.classes) if (n === 2) c.plan[1] = { k: 'free' }; const sim = createSim({ rnd: sown(200 + n) }), w = watcher(sim), on = new Map(), ate = new Set(), dt = 1 / 30, last = new Map(); let ended = null; sim.on('dayEnd', () => ended = { ...sim.washed });
      const there = (a, k, yes) => { const key = a.id + k; if (yes) { if (on.has(key)) { (T[k] ||= []).push(on.get(key)); on.delete(key); } } else on.set(key, (on.get(key) || 0) + dt); };
      day(sim, { w, each: () => { if (press) for (const a of sim.agents) sim.hop(a.id); const { slot } = sim.clock; for (const a of sim.agents) if (!a.hidden) {
        const goal = a.wait?.goal; if (goal && a.over && !a.over.go && !a.on) sum.stops++;
        if (a.kind === 'teacher' && a.say === 'teach') there(a, 'teacher', !goal && a.cell !== undefined); if (a.kind !== 'kid') continue; const k = a.c.plan[a.early ?? slot]?.k;
        if (a.say === 'wc') { there(a, 'toilet', a.covered); const was = last.get(a.id); if (goal && was) { sum.t += dt; sum.m += Math.hypot(a.x - was[0], a.z - was[1]); } last.set(a.id, goal ? [a.x, a.z] : null); } else last.delete(a.id); if (a.say === 'hands') there(a, 'washing', a.anim === 'wash'); if (k === 'lunch' && slot >= 0) { const eats = a.sit && a.place?.thing.t === 'table'; if (!ate.has(a.id)) there(a, 'food', eats); if (eats) ate.add(a.id); } if (k === 'lesson' && a.say === 'lesson' && goal) there(a, 'lesson', false); else if (a.say === 'lesson' && a.sit) there(a, 'lesson', true); if (slot === 6) there(a, 'home', false);
      } } });
      for (const [k, v] of on) if (/home$/.test(k)) (T.home ||= []).push(v); assert.deepEqual(w.bad.slice(0, 5), []); sum.kids += L.kids(); sum.ate += ate.size; sum.wc += ended.wc; sum.lunch += ended.lunch;
    } return { sum, mean: Object.fromEntries(Object.entries(T).map(([k, l]) => [k, l.reduce((a, b) => a + b, 0) / l.length])) };
  }, calm = ways(false), wild = ways(true), show = q => Object.entries(q.mean).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', ');
  console.log('ways in seconds:', show(calm), JSON.stringify(calm.sum), '| pressed:', show(wild), JSON.stringify(wild.sum)); assert.equal(wild.sum.stops, 0, 'stopped while walking'); assert.equal(wild.sum.ate, wild.sum.kids); assert.ok(wild.sum.wc > 0); assert.ok(wild.sum.lunch > calm.sum.lunch * .85);
  assert.ok(wild.sum.t / wild.sum.m < calm.sum.t / calm.sum.m * 1.1, `to the toilet, seconds a metre: ${calm.sum.t / calm.sum.m} pressed ${wild.sum.t / wild.sum.m}`); // the whole time hangs on how long the line was: some thirty visits only
  for (const k of ['washing', 'food', 'lesson', 'teacher', 'home']) assert.ok(wild.mean[k] < calm.mean[k] * 1.25 + .5, `${k}: ${calm.mean[k]} pressed ${wild.mean[k]}`);
});
test('the big kitchen: the cook at the stove, the washer at the sink, nobody in the place of another, the boxes come in', () => {
  const run = (roles, both) => {
    school({ classes: 2, litter: 'none' }); const old = L.s.rooms.find(r => r.type === 'dish'); if (!both) for (const i of L.itemsIn(old)) L.erase(0, i.x, i.z); if (!both) ok(L.erase(0, old.x, old.z)); const r = room('kitchen', 0, 16, 3, 5, 6); assert.equal(L.ready('kitchen'), 1);
    L.s.workers = L.s.workers.filter(w => w.role === 'rektor'); roles.forEach(helper); const sim = createSim({ rnd: sown(21) }), n = {}; let near = 9, food = 0, other = 0;
    for (let d = 0; d < 2; d++) day(sim, { each: () => { const at = sim.agents.filter(a => ['cook', 'washer'].includes(a.ref?.role)); for (const a of at) { if (a.tray) food++; if (a.place && a.wait?.t !== undefined && ['cook', 'wash'].includes(a.anim)) { const k = a.ref.role + ' ' + a.place.o.t; n[k] = (n[k] || 0) + 1; if (L.roomAt(a.f, Math.floor(a.x), Math.floor(a.z)) !== r) other++; for (const b of at) if (b !== a && b.place && b.wait?.t !== undefined) near = Math.min(near, Math.hypot(a.x - b.x, a.z - b.z)); } } } });
    assert.ok(food > 0, 'no boxes'); assert.equal(other, 0, 'in the other kitchen'); assert.ok(near > .5, roles + ' stand ' + near); return n;
  };
  for (const both of [false, true]) { const n = run(['cook', 'washer'], both); assert.ok(n['cook stove'] > 0 && n['washer sink'] > 0, JSON.stringify(n)); assert.deepEqual(Object.keys(n).filter(k => /^cook/.test(k)), ['cook stove']); assert.ok(!n['washer stove']); }
  const n = run(['cook'], false); assert.ok(n['cook stove'] > 0 && n['cook sink'] > 0, 'alone he does both'); run(['cook', 'washer', 'cook', 'washer'], false);
});
test('an old canteen without a basin: lunch as ever, a free sink on the way will do', () => {
  let sinks = 0; for (const seed of [1, 2, 3]) { const q = lunchDay({ kids: 24, basins: 0, seed }); assert.deepEqual(q.order, []); assert.deepEqual(q.bad, []); assert.equal(q.ate, 1); assert.ok(q.full > .94); assert.equal(q.count, q.washed.size); sinks += q.washed.size; } console.log('washed at a sink', sinks, 'of 72');
});
test('washing before lunch: the basin goes, comes back, the day is loaded in the middle', () => {
  for (const seed of [1, 2, 3]) {
    let cut = 0, next = 0; const q = lunchDay({ kids: 24, basins: 1, seed, once: true, each: sim => { if (sim.clock.min < next || cut > 5) return; const a = sim.agents.find(a => a.place?.thing.t === 'basin'); if (!a) return; cut++; next = sim.clock.min + 4; const o = a.place.thing; ok(L.erase(o.f, o.x, o.z)); sim.step(0); L.undo(); } });
    assert.ok(cut > 1); assert.equal(q.ate, 1); assert.deepEqual(q.bad, []);
  }
  for (const min of [588, 600.5, 606, 615, 630]) { const q = lunchDay({ kids: 24, basins: 1, once: true, min, seed: 5 }); assert.deepEqual(q.bad, [], 'from ' + min); assert.equal(q.ate, 1, 'from ' + min + ' ate ' + q.ate); }
});
test('crowded lunch: nobody sits or stands inside another, a second canteen fills up', () => {
  school({ classes: 9 }); for (const c of L.s.classes) { c.plan = Array(6).fill(null).map(() => ({ k: 'free' })); c.plan[0] = { k: 'lunch' }; } const can = L.s.rooms.find(r => r.type === 'canteen');
  const run = () => { const sim = createSim({ rnd: sown(7) }), out = { near: 9, rooms: new Map(), queue: 0, desk: 0, ate: new Set() }; sim.startDay({ min: 479.5 }); let t = 0; while (sim.clock.slot < 1) { sim.step(1 / 30); t++; if (t % 10) continue;
      const still = sim.agents.filter(a => a.kind === 'kid' && !a.wait?.goal && (a.say === 'queue' || a.anim === 'eat')); for (const a of still) { if (a.anim === 'eat' && a.say === 'lunch') { out.ate.add(a.id); const k = G(a); out.rooms.set(k, (out.rooms.get(k) || 0) + 1); } for (const b of still) if (a !== b && a.f === b.f) out.near = Math.min(out.near, Math.hypot(a.x - b.x, a.z - b.z)); }
      out.queue = Math.max(out.queue, still.filter(a => a.say === 'queue').length); out.desk = Math.max(out.desk, sim.agents.filter(a => a.say === 'sandwich').length); } return out; }, G = a => L.roomAt(a.f, Math.floor(a.x), Math.floor(a.z))?.id;
  const one = run(); assert.ok(one.near > .4, 'closest ' + one.near); assert.ok(one.queue > 5); assert.equal(one.rooms.size, 1);
  L.s.rooms.find(r => r.f === 2 && r.type !== 'stairs' && !L.s.classes.some(c => c.room === r.id)); const last = L.s.classes.at(-1); L.closeClass(last); const r = L.s.rooms.find(q => q.id === last.room); L.itemsIn(r).forEach(i => L.erase(i.f, i.x, i.z)); r.type = 'canteen'; L.rebuild(); furnish(r); assert.ok(L.furnished(r));
  const two = run(); assert.equal(two.rooms.size, 2); assert.ok(two.near > .4, 'closest ' + two.near); console.log('lunch: one canteen fed', one.ate.size, 'line', one.queue, 'sandwiches', one.desk, '| two fed', two.ate.size, 'line', two.queue);
});
test('rink, climbing wall, snow day, moose day and the last feast', () => {
  for (const today of ['snow', 'moose']) {
    school({ classes: 6, play: false }); ok(L.addOut('rink', 31, 2)); ok(L.addOut('climb', 34, 9)); L.s.classes.forEach(c => c.plan = Array(6).fill(null).map(() => ({ k: 'play' }))); L.s.today = today;
    const sim = createSim({ rnd: sown(8) }), w = watcher(sim); sim.step(.1); assert.equal(sim.guests[0].kind, today === 'snow' ? 'snowman' : 'elk'); assert.equal(sim.guests.length > 1, today === 'snow'); day(sim, { w, each: () => { for (const g of sim.guests) assert.ok(!L.isFloor(0, Math.floor(g.x), Math.floor(g.z))); } });
    assert.deepEqual(w.bad.slice(0, 5), []); assert.equal(w.jumps, 0); for (const n of ['skate', 'climb', 'dig']) assert.ok(w.anims[n] || n === 'dig' && today === 'moose', n); assert.ok(w.says[today === 'snow' ? 'snow' : 'stare']);
  }
  let w; const sim = createSim({ rnd: sown(9) }), run = s => { for (let i = 0; i < s * 30; i++) { sim.step(1 / 30); w.look(); } }; w = watcher(sim); run(3); sim.party(40); run(30);
  assert.ok(sim.agents.every(a => !a.hidden && !a.inside), 'all are outside'); assert.ok(sim.agents.filter(a => ['cheer', 'jump', 'wave'].includes(a.anim)).length > sim.agents.length * .9); run(75); assert.ok(sim.agents.every(a => a.kind !== 'kid' || a.hidden)); assert.deepEqual(w.bad.slice(0, 5), []);
  sim.startDay({ min: 600 }); w = watcher(sim); run(3); const m = sim.clock.min; sim.clock.speed = 0; sim.party(5); run(4); assert.equal(sim.clock.min, m); sim.clock.speed = 1; run(6); assert.ok(sim.clock.min > m); assert.deepEqual(w.bad.slice(0, 5), []);
});

test('teachers hand over at the door, in a school with more teachers than classes', () => {
  school({ classes: 6 }); staff(14); const all = L.s.teachers; L.s.classes.forEach((c, k) => { c.plan = Array(6).fill(0).map((_, i) => ({ k: 'lesson', t: all[(k + i * 5) % all.length].id })); });
  for (let n = 0; n < 6; n++) { const sim = createSim({ rnd: sown(50 + n) }); let taught = 0, all = 0; day(sim, { min: n % 2 ? 450 + n * 60 : undefined, each: () => { if (sim.clock.slot >= 0 && sim.clock.slot < 6 && (sim.clock.min - 480) % 60 > 25) for (const c of L.s.classes) { all++; const a = sim.agents.find(a => a.kind === 'teacher' && a.ref.id === c.plan[sim.clock.slot].t), r = lessonAt(sim, c, sim.clock.slot); if (L.roomAt(a.f, Math.floor(a.x), Math.floor(a.z))?.id === r.id) taught++; } } }); assert.ok(taught > all * .9, 'taught ' + taught / all); }
});

test('grades 1 to 3 come and go with a parent: on foot, by bicycle, car and bus', () => {
  school({ classes: 6 }); const small = a => a.kind === 'kid' && a.c.grade < 4, sim = createSim({ rnd: sown(11) }), w = watcher(sim), came = new Set(), left = new Set(), trips = new Set(), out = new Set(), trod = new Set(); let cars = new Set(), most = 0, close = 0, waits = 0; ok(L.addOut('bigchess', 9, 19)); ok(L.addOut('hopscotch', 22, 19));
  day(sim, { w, each: () => { most = Math.max(most, sim.agents.length); sim.vehicles.forEach(v => v.kerb && v.parked && cars.add(v.id)); for (const a of sim.agents) if (a.kind === 'parent' && !a.hidden) { const o = a.f === 0 && L.thingAt(0, Math.floor(a.x), Math.floor(a.z)); if (o && ['bigchess', 'hopscotch'].includes(o.t)) trod.add(o.t); if (a.here && a.stage === 'fetch') { waits++; if (sim.agents.some(b => b !== a && b.here && b.stage === 'fetch' && Math.hypot(a.x - b.x, a.z - b.z) < .9)) close++; } trips.add(a.trip); if (a.stage === 'bye') came.add(a.with); if (a.stage === 'home') left.add(a.with); if (a.with && a.x < 0) out.add(a.with); } } });
  const n = sim.agents.filter(small).length; assert.equal(n, 24); assert.equal(came.size, n); assert.equal(left.size, n); assert.deepEqual([...trips].sort(), ['bike', 'bus', 'car', 'foot']); assert.ok(cars.size > 1); assert.deepEqual([...trod], [], 'parents walk on things'); assert.ok(waits > 0 && close < waits * .15, `crowded ${close} of ${waits}`); assert.deepEqual(w.bad.slice(0, 5), []); assert.equal(w.jumps, 0);
  for (const k of ['hug', 'wave', 'ride', 'passenger']) assert.ok(w.anims[k], k); for (let i = 0; i < 900; i++) sim.step(.1); assert.equal(sim.agents.filter(a => a.kind === 'parent').length, 0, 'parents went home'); assert.equal(sim.vehicles.filter(v => v.kerb !== undefined).length, 0); console.log('parents: most people at once', most, 'cars at the kerb', cars.size);
});
test('children use the things, whichever way they are turned, and the head teacher looks in', () => {
  school({ classes: 6, play: false, tiny: 1 }); const put = new Map(); ok(L.addOut('slide', 36, 2, 1)); ok(L.addOut('swing', 32, 2, 1)); ok(L.addOut('carousel', 32, 8, 2)); const none = new Set(['door', 'window', 'basin']); // the basin is no toy
  when(0, 9); L.s.classes.slice(0, 4).forEach((c, k) => { const r = L.s.rooms.find(r => r.id === c.room), g = GUESTS[k * 2]; for (const q of [g, GUESTS[k * 2 + 1]]) { try { invite(c, q.id); } catch { continue; } const t = L.itemsIn(r).find(i => i.t === q.thing); if (t) put.set(q.thing, t); } }); // four classes had guests, their things still stand
  for (const k in THINGS) { const T = THINGS[k], n = put.size; if (none.has(k)) continue; if (T.guest || FESTIVE[k]?.guest || k === 'welcome') continue; const fe = SEASONS.findIndex(q => q.id === FESTIVE[k]?.feast); if (fe >= 0) when(fe, 9); /* each in the days before its festival */ let r = L.s.items.find(i => i.t === k); if (r) { put.set(k, { id: r.id }); continue; }
    for (let i = 0; i < 600 && !r?.ok; i++) { const f = i % 3 ? 0 : 1, X = (i * 7 + n * 5) % 43, Z = (i * 3 + n * 2) % 29, rot = (n + i) % 4; r = T.place === 'yard' ? L.addOut(k, X, Z, rot) : T.place === 'wall' ? L.addWallThing(k, f, X + .5 + [0, .4, 0, -.4][i % 4], Z + .5 + [.4, 0, -.4, 0][i % 4]) : L.addItem(k, f, X, Z, rot); } if (r?.ok) put.set(k, r); }
  when(0, 5); L.s.year.season = 0;
  L.s.classes.forEach((c, k) => c.plan = [k % 2 ? 'free' : 'play', null, 'play', 'free', 'free', null].map(p => p && { k: p })); L.s.classes.forEach(c => { const p = [...c.plan]; autoPlan(c); p.forEach((q, i) => { if (q) c.plan[i] = q; }); });
  const sim = createSim({ rnd: sown(12) }), w = watcher(sim), used = new Map(), far = []; let words = 0;
  day(sim, { w, each: () => { for (const a of sim.agents) if (a.deed && a.place) { const o = a.place.thing; used.set(o.t, (used.get(o.t) || 0) + 1); if (a.words) words++; const [W, D] = o.dx === undefined ? L.dims(o.t, o.rot) : [2, 2], d = Math.hypot(a.x - o.x - W / 2, a.z - o.z - D / 2); if (d > Math.hypot(W, D) / 2 + 1.4) far.push(o.t + ' ' + d.toFixed(1)); } } });
  assert.deepEqual(w.bad.slice(0, 5), []); assert.deepEqual([...new Set(far)], []); assert.ok(words > 100); assert.ok(w.anims.slide && w.anims.swing); assert.ok(w.says.boss && w.anims.straight, 'head teacher'); assert.deepEqual([...put.keys()].filter(k => !used.has(k)), [], 'nobody looked at these'); assert.ok(L.s.items.some(i => i.t === 'basin') && !used.has('basin')); assert.ok(put.size >= Object.keys(THINGS).length - 6, 'placed ' + put.size); console.log('things used', used.size, 'of', put.size, 'not placed:', Object.keys(THINGS).filter(k => !put.has(k)).join(' '));
});
test('coffee: the grown-ups have it in the break, two at once, the sofa keeps its share; children never', () => {
  school({ classes: 6, litter: 'none' }); staff(12); const r = L.s.rooms.find(r => r.type === 'staff'); let put; for (const k of Object.keys(r.cells).slice(1)) { const [x, z] = k.split(',').map(Number); if (!put?.ok) put = L.addItem('coffee', r.f, x, z); } ok(put);
  const sim = createSim({ rnd: sown(31) }), n = { coffee: 0, sofa: 0, kid: 0, boss: 0, most: 0 }, last = new Map();
  for (let d = 0; d < 4; d++) day(sim, { each: () => { let at = 0; for (const a of sim.agents) { const t = a.place?.o?.t ?? a.place?.thing?.t, k = t === 'coffee' || t === 'sofa' ? t : ''; if (k === 'coffee') { at++; if (a.kind === 'kid') n.kid++; } if (k && last.get(a) !== k) { n[k]++; if (k === 'coffee' && a.ref?.role === 'rektor') n.boss++; } last.set(a, k); } n.most = Math.max(n.most, at); } });
  console.log('coffee', JSON.stringify(n)); assert.ok(n.coffee > 8 && n.sofa > 8 && n.sofa > n.coffee * .4, JSON.stringify(n)); assert.ok(n.boss > 0); assert.equal(n.kid, 0); assert.ok(n.most < 3);
});
test('a thing placed in the middle of the day is looked at in the next break', () => {
  for (const [k, seed] of [['globe', 1], ['robot', 2], ['gnome', 3], ['trophies', 4], ['worldmap', 5], ['postbox', 6]]) {
    school({ classes: 4 }); L.s.classes.forEach(c => { c.plan[2] = { k: 'free' }; c.plan[1] = { k: 'lesson', t: c.plan[1]?.t || c.plan[0]?.t }; });
    const sim = createSim({ rnd: sown(seed) }), own = L.s.rooms.find(r => r.id === L.s.classes[0].room); let o = null, when = 0;
    day(sim, { each: () => {
      if (!o && sim.clock.min > 560) { const T = THINGS[k]; let r; for (let i = 0; i < 900 && !r?.ok; i++) { const x = T.place === 'yard' ? 6 + i % 30 : own.x + i % own.w, z = T.place === 'yard' ? 19 + i % 7 : own.z + i % own.h; r = T.place === 'yard' ? L.addOut(k, x, z, i % 4) : T.place === 'wall' ? L.addWallThing(k, 0, x + .5 + [0, .4, 0, -.4][i % 4], z + .5 + [.4, 0, -.4, 0][i % 4]) : L.addItem(k, 0, x, z, i % 4); } ok(r); o = r; }
      if (o && !when && sim.agents.some(a => a.deed && a.place?.thing.id === o.id)) when = sim.clock.min;
    } }); assert.ok(when && when < 660, k + ' ' + when);
  }
});
test('an L-shaped class with two doors, made smaller in the middle of a lesson', () => {
  school({ classes: 1, canteen: false }); const r = L.s.rooms.find(r => r.type === 'class'); L.addRoom('class', 0, 6, 9, 3, 2); assert.ok(L.inRoom(r, 7, 10) && !L.inRoom(r, 10, 10), 'grew to an L'); for (const [x, z] of [[8.9, 10.5], [9.5, 8.9], [7.5, 10.9]]) L.addWallThing('door', 0, x, z); assert.ok(L.doorsOf(r).length > 1); furnish(r); L.s.classes[0].plan = Array(6).fill({ k: 'lesson', t: L.s.teachers[0].id });
  const sim = createSim({ rnd: sown(13) }), w = watcher(sim); let cut = false; day(sim, { w, each: () => { if (!cut && sim.clock.min > 600) { cut = true; ok(L.shrinkRoom(r.id, 6, 10, 3, 1)); } } }); assert.ok(cut); assert.deepEqual(w.bad.slice(0, 5), []); assert.ok(w.says.lesson > 1000);
});
test('lure: free children gather round a thing and are back in time; nobody else goes', () => {
  school({ classes: 4 }); L.s.classes.forEach(c => { c.plan[2] = { k: 'free' }; }); L.s.classes[3].plan[2] = { k: 'lesson', t: L.s.teachers[0].id };
  const sim = createSim({ rnd: sown(21) }), w = watcher(sim); let n = 0, came = 0, close = 0, wrong = 0, inClass = null, late = 0, dark = 0; assert.equal(sim.lure(20, 24, 20), 0, 'not before the day');
  day(sim, { w, each: () => {
    if (inClass === null && sim.clock.min > 575) inClass = sim.lure(20, 24, 20);
    if (!n && sim.clock.slot === 2 && sim.clock.min > 606) n = sim.lure(20, 33, 14, 6);
    const all = sim.agents.filter(a => a.lured); if (sim.clock.slot !== 2 && all.length) late++;
    for (const a of all) { if (a.kind !== 'kid' || a.c === L.s.classes[3]) wrong++; if (a.z > 30) dark++; }
    const here = all.filter(a => Math.hypot(a.x - a.lured.x, a.z - a.lured.z) < .1); came = Math.max(came, here.length); for (const a of here) for (const o of here) if (a !== o && Math.hypot(a.x - o.x, a.z - o.z) < .45) close++;
  } });
  assert.equal(inClass, 0, 'not in a lesson'); assert.ok(n > 2 && n <= 6, 'called ' + n); assert.ok(came >= n - 1, `came ${came} of ${n}`); assert.deepEqual([wrong, dark, close, late], [0, 0, 0, 0]); assert.deepEqual(w.bad.slice(0, 5), []);
});
test('lookAt: people outside stop and point, then go on; coats on a snow day', () => {
  school({ classes: 4 }); L.s.today = 'snow'; const sim = createSim({ rnd: sown(22) }), w = watcher(sim); let most = 0, point = 0, t0 = 0, coats = 0, bare = 0, warm = 0;
  day(sim, { w, each: t => { if (t - t0 > 6) { t0 = t; most = Math.max(most, sim.lookAt(20, 32, 2)); } for (const a of sim.agents) { if (a.over?.wow && a.anim === 'point') point++; if (a.hidden) continue; if (a.winter) a.inside ? warm++ : coats++; else if (!a.inside) bare++; } } });
  assert.ok(most > 3, 'looked ' + most); assert.ok(point > 0); assert.ok(coats > 100); assert.deepEqual([warm, bare], [0, 0]); assert.deepEqual(w.bad.slice(0, 5), []); assert.ok(sim.agents.every(a => !a.over?.wow || a.wow));
});
test('something stands on the board soon after a lesson starts, and faces are seen', () => {
  school({ classes: 4 }); L.s.classes.forEach((c, k) => c.plan = c.plan.map((p, i) => i === 3 ? { k: 'lunch' } : { k: 'lesson', t: L.s.teachers[(k + i) % L.s.teachers.length].id }));
  const sim = createSim({ rnd: sown(23) }), first = new Map(), bow = new Set(); let faces = 0, all = 0, full = 0, blank = 0;
  day(sim, { each: () => { const { slot, min } = sim.clock; if (slot < 0 || slot > 5) return; const m = (min - 480) % 60;
    if (m > 8) for (const c of L.s.classes) if (c.plan[slot].k === 'lesson') { const B = sim.boards.get(c.room); full++; if (!B || !(B.done || B.part > .1 || B.ans)) blank++; }
    for (const [id, B] of sim.boards) if (B.slot === slot && (B.done > 0 || B.part > .3)) { const k = id + ':' + slot; if (!first.has(k)) first.set(k, m); }
    for (const a of sim.agents) { if (a.anim === 'bow') bow.add(a.id); if (a.kind === 'kid' && a.sit && a.say === 'lesson') { all++; if (a.gaze) faces++; } } } });
  const late = [...first.values()].sort((a, b) => a - b); console.log('first chalk, minutes:', late.map(v => v.toFixed(0)).join(' '), 'faces', (faces / all).toFixed(3), 'bows', bow.size, 'blank', (blank / full).toFixed(3));
  assert.ok(first.size >= 14, 'boards ' + first.size); assert.ok(late.at(-1) < 22, 'late ' + late.at(-1)); assert.ok(faces / all > .02 && faces / all < .36, 'faces ' + faces / all); /* 36 mornings: .24 to .31 */ assert.ok(bow.size > 0, 'bow'); assert.ok(blank / full < .06, 'blank ' + blank / full);
});
test('fun.halt: cars and buses wait for geese, but not for ever', () => {
  school({ classes: 4 }); const sim = createSim({ rnd: sown(24) }), w = watcher(sim); let waits = 0, on = 0; const geese = (v, x, z) => Math.abs(x - 14) < 1.2 && z > 32;
  sim.fun.halt = (v, x, z) => geese(v, x, z) && (waits++, true); day(sim, { w, each: () => { for (const v of sim.vehicles) if ((v.halted || 0) < 11.5 && Math.abs(v.x - 14) < .3 && v.z > 32 && v.z < 37 && v.v > 1) on++; } });
  assert.ok(waits > 20, 'waited ' + waits); assert.equal(on, 0, 'drove over them'); assert.deepEqual(w.bad.slice(0, 5), []); assert.equal(sim.agents.filter(a => a.kind === 'kid' && !a.gone && a.say === 'come').length, 0);
});
test('people keep apart, nobody stands in a snowman, and all are still in time', t => {
  const was = Math.random; t.after(() => Math.random = was); Math.random = seeded(24 + SEED); school({ classes: 9 }); L.s.today = 'snow'; const sim = createSim({ rnd: sown(25) }), w = watcher(sim), men = guests().snowmen, came = new Set(); let near = 0, all = 0, inside = 0, k = 0, jams = 0; assert.ok(men.length > 1);
  day(sim, { w, each: () => { if (sim.clock.slot === 0) for (const a of sim.agents) if (a.kind === 'kid' && !a.outside) came.add(a.id); if (k++ % 6) return;
    const l = sim.agents.filter(a => !a.hidden && !a.tied && !a.on && !a.off && a.wait?.goal); all += l.length; for (const a of l) { for (const b of l) if (a.id < b.id && a.f === b.f && Math.hypot(a.x - b.x, a.z - b.z) < .34) near++; if (a.queue > 3) jams++; }
    for (const a of sim.agents) { const on = !a.hidden && !a.f && !a.wait?.goal && !a.behind && men.some(m => Math.hypot(a.x - m.x, a.z - m.z) < .5); a.stood = on ? (a.stood || 0) + 1 : 0; if (a.stood > 2) inside++; } } });
  console.log('walkers inside each other, of 1000:', (near / all * 1000).toFixed(0)); assert.ok(near / all < .12, 'crowded ' + near / all); assert.deepEqual([inside, jams], [0, 0]); assert.ok(came.size >= L.kids() - 1, 'came ' + came.size); assert.deepEqual(w.bad.slice(0, 5), []); assert.equal(w.jumps, 0);
});
test('litter falls on free floor, away from walls and furniture', () => {
  school({ classes: 4, litter: 'lots' }); helper('cook'); const sim = createSim({ rnd: sown(11) }), seen = new Map(); for (let d = 0; d < 3; d++) day(sim, { each: () => { for (const l of L.s.litter) if (!seen.has(l.id)) seen.set(l.id, l); if (L.s.litter.length > 20) L.s.litter.length = 0; } });
  assert.ok(seen.size > 20, 'litter ' + seen.size); for (const l of seen.values()) {
    const x = Math.floor(l.x), z = Math.floor(l.z), id = L.roomAt(l.f, x, z)?.id, inn = L.isFloor(l.f, x, z), solid = (a, b) => { const o = L.thingAt(l.f, a, b), D = o && size(o.t); return !!o && !D.flat && !D.thin; }; assert.ok(!inn || !solid(x, z), 'in furniture');
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (L.roomAt(l.f, x + dx, z + dz)?.id !== id || L.isFloor(l.f, x + dx, z + dz) !== inn) assert.ok(Math.abs(dx ? l.x - x - (dx > 0) : l.z - z - (dz > 0)) > .38, `near a wall ${l.x} ${l.z}`);
  }
});
test('the front door: never more than two in the opening for more than a moment', () => { // of 80 mornings the worst had a fourth for .1 s; names and looks are random, so the number moves a little
  for (const classes of [4, 9]) { school({ classes }); const sim = createSim({ rnd: sown(12) }), D = L.s.doors[0], x = D.x + .5 + D.dx / 2, z = D.z + .5 + D.dz / 2; let lump = 0, most = 0; sim.startDay();
    while (sim.clock.min < 500) { sim.step(1 / 60); const n = sim.agents.filter(a => !a.hidden && !a.f && !a.behind && Math.hypot(a.x - x, a.z - z) < .38).length; most = Math.max(most, n); if (n > 2) lump++; } assert.ok(most < 5 && lump < 30, `${classes} classes: ${most} at once, ${lump} steps of more than two`); }
});
test('gym: the ball goes from hand to hand, one ball to a team, children do different things', () => {
  school({ classes: 9 }); const sim = createSim({ rnd: sown(4) }), acts = new Set(); let flights = 0, mixed = 0, seen = 0;
  day(sim, { each: () => {
    const l = sim.agents.filter(a => a.kind === 'kid' && !a.hidden && a.team), T = new Map(); for (const a of l) { if (a.ball) { assert.ok(!T.has(a.team), 'two balls in one team'); T.set(a.team, a); } if (a.ball?.x !== undefined) { flights++; assert.ok(a.ball.y > 0 && a.ball.y < 2.5); } }
    for (const a of sim.agents) if (a.ball) assert.ok(a.team, 'a ball outside the gym'); for (const a of l) acts.add(a.anim); if (l.length > 3) { seen++; if (new Set(l.map(a => a.anim)).size > 1) mixed++; }
  } });
  for (const k of ['pass', 'catch', 'shoot', 'ready']) assert.ok(acts.has(k), 'never: ' + k); assert.ok(flights > 50 && mixed > seen * .5, `${flights} ${mixed}/${seen}`);
});

const tinies = sim => sim.agents.filter(a => a.kind === 'kid' && L.isF(a.c)), plans = (...l) => L.s.classes.filter(L.isF).forEach((c, k) => { const T = s => L.s.teachers.find(t => t.subj === s && L.s.classes.every(o => o === c || !o.plan.some(p => p?.t === t.id))); c.plan = l.map((s, i) => { if (['play', 'lunch', 'free', null].includes(s)) return s && { k: s }; const t = T(s); assert.ok(t, 'teacher ' + s); return { k: 'lesson', t: t.id }; }); });
test('förskoleklass: ring on the rug, then low tables, a parent both ways; one and two of them beside others', () => {
  for (const tiny of [1, 2]) {
    school({ classes: 4, tiny }); const F = L.s.classes.filter(L.isF); assert.equal(F.length, tiny); assert.deepEqual(F.map(L.className), ['FA', 'FB'].slice(0, tiny)); assert.ok(F.every(c => c.kids.length === 8));
    const sim = createSim({ rnd: sown(30 + tiny) }), w = watcher(sim), did = {}, toys = new Set(), came = new Set(), went = new Set(), T = new Set(); let ring = 0, both = 0, tables = 0, seats = 0, high = 0, k = 0;
    day(sim, { w, each: () => { const { slot, min } = sim.clock, m = (min - 480) % 60, l = tinies(sim); for (const a of l) { if (a.deed && a.place?.thing.f !== undefined) toys.add(a.place.thing.t); if (a.floor) high = Math.max(high, Math.abs(a.y - a.f * FH - .05)); const P = sim.agents.find(p => p.kind === 'parent' && p.with === a.id && !p.hidden && Math.hypot(p.x - a.x, p.z - a.z) < 1.5); if (P && slot < 0) came.add(a.id); if (P && slot === 6) went.add(a.id); }
      if (k++ % 6 || slot < 0 || slot > 5) return; for (const c of F) { if (c.plan[slot]?.k !== 'lesson') continue; const kids = l.filter(a => a.c === c), t = sim.agents.find(a => a.ref.id === c.plan[slot].t && a.kind === 'teacher');
        if (m > 20 && m < 29) { ring += kids.filter(a => a.floor && a.place?.thing.t === 'ring').length; both += kids.length; if (t.floor) T.add(c.id + ':' + slot); } if (m > 40 && m < 58 && t.ref.subj !== 'sport') { const here = kids.filter(a => a.early === undefined); /* the others are off to wash their hands */ tables += here.filter(a => a.sit && a.place?.thing.t === 'lowtable').length; seats += here.length; } for (const a of kids) if (a.floor) did[a.anim] = (did[a.anim] || 0) + 1; } } });
    console.log('förskoleklass', tiny, 'on the rug', (ring / both).toFixed(2), 'at the tables', (tables / seats).toFixed(2), JSON.stringify(did), 'toys', [...toys].join(' ')); assert.ok(ring / both > .8, 'rug ' + ring / both); assert.ok(tables / seats > .75, 'tables ' + tables / seats); assert.ok(T.size >= tiny * 2, 'teacher on the rug'); assert.ok(high < .01); for (const a of ['sit', 'raise', 'clap', 'sway']) assert.ok(did[a], a); assert.ok(toys.has('toybox'));
    assert.deepEqual(w.bad.slice(0, 5), []); assert.equal(w.jumps, 0); assert.equal(came.size, tiny * 8); assert.equal(went.size, tiny * 8); assert.ok(tinies(sim).every(a => a.gone && a.hidden));
  }
});
test('förskoleklass: a board there, sport on the feet, a rug that is moved, tables that go, loading in the middle', () => {
  const [r] = school({ classes: 2, tiny: 1 }), id = t => L.itemsIn(r).filter(i => i.t === t); staff(16); plans('math', 'sport', 'read', 'play', 'lunch', 'art'); let b; L.itemsIn(r).filter(i => i.t === 'shelf').forEach(i => L.erase(0, i.x, i.z, i.id)); for (let q = 0; q < 4 && !b?.ok; q++) for (let x = r.x; x < r.x + r.w; x++) for (let z = r.z; z < r.z + r.h; z++) if (!b?.ok) b = L.addItem('board', 0, x, z, q); ok(b);
  const sim = createSim({ rnd: sown(33) }), w = watcher(sim); let grade = null, up = 0, moved = false, gone = false, after = 0, stand = 0, few = 0, chalked = false, ringed = 0;
  day(sim, { w, each: () => { const { slot, min } = sim.clock, m = (min - 480) % 60, B = sim.boards.get(r.id), l = tinies(sim); if (B?.subj) grade = B.grade; if (slot === 0 && m > 25 && B?.done) chalked = true; if (slot === 0 && m > 20 && m < 29) ringed = Math.max(ringed, sim.agents.filter(a => a.kind === 'teacher' && a.floor).length);
    if (slot === 1 && m > 40) up += l.filter(a => !a.floor && !a.sit && ['jump', 'star', 'clap', 'cheer', 'sway'].includes(a.anim)).length;
    if (!moved && slot === 2 && m > 15) { moved = true; const o = id('ring')[0]; ok(L.erase(0, o.x, o.z, o.id)); } if (moved && slot === 2 && m > 35) after += l.filter(a => a.sit && a.place?.thing.t === 'lowtable').length;
    if (!gone && slot === 2 && m > 45) { gone = true; const o = id('lowtable')[0]; ok(L.erase(0, o.x, o.z, o.id)); } if (gone && slot === 5 && m > 40) { stand = Math.max(stand, l.filter(a => !a.place && !a.sit && a.say === 'lesson').length); few = Math.max(few, l.filter(a => a.sit && a.place?.thing.t === 'lowtable').length); } } });
  assert.equal(grade, 0); assert.ok(chalked); assert.equal(ringed, 1, 'first the board, then the rug'); assert.ok(up > 100, 'gymnastics ' + up); assert.ok(after > 100, 'without a rug at the tables'); assert.ok(moved && gone); assert.ok(few <= 4 && few >= 2 && stand <= 4 && stand >= 2 && few + stand >= 6, `eight children, four seats, now and then one or two on the toilet: ${few} sit, ${stand} stand`); assert.deepEqual(w.bad.slice(0, 5), []);
  school({ classes: 3, tiny: 1 }); for (const min of [470, 495, 530, 640, 790]) { const s = createSim({ rnd: sown(min) }), v = watcher(s); day(s, { w: v, min }); assert.deepEqual(v.bad.slice(0, 5), [], 'from ' + min); L.s.min = null; }
});

/* ---------- the queue at the gate ---------- */
const wait = (sim, s, each) => { for (let i = 0; i < s * 30; i++) { sim.step(1 / 30); sim.gate.step(1 / 30); each?.(); } }, waitingNow = () => L.s.queue.slice(0, 5).map(q => 'gate:' + q.id).sort(), kidsAt = sim => sim.gate.folk.filter(a => a.kind === 'kid' && !a.hidden), still = sim => kidsAt(sim).filter(a => a.z < 30 && a.anim !== 'walk').map(a => a.id).sort();
const queue = n => { while (L.s.queue.length > n) L.s.queue.pop(); let id = 9e4; while (L.s.queue.length < n) L.s.queue.push({ ...L.s.queue[0], id: ++id }); };
test('five of the queue stand at the gate with a parent, also while nothing runs; nobody in the way', () => {
  L.load(L.newState()); const one = createSim({ rnd: sown(1) }); for (let i = 0; i < 60; i++) one.gate.step(1 / 30); assert.equal(one.gate.folk.length, 10, 'on bare ground'); assert.equal(one.agents.length, 0);
  school({ classes: 6 }); queue(8); const sim = createSim({ rnd: sown(41) }); for (let i = 0; i < 30; i++) sim.gate.step(1 / 30); assert.deepEqual(still(sim), waitingNow(), 'without step()'); const anims = new Set();
  const good = () => { for (const a of sim.gate.folk) if (!a.hidden) { assert.ok([a.x, a.z, a.rot].every(Number.isFinite)); const x = Math.floor(a.x), z = Math.floor(a.z); if (z < 30 && x >= 0 && x < 44) assert.ok(!L.isFloor(0, x, z) && !L.thingAt(0, x, z) && !L.s.paths[x + ',' + z], 'free ground'); assert.ok(a.z > 28 && a.z < 31.3, 'not on the road'); } };
  wait(sim, 60, () => { good(); kidsAt(sim).forEach(a => anims.add(a.anim)); }); for (const a of ['wave', 'jump', 'whisper', 'idle', 'point']) assert.ok(anims.has(a), a);
  let near = 0, all = 0, cars = 0; day(sim, { w: watcher(sim), each: () => { sim.gate.step(1 / 30); good(); const P = sim.gate.folk; for (const a of sim.agents) if (!a.hidden && !a.f && a.z > 26 && a.z < 31) { all++; if (P.some(p => Math.hypot(p.x - a.x, p.z - a.z) < .33)) near++; } for (const v of sim.vehicles) if (P.some(p => Math.abs(p.x - v.x) < 1 && Math.abs(p.z - v.z) < 1.2)) cars++; } }); console.log('walkers inside the queue', near, 'of', all); assert.ok(near < all * .01, near + ' of ' + all); assert.equal(cars, 0);
  // the child builds where they stand, and all along the pavement
  const p = sim.gate.places[0]; ok(L.addOut('tree', Math.floor(p.x), 28)); wait(sim, 12); good(); assert.equal(kidsAt(sim).length, 5); for (let x = 0; x < 44; x++) for (const z of [28, 29]) L.addOut('path', x, z); wait(sim, 40); assert.equal(sim.gate.folk.length, 0, 'no room: they go home'); while (L.undo()); 
});
test('the queue: accepted, sent back, class closed, nobody left', () => {
  school({ classes: 2 }); const c = L.s.classes[0]; c.kids.splice(5); queue(7); L.s.queue.forEach(q => q.grade = c.grade); const sim = createSim({ rnd: sown(42) }); wait(sim, 2); const [a, b] = L.s.queue.map(q => q.id), of = id => kidsAt(sim).find(k => k.id === 'gate:' + id);
  ok(L.accept(a, { cls: c.id })); for (let i = 0; i < 200; i++) sim.gate.step(1 / 30); assert.ok(['jump', 'star', 'cheer'].includes(of(a).anim), 'joy lasts as long as the board is open'); let hand = 0; wait(sim, 25, () => { if (of(a)?.hand) hand++; }); assert.ok(!of(a) && hand > 60, 'home by the hand'); assert.deepEqual(still(sim), waitingNow(), 'the next one has moved up');
  queue(3); wait(sim, 25); assert.equal(kidsAt(sim).length, 3); ok(L.sendBack(a)); wait(sim, 25); assert.deepEqual(still(sim), waitingNow()); assert.ok(of(a)); L.closeClass(c); wait(sim, 40); assert.deepEqual(still(sim), waitingNow());
  queue(0); wait(sim, 25); assert.equal(sim.gate.folk.length, 0, 'no queue, nobody there');
  // in the middle of the day: from the gate into the class, a small one with the parent; one in and one out is seen too
  school({ classes: 2 }); const d = L.s.classes[1]; d.kids.splice(5); queue(3); L.s.queue.forEach(q => q.grade = d.grade); const two = createSim({ rnd: sown(43) }), w = watcher(two); let id = 0, big = 0, t = 0, seen = false, gone = 0; const out = d.kids[0].id;
  day(two, { w, each: () => { two.gate.step(1 / 30); if (!id && two.clock.min > 500) { id = L.s.queue[0].id; ok(L.accept(id, { cls: d.id })); ok(L.sendBack(out)); } if (id) { const k = two.agents.find(q => q.ref.id === id); t++; if (t === 3) { assert.ok(k && !k.hidden && k.z > 28, 'starts at the gate'); assert.ok(two.agents.some(p => p.kind === 'parent' && p.with === k.id && !p.hidden)); assert.ok(!two.agents.some(q => q.ref.id === out)); } if (k?.inside && k.say === 'lesson') seen = true; if (k?.gone && two.clock.slot === 6) gone++; } } }); assert.ok(seen, 'sits in class'); assert.ok(gone); assert.deepEqual(w.bad.slice(0, 5), []);
});
test('a break begins at the thing one likes', () => {
  school({ classes: 2 }); L.s.classes.forEach(c => { c.plan[2] = { k: 'play' }; c.plan[3] = { k: 'free' }; c.kids.forEach((k, i) => { k.like = ['swing', 'sandbox', 'globe', 'aquarium', 'slide', 'carousel', 'stadium', 'robot'][i]; }); }); const r = L.s.rooms.find(r => r.id === L.s.classes[0].room); let g; for (let i = 0; i < 99 && !g?.ok; i++) g = L.addItem('globe', 0, r.x + i % r.w, r.z + Math.floor(i / r.w) % r.h); ok(g);
  const sim = createSim({ rnd: sown(44) }), first = new Map(); day(sim, { each: () => { if (sim.clock.slot === 2) for (const a of sim.agents) if (a.kind === 'kid' && !first.has(a.id) && (a.place || a.say === 'ball')) first.set(a.id, [a.ref.like, a.say === 'ball' ? 'stadium' : a.place.thing.t]); } });
  const own = [...first.values()].filter(([l]) => ['swing', 'sandbox', 'slide', 'carousel', 'stadium'].includes(l)), hit = own.filter(([l, t]) => l === t).length; console.log('first to the liked thing', hit, 'of', own.length); assert.ok(own.length > 7 && hit >= own.length - 1);
});

// Whoever is at a toilet stands still in a full-grown cloud; whoever was there washes hands, always.
function loos(sim) {
  const bad = new Set(), was = new Set(), n = { visits: 0, clean: 0, most: 0, line: 0, given: 0 }; sim.on('clean', e => { if (e.what === 'wc') { n.clean++; if (!was.delete(e.id)) bad.add('washed without need'); } });
  return { bad, n, was, look() {
    let k = 0; for (const c of sim.covered.values()) if (c.k > 0) k++; n.most = Math.max(n.most, k);
    for (const a of sim.agents) if (a.kind === 'kid' && !a.hidden) {
      if (a.say === 'wc' && !['walk', 'run', 'idle', 'stand'].includes(a.anim) && !a.over) bad.add('wc: ' + a.anim); if (a.place?.key?.startsWith('line') && a.say === 'wc' && !a.wait?.goal) n.line++;
      if (a.unwashed) { if (!was.has(a.id)) { was.add(a.id); n.visits++; } if (a.say !== 'wc' && a.say !== 'hands' && a.say) bad.add('off without washing: ' + a.say); }
      if (a.loo && a.f === a.loo.f && Math.hypot(a.x - a.loo.px, a.z - a.loo.pz) < .35) { if (sim.covered.get(a.loo.id)?.k !== 1) bad.add('open'); if (!a.covered) bad.add('seen'); if (!['walk', 'run', 'stand'].includes(a.anim)) bad.add('at it: ' + a.anim); if (a.over) bad.add('over'); }
      else if (a.place?.thing.t === 'toilet' && !a.wait?.goal) bad.add('no cloud at all');
    }
  } };
}
test('toilet: a cloud over every visit, no pose, then clean hands and a star', () => {
  let visits = 0, line = 0, most = 0; for (const [n, dt] of [[0, 1 / 30], [1, .1], [2, .3], [3, .05], [4, 1 / 60], [5, .1]]) {
    school({ classes: 3 + n, tiny: n % 2 }); if (n % 2) for (const c of L.s.classes) c.plan[2] = c.plan[4] = { k: 'free' }; const sim = createSim({ rnd: sown(70 + n) }), w = loos(sim), r = seeded(n + 9); let ended = null; sim.on('dayEnd', () => ended = { ...sim.washed });
    day(sim, { dt, each: () => { if (r() < .3) sim.hop(sim.agents[Math.floor(r() * sim.agents.length)].id); if (r() < .02) sim.lookAt(20, 10); w.look(); } });
    assert.deepEqual([...w.bad], [], 'day ' + n); assert.equal(w.was.size, 0, 'all washed'); assert.equal(w.n.clean, w.n.visits); assert.equal(ended.wc, w.n.clean); assert.equal(sim.covered.size, 0); visits += w.n.visits; line += w.n.line; most = Math.max(most, w.n.most);
  } console.log('toilet:', visits, 'visits, clouds at once', most, 'moments in line', line); assert.ok(visits > 30 && most > 1 && line);
});
test('toilet: erased, undone and loaded in the middle of a visit', () => {
  for (let n = 0; n < 6; n++) {
    school({ classes: 5 }); for (const c of L.s.classes) c.plan[1] = c.plan[2] = { k: 'free' }; const sim = createSim({ rnd: sown(90 + n) }), w = loos(sim); let cut = 0, next = 0;
    day(sim, { dt: .05, min: n % 2 ? 545 + n * 9 : undefined, each: t => {
      const a = t > next && cut < 9 && sim.agents.find(a => a.covered && a.place?.thing.t === 'toilet'); if (a) { cut++; next = t + 6; const o = a.place.thing; ok(L.erase(o.f, o.x, o.z)); sim.step(0); assert.equal(sim.covered.get(o.id)?.k, 1, 'the cloud stays'); if (cut % 3) L.undo(); else L.addItem('toilet', o.f, o.x, o.z, o.rot); }
      w.look(); } });
    assert.deepEqual([...w.bad], [], 'day ' + n); assert.ok(cut, 'cut short'); assert.ok(w.was.size === 0);
  }
});

/* ---------- things that break, and the caretaker ---------- */
import { BREAKS, FESTIVE, SEASONS, GUESTS } from '../src/data.js';
const snapIt = (o, more = {}) => { L.s.mend.now.push({ id: o.id, t: o.t, day: L.s.day, min: L.s.min, ...more }); return o.id; };
const breakable = () => [...L.s.items, ...L.s.wall, ...L.s.out].filter(o => BREAKS[o.t]);
// Watches one or more days: how a repair goes, and that nothing hangs. No reading of the inside of a job.
function mends(sim) {
  const fed = new Set(), bad = new Set(), n = { broke: 0, mended: 0, claps: 0, watch: 0, most: 0, coins: 0 }, at = new Map(), took = [], start = new Map(); let now = 0;
  sim.on('broke', e => { n.broke++; start.set(e.id, now); if (!e.kind || !e.how) bad.add('event'); }); sim.on('mended', e => { n.mended++; n.coins += e.coins; took.push(now - (start.get(e.id) ?? now)); if (L.isBroken(e.id)) bad.add('still broken'); const t = at.get(e.by); if (!(t >= 3.8)) bad.add('too short ' + t); });
  return { bad, n, took, look(dt) {
    now += dt; const jobs = new Set(); let w = 0; for (const a of sim.agents) {
      if (a.kind !== 'worker' || a.ref.role !== 'cleaner') { if (a.kind !== 'kid') continue; const k = a.c.plan[a.early ?? sim.clock.slot]?.k; if (k !== 'lunch') fed.delete(a.id); else if (a.anim === 'eat') fed.add(a.id); if (a.say === 'watch') { w++; n.watch++; if (a.anim === 'clap') n.claps++; if (k === 'lesson' || k === 'lunch' && !fed.has(a.id)) bad.add('watches instead of ' + k); } continue; }
      if (a.anim === 'repair') { at.set(a.id, (at.get(a.id) || 0) + dt); const b = L.broken().find(b => b.id === a.job4); if (b) { if (a.f !== b.f) bad.add('wrong storey'); if (Math.hypot(b.it.x + .5 - a.x, b.it.z + .5 - a.z) > 4.6) bad.add('far from ' + b.t); if (a.fix?.y !== b.y || a.fix.tool !== b.tool) bad.add('fix ' + b.t); if (a.hand !== 'toolbox') bad.add('no toolbox'); if (jobs.has(b.id)) bad.add('two at one thing'); jobs.add(b.id); } } else if (a.anim !== 'fixed') at.set(a.id, 0);
      if (!a.job4 && (a.hand === 'toolbox' || a.fix)) bad.add('toolbox in hand without a job'); if (a.say === 'fix' && a.still > 2.4) bad.add('stuck');
    } n.most = Math.max(n.most, w);
  } };
}
test('things break in the day and the caretaker comes; the day goes on as ever', () => {
  const all = { broke: 0, mended: 0, watch: 0, claps: 0 }, slow = []; for (const seed of [1, 2, 3]) {
    school({ classes: 6 }); L.s.mend.from = 0; const sim = createSim({ rnd: sown(300 + seed) }), m = mends(sim), w = watcher(sim);
    for (let d = 0; d < 4; d++) { const ate = new Set(); day(sim, { w, each: () => { m.look(1 / 30); for (const a of sim.agents) if (a.kind === 'kid' && a.sit && a.place?.thing.t === 'table') ate.add(a.id); } }); assert.equal(ate.size, L.kids(), 'all have eaten'); }
    assert.deepEqual([...m.bad], []); assert.deepEqual(w.bad.slice(0, 5), []); assert.ok(m.n.mended >= m.n.broke - 1); for (const k in all) all[k] += m.n[k]; slow.push(...m.took); assert.ok(m.n.most <= 6);
  } console.log('broken', all.broke, 'mended', all.mended, 'seconds until whole', (slow.reduce((a, b) => a + b, 0) / slow.length).toFixed(1), 'most', Math.max(...slow).toFixed(1)); assert.ok(all.broke > 6);
});
test('every kind of thing is mended: on walls, in the yard, upstairs, in a full classroom', () => {
  school({ classes: 6, tiny: 1 }); for (const k in BREAKS) if (!breakable().some(o => o.t === k)) { let r; for (let i = 0; i < 900 && !r?.ok; i++) { const X = (i * 7) % 43, Z = (i * 3) % 29, f = i % 2; for (const put of [() => L.addWallThing(k, f, X + .5 + [0, .4, 0, -.4][i % 4], Z + .5 + [.4, 0, -.4, 0][i % 4]), () => L.addItem(k, f, X, Z, i % 4), () => L.addOut(k, X, Z, i % 4)]) if (!r?.ok) try { r = put(); } catch { /* another sort of thing */ } } }
  L.s.mend.from = 1e9; const sim = createSim({ rnd: sown(320) }), m = mends(sim), w = watcher(sim), kinds = [...new Set(breakable().map(o => o.t))], upstairs = breakable().filter(o => o.f), todo = [...kinds.map(k => breakable().find(o => o.t === k)), ...upstairs.slice(0, 5)], none = Object.keys(BREAKS).filter(k => !kinds.includes(k)); let i = 0, left = 0;
  for (let d = 0; d < 6 && (i < todo.length || L.broken().length); d++) day(sim, { w, each: () => { m.look(1 / 30); if (sim.clock.slot >= 0 && sim.clock.slot < 6 && !L.broken().length && i < todo.length) snapIt(todo[i++]); } }); left = L.broken().map(b => b.t);
  console.log('mended kinds', kinds.length, 'not placed:', none.join(' '), 'longest', Math.max(...m.took).toFixed(1)); assert.deepEqual(left, []); assert.deepEqual([...m.bad], []); assert.deepEqual(w.bad.slice(0, 5), []); assert.equal(m.n.mended, todo.length); assert.ok(Math.max(...m.took) < 75); assert.ok(m.n.claps > 0, 'somebody claps');
});
test('called: he comes at once and running, two never go to the same thing', () => {
  for (const seed of [1, 2, 3]) {
    school({ classes: 4 }); helper('cleaner'); L.s.mend.from = 1e9; const sim = createSim({ rnd: sown(330 + seed) }), m = mends(sim); let id = 0, t = 0, ran = 0, went = 0, coins = 0, second = 0; sim.on('mended', e => { if (e.id === id) { coins = e.coins; went = t; } });
    day(sim, { each: () => { m.look(1 / 30); if (sim.clock.slot === 1 && !id) { const [x, y] = [breakable().find(o => o.t === 'swing'), breakable().find(o => o.t === 'desk' && o.f === 0)]; id = snapIt(x); second = snapIt(y); assert.ok(L.callFix(id).ok); } if (id && !went) { t += 1 / 30; for (const a of sim.agents) if (a.job4 === id && a.anim === 'run') ran++; } } });
    assert.ok(went && went < 30, 'came after ' + went); assert.ok(ran > 5); assert.equal(coins, 5); assert.ok(!L.isBroken(second)); assert.deepEqual([...m.bad], []);
  }
});
test('a repair cut short: sold, moved, undone, loaded, evening, sent home', () => {
  for (const what of ['sell', 'undo', 'move', 'load', 'evening', 'go', 'wall']) for (const when of ['way', 'work']) {
    school({ classes: 4 }); L.s.mend.from = 1e9; let sim = createSim({ rnd: sown(340) }), m = mends(sim); const o = breakable().find(o => o.t === (what === 'wall' ? 'board' : 'swing')), late = what === 'evening', at = what + ' ' + when; let id = 0, cut = false, end = false; const run = s => { for (let i = 0; i < s * 30; i++) { sim.step(1 / 30); m.look(1 / 30); } }; sim.on('dayEnd', () => end = true);
    sim.startDay({ min: late ? 838 : 560 }); run(2); id = snapIt(o); if (when === 'way' && late) L.callFix(id);
    for (let i = 0; i < 90 * 30 && !cut; i++) { sim.step(1 / 30); m.look(1 / 30); const a = sim.agents.find(a => a.job4 === id); if (!a || when === 'work' && a.anim !== 'repair') continue; cut = true;
      if (what === 'sell' || what === 'wall') ok(L.erase(o.f || 0, o.x, o.z)); if (what === 'undo') { ok(L.erase(0, o.x, o.z)); L.undo(); } if (what === 'move') { let r; for (let k = 0; k < 400 && !r?.ok; k++) r = L.moveThing(id, 0, k * 7 % 40, 18 + k % 9); ok(r); } if (what === 'load') { L.load(JSON.parse(JSON.stringify(L.s))); assert.ok(L.isBroken(id)); sim.sync(); sim.startDay({ min: 600 }); assert.ok(L.isBroken(id), 'the way back mends nothing'); } if (what === 'go') { const w = L.s.workers.find(w => w.role === 'cleaner'); L.s.workers = L.s.workers.filter(q => q !== w); helper('cleaner'); } }
    assert.ok(cut, at); run(80); if (what !== 'sell' && what !== 'wall' && what !== 'undo') assert.ok(!L.isBroken(id), at + ' stays broken'); assert.deepEqual([...m.bad].join(), '', at); for (const a of sim.agents) if (a.kind === 'worker') assert.ok(!a.job4 && !a.fix && a.hand !== 'toolbox' && a.anim !== 'repair', at + ' hangs: ' + a.say);
  }
});
test('a broken thing is left alone while another is free, and used when there is no other', () => {
  const clean = []; for (const broken of [false, true]) {
    school({ classes: 2 }); L.s.workers = L.s.workers.filter(w => w.role !== 'cleaner'); L.s.mend.from = 1e9; L.s.classes.forEach(c => { c.plan[2] = c.plan[3] = { k: 'play' }; c.kids.forEach(k => { k.like = 'swing'; }); }); { let r; for (let i = 0; i < 400 && !r?.ok; i++) r = L.addOut('swing', i * 7 % 40, 18 + i % 9); ok(r); } const swings = L.s.out.filter(o => o.t === 'swing'), t = L.s.items.filter(o => o.t === 'table'), basin = L.s.items.find(o => o.t === 'basin'); assert.equal(swings.length, 2); if (broken) [swings[0], t[0], basin].forEach(o => snapIt(o));
    const used = {}, sim = createSim({ rnd: sown(350) }), ate = new Set(); let had = null; sim.on('dayEnd', () => had = { ...sim.washed }); day(sim, { each: () => { for (const a of sim.agents) if (a.kind === 'kid' && a.place && !a.wait?.goal) { const o = a.place.thing.id; used[o] = (used[o] || 0) + 1; if (a.place.thing.t === 'table') ate.add(a.id); } } });
    clean.push(had.lunch); assert.equal(ate.size, L.kids()); if (broken) { assert.equal(used[swings[0].id], undefined); assert.ok(used[swings[1].id]); assert.equal(used[t[0].id], undefined, 'other tables are free'); assert.ok(used[basin.id]); }
  } console.log('washed at a whole basin', clean[0], 'at a broken one', clean[1]); assert.ok(clean[1] >= clean[0] * .7);
});

/* ---------- several school buildings ---------- */
const TOWNS = ['village', 'mix', 'tower'];
// How long after the bell the children are in the right room, by lesson or lunch, in seconds; and everybody who walks but does not get away from the spot.
function punctual(sim) {
  const late = [], lunch = [], seen = new Set(), hold = new Map(), stuck = []; let slot = -1, t0 = 0;
  return { late, lunch, stuck, look(t) {
    if (sim.clock.slot !== slot) { slot = sim.clock.slot; t0 = t; }
    for (const a of sim.agents) {
      if (a.hidden || !a.wait?.goal) hold.delete(a); else { const h = hold.get(a); if (!h || Math.hypot(a.x - h.x, a.z - h.z) > 1) hold.set(a, { x: a.x, z: a.z, t }); else if (t - h.t > 12) { h.t = 1e9; stuck.push(`${a.kind} ${a.id} ${a.say} ${a.x.toFixed(1)},${a.z.toFixed(1)}`); } }
      if (a.kind !== 'kid' || slot < 1 || slot > 5) continue; const p = a.c.plan[slot], k = a.id + ':' + slot, r = L.roomAt(a.f, Math.floor(a.x), Math.floor(a.z)); if (!p || !r || seen.has(k)) continue;
      if (p.k === 'lesson' && !a.wait?.goal && (L.lessonRoom(a.c, slot)?.id || a.c.room) === r.id) { seen.add(k); late.push(t - t0); } else if (p.k === 'lunch' && r.type === 'canteen') { seen.add(k); lunch.push(t - t0); }
    }
  }, never: () => sim.agents.filter(a => a.kind === 'kid').flatMap(a => a.c.plan.map((p, i) => i && ['lesson', 'lunch'].includes(p?.k) && !seen.has(a.id + ':' + i) ? a.id + ':' + i + p.k : 0)).filter(Boolean) };
}
const mean = l => l.reduce((a, b) => a + b, 0) / (l.length || 1), most = (l, q = .95) => [...l].sort((a, b) => a - b)[Math.floor(l.length * q)];
test('a village of ten, a mix and a tower: whole days, nobody in a wall, lost or late', () => {
  for (const what of TOWNS) {
    town(what); L.s.today = [null, 'snow', 'moose'][SEED % 3]; assert.deepEqual([L.buildings().length, L.s.floors.length], { village: [10, 1], mix: [5, 3], tower: [1, 5] }[what]); const sim = createSim({ rnd: sown(301) }), w = watcher(sim), p = punctual(sim), roads = new Set(); let crossed = 0;
    day(sim, { w, each: t => { p.look(t); for (const a of sim.agents) if (a.tour?.leg === 1 && !a.hidden) { crossed++; assert.ok(!a.f); roads.add(a.id); } } });
    assert.deepEqual(w.bad.slice(0, 9), [], what); assert.equal(w.jumps, 0, what); assert.deepEqual(p.stuck, [], what); assert.deepEqual(p.never(), [], what);
    console.log(what, `lessons ${mean(p.late).toFixed(1)} s after the bell, 95% ${most(p.late).toFixed(1)}; lunch ${mean(p.lunch).toFixed(1)}, 95% ${most(p.lunch).toFixed(1)}; ${roads.size} people over the yard`);
    if (what === 'tower') assert.equal(crossed, 0); else assert.ok(roads.size > 40); if (what === 'village') { assert.ok(mean(p.late) < 6 && most(p.late) < 12); assert.ok(mean(p.lunch) < 3 && most(p.lunch) < 8); }
  }
});
test('houses joined, parted, erased and given another entrance while people are on their way', () => {
  let edits = 0; const real = Math.random, dropped = [];
  try { for (let n = +process.env.FROM || 0; n < (+process.env.DAYS || 6); n++) {
    Math.random = seeded(7000 + n); const r = seeded(700 + n + SEED * 50), R = (a, b) => a + Math.floor(r() * (b - a)); town(TOWNS[n % 2], { classes: 6 + n % 4, paths: n % 3 > 0 }); L.s.today = [null, 'snow', 'moose'][n % 3]; const sim = createSim({ rnd: sown(400 + n) }), w = watcher(sim), p = punctual(sim); let next = 2;
    const strip = (x, z, w, h) => { const l = []; for (let b = z; b < z + h; b++) for (let i = 0; i < w; i++) l.push([(b - z) % 2 ? x + w - 1 - i : x + i, b]); return l; }, edit = () => {
      const B = L.buildings(), b = B[R(0, B.length)], k = R(0, 12), busy = sim.agents.filter(a => !a.hidden && a.tour?.leg < 2), a = busy[R(0, busy.length)]; if (!b) return;
      if (k < 2) { const f = 0; L.addFloor(f, b.x + b.w, b.z + R(0, 4), 2, 3); } else if (k === 2) L.addFloor(0, b.x + R(0, 4), b.z + b.h, 3, 2); else if (k === 3) L.undo();
      else if (k === 4) { const d = L.s.doors[R(0, L.s.doors.length)]; if (d) L.erase(0, d.x, d.z, d.id); } else if (k === 5) L.addDoor(b.x + r() * b.w, b.z + (r() < .5 ? 0 : b.h)); else if (k === 6) L.addDoor(b.x + (r() < .5 ? 0 : b.w), b.z + r() * b.h);
      else if (k === 7) L.eraseMany(0, strip(b.x + R(1, b.w - 2), b.z, 2, b.h), 'floor'); else if (k === 8) { if (r() < .4) L.eraseMany(0, strip(b.x, b.z, b.w, b.h), 'floor'); }
      else if (k === 9 && a) L.addOut(['tree', 'sandbox', 'fountain'][R(0, 3)], Math.floor(a.x) + R(-1, 2), Math.floor(a.z) + R(-1, 2)); else if (k === 10 && a) L.addFloor(0, Math.floor(a.x) - 1, Math.floor(a.z) - 1, 3, 3); else for (const c of L.buildings()) for (let i = 0; i < 40 && !L.wallsDone(0, c); i++) { const e = L.missingWalls(0, c)[0]; if (!L.addWall(0, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2).ok) break; }
      edits++;
    };
    day(sim, { w, each: t => { p.look(t); if (t > next) { next = t + r() * 2.5; edit(); } } }); assert.deepEqual(w.bad.slice(0, 9), [], 'day ' + n); assert.deepEqual(p.stuck.slice(0, 5), [], 'day ' + n); assert.ok(sim.agents.every(a => a.kind !== 'kid' || a.hidden));
    L.load(JSON.parse(JSON.stringify(L.s))); const min = 450 + r() * 395, two = createSim({ rnd: sown(500 + n) }), v = watcher(two); two.step(.03); day(two, { w: v, min }); assert.deepEqual(v.bad.slice(0, 9), [], `loaded ${n} at ${min}`); dropped.push(w.jumps);
  } } finally { Math.random = real; } console.log(edits, 'changes in towns, rescues', dropped.join(' '));
});
test('a class goes to another house together, the teacher in front, and is there when the lesson begins', () => {
  town('village'); const sim = createSim({ rnd: sown(311) }), trips = new Map(), alone = []; let led = 0, all = 0, before = 0;
  day(sim, { each: () => { for (const a of sim.agents) if (a.line && a.tour?.leg === 1 && a.kind === 'kid') { const i = a.early ?? sim.clock.slot, k = a.cls + ':' + i; if (!trips.has(k)) trips.set(k, { c: a.c, i, kids: new Set(), first: sim.clock.min, t: false }); const q = trips.get(k); q.kids.add(a.id); q.t ||= sim.agents.some(o => o.kind === 'teacher' && !o.hidden && (o.line || o.say === 'lead') && Math.hypot(o.x - a.x, o.z - a.z) < 4); } } });
  const busy = (t, i, c) => !t || L.s.classes.some(o => o !== c && o.plan[i]?.t === t); let could = 0;
  for (const { c, i, t, first } of trips.values()) { all++; if (t) led++; if (first < 480 + 60 * i) before++; if (!busy(c.plan[i]?.t, i - 1, c) || !busy(c.plan[i - 1]?.t, i, c)) { could++; if (!t) alone.push(c.id + ':' + i); } } // both teachers have another class before or after: then they go by themselves
  console.log(all, 'lines,', led, 'with a teacher,', could, 'where one is free, not then:', alone.join(' '), ',', before, 'set off before the bell'); assert.ok(all > 3 && [...trips.values()].filter(q => q.kids.size >= 5).length > all * .6 && before > all * .6 && led >= could * .6);
});
test('one house: nobody uses the ways between houses', () => { school({ classes: 4 }); const sim = createSim({ rnd: sown(312) }); day(sim, { dt: 1 / 20, each: () => { for (const a of sim.agents) assert.ok(!a.tour && !a.line && !a.far); } }); assert.ok(!L.s.far?.n); });
test('the toilet in the next house is taken when it is nearer, and the caretaker goes over the yard with the toolbox', () => {
  town('village'); const sim = createSim({ rnd: sown(313) }), used = [], from = new Map(), was = new Map(), R = c => L.s.rooms.find(r => r.id === c.room), at = r => { const [x, z] = Object.keys(r.cells)[0].split(',').map(Number); return L.buildingAt(x, z); }; let box = 0, done = 0; sim.on('mended', () => done++); const T = L.s.items.filter(o => o.t === 'board'); let next = 40;
  day(sim, { each: t => { if (t > next && next < 150) { next += 25; const o = T.pop(); if (o && !L.isBroken(o.id)) { snapIt(o); L.callFix(o.id); } } for (const a of sim.agents) { if (a.kind === 'kid' && a.say === 'wc' && was.get(a.id) !== 'wc') from.set(a.id, [a.x, a.z, sim.agents.some(o => o !== a && (o.say === 'wc' || o.say === 'hands'))]); was.set(a.id, a.say); if (a.hand === 'toolbox' && a.tour?.leg === 1 && !a.inside) box++; if (a.kind === 'kid' && a.covered) { const r = L.roomAt(0, Math.floor(a.x), Math.floor(a.z)); if (r?.type === 'wc' && from.has(a.id)) { used.push([at(R(a.c)), r, ...from.get(a.id)]); from.delete(a.id); } } } } });
  const wcs = L.s.rooms.filter(r => r.type === 'wc'), way = (r, x, z) => { const [X, Z] = Object.keys(r.cells)[0].split(',').map(Number); return Math.hypot(X - x, Z - z); };
  assert.ok(used.length > 3); assert.ok(used.some(([home, r]) => home !== at(r)), 'in another house');
  for (const [, r, x, z, others] of used) assert.ok(others || wcs.every(o => way(r, x, z) < way(o, x, z) + 6), 'the nearest, or that one was taken'); // from where the child stood
  assert.ok(box > 30 && done >= 3, `toolbox ${box}, mended ${done}`);
});
test('a village saved at any minute goes on, also with people between the houses', () => {
  for (const min of [470, 536, 598, 655, 662, 716, 777, 838]) { town(TOWNS[min % 2], { classes: 6 }); const save = JSON.stringify(L.s); L.load(JSON.parse(save)); const sim = createSim({ rnd: sown(320 + min) }), w = watcher(sim), p = punctual(sim); sim.step(.03); day(sim, { w, min, each: p.look }); assert.deepEqual(w.bad.slice(0, 5), [], 'from ' + min); assert.equal(w.jumps, 0); assert.deepEqual(p.stuck, []); }
});
test('ten houses take no more time than one', () => {
  const run = build => { build(); const sim = createSim({ rnd: sown(330) }), ms = []; day(sim, { dt: 1 / 30 }); let done = false; sim.on('dayEnd', () => done = true); sim.startDay(); while (!done) { const t = performance.now(); sim.step(1 / 30); ms.push(performance.now() - t); } ms.sort((a, b) => a - b); return [mean(ms), ms[Math.floor(ms.length * .99)], L.kids() + L.s.teachers.length + L.s.workers.length]; };
  const one = run(() => school({ classes: 10, tiny: 1 })), ten = run(() => town('village', { classes: 10 })); console.log('step: one house', one.map(v => v.toFixed(2)).join(' '), 'ten houses', ten.map(v => v.toFixed(2)).join(' ')); assert.ok(ten[2] > 90); assert.ok(ten[0] < one[0] * 1.6 + .1 && ten[1] < 3);
});

/* ---------- version 15: the queue stands outside, nobody walks through the furniture ---------- */
// A house with little room for a queue. 'hall': the corridor is one cell wide; 'behind': the toilet is reached through the staff room only.
function narrow(kind) {
  L.load(L.newState({ all: true, litter: 'lots' })); L.s.money = 1e6; const made = []; ok(L.addFloor(0, 6, 3, 16, kind === 'hall' ? 7 : 12)); walls(0); ok(L.addDoor(8.5, kind === 'hall' ? 10 : 15));
  for (const x of [6, 11]) made.push(room('class', 0, x, 3, 5, 6)); if (kind === 'hall') room('wc', 0, 17, 3, 3, 6);
  else { room('staff', 0, 16, 3, 3, 6); const q = ok(L.addRoom('wc', 0, 19, 3, 3, 6)), r = L.s.rooms.find(r => r.id === q.id); ok(L.addWallThing('door', 0, 19.15, 7.5)); furnish(r); assert.ok(L.furnished(r) && L.linked(r)); made.push(room('class', 0, 11, 10, 5, 5)); }
  staff(5); made.forEach((r, i) => assert.ok(L.openClass(r, 2 + i))); L.s.classes.forEach(autoPlan); for (const c of L.s.classes) c.plan[1] = c.plan[3] = c.plan[4] = { k: 'free' };
}
test('toilet: the queue stands outside, one child to a toilet, no crowd at the sink', () => {
  const sum = {}; for (const [kind, n] of [['hall', 0], ['hall', 1], ['behind', 2], ['behind', 3], ['school', 4], ['school', 5], ['one', 6], ['one', 7]]) {
    if (kind === 'hall' || kind === 'behind') narrow(kind); else school({ classes: 7 }); if (kind === 'one') { const t = L.s.items.filter(i => i.t === 'toilet')[1]; ok(L.erase(t.f, t.x, t.z)); }
    const sim = createSim({ rnd: sown(1500 + n) }), since = new Map(), S = sum[kind] ||= { line: 0, washed: 0, most: 0, shut: 0 }, w = watcher(sim); let t = 0; sim.on('clean', e => { if (e.what === 'wc') S.washed++; });
    day(sim, { w, each: () => { t += 1 / 30; const inn = new Map(); let q = 0;
      for (const a of sim.agents) if (a.kind === 'kid' && !a.hidden) {
        const r = L.roomAt(a.f, Math.floor(a.x), Math.floor(a.z)), still = a.wait?.t !== undefined, inLine = a.place?.key?.startsWith('line') && a.say === 'wc'; if (inLine && still) { q++; if (r?.type === 'wc') assert.fail('queue inside'); const c = L.doorsOf(L.s.rooms.find(r => r.type === 'wc'))[0]; if (Math.floor(a.x) === c.x + c.dx && Math.floor(a.z) === c.z + c.dz) S.shut++; }
        if (r?.type !== 'wc') { since.delete(a); continue; } inn.set(r.id, (inn.get(r.id) || 0) + 1); if (still && !a.covered && a.say !== 'home' && !['toilet', 'sink'].includes(a.place?.thing.t)) { if (!since.has(a)) since.set(a, t); assert.ok(t - since.get(a) < 2.5, 'stands about in the toilet: ' + a.say); } else since.delete(a);
      }
      S.line = Math.max(S.line, q); for (const k of inn.values()) S.most = Math.max(S.most, k); } });
    assert.deepEqual(w.bad.slice(0, 5), []);
  }
  console.log('queue for the toilet', JSON.stringify(sum)); for (const k in sum) { assert.ok(sum[k].washed > 3 && !sum[k].shut, k + JSON.stringify(sum[k])); assert.ok(sum[k].most <= 5, 'most inside, with one going out: ' + k + sum[k].most); } assert.ok(Object.values(sum).some(s => s.line > 1), 'a queue at all');
});
// A class as a child would build it: many desks, shelves and plants anywhere.
function cram(rnd) {
  for (const r of L.s.rooms.filter(r => r.type === 'class')) {
    for (const i of L.itemsIn(r).filter(i => i.t !== 'board')) L.erase(i.f, i.x, i.z); const c = Object.keys(r.cells).map(k => k.split(',').map(Number));
    for (const [t, n] of [['tdesk', 1], ['desk', 8 + Math.floor(rnd() * 5)], ['shelf', 2], ['plant', 2], ['globe', 1]]) for (let k = 0, m = n; k < 60 && m; k++) { const [x, z] = c[Math.floor(rnd() * c.length)], q = L.itemPlan(t, r.f, x, z, false, t === 'desk' ? 0 : undefined); if (q.ok && L.addItem(t, r.f, q.x, q.z, q.rot).ok) m--; }
  }
}
test('nobody walks through the middle of furniture, and seldom squeezes past', () => {
  // share of the walking time, before version 15: middle .76 1.3 .82, deep 2.2 4.2 2.7 per cent
  for (const [kind, deep] of [['school', 1.5], ['full', 2], ['village', 2.5]]) {
    const T = { moving: 0, middle: 0, deep: 0, touch: 0, still: 0 }; for (const n of [1, 2]) { if (kind === 'village') town('village', { classes: 9 }); else school({ classes: kind === 'full' ? 6 : 9, tiny: kind === 'full' ? 0 : 1 }); if (kind === 'full') cram(seeded(n + 40)); const sim = createSim({ rnd: sown(1520 + n) }), b = bumps(sim); day(sim, { each: () => b.look(1 / 30) }); for (const k in T) T[k] += b.T[k]; }
    const p = k => T[k] / T.moving * 100; console.log('walking in things,', kind, 'per cent: touch', p('touch').toFixed(2), 'deep', p('deep').toFixed(2), 'middle', p('middle').toFixed(3), '| standing in one, seconds', T.still.toFixed(0));
    assert.ok(p('middle') < .1, kind + ' through the middle ' + p('middle')); assert.ok(p('deep') < deep, kind + ' deep ' + p('deep')); assert.ok(T.still < 40, kind + ' stands in things ' + T.still);
  }
});

/* ---------- the year: festivals, guests, holidays (wiki/seasons.md, "Sim") ---------- */
const quiet = () => { L.s.opts.litter = 'none'; L.s.money = 99999; };
// puts up the main thing and some more of what today's festival wants
function dressUp(rnd, main = true) { const F = SEASONS.find(q => q.id === L.calendar().season).feast; for (const k of F.things) for (let m = 0; m < (k === F.main ? main ? 1 : 0 : 2); m++) { let r; for (let i = 0; i < 1500 && !r?.ok; i++) { const x = rnd() * 44, z = rnd() * 29, f = Math.floor(rnd() * L.s.floors.length), D = THINGS[k]?.place || FESTIVE[k]?.place || 'yard'; r = D === 'yard' ? L.addOut(k, Math.floor(k === F.main ? 10 + rnd() * 24 : x), Math.floor(k === F.main ? 17 + rnd() * 9 : z), 0) : D === 'wall' ? L.addWallThing(k, f, x, z) : L.addItem(k, f, Math.floor(x), Math.floor(z)); } } }
const dancing = a => a.kind === 'kid' && (a.anim === 'ring' && a.ring && (a.ring[0] || a.ring[1]) || a.inring && a.anim === 'parade');
// runs a whole day of any kind and looks at everything
function anyDay(sim, { min, each, dt = 1 / 30 } = {}) { const w = watcher(sim), steps = [], off = [sim.on('dayEnd', r => done = r), sim.on('feast', e => steps.push(e.step))]; let done = null, t = 0, ring = 0, n = 0, seen = 0; sim.startDay({ min }); while (!done) { sim.step(dt); w.look(); each?.(t, sim); t += dt; assert.ok(t < 400, 'the day does not end'); if (sim.agents.some(a => !a.hidden)) seen++; if (sim.feast.step === 'dance' && sim.feast.state.t > 6) { n++; ring += sim.agents.filter(dancing).length; } } off.forEach(f => f()); return { w, steps, t, done, ring: n ? ring / n / L.kids() : 0, seen }; }
test('a festival: costumes, procession, the ring dance, and home; with and without the main thing', () => {
  for (const [kind, q, main] of [['school', 0, 1], ['village', 1, 1], ['tower', 2, 1], ['tiny', 3, 1], ['school', 1, 0], ['mix', 3, 0]]) {
    if (kind === 'school') school({ classes: 9, tiny: 1 }); else if (kind === 'tiny') school({ classes: 2, tiny: 1 }); else town(kind); quiet(); when(q, 11); dressUp(sown(3 + q), !!main); const sim = createSim({ rnd: sown(20 + q) }), B = bumps(sim), parts = new Set(); let odd = 0, cost = new Set();
    const r = anyDay(sim, { each: () => { B.look(1 / 30); for (const a of sim.agents) if (!a.hidden && a.kind !== 'parent') { cost.add(a.costume); if (a.part) parts.add(a.part); } if (sim.clock.slot >= 0 && sim.clock.slot < 6) odd++; } }), id = kind + q;
    assert.deepEqual(r.steps, ['come', 'parade', 'dance', 'show', 'food', 'cheer', 'home'], id); assert.deepEqual(r.w.bad.slice(0, 5), [], id); assert.equal(r.w.jumps, 0, id); assert.ok(r.ring >= .8, `${id}: ${(r.ring * 100).toFixed(0)} % dance`); assert.equal(odd, 0, 'no lessons'); assert.equal(cost.size, 1, id); assert.ok(!cost.has(undefined), id); if (q === 1) assert.ok(parts.has('crown') && parts.has('star') && parts.has('tomte'), [...parts].join());
    assert.ok(r.t > 130 && r.t < 235, id + ' ' + r.t); assert.equal(r.done.kind, 'feast'); assert.ok(B.T.middle / B.T.moving < .001 && B.T.deep / B.T.moving < .02, `${id} walks through things: ${(B.T.deep / B.T.moving * 100).toFixed(2)} %`); assert.ok(sim.agents.every(a => !a.costume && !a.part && !a.ring && !a.gait), id + ': clothes are put away'); assert.ok(sim.agents.filter(a => a.kind === 'kid').every(a => a.hidden), id);
  }
});
test('holidays: nobody is there, a minute long, or ended at any time', () => {
  school({ classes: 4, tiny: 1 }); quiet(); when(1, 12); const sim = createSim({ rnd: sown(5) }); assert.equal(sim.clock.kind, 'holiday'); assert.equal(sim.endNow(), false, 'nothing to end yet'); const r = anyDay(sim, { each: () => assert.ok(sim.vehicles.every(v => v.kind === 'car' && !v.lot), 'only cars that drive by') }); assert.equal(r.seen, 0); assert.ok(r.t > 50 && r.t < 70, '' + r.t); assert.equal(r.done.kind, 'holiday'); assert.equal(sim.clock.kind, 'school');
  sim.step(.1); assert.ok(sim.agents.some(a => a.kind === 'teacher' && !a.hidden), 'the staff is back'); assert.equal(sim.endNow(), false, 'no school day is cut short'); const s = anyDay(sim); assert.deepEqual(s.w.bad.slice(0, 5), []); assert.ok(s.seen > 1000);
  when(0, 12); let end = 0; sim.startDay(); sim.on('dayEnd', () => end++); for (let i = 0; i < 90; i++) sim.step(1 / 30); assert.ok(sim.endNow()); assert.equal(end, 1); assert.ok(!sim.clock.on); assert.equal(L.calendar().day, 1);
});
test('every guest comes, ready or not, to every kind of school; the class gathers and hears them', () => {
  for (const [kind, k0] of [['school', 0], ['village', 3], ['tower', 6]]) for (const ready of [true, false]) {
    if (kind === 'school') school({ classes: 9, tiny: 1 }); else town(kind); quiet(); when(k0 % 4, 4); const cs = [0, 4, 7].map(i => L.s.classes[i]); cs.forEach((c, i) => invite(c, GUESTS[(k0 + i) % 8].id, ready)); const sim = createSim({ rnd: sown(k0 + 1) }), on = [], off = [], part = new Map(cs.map(c => [c.id, [0, 0]])); let joke = 0;
    sim.on('visit', e => (e.on ? on : off).push(e)); sim.on('fx', () => {}); const r = anyDay(sim, { each: () => { for (const V of sim.visits.list) if (V.step === 'show' || V.step === 'puff' || V.step === 'all') { const p = part.get(V.cls), c = L.s.classes.find(c => c.id === V.cls); p[0] += c.kids.length; p[1] += sim.agents.filter(a => a.kind === 'kid' && a.cls === V.cls && a.say === 'guest').length; } else if (V.step === 'joke') joke++; } });
    const id = kind + ready; assert.deepEqual(r.w.bad.slice(0, 5), [], id); assert.equal(r.w.jumps, 0); assert.equal(on.length, 3, id); assert.equal(off.length, 3, id); assert.ok(on.every(e => e.ready === ready), id); assert.equal(r.done.visits.length, 3); assert.ok(r.done.visits.every(v => v.ready === ready), id); assert.ok(!sim.agents.some(a => a.kind === 'guest' && !a.dead), 'the guest went home');
    if (ready) { assert.ok(joke > 100, id); for (const [c, [all, n]] of part) assert.ok(n / all > .8, `${id} ${c}: ${(n / all * 100).toFixed(0)} % listen`); }
  }
});
test('the poses of the guests are those of the figures', async () => { const { SHOW } = await import('../src/visit.js'), P = await import('../src/art/people.js'); assert.deepEqual(SHOW, P.SHOW); });
test('a festival and a visit go on after loading, and when something is built', () => {
  for (const [q, min] of [[0, 470], [1, 560], [1, 690], [2, 660], [3, 720], [0, 780], [3, 802]]) { school({ classes: 6, tiny: 1 }); quiet(); when(q, 11); dressUp(sown(q)); L.load(JSON.parse(JSON.stringify(L.s))); L.s.min = min; const sim = createSim({ rnd: sown(min) }); assert.equal(sim.clock.kind, 'feast'); const r = anyDay(sim, { min }); assert.deepEqual(r.w.bad.slice(0, 5), [], min + ''); assert.equal(r.steps.at(-1), 'home'); assert.ok(min > 640 || r.ring > .8, min + ': ' + r.ring); }
  school({ classes: 6, tiny: 1 }); quiet(); when(2, 3); const c = L.s.classes[1]; invite(c, 'vet'); let sim = createSim({ rnd: sown(4) }), n = 0; anyDay(sim, { min: 500, each: () => { const V = sim.visits.list[0]; if (V?.step === 'show') n++; } }); assert.ok(n > 60, 'the show after loading ' + n);
  for (const q of [0, 1, 2, 3]) { school({ classes: 6, tiny: 1 }); quiet(); when(q, 11); dressUp(sown(q)); const rnd = sown(9 + q); sim = createSim({ rnd: sown(q) }); let k = 0; const r = anyDay(sim, { each: t => { if (t > 8 * (k + 1)) { k++; for (let i = 0; i < 40; i++) if (L.addOut(['swing', 'picnic', 'seat'][k % 3], Math.floor(rnd() * 42), Math.floor(rnd() * 28), 0)?.ok) break; } } }); assert.ok(k > 10); assert.deepEqual(r.w.bad.filter(b => !b.startsWith('wall') && !b.startsWith('teleport')).slice(0, 5), []); assert.ok(r.ring > .6, 'built all day long: ' + r.ring); }
  school({ classes: 6, tiny: 1 }); quiet(); when(1, 3); invite(L.s.classes[2], 'musician'); sim = createSim({ rnd: sown(2) }); const off = []; sim.on('visit', e => off.push(e)); let gone = false; anyDay(sim, { each: () => { const V = sim.visits.list[0]; if (!gone && V?.step === 'show') { gone = true; const r = L.s.rooms.find(r => r.id === L.s.classes[2].room), i = L.itemsIn(r).find(i => i.t === 'drumkit'); L.erase(i.f, i.x, i.z); } } }); assert.ok(gone); assert.equal(off.filter(e => !e.on).length, 1, 'the thing was taken away in the middle');
});
// What the player may not have done is done here for most guests: thing and sign.
function prepare(v, rnd) { const r = L.s.rooms.find(r => r.id === v.room), t = GUESTS.find(g => g.id === v.guest).thing, cells = Object.keys(r.cells).map(k => k.split(',').map(Number)).sort(() => rnd() - .5); let a, w; for (const [x, z] of cells) if (!a?.ok) a = L.addItem(t, r.f, x, z); for (const [x, z] of cells) for (const [i, j] of [[.5, .05], [.5, .95], [.05, .5], [.95, .5]]) if (!w?.ok) w = L.addWallThing('welcome', r.f, x + i, z + j); }
for (const kind of ['school', 'village', 'tower']) test('a whole year, ' + kind + ': every class had its guest in every season, every festival its dance, nobody is stuck', () => {
  if (kind === 'school') school({ classes: 9, tiny: 1 }); else town(kind); quiet(); when(0, 1); L.s.year.season = -1; const sim = createSim({ rnd: sown(77) }), rnd = sown(5), B = bumps(sim), met = new Map(), dances = []; let shown = 0;
  sim.on('visit', e => { if (!e.on) { const k = L.calendar().season + e.cls; met.set(k, (met.get(k) || 0) + 1); shown += e.ready; } });
  for (let d = 0; d < 48; d++) {
    const C = L.calendar(), id = `${kind}, ${C.season} ${C.day}`; L.s.money = 99999; if (C.day === 9) dressUp(rnd); for (const v of L.visits()) if (!v.in && !v.ready && rnd() < .8) prepare(v, rnd); const still = new Map(), stuck = []; let next = 0;
    const r = anyDay(sim, { dt: 1 / 20, each: t => { B.look(1 / 20); if (t < next) return; next = t + 1; for (const a of sim.agents) { const s = still.get(a); if (a.hidden || a.dead || !a.wait?.goal || !s || Math.hypot(s.x - a.x, s.z - a.z) > .05) still.set(a, { x: a.x, z: a.z, t }); else if (t - s.t > 14 && !s.told) { s.told = 1; stuck.push(`${a.kind} ${a.say} ${a.x.toFixed(1)},${a.z.toFixed(1)}`); } } } });
    assert.deepEqual(r.w.bad.slice(0, 5), [], id); assert.deepEqual(stuck, [], id); assert.equal(r.done.kind, C.kind, id); if (C.kind === 'feast') { dances.push(r.ring); assert.ok(r.ring >= .8, `${id}: ${r.ring}`); } if (C.kind === 'holiday') assert.equal(r.seen, 0, id);
  }
  assert.equal(dances.length, 4); for (const q of SEASONS) for (const c of L.s.classes) assert.equal(met.get(q.id + c.id), 1, `${kind}: ${q.id}, class ${c.id}`); const T = B.T, most = { school: .02, village: .025, tower: .015 }[kind]; assert.ok(T.middle / T.moving < .001, 'through the middle ' + T.middle / T.moving); assert.ok(T.deep / T.moving < most, 'deep ' + T.deep / T.moving);
  console.log(`a year, ${kind}: ${met.size} visits, ${shown} prepared, dance ${dances.map(x => (x * 100).toFixed(0)).join('/')} %, deep ${(T.deep / T.moving * 100).toFixed(2)} %, middle ${(T.middle / T.moving * 100).toFixed(3)} %`);
});
test('an arch behind the houses: the procession still ends at the main thing', () => {
  let n = 0; for (const [x, z] of [[40, 8], [38, 8], [41, 17], [1, 8], [15, 8]]) { town('village'); quiet(); when(3, 11); ok(L.addOut('maypole', 29, 19, 0)); if (!L.addOut('flowerarch', x, z, 0).ok) continue; n++; const sim = createSim({ rnd: sown(x) }); sim.startDay({ min: 530 }); sim.step(1 / 30); const P = sim.feast.plan, e = P.route.pts.at(-1); assert.ok(Math.hypot(e.x - P.m.x, e.z - P.m.z) < P.R + 4, `arch ${x},${z}: it ends at ${e.x.toFixed(1)},${e.z.toFixed(1)}`); } assert.ok(n > 2, 'arches placed ' + n);
});
