import test from 'node:test'; import assert from 'node:assert/strict';
import * as L from '../src/logic.js'; import { createSim, FH } from '../src/sim.js';
const seeded = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ok = r => { assert.ok(r?.ok, r?.msg); return r; };
const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; ok(L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } };
const room = (t, f, x, z, w, h) => { const p = L.addRoom(t, f, x, z, w, h); assert.ok(p.ok, [t, f, x, z, w, h, p.msg].join()); const id = p.id, r = L.s.rooms.find(q => q.id === id); L.furnish(r); return r; };
function school({ classes = 2, stop = true, canteen = true, play = true, litter = 'lots' } = {}) {
  L.load(L.newState({ all: true, litter })); L.s.money = 1e6; const made = []; let f = 0;
  while (made.length < classes) {
    if (f) L.openFloor(f); ok(L.addFloor(f, 6, 3, 24, 14)); walls(f);
    if (!f) { ok(L.addDoor(17.5, 17)); ok(L.addRoom('stairs', 0, 28, 3)); }
    const spots = [[6, 3, 5, 6], [11, 3, 5, 6], [16, 3, 5, 6], [11, 11, 5, 6], [6, 11, 5, 6], [22, 11, 6, 6]];
    if (!f) { if (canteen) { room('canteen', 0, 20, 10, 8, 7); room('dish', 0, 22, 3, 3, 4); spots.pop(); } room('wc', 0, 25, 3, 3, 3); }
    if (f === 1) { room('gym', 1, 21, 3, 6, 6); room('music', 1, 11, 11, 5, 6); room('work', 1, 22, 11, 6, 6); room('staff', 1, 6, 11, 5, 6); spots.length = 3; }
    for (const p of spots) if (made.length < classes) made.push(room('class', f, ...p)); f++;
  }
  if (play) for (const a of [['swing', 32, 2], ['slide', 36, 2], ['carousel', 32, 6], ['sandbox', 36, 6], ['stadium', 31, 10], ['seat', 14, 20], ['obin', 20, 20]]) ok(L.addOut(...a));
  if (stop) ok(L.addOut('busstop', 5, 0)); if (canteen) { ok(L.addOut('truck', 14, 0)); L.hireWorker('washer'); } ok(L.addOut('cars', 24, 0)); L.hireWorker('cleaner');
  while (L.s.teachers.length < classes + 3) L.hire(L.s.cands[0].id);
  made.forEach((r, i) => L.openClass(r, 1 + i % 9)); L.s.classes.forEach(L.autoPlan); return made;
}
// Own idea of the walls, not the one the walkers use.
function mayCross(f, x0, z0, x1, z1) {
  const one = (x, z, X, Z) => { const A = L.isFloor(f, x, z), B = L.isFloor(f, X, Z); if (!A && !B) return f === 0; if (f && !(A && B)) return false; if (A && B && (L.roomAt(f, x, z)?.id || 0) === (L.roomAt(f, X, Z)?.id || 0)) return true;
    const k = L.edgeKey(x, z, X - x, Z - z), is = d => L.edgeKey(d.x, d.z, d.dx, d.dz) === k; return f === 0 && L.s.doors.some(is) || L.s.rooms.some(r => r.f === f && is(r.door)); };
  if (Math.abs(x1 - x0) + Math.abs(z1 - z0) === 1) return one(x0, z0, x1, z1);
  return one(x0, z0, x1, z0) && one(x1, z0, x1, z1) || one(x0, z0, x0, z1) && one(x0, z1, x1, z1);
}
function watcher(sim) {
  const last = new Map(), bad = [], anims = {}, says = {}; let jumps = 0;
  return { bad, anims, says, get jumps() { return jumps; }, look(built) {
    for (const a of sim.agents) {
      if (![a.x, a.y, a.z, a.rot].every(Number.isFinite)) bad.push('NaN ' + a.id);
      const p = last.get(a), x = Math.floor(a.x), z = Math.floor(a.z), puffs = a.jumped || 0;
      if (!a.hidden) { anims[a.anim] = (anims[a.anim] || 0) + 1; says[a.say] = (says[a.say] || 0) + 1; }
      if (p && !p.hidden && !a.hidden) {
        const d = Math.hypot(a.x - p.ax, a.z - p.az);
        if (puffs !== p.puffs) jumps++; else if (d > .9) bad.push(`teleport ${a.id} ${a.say} ${d.toFixed(1)}`);
        else if ((x !== p.x || z !== p.z) && a.z < 32 && p.az < 32 && a.x >= 0 && a.x < 44 && p.ax >= 0 && p.ax < 44 && a.seg?.stair === undefined && p.f === a.f && !p.stair && Math.abs(x - p.x) < 2 && Math.abs(z - p.z) < 2 && !mayCross(a.f, p.x, p.z, x, z)) bad.push(`wall ${a.id} ${a.say} f${a.f} ${p.x},${p.z}>${x},${z}`);
        if (a.f && a.seg?.stair === undefined && !L.isFloor(a.f, x, z)) bad.push(`air ${a.id} ${a.say} ${x},${z}`);
      }
      last.set(a, { x, z, ax: a.x, az: a.z, f: a.f, hidden: a.hidden, puffs, stair: a.seg?.stair !== undefined });
    }
  } };
}
function day(sim, { dt = 1 / 30, w, each } = {}) { let done = null, t = 0; const off = sim.on('dayEnd', r => done = r); sim.startDay(); while (!done) { each?.(t); sim.step(dt); w?.look(); t += dt; assert.ok(t < 400, 'the day does not end'); } off(); return { done, t }; }

test('a whole day: bus, lessons, games, lunch, home', () => {
  school(); const sim = createSim({ rnd: seeded(1) }), w = watcher(sim), bells = []; sim.on('bell', b => bells.push(b.slot));
  const kids = sim.agents.filter(a => a.kind === 'kid'); assert.equal(kids.length, 16); assert.ok(kids.every(k => k.hidden)); assert.ok(sim.agents.some(a => a.kind === 'teacher' && !a.hidden), 'staff is there in the evening');
  const seen = new Set(); let atDesk = 0; const { t, done } = day(sim, { w, each: () => { sim.vehicles.forEach(v => seen.add(v.kind)); if (sim.clock.slot === 0 && sim.clock.min > 510 && sim.clock.min < 510.2) atDesk = kids.filter(k => L.roomAt(k.f, Math.floor(k.x), Math.floor(k.z))?.id === k.c.room).length; } });
  assert.deepEqual(bells, [0, 1, 2, 3, 4, 5, 6]); assert.ok(done.rows); assert.deepEqual([...seen].sort(), ['bus', 'car', 'truck']); assert.ok(atDesk >= 14, 'in class at 8:30: ' + atDesk);
  assert.deepEqual(w.bad.slice(0, 9), []); assert.equal(w.jumps, 0); assert.ok(kids.every(k => k.hidden && !k.tray)); assert.ok(!sim.clock.on);
  for (const n of ['walk', 'run', 'sit', 'write', 'raise', 'teach', 'eat', 'wash', 'sweep']) assert.ok(w.anims[n], n);
  console.log('day', t.toFixed(0) + ' s', Object.entries(w.anims).map(e => e.join(' ')).join(', '));
});
test('no stop, no canteen, no playground, no teachers: still a day', () => {
  school({ classes: 1, stop: false, canteen: false, play: false }); L.s.teachers.slice().forEach(t => L.fire(t.id)); L.s.classes[0].plan = [null, { k: 'lunch' }, { k: 'play' }, { k: 'free' }, null, null];
  const sim = createSim({ rnd: seeded(2) }), w = watcher(sim); day(sim, { w }); assert.deepEqual(w.bad.slice(0, 5), []); assert.ok(w.says.tag && w.says.alone && w.says.sandwich);
});
test('empty ground and an empty school do not break anything', () => {
  L.load(L.newState()); const sim = createSim({ rnd: seeded(3) }); L.hire(L.s.cands[0].id); L.hireWorker('cleaner'); L.hireWorker('cook'); for (let i = 0; i < 900; i++) sim.step(.05); assert.ok(sim.agents.every(a => !a.hidden)); day(sim);
  L.load(L.newState()); sim.step(.1); assert.equal(sim.agents.length, 0);
  sim.sync(); assert.equal(sim.hop('no'), undefined); assert.equal(sim.pickLitter(5), false); assert.equal(typeof sim.thought('no').text, 'string');
});
test('nobody is stuck: every walk gets somewhere', () => {
  school({ classes: 9 }); const sim = createSim({ rnd: seeded(4) }), w = watcher(sim), stuck = []; const hold = new Map();
  day(sim, { w, each: () => { for (const a of sim.agents) { if (a.hidden || !a.wait?.goal) { hold.delete(a); continue; } const h = hold.get(a); if (!h || h.g !== a.wait.goal) hold.set(a, { g: a.wait.goal, t: 0 }); else if ((h.t += 1 / 30) > 50) stuck.push(a.id + ' ' + a.say); } } });
  assert.deepEqual(stuck.slice(0, 5), []); assert.deepEqual(w.bad.slice(0, 9), []); assert.equal(w.jumps, 0);
});
test('thoughts are short', () => { school(); const sim = createSim({ rnd: seeded(5) }), all = new Set(); day(sim, { each: () => sim.agents.forEach(a => all.add(sim.thought(a.id).text)) }); for (const t of all) assert.ok(t.replace(/[?,.!]/g, '').split(' ').length <= 4, t); assert.ok(all.size > 15); });
test('building, erasing and firing in the middle of the day, 12 random days', () => {
  let edits = 0, jumps = 0; const chance = Math.random; // logic.js uses Math.random too: seeded here, so a bad day can be repeated
  try {
  for (let n = +process.env.FROM || 0; n < (+process.env.DAYS || 12); n++) {
    Math.random = seeded(5000 + n); const r = seeded(100 + n), R = (a, b) => a + Math.floor(r() * (b - a)); school({ classes: 3 + n % 6 }); const sim = createSim({ rnd: seeded(n) }), w = watcher(sim); let next = 1;
    day(sim, { w, each: t => {
      if (t < next) return; next = t + r() * 1.6; edits++; const f = R(0, L.s.floors.length), x = R(0, 44), z = R(0, 30), k = R(0, 14);
      if (k < 4) L.erase(f, x, z); else if (k === 4) L.addItem(['desk', 'plant', 'bin', 'table', 'chair'][R(0, 5)], f, x, z); else if (k === 5) L.addOut(['tree', 'swing', 'sandbox', 'carousel', 'fountain', 'busstop', 'cars'][R(0, 7)], x, z);
      else if (k === 6) L.undo(); else if (k === 7) { const T = L.s.teachers; if (T.length) L.fire(T[R(0, T.length)].id); } else if (k === 8) L.hire(L.s.cands[0].id); else if (k === 9) { const p = L.s.rooms[R(0, L.s.rooms.length)]; if (p) L.erase(p.f, p.x + R(0, p.w), p.z + R(0, p.h)); }
      else if (k === 10) { const o = L.s.out[R(0, L.s.out.length)]; if (o) L.erase(0, o.x, o.z); } else if (k === 11) { L.addFloor(0, x, z, 3, 3); } else if (k === 12) L.addRoom(['wc', 'staff', 'class'][R(0, 3)], f, x, z, 4, 4); else L.s.classes.forEach(L.autoPlan);
      if (r() < .1) { const a = sim.agents[R(0, sim.agents.length)]; if (a) sim.hop(a.id); } sim.step(0); for (const a of sim.agents) if (a.f === undefined) assert.fail();
    } }); jumps += w.jumps; assert.deepEqual(w.bad.slice(0, 9), [], 'day ' + n); JSON.stringify(L.s);
  }
  } finally { Math.random = chance; }
  console.log(edits, 'changes,', jumps, 'rescues');
});
test('72 children: step() stays under 2 ms', () => {
  school({ classes: 9 }); assert.equal(L.kids(), 72); const sim = createSim({ rnd: seeded(6) }), ms = []; day(sim, { dt: 1 / 60 }); // warm up
  day(sim, { dt: 1 / 60, each: () => { const t = performance.now(); sim.step(0); ms.push(performance.now() - t); } }); ms.length = 0;
  let done = false; sim.on('dayEnd', () => done = true); sim.startDay(); while (!done) { const t = performance.now(); sim.step(1 / 60); ms.push(performance.now() - t); }
  ms.sort((a, b) => a - b); const mean = ms.reduce((a, b) => a + b) / ms.length, q = k => ms[Math.floor(ms.length * k)]; console.log(`step: mean ${mean.toFixed(3)} ms, 99% ${q(.99).toFixed(2)}, 99.9% ${q(.999).toFixed(2)}, max ${ms.at(-1).toFixed(2)}, agents ${sim.agents.length}`);
  assert.ok(mean < 1 && q(.99) < 2);
});
