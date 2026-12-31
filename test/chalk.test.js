import test, { beforeEach } from 'node:test'; import assert from 'node:assert/strict';
import * as L from '../src/logic.js'; import { SUBJ } from '../src/data.js'; import { createSim } from '../src/sim.js'; import { boards, choose, steps, capHeight, drawing, contentOf } from '../src/chalk.js';
import { seeded, staff, giveDoor, furnish } from './helpers.js';
const SEED = +process.env.SEED || 1, sown = n => seeded(n + (SEED - 1) * 1e4); beforeEach(() => { Math.random = seeded(SEED * 7919); }); // the same run every time. Others: SEED=2 node --test
const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9], ok = r => { assert.ok(r?.ok, r?.msg); return r; }, each = fn => { for (const s in SUBJ) for (const g of GRADES) boards(s, g).forEach((b, n) => fn(b, s, g, n)); };
test('every subject and grade has five different boards that fit and can be read', () => {
  for (const s in SUBJ) for (const g of GRADES) assert.equal(new Set(boards(s, g).map(b => b.lines.join('|'))).size, 5, s + g);
  each((b, s, g, n) => {
    const at = `${s} ${g} ${b.lines.join(' | ')}`; assert.ok(steps(b) <= 3, at); assert.ok(capHeight(b) >= 40, at + ' is too small'); assert.equal(b.lines.join('').split('_').length - 1, b.right === null ? 0 : 1, at); assert.ok(b.right === null || b.wrong && b.wrong !== b.right, at);
    for (const ans of ['right', 'wrong']) if (b.right !== null) for (const d of drawing({ subj: s, grade: g, n, done: 9, part: 0, ans, apart: 1 })) for (const l of d.list) for (const [x, y] of l) assert.ok(x > 4 && x < 508 && y > 1 && y < 255, at + ' leaves the board');
  });
});
// The sums are worked out here, not trusted.
const js = t => t.replace(/\{([^/}]+)\/([^}]+)\}/g, '($1/$2)').replace(/(\d),(\d)/g, '$1.$2').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/(\d+)%/g, '($1/100)').replace(/²/g, '**2').replace(/³/g, '**3').replace(/[×·]/g, '*').replace(/(\d)(x|\()/g, '$1*$2');
function holds(line, v) { const p = js(line).split(/([=<>])/).map(q => q.trim()); let good = p.length > 1; for (let i = 0; i + 2 < p.length; i += 2) { const [a, b] = [p[i], p[i + 2]].map(e => { assert.match(e, /^[-+*/().\d\sxyMathsqr]+$/, line); return Function('x', 'y', `return ${e}`)(v.x, v.y); }); good &&= p[i + 1] === '=' ? Math.abs(a - b) < 1e-9 : p[i + 1] === '<' ? a < b : a > b; } return good; }
const sums = (b, fill) => { const l = b.lines.map(t => t.replace('_', fill)), v = {}; for (const t of l) { const m = t.match(/^([xy])=(-?\d+)$/); if (m) v[m[1]] = +m[2]; } return l.every(t => holds(t, v)); };
test('all sums are right, and wrong with the wrong answer', () => {
  for (const g of GRADES) for (const b of boards('math', g)) { assert.ok(b.right !== null); assert.ok(sums(b, b.right), 'wrong sum ' + b.lines.join(' | ')); assert.ok(!sums(b, b.wrong), 'also right: ' + b.lines.join(' | ')); }
});
test('no board twice in a week', () => { for (const s in SUBJ) for (const g of GRADES) for (const cls of [3, 57]) assert.equal(new Set([1, 2, 3, 4, 5].map(d => choose(s, g, cls, d))).size, 5); });

const walls = f => { for (let i = 0; i < 60 && !L.wallsDone(f); i++) { const e = L.missingWalls(f)[0]; ok(L.addWall(f, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } };
function school(plans) { // grades 2 and 8, each plan a list of subjects, null = nobody comes
  L.load(L.newState({ all: true, litter: 'off' })); L.s.money = 1e6; ok(L.addFloor(0, 6, 3, 24, 14)); walls(0); ok(L.addDoor(17.5, 17)); const rooms = [];
  for (const [t, x, z, w, h] of [['class', 6, 3, 5, 6], ['class', 11, 3, 5, 6], ['music', 6, 11, 5, 6], ['wc', 25, 3, 3, 3]]) { const id = ok(L.addRoom(t, 0, x, z, w, h)).id, r = L.s.rooms.find(q => q.id === id); giveDoor(r); furnish(r); rooms.push(r); }
  staff(8); const S = Object.keys(SUBJ); L.s.teachers.forEach((t, i) => { t.subj = S[i]; }); [2, 8].forEach((g, i) => { L.openClass(rooms[i], g); L.s.classes[i].plan = plans[i].map(s => s === 'free' ? { k: 'free' } : s && { k: 'lesson', t: L.s.teachers[S.indexOf(s)].id }); }); return rooms;
}
const lesson = (sim, r) => sim.boards.get(r.id), to = (sim, min, each) => { while (sim.clock.on && sim.clock.min < min) { sim.step(.1); each?.(); } };
test('the board follows the lesson: clean, step by step, answered, kept in the break, wiped for the next', () => {
  const R = school([['math', 'free', 'read', 'music', null, 'eng'], ['nature', 'math', null, 'art', 'eng', 'read']]), sim = createSim({ rnd: sown(4) }); sim.startDay(); let wrong = 0, wiped = 0; const seen = new Set();
  to(sim, 479, () => assert.equal(sim.boards.size, 0, 'clean before the first lesson'));
  const grew = []; to(sim, 539, () => { const B = lesson(sim, R[0]); if (B && grew.at(-1) !== B.done) grew.push(B.done); }); let B = lesson(sim, R[0]); assert.equal(B.subj, 'math'); assert.equal(B.grade, 2); assert.deepEqual(grew, [0, 1, 2, 3].slice(0, grew.length)); assert.equal(B.done, steps(contentOf(B))); assert.equal(B.ans, 'right');
  to(sim, 590); assert.equal(lesson(sim, R[0]), B, 'stays in the break'); assert.equal(lesson(sim, R[1]).subj, 'math');
  to(sim, 640); assert.equal(lesson(sim, R[0]).subj, 'read'); to(sim, 700); assert.equal(lesson(sim, R[0]).subj, 'read', 'music is in the music room, nobody touched the board'); assert.ok(!sim.boards.has(R[2].id));
  to(sim, 778); assert.ok(lesson(sim, R[0]).face && !lesson(sim, R[0]).subj, 'nobody came: a silly face'); to(sim, 838); assert.equal(lesson(sim, R[0]).subj, 'eng'); assert.equal(lesson(sim, R[1]).subj, 'read'); assert.equal(lesson(sim, R[1]).grade, 8);
  for (let d = 0; d < 3; d++) { const s2 = createSim({ rnd: sown(20 + d) }); s2.startDay(); to(s2, 840, () => { for (const B of s2.boards.values()) { if (B.ans === 'wrong') { wrong++; B.err = true; } if (B.err && B.ans === 'right') wiped++; if (B.subj) seen.add(B.subj); } }); } assert.ok(wrong && wiped, 'a wrong answer is put right'); assert.ok(seen.size >= 5);
});
test('loaded in the middle of a lesson: the same board, as far as it had come', () => {
  const R = school([['math', 'free', 'read', 'music', null, 'eng'], ['nature', 'math', null, 'art', 'eng', 'read']]);
  for (const min of [530, 592, 652, 712, 775, 836]) { const a = createSim({ rnd: sown(5) }), b = createSim({ rnd: sown(6) }); L.s.min = null; a.startDay(); to(a, min); b.startDay({ min }); b.step(.1); for (const r of R.slice(0, 2)) { const p = lesson(a, r), q = lesson(b, r); assert.ok(q, 'board at ' + min); assert.deepEqual([q.subj, q.n, q.slot, q.face], [p.subj, p.n, p.slot, p.face], 'at ' + min); assert.ok(Math.abs(q.done - p.done) < 2); } }
});
test('the plan is changed, the board erased or moved in the middle of a lesson', () => {
  const R = school([['math', 'math', 'math', 'math', 'math', 'math'], ['read', 'read', 'read', 'read', 'read', 'read']]), sim = createSim({ rnd: sown(7) }); sim.startDay(); to(sim, 500); assert.equal(lesson(sim, R[0]).subj, 'math');
  const [a, b] = L.s.classes, x = a.plan[0]; a.plan[0] = b.plan[0]; b.plan[0] = x; to(sim, 535); assert.equal(lesson(sim, R[0]).subj, 'read'); assert.equal(lesson(sim, R[1]).subj, 'math');
  const o = L.itemsIn(R[0]).find(i => i.t === 'board'); ok(L.erase(0, o.x, o.z, o.id)); to(sim, 560); assert.ok(!sim.boards.has(R[0].id)); let r; for (let rot = 0; rot < 4 && !r?.ok; rot++) for (let x = 6; x < 11 && !r?.ok; x++) for (let z = 3; z < 9 && !r?.ok; z++) r = L.addItem('board', 0, x, z, (rot + 1) % 4); ok(r); to(sim, 650); assert.equal(lesson(sim, R[0]).subj, 'math');
});
test('förskoleklass: five easy boards for every subject they may have, big, with sums that are right', () => {
  for (const s of ['math', 'read', 'nature', 'art', 'music', 'sport']) { const l = boards(s, 0); assert.equal(new Set(l.map(b => b.lines.join('|'))).size, 5, s); l.forEach((b, n) => { const at = s + ' F ' + b.lines.join(' | '); assert.ok(!boards(s, 1).some(q => q.lines.join() === b.lines.join()), at + ' is for grade 1'); assert.ok(capHeight(b) >= 50, at); assert.ok(b.lines.every(q => q.replace(/ /g, '').length <= 8), at + ' is too long'); assert.equal(b.lines.join('').split('_').length - 1, b.right === null ? 0 : 1, at); assert.ok(b.right !== b.wrong || b.right === null, at);
    for (const ans of ['right', 'wrong']) for (const d of drawing({ subj: s, grade: 0, n, done: 9, part: 0, ans, apart: 1 })) for (const q of d.list) for (const [x, y] of q) assert.ok(x > 4 && x < 508 && y > 1 && y < 255, at + ' leaves the board'); }); }
  for (const b of boards('math', 0)) if (b.lines[0].includes('=')) assert.ok(sums(b, b.right) && !sums(b, b.wrong)); else { const n = b.lines[0].replace('_', b.right).split(' ').map(Number); assert.ok(n.every((v, i) => !i || v === n[i - 1] + 1), 'counting'); }
  for (const s in SUBJ) assert.ok(boards(s, 0).length > 0);
});
