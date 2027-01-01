// The year: seasons, festivals, holidays, guests (wiki/seasons.md).
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import * as L from '../src/logic.js';
import { ITEMS, OUT, ROOMS, LIKES, EVENTS, WORKERS, FESTIVE, SEASONS, GUESTS, SIGN, VISIT_COINS, FEAST_COINS, addThing } from '../src/data.js'; import { THINGS } from '../src/things/index.js'; import { makeRoom, furnish, staff, autoPlan, helper, seeded } from './helpers.js';
const real = Object.keys(FESTIVE).filter(k => THINGS[k]); for (const k in FESTIVE) if (!THINGS[k]) addThing(k, FESTIVE[k]); // stand-ins until the models are there
const ok = r => { assert.ok(r?.ok, r?.msg); return r; }, copy = o => JSON.parse(JSON.stringify(o)), D = t => ITEMS[t] || OUT[t], words = t => t.split(/\s+/).filter(w => /[\wа-яё]/i.test(w)).length;
function school(n = 1, seed = 1, opts = { all: true, litter: 'none' }) {
  Math.random = seeded(seed); L.load(L.newState(opts)); L.s.money = 1e5; ok(L.addFloor(0, 4, 2, 36, 18)); while (!L.wallsDone(0)) { const e = L.missingWalls(0)[0]; ok(L.addWall(0, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2)); } ok(L.addDoor(18.5, 20)); staff(8); for (let i = 0; i < n; i++) more(i);
}
const more = i => { const c = L.openClass(makeRoom('class', 0, 4 + i % 6 * 6, i < 6 ? 2 : 10, 5, 6), [1, 2, 3][i % 3]); assert.ok(c); autoPlan(c); return c; };
const evening = () => { const m = L.s.money, k = L.calendar().kind, v = L.visits().filter(v => !v.in && !v.over && v.ready).length, e = L.endDay(); assert.equal(e.kind, k); assert.equal(L.s.money - m, e.state + e.bonus - e.pay - e.food + (e.feast?.coins || 0) + v * VISIT_COINS); assert.ok(L.s.money - m >= L.DAY_MIN && Number.isInteger(L.s.money)); return e; };
const until = d => { const all = []; while (L.calendar().day !== d) all.push(evening()); return all; }, room = c => L.s.rooms.find(r => r.id === c.room);
function put(t, r = room(L.s.classes[0])) { // anywhere it fits; the answer of the last try
  let p = null; const D0 = D(t); if (D0.place === 'yard') { const q = L.spot('out', t); return q ? L.addOut(t, q.x, q.z) : L.addOut(t, 30, 24); }
  for (const k in r.cells) { const [x, z] = k.split(',').map(Number); for (const [dx, dz] of D0.place === 'wall' ? [[0, -1], [1, 0], [-1, 0], [0, 1]] : [[0, 0]]) { p = D0.place === 'wall' ? L.addWallThing(t, r.f, x + .5 + dx * .35, z + .5 + dz * .35) : L.addItem(t, r.f, x, z); if (p.ok) return p; } } return p;
}
const total = () => L.feastShelf().reduce((n, q) => n + q.owned, 0);

test('the table: five things a festival, eight guests and the sign', () => {
  assert.deepEqual(SEASONS.map(q => q.id), ['autumn', 'winter', 'spring', 'summer']); for (const q of SEASONS) { assert.equal(q.feast.things.length, 5); assert.equal(q.feast.things[0], q.feast.main); assert.equal(D(q.feast.main).place, 'yard'); assert.ok(words(q.feast.name) <= 3); for (const t of q.feast.things) if (t !== 'maypole') { assert.equal(FESTIVE[t].feast, q.id); assert.ok(FESTIVE[t].cost >= 20 && FESTIVE[t].cost <= 60, t); } assert.ok(new Set(q.feast.things.map(t => D(t).place)).size === 3, 'yard, floor and wall'); }
  assert.equal(GUESTS.length, 8); for (const g of GUESTS) { assert.equal(FESTIVE[g.thing].guest, g.id); assert.deepEqual([D(g.thing).place, D(g.thing).w, D(g.thing).d, D(g.thing).cost], ['floor', 1, 1, 0]); } assert.equal(D(SIGN).place, 'wall');
  for (const [k, F] of Object.entries(FESTIVE)) { assert.ok(words(F.name) <= 2, F.name); assert.ok(!LIKES.includes(k)); assert.ok(!L.s || !L.unlocked(k)); assert.ok(!/[a-z]/i.test(F.name)); assert.equal(Object.values({ ...ITEMS, ...OUT }).filter(o => o.name === F.name).length, 1, F.name); }
  for (const k of real) for (const q of ['name', 'cost', 'place', 'size', 'solid']) assert.deepEqual(THINGS[k][q] || false, FESTIVE[k][q] || false, `src/things/${k}.js: ${q} is not as in FESTIVE`);
});
test('the year: 48 days, four seasons, one festival and one day of holidays each', () => {
  school(1); const all = Array.from({ length: 96 }, (_, i) => L.calendar(1 + i)); assert.deepEqual([all[0].season, all[12].season, all[24].season, all[36].season, all[48].season, all[48].year], ['autumn', 'winter', 'spring', 'summer', 'autumn', 2]);
  for (const c of all) { assert.equal(c.kind, c.day === 11 ? 'feast' : c.day === 12 ? 'holiday' : 'school'); assert.equal(c.decorate, c.day >= 8 && c.day <= 11); assert.equal(c.left, c.day === 12 ? 11 : 11 - c.day); } assert.equal(all.filter(c => c.kind === 'feast').length, 8);
  L.load(L.newState()); L.s.day = 11; assert.deepEqual([L.calendar().kind, L.calendar().decorate, L.side()], ['school', false, null], 'without a class no festival'); assert.equal(L.feastShelf().length, 0); assert.equal(L.endDay().kind, 'school'); assert.equal(L.calendar().kind, 'school');
});
test('every class gets one guest a season, spread over days 2 to 7, each time another one', () => {
  for (const n of [1, 2, 3, 6, 9, 12]) for (let seed = 1; seed <= 3; seed++) {
    school(0, seed); until(12); L.s.classes = []; for (let i = 0; i < n; i++) more(i); evening(); const met = {}; // the classes were there before the season began
    for (let q = 0; q < 8; q++) {
      const V = copy(L.s.year.visits), first = L.s.day, seen = []; assert.equal(V.length, n); assert.equal(new Set(V.map(v => v.cls)).size, n); if (n <= 8 && q < 1) assert.equal(new Set(V.map(v => v.guest)).size, n, 'no guest twice');
      const days = [2, 3, 4, 5, 6, 7].map(d => V.filter(v => v.day === first + d - 1).length); assert.equal(days.reduce((a, b) => a + b), n); assert.ok(Math.max(...days) - Math.min(...days) <= 1, days.join());
      for (let d = 0; d < 12; d++) { for (const v of L.visits()) { assert.ok(v.in >= 0 && v.in <= 2); assert.equal(v.day, L.s.day + v.in); } seen.push(...evening().visits); } assert.equal(seen.length, n); for (const v of seen) { assert.equal(v.coins, 0); (met[v.cls] ||= []).push(v.guest); }
    }
    for (const l of Object.values(met)) assert.equal(new Set(l).size, 8, 'in two years all eight came');
  }
});
test('getting ready: two things by hand, free, only in that class; then the long visit', () => {
  school(3); let v; while (!(v = L.visits()[0])) evening(); const c = L.s.classes.find(k => k.id === v.cls), other = L.s.classes.find(k => k !== c && !L.visits().some(q => q.cls === k.id && q.in <= v.in)), t = GUESTS.find(g => g.id === v.guest).thing;
  assert.deepEqual(v.needs, [{ t, done: false }, { t: SIGN, done: false }]); assert.equal(v.ready, false); let card = L.side(); assert.deepEqual([card.kind, card.a, card.b, card.cls, card.point], ['guest', 0, 2, c.id, ['items', t]]); assert.ok(words(card.text) <= 6, card.text); assert.match(card.text, /придёт в \d[A-D]$/);
  if (other && !L.guestThing(t, other.id)) { assert.match(put(t, room(other)).msg, /^Поставь в класс/); } assert.equal(L.itemPlan(GUESTS.find(g => !L.visits().some(q => q.guest === g.id)).thing, 0, room(c).x + 2, room(c).z + 3).msg, 'Пока гостей не ждём');
  const m = L.s.money, a = ok(put(t, room(c))); assert.equal(L.s.money, m); assert.match(put(t, room(c)).msg, /^Тут уже есть/); assert.deepEqual(L.side().point, ['walls', SIGN]); ok(put(SIGN, room(c))); assert.ok(L.visits().find(q => q.cls === c.id).ready);
  L.undo(); assert.ok(!L.visits().find(q => q.cls === c.id).ready); ok(put(SIGN, room(c))); const it = L.s.items.find(i => i.id === a.id); ok(L.erase(0, it.x, it.z)); assert.equal(L.s.money, m); assert.equal(L.side().a, 1); L.undo();
  const free = Object.keys(room(c).cells).map(k => k.split(',').map(Number)).find(([x, z]) => L.movePlan(a.id, 0, x, z).ok && (x !== it.x || z !== it.z)); if (free) ok(L.moveThing(a.id, 0, ...free)); assert.ok(L.visits().find(q => q.cls === c.id).ready);
  while (L.visits().find(q => q.cls === c.id).in) { assert.equal(L.visited(c.id).ok, false, 'not before the day'); evening(); } assert.ok(L.visitOf(c.id).slot >= 0); L.load(copy(L.s)); const k = L.s.classes.find(q => q.id === v.cls), money = L.s.money, r = L.visited(k.id); assert.deepEqual([r.ok, r.ready, r.coins, L.s.money - money], [true, true, VISIT_COINS, VISIT_COINS]); assert.equal(L.visited(k.id).ok, false, 'once'); assert.equal(L.visitOf(k.id), null);
  assert.ok(L.s.items.some(i => i.t === t)); const e = evening(), got = e.visits.find(q => q.cls === k.id); assert.deepEqual([got.ready, got.coins, got.guest], [true, 60, v.guest]); assert.ok(e.rows.find(q => q.c === k).mood.some(q => q.text === 'Приходил гость')); assert.ok(!L.s.items.some(i => i.t === t)); assert.ok(!L.s.wall.some(w => w.t === SIGN && L.inRoom(room(k), w.x, w.z))); assert.ok(!L.canUndo());
});
test('guests: classes that open, close, lose their room', () => {
  for (const day of [1, 2, 3, 4, 5, 6, 7, 9, 12]) { school(2, day); while (L.calendar().day !== day) evening(); const c = more(4), v = L.s.year.visits.find(v => v.cls === c.id); if (day < 7) { assert.ok(v && v.day > L.s.day && L.calendar(v.day).day <= 7, 'day ' + day); } else assert.equal(v, undefined, 'the next season'); while (L.calendar().day !== 1) evening(); evening(); assert.ok(L.s.year.visits.some(v => v.cls === c.id)); }
  school(2); while (!L.visits().length) evening(); const v = L.visits()[0], r = room(L.s.classes.find(c => c.id === v.cls)); ok(put(v.needs[0].t, r)); const box = copy(L.s.box), m = L.s.money; ok(L.erase(0, ...Object.keys(r.cells).map(k => k.split(',').map(Number)).find(c => !L.thingAt(0, ...c)))); assert.ok(!L.visits().some(q => q.cls === v.cls)); assert.ok(!L.s.items.some(i => i.t === v.needs[0].t)); assert.deepEqual(L.s.box, box, 'what is for a guest goes into no box');
  L.undo(); assert.equal(L.s.money, m); const q = L.visits().find(q => q.cls === v.cls); assert.deepEqual([q.day, q.guest, q.needs[0].done], [v.day, v.guest, true], 'the same guest'); L.closeClass(L.s.classes.find(c => c.id === v.cls)); assert.ok(!L.visits().some(q => q.cls === v.cls)); evening(); assert.ok(!L.s.items.some(i => i.t === v.needs[0].t), 'left over things go in the evening');
});
test('a class without a free place, and one without lessons: a short visit', () => {
  school(1); while (!L.visits().some(v => !v.in)) evening(); const c = L.s.classes[0], r = room(c); for (const k in r.cells) { const [x, z] = k.split(',').map(Number); L.addItem('plant', 0, x, z); } const v = L.visitOf(c.id); assert.equal(put(v.needs[0].t, r).ok, false); c.plan = Array(6).fill(null); assert.equal(L.visitOf(c.id).slot, 0); const e = evening(); assert.deepEqual([e.visits[0].ready, e.visits[0].coins], [false, 0]); assert.ok(e.visits[0].happy > 0);
});
test('decorations: bought once, into the box, up again for nothing', () => {
  school(2); assert.deepEqual(L.feastShelf(), []); assert.equal(put('funnypumpkin').msg, 'Не сейчас. Жди праздника'); until(8); const F = SEASONS[0].feast; assert.deepEqual(L.feastShelf().map(q => q.t), F.things); assert.ok(L.feastShelf()[0].main); assert.equal(put('santa').ok, false, 'not for this festival');
  let card = L.side(); assert.deepEqual([card.kind, card.a, card.b, card.point], ['feast', 0, 6, ['feast', F.main]]); assert.equal(card.text, 'Скоро День булочек. Укрась школу'); const m = L.s.money; ok(put(F.main)); assert.equal(m - L.s.money, D(F.main).cost); assert.match(put(F.main).msg, /^Тут уже есть/);
  const big = L.s.out.find(o => o.t === F.main), at = L.nearestOut(F.main, 1, 24); if (at) ok(L.moveThing(big.id, 0, at.x, at.z)); ok(put('leafgarland')); ok(put('bunbasket')); ok(put('funnypumpkin')); assert.deepEqual(L.feastReady(), { main: true, n: 3, want: 5, done: false }); assert.equal(total(), 4);
  const paid = L.s.money, p = L.s.out.find(o => o.t === 'funnypumpkin'), plan = L.erasePlan(0, p.x, p.z); assert.equal(Math.abs(plan.cost), 0); ok(L.erase(0, p.x, p.z)); assert.equal(L.s.money, paid, 'no coins back'); assert.equal(L.s.box.funnypumpkin, 1); assert.equal(total(), 4, 'not lost'); assert.equal(L.feastShelf().find(q => q.t === 'funnypumpkin').cost, 0);
  ok(put('funnypumpkin')); assert.equal(L.s.money, paid); assert.equal(L.s.box.funnypumpkin, 0); L.undo(); assert.equal(L.s.box.funnypumpkin, 1); L.redo(); assert.equal(L.s.box.funnypumpkin, 0); L.undo(); L.undo(); assert.ok(!L.s.box.funnypumpkin); assert.equal(total(), 4); ok(put('funnypumpkin')); assert.equal(L.s.money, paid - 20, 'the second one is bought');
  const shop = L.s.money; L.undo(); assert.equal(L.s.money, shop + 20, 'undo gives the coins back'); ok(put('funnypumpkin')); ok(put('bunstall')); assert.ok(L.feastReady().done); assert.equal(L.side().point, null); assert.equal(L.side().a, 6);
  const r = room(L.s.classes[0]), own = total(); L.load(copy(L.s), copy(L.undoData())); ok(L.erase(0, ...Object.keys(r.cells).map(k => k.split(',').map(Number)).find(c => !L.thingAt(0, ...c)))); assert.equal(total(), own, 'the room is gone, its decorations are in the box'); L.undo(); assert.equal(total(), own); assert.equal(L.s.box.leafgarland || 0, 0);
  until(11); assert.equal(L.side().text, 'Сегодня праздник!'); assert.equal(L.side().point, null); const joy = L.s.classes.map(c => c.happy = 50), e = evening(); assert.equal(e.feast.coins, FEAST_COINS); assert.equal(e.feast.star, 1); assert.ok(L.s.classes.every((c, i) => c.happy > joy[i])); assert.ok(e.rows.every(q => q.up === 0 && q.mood.every(m => m.d > 0))); assert.equal(e.boxed, 0);
  assert.ok(L.s.out.some(o => o.t === F.main), 'on holidays it still stands'); const h = evening(); assert.deepEqual([h.kind, h.pay, h.food, h.rows, h.boxed], ['holiday', 0, 0, [], own]); assert.ok(![...L.s.items, ...L.s.wall, ...L.s.out].some(i => FESTIVE[i.t])); assert.equal(Object.values(L.s.box).reduce((a, b) => a + b), own);
  L.load(copy(L.s)); for (let q = 0; q < 3; q++) { evening(); until(1); } assert.equal(L.calendar().season, 'autumn'); assert.equal(L.calendar().year, 2); until(8); assert.equal(total(), own); const before = L.s.money; for (const q of L.feastShelf()) for (let i = 0; i < q.free; i++) ok(put(q.t)); assert.equal(L.s.money, before); assert.ok(L.feastReady().done);
});
test('a wall with a decoration comes down: into the box', () => {
  school(1); until(8); const r = makeRoom('staff', 0, 14, 12, 4, 4); let p = null; for (let x = 14; x < 17 && !p?.ok; x++) p = L.addWallThing('leafgarland', 0, x + 1, 11.9); ok(p); const w = L.s.wall.find(w => w.t === 'leafgarland'), m = L.s.money; assert.ok(!L.inRoom(r, w.x, w.z), 'on the side of the corridor'); const cost = L.erasePlan(0, r.x + 3, r.z + 3).cost, got = ok(L.erase(0, r.x + 3, r.z + 3)); assert.equal(got.lostMsg, 'В коробке: гирлянда листьев'); assert.equal(L.s.box.leafgarland, 1); assert.equal(L.s.money, m - cost); L.undo(); assert.ok(!L.s.box.leafgarland); assert.equal(L.s.money, m);
});
test('the maypole is the main thing of summer and stays an ordinary one', () => {
  school(1); ok(put('maypole')); assert.ok(L.unlocked('maypole') && L.unlocked('lucia')); while (L.calendar().season !== 'summer') evening(); until(8); assert.ok(L.feastReady().main); const q = L.feastShelf()[0]; assert.deepEqual([q.t, q.main, q.placed], ['maypole', true, 1]); until(1); assert.ok(L.s.out.some(o => o.t === 'maypole')); const o = L.s.out.find(o => o.t === 'maypole'), m = L.s.money; ok(L.erase(0, o.x, o.z)); assert.equal(L.s.money, m + 90);
});
test('festival and holidays: nothing breaks, no question, clean days wait, nobody leaves', () => {
  school(2); L.s.mend.from = 1; helper('cleaner'); until(11); const clean = L.s.clean, n = L.s.classes.map(c => c.plan); for (let i = 0; i < 2; i++) { for (const c of L.s.classes) c.plan = Array(6).fill(null); assert.equal(L.dayCheck(), null); for (let m = 480; m < 860; m++) assert.equal(L.breakNow(m), null); L.s.ev.day = -9; assert.equal(L.rollEvent(() => 0), null); const cands = L.s.cands.map(t => t.id), e = evening(); assert.equal(L.s.clean, clean); if (e.kind === 'holiday') { assert.deepEqual(e.left, []); assert.deepEqual(L.s.cands.map(t => t.id), cands); } } L.s.classes.forEach((c, i) => c.plan = n[i]); evening(); assert.equal(L.s.clean, clean + 1);
});
test('questions: snow only in winter, Lucia no longer, none on a day with a guest', () => {
  school(1); const seen = {}; for (let i = 0; i < 96 * 3; i++) { const C = L.calendar(), guest = L.visits().some(v => !v.in), e = L.rollEvent(Math.random); if (e) { assert.ok(!guest && C.day < 10, 'day ' + C.day); (seen[e.id] ||= new Set()).add(C.season); L.s.money += 500; ok(L.answerEvent(0)); } evening(); } assert.deepEqual([...seen.snow], ['winter']); assert.equal(seen.lucia, undefined); assert.equal(Object.keys(seen).length, EVENTS.length - 1);
  L.s.ev.now = 'lucia'; assert.equal(L.rollEvent().id, 'lucia', 'an old save may still answer'); ok(L.answerEvent(1));
});
test('a day that has begun stays what it is', () => {
  school(0); while (L.s.day !== 11) L.endDay(); L.s.min = 500; const c = more(0); assert.equal(L.calendar().kind, 'school'); L.load(copy(L.s)); assert.equal(L.calendar().kind, 'school'); L.s.min = null; assert.equal(L.endDay().kind, 'school'); assert.equal(L.calendar().kind, 'holiday');
  school(1); until(11); L.s.min = 500; L.closeClass(L.s.classes[0]); assert.equal(L.calendar().kind, 'feast'); L.s.min = null; assert.equal(L.endDay().kind, 'feast'); assert.equal(L.calendar().kind, 'school');
});
test('old saves: the year begins today, everything else is as it was', () => {
  school(3); until(6); L.load(copy(L.s)); const old = copy(L.s); delete old.year; delete old.box; for (const min of [null, 600]) { const was = copy(old); was.min = min; L.load(copy(was)); assert.deepEqual([L.calendar().season, L.calendar().day, L.calendar().kind, L.s.min], ['autumn', 1, 'school', min]); assert.equal(L.s.year.visits.length, 3); const is = copy(L.s); for (const k of ['year', 'box', 'part']) { delete is[k]; delete was[k]; } assert.deepEqual(is, was); }
  const all = { 1: JSON.parse(fs.readFileSync(new URL('./v1-save.json', import.meta.url), 'utf8')), ...JSON.parse(fs.readFileSync(new URL('./old-saves.json', import.meta.url), 'utf8')) };
  for (const v of Object.values(all)) { const [st, undo] = Array.isArray(v) ? v : [v]; L.load(copy(st), undo && copy(undo)); assert.equal(L.calendar().day, 1); while (L.canUndo() && L.undo()); assert.ok(L.s.box); for (let i = 0; i < 50; i++) evening(); assert.equal(L.calendar().year, 2); }
});
test('the whole year at random: nothing is lost, every save goes on', () => {
  for (let seed = 1; seed <= 6; seed++) {
    school(1 + seed % 4, seed); const R = n => Math.floor(Math.random() * n), owned = {}, count = t => [...L.s.items, ...L.s.wall, ...L.s.out].filter(i => i.t === t).length + (L.s.box[t] || 0);
    for (let d = 0; d < 60; d++) {
      for (let i = R(8); i > 0; i--) {
        const k = R(7), all = [...L.s.items, ...L.s.wall, ...L.s.out], v = L.visits()[0], m = L.s.money, feast = Object.keys(FESTIVE).filter(t => FESTIVE[t].feast);
        if (k < 3 && L.feastShelf().length) { const q = L.feastShelf()[R(5)], p = L.s.classes.length ? put(q.t, room(L.s.classes[R(L.s.classes.length)])) : null; if (p?.ok) { assert.equal(m - L.s.money, q.cost); if (q.cost && q.t !== 'maypole') owned[q.t] = (owned[q.t] || 0) + 1; } L.clearUndo(); }
        else if (k < 4 && v) put(v.needs[R(2)].t, L.s.rooms.find(r => r.id === v.room)); else if (k < 5 && all.length) { const i = all[R(all.length)]; L.erase(i.f || 0, i.x, i.z, i.id); } else if (k < 6 && L.canUndo()) L.undo(); else if (L.s.classes.length && R(4) === 0) L.closeClass(L.s.classes[0]); else for (const r of L.s.rooms.filter(r => r.type === 'class' && !L.classOf(r)).slice(0, 1)) { furnish(r); L.openClass(r, 1); }
        for (const t of feast) assert.equal(count(t), owned[t] || 0, t);
      }
      if (R(3) === 0) L.load(copy(L.s), copy(L.undoData())); evening(); assert.ok(L.s.year.visits.every(v => L.calendar(v.day).day >= 2 && L.calendar(v.day).day <= 7)); const c = L.side(); if (c) assert.ok(words(c.text) <= 6 && c.a <= c.b);
    }
  }
});
