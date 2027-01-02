import { when, invite } from './helpers.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import * as L from '../src/logic.js'; import { ROOMS, ITEMS, OUT, FESTIVE, SEASONS, GUESTS, SIGN } from '../src/data.js'; import { missing, noDoor, blocked, stairsDoor, shellFor, cannot } from '../src/ui/go.js'; import { SHELF, roomTabs } from '../src/ui/tabs.js';
const saves = Object.values(JSON.parse(readFileSync(new URL('./old-saves.json', import.meta.url)))), copy = o => JSON.parse(JSON.stringify(o));
const walls = b => { for (const f of L.s.floors.keys()) for (const e of [...L.missingWalls(f, b)]) L.addWall(f, e.x + .5 + e.dx * .5, e.z + .5 + e.dz * .5); };
const house = (x, z, w, h, shell = true) => { assert.ok(L.addFloor(0, x, z, w, h).ok); if (shell) { walls(L.buildingAt(x, z)); assert.ok(L.addDoor(x + w / 2, z + h).ok); } };
const ground = () => { L.load(L.newState({ all: true })); L.s.money = 1e5; };
test('a new school: what cannot work yet says in a few words why', () => {
  L.load(L.newState()); assert.equal(cannot('class', 0), 'Сначала нарисуй пол'); L.addFloor(0, 12, 6, 14, 10); assert.equal(cannot('class', 0), 'Сначала подними все стены');
  walls(); assert.equal(cannot('class', 0), 'Сначала поставь входную дверь'); L.addDoor(19.5, 16); assert.equal(cannot('class', 0), '');
  assert.ok(L.addRoom('class', 0, 12, 6, 6, 5).ok); assert.equal(missing(L.s.rooms[0])[1], 'door'); L.addWallThing('door', 0, 15.5, 10.9); assert.equal(missing(L.s.rooms[0])[1], 'board');
  ground(); house(12, 6, 6, 6); assert.ok(L.addRoom('class', 0, 12, 6, 6, 5).ok); assert.equal(cannot('gym', 0), 'Сначала построй ещё пол');
});
test('each thing of a room is on one tab, the door on two', () => {
  L.load(copy(saves[2])); L.s.opts.all = true; for (const type of Object.keys(ROOMS)) if (type !== 'stairs') { const T = roomTabs({ id: -1, type, f: 0, cells: {}, x: 0, z: 0, w: 1, h: 1 }), all = Object.values(T).flat().map(q => q[1]);
    for (const k of Object.keys(ITEMS)) if (!FESTIVE[k]) if (!ITEMS[k].rooms || ITEMS[k].rooms.includes(type)) assert.equal(all.filter(q => q === k).length, k === 'door' ? 2 : 1, type + ' ' + k); for (const k in ROOMS[type].need) assert.ok(T.need.some(q => q[1] === k)); }
});
test('a thing of a festival or a guest is on no usual shelf, only on that of the festival or on the tab for the guest', () => {
  const seen = new Set(), usual = Object.values(SHELF).flat().map(q => q[1]); for (const k in FESTIVE) assert.ok(!usual.includes(k), k);
  const s = copy(saves[2]); s.opts.all = true; L.load(s); const c = L.s.classes[0], r = L.s.rooms.find(r => r.id === c.room); SEASONS.forEach((S, q) => { when(q, 9); const l = L.feastShelf(); assert.equal(l.length, 5); for (const { t } of l) seen.add(t); }); when(0, 7); assert.equal(L.feastShelf().length, 0);
  for (const g of GUESTS) { when(0, 5); invite(c, g.id, false); assert.equal(L.side().room, r.id); const T = roomTabs(r); for (const k of [g.thing, SIGN]) { assert.ok(T.guest.some(e => e[1] === k)); assert.equal(Object.values(T).flat().filter(e => e[1] === k).length, 1); seen.add(k); } }
  for (const k in FESTIVE) assert.ok(seen.has(k), k + ' cannot be reached');
});
test('one home for every job: what builds, hires or opens is called from one place', () => {
  const dir = new URL('../src/ui/', import.meta.url), src = readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'promise.js').map(f => readFileSync(new URL(f, dir), 'utf8')).join('\n');
  for (const f of ['addFloor', 'addWall', 'addDoor', 'addRoom', 'addItem', 'addWallThing', 'addOut', 'openFloor', 'hire', 'hireWorker', 'fire', 'openClass', 'closeClass', 'addMoney', 'open', 'undo', 'redo', 'resizeRoom', 'accept', 'acceptAll', 'sendBack']) { const n = src.split(new RegExp(`\\bL\\.${f}\\??\\.?\\(`)).length - 1; assert.ok(n < 2, `${f} is called ${n} times`); }
});
test('every kind of room, empty, with a door, finished: its shelf never stumbles', () => {
  for (const type of Object.keys(ROOMS).filter(k => k !== 'stairs')) for (const state of ['empty', 'door', 'finished']) {
    ground(); L.addFloor(0, 12, 4, 20, 16); walls(); L.addDoor(21.5, 20); const id = L.addRoom(type, 0, 12, 4, 8, 8).id, r = L.s.rooms.find(r => r.id === id); assert.ok(r, type);
    if (state !== 'empty') assert.ok(L.addWallThing('door', 0, 17.5, 11.9).ok, type);
    if (state === 'finished') { let n = 5000; for (const [k, c] of Object.entries(ROOMS[type].need)) for (let i = 0; i < c; i++) L.s.items.push({ id: n++, t: k, f: 0, x: 12 + (i + n) % 7, z: 5 + i % 6, rot: 0 }); assert.equal(missing(r), null, type); } else assert.equal(missing(r)?.[1] === 'door', state === 'empty', type);
    assert.equal(blocked(r), ''); assert.ok(Object.keys(roomTabs(r)).length > 2);
  }
});
test('a room with its door is not missing one more', () => {
  ground(); house(10, 6, 14, 10); const id = L.addRoom('class', 0, 10, 6, 6, 5).id, r = L.s.rooms.find(r => r.id === id), door = () => roomTabs(r).need[0].slice(2); assert.deepEqual(door(), [0, 1]); L.addWallThing('door', 0, 12.5, 10.9); assert.equal(noDoor(r), false); assert.deepEqual(door(), [1, 1]); assert.equal(blocked(r), '');
});
test('stairs in a pocket behind a room: the words ask for a door, and with it the stairs find place', () => {
  ground(); L.addFloor(0, 12, 6, 14, 6); walls(); L.addDoor(12.5, 12); assert.ok(L.addRoom('class', 0, 15, 6, 6, 6).ok); L.addWallThing('door', 0, 15.12, 8.5); for (const [x, z] of [[12, 6], [12, 9]]) L.addRoom('wc', 0, x, z, 2, 2); // no place on the near side
  let n = 0; for (let q; (q = stairsDoor(0)) && n < 4; n++) { assert.equal(cannot('stairs', 0), 'Сначала нужна ещё дверь'); assert.ok(L.addWallThing('door', q.f, q.x, q.z).ok); } assert.ok(n > 0 && n < 4); assert.equal(cannot('stairs', 0), '');
});
test('walls that are missing in one house do not keep a room out of another', () => {
  ground(); house(3, 3, 14, 8); house(24, 3, 8, 8, false); assert.equal(shellFor('wc', 0), null, 'the first house has place'); assert.equal(cannot('gym', 0), '');
  ground(); house(3, 3, 8, 6); assert.ok(L.addRoom('class', 0, 3, 3, 5, 4).ok); house(24, 3, 9, 9, false); const q = shellFor('gym', 0); assert.ok(q && !q.door && q.x >= 24, 'only the second has place for a gym: its walls first'); walls(); assert.ok(shellFor('gym', 0).door, 'then its entrance'); L.addDoor(28, 12); assert.equal(cannot('gym', 0), '');
});
test('a room in a house without an entrance says so', () => {
  ground(); house(3, 3, 8, 8); house(20, 3, 8, 8); const id = L.addRoom('staff', 0, 20, 3, 3, 3).id; assert.ok(id); L.addWallThing('door', 0, 21.5, 5.9); L.s.doors.pop(); L.load(L.s); assert.equal(blocked(L.s.rooms.find(r => r.id === id)), 'Сначала поставь входную дверь');
});
test('nothing of the tasks is left on the screen: no board of tasks, no reward, nothing that points or blinks', () => {
  const dir = new URL('../src/ui/', import.meta.url); for (const f of readdirSync(dir).filter(f => /\.(js|css)$/.test(f))) { const t = readFileSync(new URL(f, dir), 'utf8'); for (const w of ['Показать', 'Забрать', 'Исправить', 'По заданиям', 'p-task', 'reward', 'trophy', 'aim(', 'goal(', '.hot', "'hot", 'G.hint', 'L.task', 'L.nextStep']) assert.ok(!t.includes(w), f + ' still has ' + w); }
});
