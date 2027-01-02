// The living day: who goes where and what they do there. No graphics, no DOM. See wiki/contracts.md.
// Every person has a job: a generator that yields what to wait for.
//   yield 2.5           wait seconds
//   yield place         walk there, gives back true or false (no way)
//   yield fn            fn(dt) is called every step until it returns something truthy
import * as L from './logic.js'; import { guests as surprise } from './world/guests.js'; import { SUBJ, FOOD, ROOMS, GUESTS, SEASONS } from './data.js';
import { createGate, gatePlaces, parentLook } from './gate.js'; import { THINGS } from './things/index.js'; import { boards as texts, choose, silly, steps } from './chalk.js';
import { CARS, C } from './art/palette.js';
import { spotsAt, centre, size, dims, angle, at, back, SWING, CAROUSEL, SLIDE, PITCH, RINK, CLIMB, CAR_X, LANE } from './spots.js';
import { createWays } from './ways.js'; import { createVisits } from './visit.js'; import { createFeast } from './feast.js';
export const FH = 2.2;
const { GX, NZ, GZ, ci, cxyz } = L, PI = Math.PI, FL = GX * NZ;
const NEAR = [[0, 1], [1, 0], [-1, 0], [0, -1]], AROUND = [...NEAR, [1, 1], [-1, 1], [1, -1], [-1, -1]];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = d => Math.atan2(Math.sin(d), Math.cos(d));
const cellAt = (f, x, z) => ci(f, clamp(Math.floor(x), 0, GX - 1), clamp(Math.floor(z), 0, NZ - 1));
const HOUR = 26, BREAK = 32, OPEN = 450, FIRST = 480, OVER = FIRST + L.SLOTS * 60;
const WORK_ANIM = { math: 'write', read: 'write', nature: 'write', eng: 'write', art: 'paint', music: 'sway', sport: 'jump', work: 'hammer' };
const SEATS = new Set(['desk', 'bench', 'chair', 'tdesk', 'table', 'sofa', 'piano', 'seat']), STANDING = { sit: 'idle', write: 'idle', raise: 'wave', nap: 'idle', eat: 'idle', sway: 'idle', paint: 'point', hammer: 'idle', plane: 'wave', play_piano: 'teach' };
const CAR_COLORS = CARS;

export function createSim({ rnd = Math.random } = {}) {
  const agents = [], vehicles = [], guests = [], moving = {}, listeners = {};
  const clock = { on: false, min: OPEN, slot: -1, speed: 1, get kind() { return L.s ? L.calendar().kind : 'school'; } }; // kind: 'school', 'feast' or 'holiday', also before the day begins
  const people = new Map();                 // object in s -> agent
  const busy = new Map();                   // slide id -> who is on it
  const chalk = new Map();                  // room id -> what is on the blackboard
  const held = new Map();                   // key of a place -> agent
  const covered = new Map();                // toilet id -> its cloud, see clouds()
  const washed = { wc: 0, lunch: 0 };       // children who washed their hands today
  const rooms = new Map();                  // class id -> { t: teacher at work, room }
  let state = null, version = -1, count = '', G = null, budget = 0, inner = 0, seen = new Set(), time = 0, late = null, vid = 0, homeT = 0, party = 0, today = null, instant = false, eaters = null, empty = false;
  const pick = a => a[Math.floor(rnd() * a.length)], rand = (a, b) => a + rnd() * (b - a), chance = p => rnd() < p;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const emit = (n, v) => instant || (listeners[n] || []).forEach(f => f(v));
  const fx = (icon, a, text) => { if (!a.hidden) emit('fx', { icon, ...(text && { text }), x: a.x, y: a.y + a.size, z: a.z, f: a.f }); };

  const gate = createGate({ rnd, fx: (icon, a) => fx(icon, a) }); // the children who wait for a place, see gate.js

  /* ---------- the building as the walkers see it, made anew when something is built ---------- */
  function survey() {
    version = L.version; seen = new Set();
    G = { paths: new Map(), room: new Int32Array(FL * L.MAXF), solid: new Uint8Array(FL * L.MAXF), info: new Map(), hang: [], yard: null, entries: [], spots: new Map(), lines: new Map(), deeds: [], mend: new Map(), ways: new Map(), tried: new Set(), busy: new Set(), waits: new Map(), many: L.buildings().length > 1, gates: [], hangs: new Map(), near: new Map(), yards: [] }; eaters = null;
    for (const r of L.s.rooms) {
      const items = L.itemsIn(r).sort((a, b) => a.id - b.id); G.info.set(r.id, { r, items, free: [], cells: cellsOf(r), doors: L.doorsOf(r) });
      for (const [x, z] of G.info.get(r.id).cells) G.room[ci(r.f, x, z)] = r.id;
    }
    const block = (t, f, o) => { const D = dims(o); for (let z = o.z; z < o.z + D.d; z++) for (let x = o.x; x < o.x + D.w; x++) G.solid[ci(f, x, z)] = t; };
    for (const i of L.s.items) { const D = size(i.t); if (!D.thin && !D.flat) block(1, i.f, i); }
    for (const o of L.s.out) if (o.t !== 'path') { const D = size(o.t); block(D.solid || D.play && o.t !== 'stadium' ? 1 : 2, 0, o); }
    for (const o of L.s.out) if (o.t === 'maypole' || o.t === 'flowerarch') { const m = centre(o), mid = ci(0, Math.floor(m.x), Math.floor(m.z)); if (o.t === 'maypole') G.solid[mid] = 1; else { block(1, 0, o); G.solid[mid] = 2; } } // round the pole, through the middle of the arch
    for (const { r, free, cells, doors } of G.info.values()) for (const [x, z] of cells) if (!G.solid[ci(r.f, x, z)] && !doors.some(d => d.x === x && d.z === z)) free.push(ci(r.f, x, z));
    G.deeds = [...L.s.items, ...L.s.out, ...(L.s.wall || [])].filter(o => THINGS[o.t] && !THINGS[o.t].through && o.t !== 'basin'); // hands are washed before lunch, not for fun
    const line = new Set(L.s.queue?.length ? gatePlaces().flatMap(q => [0, .56].flatMap(d => [ci(0, Math.floor(q.x + d), GZ - 1), ci(0, Math.floor(q.x + d), GZ - 2)])) : []); for (const c of line) G.busy.add(c); // the queue stands here
    // corridor corners to stand about in
    L.s.floors.forEach((fl, f) => {
      const front = new Set([...[...G.info.values()].filter(i => i.r.f === f).flatMap(i => i.doors).map(d => ci(f, d.x + d.dx, d.z + d.dz)), ...(f ? [] : L.s.doors.map(d => ci(0, d.x, d.z)))]);
      const free = []; for (const k in fl.cells) { const [x, z] = k.split(',').map(Number), c = ci(f, x, z); if (!G.room[c] && !G.solid[c] && !front.has(c)) free.push(c); }
      const some = (l, n) => { const step = Math.max(1, Math.floor(l.length / n)); return l.filter((c, i) => i % step === 0).slice(0, n + 1); }; if (!G.many) { const l = some(free, 24), can = l.filter(c => L.nextCell(c, PAVE) >= 0); return G.hang[f] = can.length ? can : l; } // not a closed corner
      G.hang[f] = L.buildings().flatMap(b => { const own = free.filter(c => houseAt(c) === b.n), way = c => L.nextCell(c, PAVE) >= 0; let l = some(own, 12).filter(way); if (l.length < 3) l = some(own.filter(way), 12); // not a corner one cannot walk to
        G.hangs.set(b.n + ':' + f, l); return l; });
    });
    if (G.many) G.gates = L.s.doors.map(D => ({ D, n: houseAt(ci(0, D.x, D.z)), in: ci(0, D.x, D.z), out: ci(0, D.x + D.dx, D.z + D.dz), F: null, M: null, len: new Map() }));
    // the yard: open ground near the front door
    const d = L.s.doors[0], open = c => { const p = cxyz(c); return p.z < GZ - 1 && !G.solid[c] && !L.isFloor(0, p.x, p.z); };
    const first = d ? ci(0, d.x + d.dx, d.z + d.dz) : ci(0, 22, GZ - 2), q = [first], got = new Set(q);
    for (let i = 0; i < q.length && q.length < 170; i++) { const p = cxyz(q[i]); for (const [dx, dz] of NEAR) { const x = p.x + dx, z = p.z + dz; if (x < 0 || z < 0 || x >= GX || z >= GZ) continue; const n = ci(0, x, z); if (!got.has(n) && open(n)) { got.add(n); q.push(n); } } }
    if (q.length >= 12) { const list = q.slice(Math.min(6, q.length - 6)).filter(c => !line.has(c)); for (const c of line) got.delete(c); G.yard = { set: got, list, f: 0 }; G.entries = [0, .25, .5, .75].map(k => list[Math.floor(k * list.length)]); G.loiter = list.slice(0, 80).filter(c => !L.s.paths[c % GX + ',' + Math.floor(c / GX)]); if (G.loiter.length < 20) G.loiter = list; }
    // parents wait beside the path and along the edge of the lot, never on a thing
    for (const o of L.s.out) if (o.t !== 'path') { const D = dims(o); for (let z = o.z; z < o.z + D.d; z++) for (let x = o.x; x < o.x + D.w; x++) G.busy.add(ci(0, x, z)); }
    if (G.yard) G.yards.push({ ...G.yard, entries: G.entries, tag: {} });
    if (G.many && G.yard) for (const g of G.gates) if (!G.yards.some(Y => Y.set.has(g.out))) { const l = spill(g.out, open, 90).filter(c => !line.has(c)), list = l.slice(Math.min(6, l.length - 1)); if (list.length > 30) G.yards.push({ set: new Set(l), list, f: 0, entries: [0, .25, .5, .75].map(k => list[Math.floor(k * list.length)]), tag: {} }); }
    for (const id in moving) if (!L.s.out.some(o => o.id == id)) delete moving[id];
    for (const o of L.s.out) if (['swing', 'carousel', 'stadium', 'rink'].includes(o.t)) {
      const c = centre(o); if (!moving[o.id]) moving[o.id] = { a: 0, seats: [0, 0], ball: { x: 0, y: .13, z: 0 }, v: 0, amp: [0, 0], ph: [rand(0, 6), rand(0, 6)], b: { x: 0, z: 0, vx: 0, vz: 0, stop: 0 } };
    }
  }
  // Where parents wait who come to this entrance.
  function waitsAt(d) {
    if (!d) return []; if (G.waits.has(d.id)) return G.waits.get(d.id); const F = yardWay(ci(0, d.x + d.dx, d.z + d.dz)), P = L.s.paths, any = Object.keys(P).length, way = (x, z) => any ? P[x + ',' + z] : x === d.x + d.dx && z >= d.z, all = [];
      for (let z = 0; z < GZ - 1; z++) for (let x = 0; x < GX; x++) { const c = ci(0, x, z), n = F[c]; if (n < 3 || n > 22 || way(x, z)) continue; let by = x < 2 || x > GX - 3 || z > GZ - 4; for (let i = -2; i < 3 && !by; i++) for (let j = -2; j < 3; j++) if (way(x + i, z + j)) by = true; all.push({ c, n, by, tight: AROUND.some(([i, j]) => way(x + i, z + j)) }); }
      let l = all.filter(q => q.by && !q.tight); if (l.length < 40) l = all.filter(q => !q.tight); if (l.length < 40) l = all; G.waits.set(d.id, l); return l; // a step away from the path, so that others can pass
  }
  // How far every open cell of the yard is from one of them, round everything that lies or stands there.
  function yardWay(goal) {
    let F = G.ways.get(goal); if (F) return F; F = new Int16Array(GX * NZ).fill(-1); const q = [goal]; F[goal] = 0;
    for (let i = 0; i < q.length; i++) { const c = q[i], X = c % GX, Z = (c - X) / GX; for (const [dx, dz] of NEAR) { const x = X + dx, z = Z + dz, n = c + dx + dz * GX; if (x < 0 || z < 0 || x >= GX || z >= NZ || F[n] >= 0 || G.busy.has(n) || L.isFloor(0, x, z)) continue; F[n] = F[c] + 1; q.push(n); } }
    G.ways.set(goal, F); return F;
  }
  function yardStep(c, goal) {
    if (L.isFloor(0, goal % GX, Math.floor(goal / GX))) return -1; // built over
    if (!G.ways.has(goal)) { if (budget <= 0) return -2; budget--; } const F = yardWay(goal), X = c % GX, Z = (c - X) / GX; if (F[c] < 0) return -1; let b = -1, bd = F[c];
    for (const [dx, dz] of AROUND) { const x = X + dx, z = Z + dz, n = c + dx + dz * GX; if (x < 0 || z < 0 || x >= GX || z >= NZ || F[n] < 0 || F[n] >= bd || dx && dz && (F[c + dx] < 0 || F[c + dz * GX] < 0)) continue; bd = F[n]; b = n; } return b;
  }
  function cellsOf(r) { if (r.cells) return Object.keys(r.cells).map(k => k.split(',').map(Number)); const l = []; for (let z = r.z; z < r.z + r.h; z++) for (let x = r.x; x < r.x + r.w; x++) l.push([x, z]); return l; }
  // x, z: the cell inside the room; dx, dz: out of it.
  const doorAt = (r, x, z) => { let b = null, bd = 1e9; for (const d of G.info.get(r.id)?.doors || []) { const e = Math.abs(d.x - x) + Math.abs(d.z - z); if (e < bd) { bd = e; b = d; } } return b; };
  const things = t => L.s.out.filter(o => o.t === t);
  const home = c => L.s.rooms.find(r => r.id === c.room), sitsAt = c => ROOMS[home(c)?.type]?.seats?.[0] || 'desk'; // a desk, or a low table for the smallest
  // Straight over the grass without touching the building, with room for the shoulders.
  function clear(x0, z0, x1, z1) { for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40, z = z0 + (z1 - z0) * i / 40; for (const [a, b] of [[0, 0], [.22, 0], [-.22, 0], [0, .22], [0, -.22]]) if (L.isFloor(0, Math.floor(x + a), Math.floor(z + b))) return false; } return true; }
  function besideThing(o, px, pz, south) { // the free cell next to it that is closest to a point
    const D = dims(o), front = size(o.t).d / 2; let bd = 1e9, b = -1;
    for (let z = o.z - 1; z <= o.z + D.d; z++) for (let x = o.x - 1; x <= o.x + D.w; x++) {
      if (x < 0 || z < 0 || x >= GX || z >= GZ) continue; const c = ci(0, x, z); if (G.solid[c] === 1 || L.isFloor(0, x, z)) continue;
      const d = Math.hypot(x + .5 - px, z + .5 - pz) + (south && back(o, x + .5, z + .5).z < front ? 50 : 0); if (d < bd && clear(x + .5, z + .5, px, pz)) { bd = d; b = c; }
    }
    return b;
  }
  // Getting off somewhere else than one got on: the nearest free cell that is not behind a wall.
  function exitCell(a) {
    const open = c => { const p = cxyz(c); return clear(a.x, a.z, p.x + .5, p.z + .5); };
    if (a.f || open(a.cell)) return a.cell; const X = Math.floor(a.x), Z = Math.floor(a.z), o = L.s.out.find(o => X >= o.x && Z >= o.z && X < o.x + dims(o).w && Z < o.z + dims(o).d); if (!o) return a.cell;
    let b = a.cell, bd = 1e9; for (let z = o.z - 1; z <= o.z + dims(o).d; z++) for (let x = o.x - 1; x <= o.x + dims(o).w; x++) { if (x < 0 || z < 0 || x >= GX || z >= GZ) continue; const c = ci(0, x, z), d = Math.hypot(x + .5 - a.x, z + .5 - a.z); if (d < bd && G.solid[c] !== 1 && open(c)) { bd = d; b = c; } } return b;
  }
  // Places at a thing; outside things are solid, so a walker first reaches a free cell beside them.
  function placesOf(o) {
    if (G.spots.has(o.id)) return G.spots.get(o.id);
    const out = o.f === undefined || !o.f && L.s.out.includes(o);
    const list = spotsAt(o).map(p => {
      let cell = cellAt(p.f, p.x, p.z); const other = G.solid[cell] === 1 && L.thingAt(p.f, cxyz(cell).x, cxyz(cell).z), g = p.gate && at(o, 0, size(o.t).d / 2 + .5);
      if (!out && G.room[cell] !== G.room[ci(p.f, o.x, o.z)] || !L.isFloor(p.f, cxyz(cell).x, cxyz(cell).z) !== out || p.x < 0 || p.z < 0 || p.x >= GX || p.z >= GZ || THINGS[o.t] && other && other.id !== o.id) cell = -1; // a wall or something else is there
      else if (out && G.solid[cell]) { cell = p.gate ? besideThing(o, g.x, g.z, true) : besideThing(o, p.x, p.z, p.south); p.off = true; }
      if (!out && cell >= 0 && G.room[cell] && !p.not && o.t !== 'mat') { const W = waysOf(G.info.get(G.room[cell]).r), q = W.at(p.x, p.z) > .5 && W.near(p.x, p.z); if (q) { p.x = q.x; p.z = q.z; cell = cellAt(p.f, p.x, p.z); } } // a desk stands there: a step aside
      return { ...p, y: p.f * FH + (p.y || 0), cell, o };
    }).filter(p => p.cell >= 0);
    if (!list.length && THINGS[o.t] && !THINGS[o.t].through) { // its own places are blocked: look at it from the nearest free cell
      const f = o.f || 0, m = centre(o), D = dims(o), room = G.room[ci(f, o.x, o.z)]; let b = null, bd = 9;
      for (let z = Math.max(0, o.z - 2); z < Math.min(GZ, o.z + D.d + 2); z++) for (let x = Math.max(0, o.x - 2); x < Math.min(GX, o.x + D.w + 2); x++) { const c = ci(f, x, z), e = Math.hypot(x + .5 - m.x, z + .5 - m.z); if (e < bd && !G.solid[c] && G.room[c] === room && L.isFloor(f, x, z) !== out) { bd = e; b = { x: x + .5, z: z + .5, cell: c }; } }
      if (b) list.push({ ...b, y: f * FH, rot: Math.atan2(m.x - b.x, m.z - b.z), key: o.id + ':99', i: 99, thing: o, f, o, look: true });
    }
    G.spots.set(o.id, list); return list;
  }
  const inRoom = (r, t) => (G.info.get(r?.id)?.items || []).filter(i => i.t === t).flatMap(placesOf);
  const spot = (c, more) => { // somewhere in a cell, not up against a bench or a tree in the next one, not in a snowman
    const p = cxyz(c), o = { x: rand(-.2, .2), z: rand(-.2, .2), y: p.f * FH, cell: c }, full = (x, z) => x >= 0 && z >= 0 && x < GX && z < GZ && G.solid[ci(p.f, x, z)];
    if (!p.f && !G.room[c]) { if (full(p.x + Math.sign(o.x), p.z)) o.x *= -1; if (full(p.x, p.z + Math.sign(o.z))) o.z *= -1; } o.x += p.x + .5; o.z += p.z + .5; return Object.assign(p.f ? o : keepOff(o), more); };
  // Snowmen stand on the corner of four cells, which stay open: people keep an arm's length from the middle.
  const MAN = .86, inGuest = (x, z, r = .7) => guests.some(g => Math.abs(g.x - x) < 1.4 && Math.hypot(g.x - x, g.z - z) < (g.kind === 'elk' ? r + .5 : r));
  function keepOff(o, r = MAN) { for (const g of guests) if (g.kind !== 'elk') { const dx = o.x - g.x, dz = o.z - g.z, d = Math.hypot(dx, dz); if (d < r && d > .01) { o.x = g.x + dx / d * r; o.z = g.z + dz / d * r; } } return o; }
  const standIn = (r, more) => { const l = G.info.get(r?.id)?.free; return l?.length ? roomy(l, more) : r ? spot(ci(r.f, ...(doorAt(r, r.x, r.z) ? [doorAt(r, r.x, r.z).x, doorAt(r, r.x, r.z).z] : cellsOf(r)[0])), more) : null; };
  // A place to stand that is not inside somebody else.
  function roomy(cells, more) {
    let best = null, bd = -1;
    for (let i = 0; i < 7; i++) { const p = spot(pick(cells), more), f = cxyz(p.cell).f; let d = 9; for (const o of agents) if (!o.hidden) { const g = o.wait?.goal || o; if (o.f === f) d = Math.min(d, Math.hypot(g.x - p.x, g.z - p.z)); } if (d > bd) { bd = d; best = p; } if (d > .7) break; }
    return best;
  }
  const doorOf = (r, a = r) => { const d = doorAt(r, a.x, a.z); return d ? spot(ci(r.f, d.x, d.z)) : standIn(r); };
  const hang = (f, n) => { const own = G.many && n >= 0 && G.hangs.get(n + ':' + f), some = G.many && !own?.length && [...G.hangs.values()].flat(), l = own?.length ? own : some?.length ? some : G.hang[f]?.length ? G.hang[f] : G.hang.find(h => h?.length); return l ? roomy(l, { rot: rand(-1, 1) }) : outside(); };
  const about = a => { const b = G.many ? chance(.6) && L.buildings()[houseAt(a.cell)] || pick(L.buildings()) : null; return hang(Math.floor(rnd() * (b ? b.height : L.s.floors.length)), b?.n); }; // some corridor on some storey
  // Several houses: open ground near the entrance that is nearest to somebody.
  function nearBy(a) { let g = null, bd = 1e9; const h = houseAt(a.cell); for (const q of G.gates) { const d = (h >= 0 && q.n !== h ? 50 : 0) + Math.hypot(q.D.x - a.x, q.D.z - a.z); if (d < bd) { bd = d; g = q; } } if (!g) return []; if (!G.near.has(g)) G.near.set(g, spill(g.out, c => !G.busy.has(c) && !G.solid[c] && !L.isFloor(0, c % GX, Math.floor(c / GX)) && c < GX * (GZ - 1), 60).slice(6).filter(c => !L.s.paths[c % GX + ',' + Math.floor(c / GX)])); return G.near.get(g); }
  const lawn = () => { for (let k = 0; k < 40; k++) { const x = Math.floor(rand(8, 36)), c = ci(0, x, GZ - 1 - (k >> 3)); if (!G.solid[c] && !G.busy.has(c) && !L.isFloor(0, x, GZ - 1 - (k >> 3))) return c; } return PAVE; };
  const outside = a => a && G.many && nearBy(a).length > 8 ? roomy(nearBy(a), { rot: rand(-1, 1) }) : G.entries.length ? roomy(G.loiter, { rot: rand(-1, 1) }) : spot(lawn(), { rot: 0 });

  /* ---------- several houses: out at one entrance, over the yard, in at another; nothing of this is used in a school of one house ---------- */
  // G.gates: every entrance, n its house, F the cost of the way over the yard from every cell to it, M the same in cells, len: cell of the house -> cells to walk to it.
  const houseAt = c => { const x = c % GX, z = Math.floor(c % FL / GX); return L.buildingAt(x, z)?.n ?? -1; }, houseOf = r => houseAt(ci(0, ...G.info.get(r.id).cells[0])), doorCell = r => { const d = G.info.get(r.id).doors[0]; return d ? ci(r.f, d.x, d.z) : ci(r.f, ...G.info.get(r.id).cells[0]); };
  function spill(from, open, most) { const q = [from], got = new Set(q); for (let i = 0; i < q.length && q.length < most; i++) { const p = cxyz(q[i]); for (const [dx, dz] of NEAR) { const x = p.x + dx, z = p.z + dz, n = ci(0, x, z); if (x < 0 || z < 0 || x >= GX || z >= GZ || got.has(n) || !open(n)) continue; got.add(n); q.push(n); } } return q; }
  // On a path 5, over the grass 7, across a car park or a pitch 20, on the pavement 60: a path is taken when it is not much longer, the pavement when there is no other way.
  const toll = (x, z) => z >= GZ ? 60 : G.busy.has(z * GX + x) ? 20 : L.s.paths[x + ',' + z] ? 5 : 7;
  function yardTo(g) {
    if (g.F) return g; const F = g.F = new Int32Array(GX * NZ).fill(-1), M = g.M = new Float32Array(GX * NZ), B = [[g.out]], open = (x, z) => x >= 0 && z >= 0 && x < GX && z <= GZ && !L.isFloor(0, x, z) && G.solid[z * GX + x] !== 1, got = new Uint8Array(GX * NZ); F[g.out] = 0;
    for (let d = 0; d < B.length; d++) for (const c of B[d] || []) { if (got[c]) continue; got[c] = 1; const X = c % GX, Z = (c - X) / GX; for (const [dx, dz] of AROUND) {
      const x = X + dx, z = Z + dz, n = z * GX + x; if (!open(x, z) || dx && dz && !(open(x, Z) && open(X, z))) continue; const e = d + Math.round(toll(x, z) * (dx && dz ? 1.41 : 1)); if (F[n] < 0 || e < F[n]) { F[n] = e; M[n] = M[c] + (dx && dz ? 1.41 : 1); (B[e] ||= []).push(n); }
    } }
    return g;
  }
  function yardNext(c, g) { // the next cell on the way to an entrance, -1: none
    const F = yardTo(g).F, X = c % GX, Z = (c - X) / GX, on = F[c] >= 0; let b = -1, bd = 1e9;
    for (const [dx, dz] of AROUND) { const x = X + dx, z = Z + dz, n = z * GX + x; if (x < 0 || z < 0 || x >= GX || z > GZ || F[n] < 0 || dx && dz && (F[c + dx] < 0 || F[c + dz * GX] < 0) || on && F[n] >= F[c]) continue; const e = F[n] + toll(X, Z) * (dx && dz ? 1.41 : 1); if (e < bd) { bd = e; b = n; } } return b;
  }
  function lenTo(c, g) { // inside the house
    const l = g.len, way = []; let p = c, d = Infinity;
    for (let n = 0; n < 250; n++) { if (l.has(p)) { d = l.get(p); break; } if (p === g.in) { d = 1; break; } const q = L.nextCell(p, g.in); if (q < 0 || houseAt(q) !== g.n) break; way.push([p, q - p > FL / 2 || p - q > FL / 2 ? 2.7 : Math.abs(q - p) === 1 || Math.abs(q - p) === GX ? 1 : 1.41]); p = q; }
    while (way.length) { const [q, w] = way.pop(); l.set(q, d += w); } return d;
  }
  // The best way out and in: { i, j, d }, d in cells to walk; i null from the yard. null when there is none.
  function plan(c, to) {
    const h = houseAt(c), k = houseAt(to), outs = h < 0 ? [null] : G.gates.filter(g => g.n === h); let b = null, bd = Infinity;
    for (const j of G.gates) if (j.n === k) { const e = lenTo(to, j); if (e < Infinity) for (const i of outs) { const s = i ? i.out : c, F = yardTo(j).F[s]; if (F < 0) continue; const m = i ? lenTo(c, i) : 0, d = m + F / 6 + e; if (d < bd) { bd = d; b = { i, j, d: m + j.M[s] + e }; } } } return b;
  }
  function far(c, to) { // about how many cells to walk
    const h = houseAt(c), k = houseAt(to), p = cxyz(c), q = cxyz(to), air = Math.abs(p.x - q.x) + Math.abs(p.z - q.z) + Math.abs(p.f - q.f) * 20; if (h === k) return air; if (k < 0) return h < 0 ? air : plan(to, c)?.d ?? air + 30; return plan(c, to)?.d ?? air + 30;
  }
  // a.tour: { to, g, v, i, j, leg } leg 0 to the way out, 1 over the yard, 2 in the other house. The next cell, -1: go as in one house, -2: wait.
  function cross(a, to, g) {
    let t = a.tour; if (!t || t.to !== to || t.v !== version) {
      a.tour = null; const h = houseAt(a.cell), k = houseAt(to); if (h === k || k < 0) return -1; if (budget <= 0) return -2; budget--; const q = plan(a.cell, to); t = a.tour = { to, g: g.cell, v: version, i: q?.i, j: q?.j, d: q?.d || 0, leg: q ? q.i ? 0 : 1 : 2 };
    } t.g = g.cell;
    if (t.leg === 0) { if (houseAt(a.cell) !== t.i.n) t.leg = 1; else { const n = nav(a.cell, t.i.out); if (n !== -1) return n; t.leg = 2; } }
    if (t.leg === 1) { if (a.cell === t.j.out) { t.leg = 2; tardy(a, t); return t.j.in; } if (houseAt(a.cell) !== t.j.n) { const n = yardNext(a.cell, t.j); if (n >= 0) return n; } t.leg = 2; }
    return -1;
  }
  // Too late because of the way, once a day for each child and each reason: the rules may then advise a second toilet or canteen.
  function tardy(a, t) {
    if (a.kind !== 'kid' || clock.slot < 0 || clock.slot > 5 || t.d < 20) return; const since = slotLong() - tillBell(), W = a.went, what = a.say === 'lunch' || a.say === 'hands' ? since > 7 && a.early === undefined && a.c.plan[clock.slot]?.k === 'lunch' && 'canteen' : ['lesson', 'alone'].includes(a.say) && W && (W.slot === clock.slot ? W.what === 'wc' && t.d > 25 && time - W.t > HOUR * .6 : W.slot === clock.slot - 1 && a.early === undefined && since > 6) && W.what;
    if (what && !(a.told ||= new Set()).has(what)) { a.told.add(what); L.cameLate(what); }
  }

  /* ---------- walking ---------- */
  function nav(c, g) { // a new goal costs a flood of the whole school, so only a couple per step
    if (!seen.has(g)) { if (budget <= 0) return -2; budget--; if (seen.size > 110) seen.clear(); seen.add(g); }
    return L.nextCell(c, g);
  }
  // Inside a room: round the real shape of the furniture, see ways.js. Kept over a change elsewhere.
  const paths = new Map(), sign = I => I.cells.join(';') + I.items.map(o => [o.t, o.x, o.z, o.rot]).join(';');
  function waysOf(r) {
    let W = G.paths.get(r.id); if (W) return W; const I = G.info.get(r.id), key = sign(I), old = paths.get(r.id); if (old?.key === key) W = old.W; else paths.set(r.id, { key, W: W = createWays(r, (x, z) => x >= 0 && z >= 0 && x < GX && z < NZ && G.room[ci(r.f, x, z)] === r.id, I.items.filter(o => !size(o.t).flat && !size(o.t).thin)) }); G.paths.set(r.id, W); return W;
  }
  function indoors(a, r, g) { // as segment(); g: a place in this room
    const W = waysOf(r), n = W.node(g.x, g.z); if (n < 0) return -1; if (!W.known(n)) { if (inner <= 0) return 2; inner--; }
    const end = { x: g.x, z: g.z, y: g.y ?? r.f * FH, cell: g.cell, fine: true, tight: true }; if (W.line(a.x, a.z, g.x, g.z)) { end.tight = undefined; a.seg = end; return 0; }
    const q = W.step(a.x, a.z, n); if (!q) return -1; if (q.last && Math.hypot(q.x - a.x, q.z - a.z) < .03) { a.seg = end; return 0; }
    if (!q.press && !q.last && Math.hypot(q.x - a.x, q.z - a.z) > .6) { const x = q.x + a.lx * .6, z = q.z + a.lz * .6; if (W.line(a.x, a.z, x, z)) { q.x = x; q.z = z; } } // not all on the same line
    a.seg = { x: q.x, z: q.z, y: r.f * FH, cell: cellAt(r.f, q.x, q.z), fine: true, tight: q.press > 0 || undefined, press: q.press }; return 0;
  }
  // Out of a room: the door that is on the way to `to`, c the cell inside, n the one outside.
  function exitOf(a, to) {
    const id = G.room[a.cell], e = a.exit; if (e && e.id === id && e.to === to && e.v === version) return e; let c = a.cell, n = -1;
    for (let i = 0; i < 90; i++) { n = L.nextCell(c, to); if (n < 0) return null; if (G.room[n] !== id) { const p = cxyz(c); return a.exit = { id, to, v: version, c, n, x: p.x + .5, z: p.z + .5, cell: c }; } c = n; } return null;
  }
  // The front door is passed in ones and twos: whoever comes near gets the next free moment, and strolls or hurries to be there just then. Nobody stops.
  const turns = new Map(), GAP = .13, BRISK = 4; // door -> the last moment given away
  const off = (D, o) => Math.hypot(o.x - D.x - .5 - D.dx / 2, o.z - D.z - .5 - D.dz / 2), full = D => { let n = 0; for (const o of agents) if (!o.hidden && !o.f && !o.behind && off(D, o) < .4) n++; return n > 1; }; // two in the opening
  function bookDoor(a, g) { // how fast to go now, 1: as always
    const inn = L.isFloor(0, Math.floor(a.x), Math.floor(a.z)), to = g.y > .1 || L.isFloor(0, Math.floor(g.x), Math.floor(g.z)); const T = a.tour, want = T && T.leg < 2 && T.g === g.cell ? (T.leg ? T.j : T.i).D : null; if (want ? a.turn && a.turn.D.id !== want.id : inn === to || a.wheels) { if (a.turn && off(a.turn.D, a) < .7) { a.slow = 1; return Math.max(1, BRISK / a.v); } a.turn = null; if (!want) return 1; }
    let D = a.turn?.D, d = 14; if (D) d = off(D, a); else for (const o of want ? [want] : L.s.doors) { const e = off(o, a); if (e < d) { d = e; D = o; } } if (!D) return 1;
    if (!a.turn) { const T = Math.max(time + d / a.v, (turns.get(D.id) || 0) + GAP); turns.set(D.id, T); a.turn = { D, T }; }
    const v = Math.max(a.v, BRISK); if (d < 1) { a.slow = 1; return d > .4 && d < .8 && full(D) ? .1 : v / a.v; } return clamp((d - 1) / a.v / Math.max(.01, a.turn.T - 1 / v - time), .3, 1.4); // the last step briskly
  }
  function segment(a, g) { // 0 go on, 1 there, -1 no way, 2 wait a moment
    if (a.off && !(g.off && a.at === g.key)) { const p = cxyz(a.cell = exitCell(a)); a.off = false; a.seg = { x: p.x + .5, z: p.z + .5, y: p.f * FH, cell: a.cell }; return 0; }
    if (a.cell === g.cell) {
      if (Math.abs(a.x - g.x) + Math.abs(a.z - g.z) < .03) { a.x = g.x; a.z = g.z; if (g.y !== undefined) a.y = g.y; a.at = g.key; a.tour = a.line = null; return 1; }
      if (!G.room[a.cell] || g.off) { a.seg = { x: g.x, z: g.z, y: g.y, cell: g.cell }; if (g.off) { a.off = true; a.at = g.key; } return 0; }
    }
    const ra = G.room[a.cell], rg = G.room[g.cell]; let n;
    if (rg && ra === rg) {
      a.tour = null; return indoors(a, G.info.get(rg).r, g);
    } else {
      let to = g.cell;
      if (rg) { if (a.via?.g !== g.cell || a.via.v !== version) { const p = cxyz(a.cell), f = cxyz(g.cell).f; a.via = { g: g.cell, v: version, l: G.info.get(rg).doors.map(d => ({ c: ci(f, d.x, d.z), k: Math.abs(d.x - p.x) + Math.abs(d.z - p.z) })).sort((p, q) => p.k - q.k) }; } if (!a.via.l.length) return -1; to = a.via.l[0].c; }
      n = a.kind === 'parent' && !G.room[to] && !a.f ? yardStep(a.cell, to) : -1; if (n === -1 && G.many && a.kind !== 'parent') n = cross(a, to, g); if (n === -1) n = nav(a.cell, to); if (n === -1 && a.via?.l.length > 1 && rg) { a.via.l.shift(); return 2; } if (n < 0) return n === -2 ? 2 : -1;
      const I = ra && G.room[n] === ra && G.info.get(ra), e = I && I.r.type !== 'stairs' && exitOf(a, a.tour?.leg === 0 ? a.tour.i.out : to); if (e) { if (a.cell !== e.c) return indoors(a, I.r, e); n = e.n; }
    }
    const p = cxyz(a.cell); let q = cxyz(n); if (!q.f && guests.length && p.x !== q.x && p.z !== q.z && guests.some(g => g.x === Math.max(p.x, q.x) && g.z === Math.max(p.z, q.z))) q = cxyz(n = ci(0, q.x, p.z)); // round the snowman
    if (q.z >= GZ && !q.f && small(a) && !(a.tour?.leg === 1 && q.z === GZ)) { a.street = true; return -1; } // not along the street alone
    if (p.f !== q.f) { a.seg = { x: q.x + .5, z: q.z + .5, y: q.f * FH, cell: n, stair: Math.min(p.f, q.f), len: Math.hypot(q.x + .5 - a.x, q.z + .5 - a.z), f1: q.f }; return 0; }
    const gate = G.room[n] !== ra || L.isFloor(q.f, q.x, q.z) !== L.isFloor(p.f, p.x, p.z), tight = gate || G.info.get(G.room[n])?.r.type === 'stairs', k = tight ? .06 : a.line ? .3 : 1;
    const file = a.line && !tight && !G.room[n], e = tight && gate ? .13 : G.room[n] || tight ? 0 : file ? .2 + a.line.side * .16 : .12, l = e / (Math.hypot(q.x - p.x, q.z - p.z) || 1), s = a.seg = { x: q.x + .5 + a.lx * k - (q.z - p.z) * l, z: q.z + .5 + a.lz * k + (q.x - p.x) * l, y: q.f * FH, cell: n, tight }; // on the right, so that those who meet can pass
    if (G.many && !q.f && !tight && !L.isFloor(0, q.x, q.z)) { const near = (x, z) => L.isFloor(0, x, z) || p.z === q.z && x === q.x && z !== q.z && L.isFloor(0, p.x, z) && !L.isFloor(0, p.x, p.z) || p.x === q.x && z === q.z && x !== q.x && L.isFloor(0, x, p.z) && !L.isFloor(0, p.x, p.z), X = q.x + .5, Z = q.z + .5; s.x = clamp(s.x, near(q.x - 1, q.z) ? X + .04 : -9, near(q.x + 1, q.z) ? X - .04 : 99); s.z = clamp(s.z, near(q.x, q.z - 1) ? Z + .04 : -9, near(q.x, q.z + 1) ? Z - .04 : 99); } // clear of the walls, also of those beside the cell they come from
    if (!q.f && !tight && guests.length) keepOff(s); return 0;
  }
  function walk(a, g, dt) {
    if (instant) { put(a, g.x, g.z, cxyz(g.cell).f); a.cell = g.cell; a.y = g.y; a.off = !!g.off; a.at = g.key; return 1; } // a day that is resumed
    if (closed(a)) { a.anim = 'idle'; return 0; }
    const pass = a.f ? 1 : bookDoor(a, g); let left = a.v * dt * (a.slow || 1) * pass;
    for (let i = 0; i < 5; i++) {
      if (!a.seg) { const r = segment(a, g); if (r === 2) { a.anim = a.tray ? 'idle' : a.anim; return 0; } if (r) return r; }
      const s = a.seg, dx = s.x - a.x, dz = s.z - a.z, d = Math.hypot(dx, dz), step = s.stair !== undefined ? left * .75 : s.press > 1 ? left * .7 : left;
      if (s.tight === false && d < .34 && s.cell !== g.cell && cellAt(a.f, a.x, a.z) === s.cell) { a.cell = s.cell; a.y = s.y; a.seg = null; continue; } // near enough: goes on from where they are
      if (d > .02) { a.face = Math.atan2(dx, dz); if (s.press > 1) a.face += a.face > 0 ? -.9 : .9; } /* sideways, the face to us */ a.anim = a.wheels ? 'ride' : a.gait || (a.v > 2.9 ? 'run' : 'walk');
      if (step < d) { a.x += dx / d * step; a.z += dz / d * step; if (s.stair !== undefined) { const k = 1 - (d - step) / s.len, u = s.f1 > s.stair ? k : 1 - k; a.y = (s.stair + Math.min(u * 1.6, .073 + .91 * u)) * FH; if (k > .5) a.f = s.f1; } else { a.y += (s.y - a.y) * Math.min(1, step / d); if (s.fine) a.cell = cellAt(a.f, a.x, a.z); } return 0; }
      a.x = s.x; a.z = s.z; a.y = s.y; a.cell = s.cell; a.f = cxyz(s.cell).f; a.seg = null; left -= d;
      if (left <= 0) return 0;
    }
    return 0;
  }
  /* People keep a little apart: a step to the side, or slower behind somebody. Never a stop, never through a wall. */
  const heads = new Int32Array(FL * L.MAXF), nexts = [], ABREAST = .62;
  function crowd() { heads.fill(0); for (let i = 0; i < agents.length; i++) { const a = agents[i]; if (a.hidden || a.behind) continue; const c = cellAt(a.f, a.x, a.z); nexts[i] = heads[c]; heads[c] = i + 1; } }
  function part(a, dt) {
    const s = a.seg; a.slow = 1; if (!s || !a.wait?.goal || s.stair !== undefined || a.off || a.hidden) { // stopped by the bell in the middle of a snowman: a step out of it
      if (!a.wait?.goal && guests.length && !a.f && !a.hidden && !a.inside && !a.tied && !a.off && !a.wait?.fn && inGuest(a.x, a.z, .62)) { const o = keepOff({ x: a.x, z: a.z }, .72), k = Math.min(1, dt * 8), x = a.x + (o.x - a.x) * k, z = a.z + (o.z - a.z) * k; if (ground(x, z) && z < GZ) { a.x = x; a.z = z; a.cell = cellAt(0, x, z); a.seg = null; } }
      return void (a.sway = 0);
    }
    const hx = Math.sin(a.face), hz = Math.cos(a.face), X = clamp(Math.floor(a.x), 0, GX - 1), Z = clamp(Math.floor(a.z), 0, NZ - 1), base = a.f * FL; let push = 0, slow = 1;
    const dodge = (rx, rz, reach, same) => { const d = Math.hypot(rx, rz), on = rx * hx + rz * hz, side = rz * hx - rx * hz; if (d > reach || on < -.15) return; push += (Math.abs(side) > .05 ? -Math.sign(side) : same ? (a.phase < .5 ? 1 : -1) : 1) * (1 - d / reach); };
    for (let z = Math.max(0, Z - 1); z <= Z + 1 && z < NZ; z++) for (let x = Math.max(0, X - 1); x <= X + 1 && x < GX; x++) for (let i = heads[base + z * GX + x]; i; i = nexts[i - 1]) {
      const o = agents[i - 1]; if (!o || o === a || o.kid === a || a.kid === o || o.f !== a.f) continue; const rx = o.x - a.x, rz = o.z - a.z; if (Math.abs(rx) > ABREAST || Math.abs(rz) > ABREAST) continue;
      const same = !!o.seg && Math.sin(o.face) * hx + Math.cos(o.face) * hz > .3; dodge(rx, rz, ABREAST, same); if (same && rx * hx + rz * hz > .03 && Math.abs(rz * hx - rx * hz) < .3) slow = Math.min(slow, Math.hypot(rx, rz) < .4 ? .45 : .7);
    }
    if (a.z > GZ - 3 && !a.f) for (const g of gate.folk) dodge(g.x - a.x, g.z - a.z, .8, false);
    if (guests.length && !a.f) for (const g of guests) dodge(g.x - a.x, g.z - a.z, g.kind === 'elk' ? 1.6 : 1, false);
    if (slow < 1) { a.queue = (a.queue || 0) + dt; if (a.queue < 2) a.slow = slow; else if (a.queue > 2.6) a.queue = 0; } else { a.queue = Math.max(0, (a.queue || 0) - dt); if (a.owed > 0) a.slow = 1.25; } // patience ends after two seconds, and the time is made good afterwards
    a.owed = Math.max(0, (a.owed || 0) + dt * (1 - a.slow));
    a.sway = (a.sway || 0) + (clamp(push * 2, -1, 1) - (a.sway || 0)) * Math.min(1, dt * 9); if (s.tight || Math.abs(a.sway) < .03) return;
    const m = a.sway * dt, x = a.x - hz * m, z = a.z + hx * m, room = G.room[base + Z * GX + X], floor = L.isFloor(a.f, X, Z), gap = G.many && !floor && !a.f ? .5 : .17, mx = x + Math.sign(x - a.x) * gap, mz = z + Math.sign(z - a.z) * gap;
    if (x < 0 || x >= GX || z < 0 || (z < GZ) !== (a.z < GZ) || z >= NZ) return;
    for (const [p, q] of [[mx, z], [x, mz], [mx, mz]]) { const u = Math.floor(p), v = Math.floor(q); if (u === X && v === Z) continue; if (u < 0 || v < 0 || u >= GX || v >= NZ) return; const c = base + v * GX + u; if (G.solid[c] && !s.fine || G.room[c] !== room || L.isFloor(a.f, u, v) !== floor) return; }
    if (s.fine && room && !waysOf(G.info.get(room).r).free(x, z)) return;
    const c = cellAt(a.f, x, z); if (s.fine) a.cell = c; else if (c !== a.cell && c !== s.cell) { if (room) return; a.cell = c; a.seg = null; } a.x = x; a.z = z;
  }
  // Free running inside a set of cells: tag, football, laps in the gym. False when something is in the way.
  function roam(a, dt, set, tx, tz, v) {
    const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz); if (d < .05) return true;
    const s = Math.min(d, v * dt), nx = a.x + dx / d * s, nz = a.z + dz / d * s, gap = G.many && !a.f && !L.isFloor(0, Math.floor(a.x), Math.floor(a.z)) ? .5 : .2, can = (x, z) => set.has(ci(a.f, Math.floor(x + Math.sign(x - a.x) * gap), Math.floor(z + Math.sign(z - a.z) * gap))) && !(guests.length && !a.f && inGuest(x, z) && !inGuest(a.x, a.z));
    a.face = Math.atan2(dx, dz); a.anim = v > 2.5 ? 'run' : 'walk'; let ok = true;
    if (can(nx, nz) && can(nx, a.z) && can(a.x, nz)) { a.x = nx; a.z = nz; } else if (can(nx, a.z) && Math.abs(dx) > .1) a.x = nx; else if (can(a.x, nz) && Math.abs(dz) > .1) a.z = nz; else ok = false;
    a.cell = cellAt(a.f, a.x, a.z); a.seg = null; a.off = false; return ok;
  }
  const PAVE = ci(0, 22, GZ);
  function put(a, x, z, f = 0) { a.x = x; a.z = z; a.f = f; a.y = f * FH; a.cell = cellAt(f, x, z); a.seg = a.tour = null; a.off = false; a.at = null; }
  function rescue(a, g) { // walled in, or the floor is gone: a puff of dust, and they stand at the front door
    fx('💨', a); const d = G.many ? [...L.s.doors].sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)).find(d => L.nextCell(ci(0, d.x + d.dx, d.z + d.dz), PAVE) >= 0) : L.s.doors[0], c = d && L.nextCell(ci(0, d.x + d.dx, d.z + d.dz), PAVE) >= 0 ? ci(0, d.x + d.dx, d.z + d.dz) : small(a) ? lawn() : PAVE, p = cxyz(c);
    put(a, p.x + rand(.3, .7), p.z + rand(.3, .7)); a.jumped = (a.jumped || 0) + 1; fx('💨', a);
  }

  /* ---------- jobs ---------- */
  // A broken thing is left alone while another one is free; when there is no other, it still does.
  const broke = o => !!o && L.s.mend.now.length > 0 && L.isBroken(o.id), whole = l => { if (!L.s.mend.now.length) return l; const w = l.filter(o => !broke(o)); return w.length ? w : l; };
  function release(a) { a.deed = false; if (a.place) { if (held.get(a.place.key) === a) held.delete(a.place.key); a.place = null; } }
  function take(a, list) { if (L.s.mend.now.length) list = [...list.filter(p => !broke(p.thing)), ...list.filter(p => broke(p.thing))]; for (const p of list) if (p.cell >= 0 && (!held.has(p.key) || held.get(p.key) === a) && (p.f || !guests.length || !inGuest(p.x, p.z))) { if (a.place?.key !== p.key) release(a); held.set(p.key, a); return a.place = p; } return null; }
  const ONTOY = new Set(['swing', 'slide', 'skate', 'climb', 'roll', 'shoot', 'pass', 'catch', 'hold', 'bounce', 'ready']); // make no sense once the toy or the ball is gone
  function setJob(a, job) { if (!job) a.line = null; if (a.mending) { a.mending.gone = !a.mending.done; a.mending = null; } if (a.job4) { a.job4 = 0; a.fix = null; } if (a.over?.hop) { a.anim = a.over.was ?? 'idle'; a.over = null; } if (a.on) { a.on = false; if (!a.f && a.y > .05) a.fall = true; } if (ONTOY.has(a.anim)) a.anim = a.fall ? 'jump' : 'idle'; a.tilt = 0; a.artist = 0; a.gaze = 0; a.lured = null; a.deed = a.tied = false; a.hand = 0; a.job?.return?.(); a.job = job; a.wait = null; a.val = undefined; a.cue = null; a.say = null; a.group = null; a.pour = 0; a.wants = 0; leaveTeam(a); }
  function go(a, g, v) { a.v = v || a.pace; return g; }
  function cue(a, what, at) { if (a?.wait?.t !== undefined && a.listen) { a.cue = what; a.heed = at || null; a.wait.t = 0; } }
  function run(a, dt) {
    const w = a.wait; let val;
    if (w) {
      if (w.t !== undefined) { if ((w.t -= dt) > 0) return; val = true; }
      else if (w.fn) { val = w.fn(dt); if (!val) return; }
      else {
        a.sit = a.floor = false; const r = walk(a, w.goal, dt); if (!r) { stuck(a, dt); return; }
        if (r > 0) { if (w.goal.rot !== undefined) a.face = w.goal.rot; a.fails = 0; a.sit = SEATS.has(w.goal.o?.t) || !!w.goal.seat; a.floor = w.goal.o?.t === 'ring'; a.anim = a.sit || a.floor ? 'sit' : 'idle'; val = true; }
        else { a.fails = (a.fails || 0) + 1; if (nav(a.cell, PAVE) === -1 && a.cell !== PAVE || a.street && a.fails > 4) { a.fails = 0; rescue(a); } a.street = false; a.anim = 'idle'; val = false; }
      }
    }
    for (let i = 0; i < 6; i++) {
      a.wait = null; if (!a.job) setJob(a, decide(a));
      const r = a.job.next(val); val = undefined;
      if (r.done) { a.job = null; a.group = null; if (i > 3) { a.wait = { t: .4 }; return; } continue; }
      const y = r.value; a.still = 0; a.wait = typeof y === 'number' ? { t: y } : typeof y === 'function' ? { fn: y } : y ? { goal: y } : { t: .3 }; return;
    }
    a.wait = { t: .5 };
  }
  function stuck(a, dt) { // the last safety net: nobody stands in the middle of a walk for long
    const m = Math.abs(a.x - a.sx) + Math.abs(a.z - a.sz); a.sx = a.x; a.sz = a.z;
    a.still = m < 1e-4 ? (a.still || 0) + dt : 0; if (a.still > 2.5) { a.still = 0; rescue(a); }
  }
  function decide(a) {
    a.listen = false;
    if (a.leaving) return leaveForever(a); if (a.unwashed && clock.on && !a.hidden && !a.outside) return washUp(a); a.unwashed = 0; if (party > 0) return celebrate(a); if (a.kind === 'parent') return parent(a); if (a.kind === 'guest') return visits.guest(a); if (empty) return away(a);
    if (a.kind === 'kid') {
      if (!clock.on) return away(a);
      if (a.gone) return clock.slot < 0 ? arrive(a) : away(a);
      if (a.outside) return arrive(a);
      if (clock.slot >= 6) return goHome(a);
      if (feast.on) return feast.job(a);
      const c = a.c, i = a.early ?? clock.slot, p = i < 0 ? null : c.plan[i];
      if (i < 0) return settle(a, c); const V = visits.on(c, i); if (V) return visits.attend(a, V);
      if (p?.k === 'lunch') return lunch(a, c); if (p?.k === 'play') return play(a, c); if (p?.k === 'free') return rest(a, c);
      return lesson(a, c, p, i);
    }
    if (a.gone) return away(a); if (a.outside) return arrive(a); if (feast.on) return feast.job(a); if (a.fetch && !a.line && a.early !== undefined && tillBell() > 8) { a.early = undefined; a.fetch = 0; a.far = false; } // was on the way to fetch a class when something was built: too early to stand in an empty room
    if (a.kind === 'worker') return { cleaner, cook, washer: cook, rektor: boss }[a.ref.role]?.(a) || idle(a);
    if (clock.on && clock.slot < 6) { const i = Math.max(0, a.early ?? clock.slot), c = L.s.classes.find(k => k.plan[i]?.t === a.ref.id && k.plan[i].k === 'lesson'); if (c) { const R = a.fetch && !a.line && tillBell() > 1 && L.s.classes.find(o => o.id === a.fetch), r = R && !marched.has(R.id) && (special(R, i - 1) || home(R)); if (r && houseOf(r) !== houseOf(nextRoom(c, i) || r)) return fetches(a, r); return teach(a, c, i); } if (clock.slot >= 0 && L.s.classes.some(k => k.plan[i]?.k === 'play') && chance(.6)) return watch(a); }
    return idle(a);
  }
  function* away(a) { release(a); a.hidden = true; a.gone = true; a.outside = true; for (;;) yield 60; }

  /* ---------- coming and going ---------- */
  const stop = () => things('busstop')[0], bus = () => vehicles.find(v => v.kind === 'bus');
  const staffNo = a => agents.filter(o => o.kind === 'teacher' || o.kind === 'worker').indexOf(a) % 12; // the staff comes one after the other, from both sides
  function* arrive(a) {
    a.gone = false; a.outside = true; a.bag = a.kind !== 'worker'; a.say = 'come';
    if (small(a)) yield* brought(a);
    else if (!a.hidden) a.bag = true; // already on the way
    else if (a.byBus && stop() && (bus() || clock.slot < 0)) {
      a.hidden = true; let n = 0; while (!(bus()?.open) && n++ < 60) yield .3;
      const b = bus(), s = stop(); yield a.turnNo * (b ? Math.min(.35, 7 / Math.max(1, b.crowd)) : 0) + .1;
      const x = clamp((b && b.open ? b.x : s ? centre(s).x : 20) + (a.turnNo % 2 ? 1.6 : -.3), 1, GX - 1); put(a, x, NZ + .15); a.face = PI;
    } else if (a.car && !a.car.gone) {
      a.hidden = true; let n = 0; while (a.car && !a.car.parked && n++ < 80) yield .3; yield rand(.3, 1); if (a.car?.parked) put(a, a.car.x + .95, a.car.z + .3); else put(a, GX + 1.5, GZ + .6);
    } else { a.hidden = true; yield a.kind === 'kid' ? rand(0, clock.slot < 0 && !a.eager ? 7 : 2) : clock.slot < 0 ? staffNo(a) * .7 + rand(0, .4) : rand(0, 1.5); const l = a.left ?? (a.kind === 'kid' ? chance(.5) : staffNo(a) % 2 === 0); put(a, l ? -1.5 : GX + 1.5, GZ + .5 + a.lz); }
    a.hidden = false;
    const c = a.c || clock.on && clock.slot < 0 && L.s.classes.find(k => k.plan[0]?.t === a.ref.id), r = c && home(c), isKid = a.kind === 'kid', hurry = isKid && (clock.slot >= 0 || chance(.25) || a.eager);
    const g = feast.on ? null : a.kind === 'worker' || !r ? (L.s.doors.length ? hang(0) : outside()) : isKid ? seat(a, r, sitsAt(c)) : besideDoor(special(c, 0) || r);
    if (g) yield go(a, g, hurry ? 3.5 : isKid ? a.pace * 1.15 : 2.5);
    a.outside = false; a.bag = false;
  }
  function* goHome(a) {
    if (small(a)) return yield* collected(a);
    release(a); a.say = 'home'; a.anim = chance(.4) ? 'cheer' : 'idle'; a.bag = true; if (a === late) { a.anim = 'wave'; for (let n = 0; n < 60 && agents.filter(k => k.kind === 'kid' && !k.gone).length > L.kids() * .4; n++) yield .5; } else yield rand(.2, 3);
    a.left = chance(.5);
    for (let i = 0; i < 9; i++) {
      const s = stop(), b = bus();
      if (s && a.byBus && b) {
        const x = clamp(b.x + (a.turnNo % 2 ? 1.6 : -.3), 1, GX - 1), g = spot(ci(0, Math.floor(x), NZ - 1), { rot: 0 }); if (!(yield go(a, g, a === late ? 3.9 : Math.max(2.8, a.hurry - .7)))) continue;
        let n = 0; while (bus() && !bus().open && n++ < 8) { a.anim = 'idle'; yield .4; }
        if (!bus()?.open || Math.abs(bus().x - b.x) > .3 || Math.abs(bus().x - x) > 2.4) continue;
        yield dt => { a.z += dt * 2; a.anim = 'walk'; a.face = 0; return a.z > NZ + .5; }; if (a === late) { fx('😅', a); late = null; }
      } else {
        if (!(yield go(a, spot(ci(0, a.left ? 0 : GX - 1, GZ)), chance(.3) ? 3.4 : 2.5))) continue;
        yield dt => { a.x += (a.left ? -1 : 1) * dt * 2.4; a.face = a.left ? -PI / 2 : PI / 2; a.anim = 'walk'; return a.x < -1.6 || a.x > GX + 1.6; };
      }
      break;
    }
    a.hidden = true; a.gone = true; a.outside = true; a.bag = false; for (;;) yield 60;
  }
  /* ---------- parents: nobody in grades 1 to 3 comes or goes alone ---------- */
  // A parent lives as long as one trip. stage: come (brings) > bye > off, or fetch (waits) > meet > home.
  const small = a => a.kind === 'kid' && a.c.grade <= 3, TINY = ['foot', 'foot', 'car', 'foot', 'bus', 'foot', 'bike', 'foot'], TRIPS = ['foot', 'bike', 'car', 'bus', 'foot', 'car', 'bike', 'bus'];
  const ground = (x, z) => x < 0 || x >= GX || z >= GZ || z >= 0 && [[0, 0], [.15, 0], [-.15, 0], [0, .15], [0, -.15]].every(([a, b]) => !L.isFloor(0, Math.floor(x + a), Math.floor(z + b))) && G.solid[cellAt(0, x, z)] !== 1;
  const porch = a => { const l = a && G.many && nearBy(a).length > 8 ? nearBy(a) : G.yard?.list; return l ? roomy(l.slice(0, 60)) : outside(); };
  const gateOf = k => { const r = G.many && k && home(k.c), n = r ? houseOf(r) : -1; return G.gates.find(g => g.n === n && n >= 0)?.D || L.s.doors[0]; }; // the entrance of the child's own house
  function waitSpot(a) { // far enough from everybody else, not too far from the door
    const l = waitsAt(gateOf(a.kid)); if (!l.length) return porch(); let b = null, bs = -1e9; const far = a.stage === 'come' ? .3 : .12;
    for (let i = 0; i < 24; i++) { const q = pick(l), p = spot(q.c); let d = 2.4; for (const o of agents) if (o !== a && !o.hidden && !o.f) { const g = o.wait?.goal || o; d = Math.min(d, Math.hypot(g.x - p.x, g.z - p.z)); } const s = d * 3 - q.n * far - Math.max(0, 1.5 - d) * 9; if (s > bs) { bs = s; b = p; } } return b;
  }
  const ahead = (a, d, q = a.face) => ({ x: a.x + Math.sin(q) * d, z: a.z + Math.cos(q) * d });
  function spawnParent(k, phase) {
    const n = k.id, a = person('parent', { id: 3e5 + ++vid, role: 'parent', name: k.ref.name, look: parentLook(k.ref.look, n) }, null, 0);
    people.delete(a.ref); Object.assign(a, { with: k.id, kid: k, stage: phase, trip: k.trip, size: 1.06 + n % 9 * .01, mood: 75, gone: false, left: n % 2 === 0, delay: rand(0, phase === 'come' ? clock.slot < 0 && !k.eager ? 5 : 1 : 4) });
    if (a.trip === 'bus' && phase === 'fetch') a.byFoot = true; a.push = a.trip === 'foot' && n % 4 === 0 && !L.isF(k.c) ? 'stroller' : undefined; k.parent = a; return a;
  }
  const helmet = (a, on) => { if (!!a.helmet !== on) { a.helmet = on; a.look = { ...a.look }; } }; // a new look: clothes are painted once per look
  const parentOf = k => k.parent && !k.parent.dead ? k.parent : null;
  // A few free steps over the grass; ends at once when something is in the way.
  function pace(a, dt, x, z, v, any) { const X = a.x, Z = a.z, there = step3(a, dt, x, 0, z, v); if (ground(a.x, a.z) && !(!any && guests.length && inGuest(a.x, a.z, .6) && !inGuest(X, Z, .6))) return there; if (any) for (const [x, z] of [[a.x, Z], [X, a.z]]) if (Math.abs(x - X) + Math.abs(z - Z) > .01 && ground(x, z)) { a.x = x; a.z = z; return false; } /* along the bench */ a.x = X; a.z = Z; return true; }
  // The child's side: next to the parent, hand in hand; close behind where it is narrow.
  function stayBy(k, P, dt) {
    const inn = a => L.isFloor(0, Math.floor(a.x), Math.floor(a.z)), shut = inn(k); if (k.anim !== 'passenger' && inn(k) && !inn(P)) { fx('💨', k); k.x = P.x; k.z = P.z; k.jumped = (k.jumped || 0) + 1; } // a floor was built under the child
    if (P.wheels) { helmet(k, true); if (k.anim !== 'passenger' && !shut && pace(k, dt, P.x, P.z, 6, true) && Math.hypot(P.x - k.x, P.z - k.z) > .8) { fx('💨', k); k.jumped = (k.jumped || 0) + 1; k.x = P.x; k.z = P.z; } if (k.anim === 'passenger' || Math.hypot(P.x - k.x, P.z - k.z) < .05 || !ground(k.x, k.z)) { if (Math.hypot(P.x - k.x, P.z - k.z) > .8) k.jumped = (k.jumped || 0) + 1; k.x = P.x; k.z = P.z; k.anim = 'passenger'; k.behind = P; k.rot = k.face = P.rot; } k.hand = P.hand = 0; k.cell = cellAt(0, k.x, k.z); k.seg = null; return; }
    if (k.anim === 'passenger') { k.anim = 'idle'; k.behind = null; } helmet(k, false); k.y = 0; k.f = 0; k.off = false; k.seg = null;
    if (Math.sin(P.rot) > .4) k.near = -1; else if (Math.sin(P.rot) < -.4) k.near = 1; const h = k.near || 1, s = Math.sin(P.rot) * h, c = Math.cos(P.rot) * h, side = // on the side where we see the child, but not over the edge of the ground while the parent is on it
       (P.x < 0 || P.x > GX || P.x + c * .56 > .2 && P.x + c * .56 < GX - .2) && ground(P.x + c * .56, P.z - s * .56) && !(guests.length && inGuest(P.x + c * .56, P.z - s * .56)), q = side ? { x: P.x + c * .56, z: P.z - s * .56 } : ground(P.x - s * h * .5, P.z - c * h * .5) ? { x: P.x - s * h * .5, z: P.z - c * h * .5 } : P;
    const x = k.x, z = k.z, far = Math.hypot(q.x - x, q.z - z), v = P.v + 1.6 + (G.many && far > .8 ? 2.5 : 0); step3(k, dt, q.x, 0, q.z, v); if (shut || !ground(k.x, k.z)) { k.x = x; k.z = z; step3(k, dt, P.x, 0, P.z, v); if (shut ? !inn(k) : !ground(k.x, k.z)) { k.x = x; k.z = z; for (const [X, Z] of [[x + clamp(P.x - x, -v * dt, v * dt), z], [x, z + clamp(P.z - z, -v * dt, v * dt)]]) if (!shut && Math.abs(X - x) + Math.abs(Z - z) > .01 && ground(X, Z)) { k.x = X; k.z = Z; break; } } } // round the corner of a house: along the wall
    if (guests.length) { const o = keepOff({ x: k.x, z: k.z }, .72); if (ground(o.x, o.z)) { k.x = o.x; k.z = o.z; } }
    if (Math.hypot(P.x - k.x, P.z - k.z) > 2.2) { fx('💨', k); k.x = P.x; k.z = P.z; k.jumped = (k.jumped || 0) + 1; }
    const hold = side && far < .25 && !P.push; k.hand = hold ? -h : 0; P.hand = hold ? h : 0; k.cell = cellAt(0, k.x, k.z); const goes = P.anim === 'walk' || P.anim === 'run'; k.anim = goes || far > .2 ? 'walk' : 'idle'; k.face = far > .4 ? Math.atan2(q.x - x, q.z - z) : P.face;
  }
  function hugs(k, P, dt) { k.hand = P.hand = 0; if (k.anim === 'passenger') { k.anim = 'idle'; k.behind = null; } helmet(k, false); const q = ahead(P, .36); if (!clear(k.x, k.z, q.x, q.z) || pace(k, dt, q.x, q.z, 2.6)) { k.anim = P.warm ? 'hug' : 'wave'; k.close = true; } else k.anim = 'walk'; k.cell = cellAt(0, k.x, k.z); k.seg = null; k.off = false; k.face = P.face + PI; }
  function* brought(a) {
    let P = parentOf(a); if (a.hidden && (!P || P.stage !== 'come')) P = spawnParent(a, 'come'); if (!P) return; a.close = false; a.left = P.left; a.tied = true;
    yield dt => { if (P.dead || P.stage === 'off' || P.stage === 'stay') return true; if (P.hidden) return false; if (P.stage === 'come') stayBy(a, P, dt); else hugs(a, P, dt); return false; };
    a.tied = false; a.behind = null; helmet(a, false); a.hand = 0; if (a.anim === 'passenger') a.anim = 'idle';
  }
  function* collected(a) {
    release(a); a.say = 'home'; a.anim = chance(.4) ? 'cheer' : 'idle'; a.bag = true; let P = parentOf(a); if (!P || !['fetch', 'meet', 'home'].includes(P.stage)) P = spawnParent(a, 'fetch'); if (P.stage === 'fetch') yield rand(.2, 2.5);
    for (;;) {
      P = parentOf(a) || spawnParent(a, 'fetch');
      if (P.stage === 'fetch') {
        if (P.hidden || !P.here) { if (a.inside || !a.look4) { a.look4 = true; if (!(yield go(a, porch(a), a.hurry - .5))) { yield .5; continue; } } a.anim = pick(['idle', 'idle', 'jump', 'point']); yield .7; continue; } // waits in the yard
        const q = ahead(P, .36); if (!(yield go(a, { x: q.x, z: q.z, y: 0, cell: cellAt(0, q.x, q.z), rot: P.face + PI }, a.hurry - .3))) { yield .5; continue; } if (P.dead || !P.here || Math.hypot(P.x - a.x, P.z - a.z) > .8) { yield .2; continue; }
        if (P.stage === 'fetch') P.stage = 'meet';
      }
      a.tied = true; yield dt => { if (a.gone || P.dead) return true; if (P.stage === 'meet') hugs(a, P, dt); else stayBy(a, P, dt); return false; };
      a.tied = a.look4 = false; if (a.gone) return yield* away(a);
    }
  }
  function vanish(a) { // both are off the picture
    const k = a.kid; if (a.stage === 'home' && !k.dead) { k.hidden = k.gone = k.outside = true; k.bag = false; helmet(k, false); k.behind = null; k.hand = 0; k.anim = 'idle'; } a.hidden = a.dead = true; if (a.auto) a.auto.go = true;
  }
  const besideBike = b => { const l = [PI / 2, -PI / 2, PI, 0].map(q => ({ x: b.x + Math.sin(b.rot + q) * .55, z: b.z + Math.cos(b.rot + q) * .55 })).find(q => ground(q.x, q.z) && clear(q.x, q.z, b.x, b.z)); return l && { ...l, y: 0, cell: cellAt(0, l.x, l.z) }; };
  function* mount(a) { if (a.bike && !clear(a.x, a.z, a.bike.x, a.bike.z)) a.bike = null; if (a.bike) { const b = a.bike; a.anim = 'walk'; a.face = Math.atan2(b.x - a.x, b.z - a.z); yield dt => pace(a, dt, b.x, b.z, 2); a.cell = cellAt(0, a.x, a.z); a.face = a.rot = b.rot; a.bike = null; } a.wheels = true; helmet(a, true); a.anim = 'ride'; }
  function park(a) { if (!a.wheels) return; a.wheels = false; helmet(a, false); a.bike = { x: a.x, z: a.z, rot: a.rot }; const near = q => Math.min(1.2, ...agents.filter(o => o !== a && o !== a.kid && !o.hidden && !o.f).map(o => Math.hypot(o.x - q.x, o.z - q.z))), l = [PI / 2, -PI / 2, PI, 0].map(q => ahead(a, .55, a.rot + q)).filter(q => ground(q.x, q.z) && G.solid[cellAt(0, q.x, q.z)] !== 1); if (l.length) a.step = l.reduce((b, q) => near(q) > near(b) + .1 ? q : b); } // off the bicycle, not into somebody else
  function* appear(a) {
    const k = a.kid, both = a.stage === 'come'; yield a.delay;
    if (a.trip === 'car') {
      const x = kerb(); if (x === null) a.trip = 'foot';
      else { const v = a.auto = spawn('car', CAR_COLORS[k.id % 8], EAST, LANE.west, -PI / 2, v => family(v, a, x)); v.kerb = x; let n = 0; while (!v.parked && !v.gone && n++ < 60) yield .3; if (v.parked) { yield .5; put(a, x - .5, GZ + .5); a.face = a.rot = PI; } else { v.go = true; a.auto = null; a.trip = 'foot'; } }
    } else if (a.trip === 'bus' && both && stop() && (bus() || clock.slot < 0)) {
      let n = 0; while (!bus()?.open && n++ < 60) yield .3; const b = bus(); yield k.turnNo * (b ? Math.min(.35, 7 / Math.max(1, b.crowd)) : 0) + .1; put(a, clamp((b?.open ? b.x : stop() ? centre(stop()).x : 20) + (k.turnNo % 2 ? 1.6 : -.3), 1, GX - 1), NZ + .15); a.face = PI;
    }
    if (a.x === -2) put(a, a.left ? -1.5 : GX + 1.5, GZ + .5); if (a.trip === 'bike') yield* mount(a); a.rot = a.face = a.trip === 'car' || a.z > NZ ? PI : a.left ? PI / 2 : -PI / 2;
    a.hidden = false; if (both) { const s = Math.sin(a.rot), c = Math.cos(a.rot); put(k, a.x + (a.wheels ? 0 : c * .5), a.z - (a.wheels ? 0 : s * .5)); k.rot = k.face = a.rot; k.hidden = false; }
  }
  function* parent(a) {
    const k = a.kid, fast = () => a.wheels ? 4.6 : 2.7; a.say = a.stage; a.off = false; if (a.hidden) yield* appear(a); if (a.stage === 'stay') { if (feast.on && feast.step !== 'home') return yield* feast.job(a); a.stage = a.say = 'fetch'; a.here = true; }
    if (a.stage === 'come' || a.stage === 'fetch') {
      if (!a.here) { const g = feast.on && a.wheels && a.stage === 'come' && feast.rack(a) || waitSpot(a); if (g) yield go(a, g, fast()); park(a); if (a.step) { const q = a.step; a.step = null; yield dt => pace(a, dt, q.x, q.z, 2); a.cell = cellAt(0, a.x, a.z); } const d = gateOf(k), q0 = d ? Math.atan2(d.x - a.x, d.z - a.z) : 0; a.face = [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, PI].map(e => q0 + e).find(q => { const p = ahead(a, .36, q); return ground(p.x, p.z) && !(guests.length && inGuest(p.x, p.z)); }) ?? 0; a.here = true; }
      a.hand = 0; a.warm = chance(L.isF(k.c) ? .95 : .6); a.anim = 'idle';
      if (a.stage === 'come') a.stage = 'bye';
      else { while (a.stage === 'fetch' && !k.gone && !k.dead) { a.anim = k.say === 'home' && !k.hidden && !k.inside ? 'wave' : pick(['idle', 'idle', 'idle', 'point']); yield a.anim === 'wave' ? .5 : .8; } if (a.stage === 'fetch') a.stage = 'off'; }
    }
    if (a.stage === 'bye' || a.stage === 'meet') {
      k.close = false; for (let n = 0; n < 12 && !k.close && !k.dead; n++) { a.anim = 'idle'; yield .15; }
      if (!k.dead) { a.anim = a.warm ? 'hug' : 'wave'; if (chance(.4)) fx(a.stage === 'bye' ? pick(['❤️', '👋', '😘']) : pick(['❤️', '🤗', '😄']), a); yield 1.3; } a.stage = a.stage === 'bye' ? feast.on && feast.step !== 'home' ? 'stay' : 'off' : 'home'; a.say = a.stage; if (a.stage === 'stay') { a.here = false; return; } if (a.stage === 'off') { a.anim = 'wave'; yield 1.4; }
    }
    a.here = false; if (a.bike && Math.hypot(a.bike.x - a.x, a.bike.z - a.z) > 1) for (let n = 0; n < 2; n++) { const b = a.bike, c = besideBike(b); if (!c || (yield go(a, c, 2.7))) break; } /* it stands where they came in */ if (a.bike) yield* mount(a);
    if (a.stage === 'home' && a.trip === 'bus' && stop()) for (let i = 0; i < 40; i++) {
      const b = bus(); if (!b) { if (!clock.on || clock.slot > 5 && i > 8) break; a.anim = 'idle'; yield .5; continue; }
      const x = clamp(b.x + (k.turnNo % 2 ? 1.6 : -.3), 1, GX - 1); if (!(yield go(a, spot(ci(0, Math.floor(x), NZ - 1), { rot: 0 }), 2.9))) continue; let n = 0; while (bus() && !bus().open && n++ < 8) { a.anim = 'idle'; yield .4; } if (!bus()?.open || Math.abs(bus().x - x) > 2.4) continue;
      yield dt => { a.z += dt * 2; a.anim = 'walk'; a.face = 0; return a.z > NZ + .5; }; return vanish(a);
    }
    for (let i = 0; i < 6; i++) {
      const v = a.auto; if (v && !v.gone && v.parked) { if (!(yield go(a, { x: v.x - .5, z: GZ + .55, y: 0, cell: cellAt(0, v.x - .5, GZ), rot: 0 }, 2.7))) { yield .5; continue; } yield .4; return vanish(a); }
      if (!(yield go(a, spot(ci(0, a.left ? 0 : GX - 1, GZ)), fast()))) { yield .5; continue; } yield dt => { a.x += (a.left ? -1 : 1) * dt * fast(); a.face = a.left ? -PI / 2 : PI / 2; a.anim = a.wheels ? 'ride' : 'walk'; return a.x < -1.6 || a.x > GX + 1.6; }; break;
    }
    vanish(a);
  }
  function* leaveForever(a) { release(a); a.bag = true; a.anim = 'wave'; fx('👋', a); yield 1.2; a.left = a.x < GX / 2; yield go(a, spot(ci(0, a.left ? 0 : GX - 1, GZ)), 2.6); a.hidden = true; a.dead = true; for (;;) yield 60; }
  function* settle(a, c) {
    const g = seat(a, home(c), sitsAt(c)), F = L.isF(c); if (g) yield go(a, g); a.bag = false; a.say = 'morning';
    for (;;) { if (chance(F ? .6 : .25) && (yield* admire(a, F ? toys(a) : byMe(a, 9), a.pace, F ? 7 : 4))) { a.say = 'morning'; const g = seat(a, home(c), sitsAt(c)); if (g) yield go(a, g); } a.anim = pick(['sit', 'sit', 'sit', 'wave', F ? 'write' : 'nap']); if (a.anim === 'nap') fx('💤', a); yield rand(1.5, 3); }
  }

  /* ---------- lessons ---------- */
  // A child keeps the same desk all year. Without a desk they stand.
  function seat(a, r, prop) { const l = inRoom(r, prop).filter(p => !p.teacher); if (!l.length || a.n >= l.length) { const f = take(a, l); return f || standIn(r, { rot: PI }); } const k = held.get(l[a.n].key); if (k && k !== a && k.c === a.c && k.n >= l.length) { release(k); setJob(k, null); } /* sat on my chair while I was away */
    const spare = broke(l[a.n].thing) && a.c && l.find((p, i) => i >= a.c.kids.length && !broke(p.thing) && (!held.has(p.key) || held.get(p.key) === a)), p = spare || l[a.n]; release(a); held.set(p.key, a); return a.place = p; }
  const pupils = (c, r) => agents.filter(k => k.cls === c.id && k.listen && !k.hidden && (!r || !G.many || G.room[k.cell] === r.id)); // r: only those already in that room
  const near = (a, list) => { let b = null, d = 1e9; for (const o of list) if (o !== a) { const e = Math.hypot(o.x - a.x, o.z - a.z); if (e < d && o.f === a.f) { d = e; b = o; } } return b; };
  const special = (c, i) => { const p = c.plan[i]; return p?.k === 'lesson' && !visits.here(c, i) ? L.lessonRoom(c, i) : null; }; // a guest is received in the own room
  const swift = a => a.line ? a.line.v : a.hurry;
  function* lesson(a, c, p, i) {
    const S = p ? L.teacherById(p.t)?.subj : null, sp = special(c, i), r = sp || home(c); a.room = r?.id;
    if (r && !L.linked(r) && G.room[a.cell] !== r.id) { a.say = 'nodoor'; if (yield go(a, chance(.7) ? hang(a.f, houseAt(a.cell)) : porch(a), a.pace)) { a.anim = pick(['idle', 'point', 'jump']); if (chance(.3)) fx('🚪', a); yield rand(2, 4); } else yield 1; return; }
    a.say = S ? 'lesson' : 'alone'; a.subj = S;
    if (clock.slot >= 0 && a.early === undefined && !rooms.get(c.id) && (chance(.25) || G.deeds.some(o => inOwn(a, o) && fresh(a)(o)))) { const own = o => inOwn(a, o) && fresh(a)(o); yield* admire(a, G.deeds.some(own) ? own : byMe(a, 7), a.hurry, 2.5); a.say = S ? 'lesson' : 'alone'; } // on the way to the desk
    if (sp?.type === 'gym') return yield* gym(a, sp);
    const F = L.isF(c), half = F && halfOf(c, i, S), g = seat(a, r, F ? half ? 'ring' : sitsAt(c) : sp ? SUBJ[S]?.prop || 'chair' : sitsAt(c)); yield a.line ? a.line.at : rand(0, F ? .7 : 1.2); if (!g || !(yield go(a, g, G.room[a.cell] === r.id ? a.pace : swift(a)))) { yield 1; return; }
    a.bag = false; const sits = !!a.place, stand = sits ? 'sit' : 'idle', busy = F ? half ? 'sit' : g.anim || 'write' : S ? WORK_ANIM[S] || 'write' : 'sit'; let pee = clock.slot > 0 ? rand(4, 160) : 99;
    const back = () => go(a, g, a.pace);
    for (;;) {
      if (F && halfOf(c, i, S) !== half) return void (a.listen = false); // from the rug to the tables
      if (half === 'up') a.floor = false; if (sits) a.face = g.rot ?? a.face; a.gaze = 0; a.listen = true; const q = a.cue, at = a.heed; a.cue = a.heed = null;
      if (q === 'turn' && sits && at) { aside(a, g, at); a.anim = 'sit'; yield rand(1.4, 2.2); continue; }
      if (q === 'raise') { a.anim = 'raise'; yield rand(1.6, 2.4); continue; }
      if (q === 'clap') { yield rand(0, .25); a.anim = 'clap'; yield rand(2.2, 3); continue; }
      if (q === 'yes') { a.anim = a.floor ? 'cheer' : 'jump'; fx(chance(.75) ? '💡' : '🙈', a); a.mood = Math.min(100, a.mood + 4); yield 1.1; continue; }
      if (q === 'cheer') { yield rand(0, .3); a.anim = 'cheer'; yield 1.3; continue; }
      if (q === 'straight') { a.anim = sits ? 'straight' : 'idle'; if (chance(.2)) fx('😳', a); yield rand(3, 4.5); continue; }
      if (q === 'laugh') { yield rand(.1, .5); if (sits && at) aside(a, g, at); a.anim = 'sway'; if (chance(.4)) fx('😄', a); yield 1.2; continue; }
      if (q === 'wake') { a.anim = 'jump'; a.say = 'lesson'; fx('😳', a); yield .9; a.anim = stand; yield 1; continue; }
      if (q === 'quiet') { a.anim = stand; yield rand(1, 2); continue; }
      if (q === 'board') { // called to the board, everyone watches
const b = inRoom(r, 'board')[1], k = rooms.get(c.id); if (b) {
          a.listen = false; if (yield go(a, { ...b, key: 'b' + a.id })) {
            const B = chalk.get(r.id), ask = B?.subj && !solved(B) && B.done === steps(textOf(B)), good = chance(.7), all = what => pupils(c).forEach(o => cue(o, what));
            if (!ask) { a.anim = 'point'; yield rand(1.5, 2.4); } else { if (!good) { yield* answer(a, r, B, 'wrong', b.rot); a.face = b.rot + PI; a.anim = 'idle'; fx('🙃', a); all('laugh'); yield 1.1; a.face = b.rot; a.anim = 'wash'; yield .5; B.ans = null; B.apart = 0; yield .3; } yield* answer(a, r, B, 'right', b.rot); }
            a.face = b.rot + PI; a.anim = 'bow'; yield 1; a.anim = 'jump'; fx('⭐', a); a.mood = Math.min(100, a.mood + 6); all('cheer'); yield 1.1;
          } yield back(); if (k) k.guest = null;
        } continue;
      }
      const T = rooms.get(c.id)?.t;
      if (!T) { // nobody at the board: a small feast of disobedience
        if (F && !S && chance(.6)) { a.listen = false; if (yield* admire(a, toys(a), a.pace, 9)) return; yield* back2(a, g); continue; }
        const b = !S && !sp && clock.slot >= 0 && inRoom(r, 'board')[0], old = b && chalk.get(r.id);
        if (b && !(old?.face && old.cls === c.id && old.slot === clock.slot) && chance(.3) && !agents.some(o => o.artist === r.id)) { // and somebody draws
          a.listen = false; a.artist = r.id; if (yield go(a, { ...b, key: 'b' + a.id }, 3)) { yield* clean(a, r, b.rot); const F = sheet(c, clock.slot, { face: silly(c.id, L.s.day, clock.slot) }); chalk.set(r.id, F); writes(a, b.rot); yield* draw(r, F, 'part', 3); a.face = b.rot + PI; a.anim = 'cheer'; fx('🤪', a); pupils(c).forEach(o => cue(o, 'laugh')); yield 1; } a.artist = 0; yield back(); continue;
        }
        a.anim = pick([stand, stand, 'jump', 'cheer', 'nap', F ? 'clap' : 'plane', 'sway', 'wave']); if (a.anim === 'plane') yield* plane(a, c); else { if (a.anim === 'nap') fx('💤', a); yield rand(1, 2.6); }
        if (!S && chance(.12)) { const m = standIn(r); if (m && (yield go(a, m, 3.4))) { a.anim = 'jump'; yield 1.2; } yield back(); }
        continue;
      }
      if ((pee -= 2.5) < 0) { pee = 200; if (G.many && L.ready('wc') && !wcTime(a)) { pee = 9; continue; } if (L.ready('wc') && !wcFull(a) && !agents.some(o => (o.say === 'wc' || o.say === 'hands') && o.cls === c.id)) { a.anim = 'raise'; fx('🚽', a); yield 1.4; a.listen = false; yield* toilet(a); a.say = 'lesson'; a.listen = false; take(a, [g].filter(e => e.key)); yield back(); continue; } if (L.s.day > 1 && L.unlocked('wc') && !L.ready('wc')) { a.anim = 'raise'; fx('🚽', a); yield 2; continue; } }
      if (half === 'up') { a.anim = pick(['jump', 'star', 'star', 'sway', 'clap', 'cheer']); yield rand(1.2, 2.2); continue; } // gymnastics round the rug
      const d = rnd(), tired = (100 - a.mood) / 700 + clock.slot * .006;
      if (sits && !sp && d < tired) { a.anim = 'nap'; a.say = 'nap'; fx('💤', a); for (let n = 0; n < 5 && !a.cue; n++) { yield 1.6; if (chance(.4)) fx('💤', a); } a.say = 'lesson'; continue; }
      if (sits && !sp && !F && d < tired + .014) { yield* plane(a, c); continue; }
      if (sits && !sp && chance(.34) && pupils(c).filter(o => o !== a && o.gaze).length < (pupils(c).length > 7 ? 4 : 2)) { // a word with the neighbour, or a look at the window
        const o = near(a, pupils(c).filter(o => o.place && Math.abs(o.z - a.z) < 2.3 && Math.abs(o.x - a.x) < 2.6)), i = chance(.4) && inside(r); a.anim = 'sit';
        if (i) aside(a, g, i); else if (o) { aside(a, g, o); cue(o, 'turn', a); } if (i || o) { yield rand(1.8, 3.2); if (o && !i && chance(.4) && a.cue === null) { a.anim = 'sway'; fx(pick(['😄', '🤭']), a); yield 1; } continue; }
      }
      if (sits && chance(.05)) { a.anim = 'raise'; yield rand(1.4, 2.2); continue; }
      a.anim = half ? pick(['sit', 'sit', 'sit', 'sit', 'sway', 'clap']) : !sits && (F || busy === 'write') ? 'idle' : busy === 'write' && d > .6 ? stand : busy; yield busy === 'jump' ? rand(1, 1.6) : rand(2, 4);
    }
  }
  /* The smallest: half a lesson in a ring on the rug, then drawing and building at the low tables; sport stays round the rug, on their feet.
     Gives 'ring', 'up' or '' (tables). Without a teacher they are at the tables, without a rug too. */
  const halfOf = (c, i, S) => !S || !inRoom(home(c), 'ring').length ? '' : share(i) < .5 ? 'ring' : S === 'sport' ? 'up' : '';
  function* back2(a, g) { if (g.key && !a.place) take(a, [g]); yield go(a, g, a.pace); }
  // Turns on the chair towards something, never so far that the legs go through the back of it.
  function aside(a, g, o) { const q = turn(Math.atan2(o.x - a.x, o.z - a.z) - g.rot), s = q < 0 ? -1 : 1; a.face = g.rot + s * Math.min(1.7, Math.abs(q)); a.gaze = s * clamp(Math.abs(q) - 1.2, .25, .9); }
  const inside = r => { const l = L.s.wall.filter(w => w.t === 'window' && w.f === r.f && L.roomAt(w.f, w.x, w.z) === r); return l.length ? centre(pick(l)) : null; }; // a window of the room
  function* plane(a, c) { a.anim = 'plane'; a.say = 'plane'; yield 1.5; pupils(c).forEach(o => { if (o !== a && chance(.4)) cue(o, 'laugh', a); }); yield 1.7; litter(a, 'paper', .5, false, standIn(G.info.get(G.room[a.cell])?.r)); a.anim = 'sit'; yield .6; a.say = 'lesson'; }
  /* The gym lesson: a ball goes round a ring of five, two take turns at the hoop, the mats are for somersaults, the rest run laps.
     a.ball: 1 in the hands, { x, y, z } in the air (y above the floor of a). A team has places and one ball, held by `has` or on its way to `to`. */
  const teams = new Map(), RING = [0, 2, 3, 1, 4]; // places in the ring, in the order they fill up: first those whose faces we see
  const team = (r, kind) => { const k = r.id + kind; return teams.get(k) || teams.set(k, { at: [], has: null, to: null }).get(k); };
  function leaveTeam(a) { a.ball = 0; const T = a.team; if (!T) return; a.team = null; a.ready = false; T.at = T.at.map(o => o === a ? null : o); if (T.has === a) T.has = null; if (T.to === a) T.to = null; }
  function standAt(r, x, z, rot) { const cell = cellAt(r.f, x, z); return G.room[cell] === r.id && !G.solid[cell] ? { x, z, y: r.f * FH, cell, rot } : null; }
  function* fly(a, p, q, high, s) { let t = 0; yield dt => { const k = Math.min(1, (t += dt) / s); a.ball = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k + high * 4 * k * (1 - k), z: p.z + (q.z - p.z) * k }; return k >= 1; }; }
  const facing = (a, o) => Math.atan2(o.x - a.x, o.z - a.z), chestOf = (a, d) => ({ x: a.x + Math.sin(a.face) * d, y: a.size * .55, z: a.z + Math.cos(a.face) * d });
  function join(a, T, spots) { const i = spots.findIndex((p, i) => p && !T.at[i]); if (i < 0) return null; leaveTeam(a); T.at[i] = a; a.team = T; return spots[i]; }
  function grab(a, T) { const o = T.has; if (!o && !T.to || o && o.team !== T) { T.has = a; a.ball = 1; } return T.has === a; }
  function* passes(a, r) {
    const T = team(r, 'ring'), R = Math.min(1.15, r.w / 2 - 1.3, r.h / 2 - 1.4), x = r.x + r.w / 2, z = r.z + r.h / 2 + .55; if (R < .6) return false;
    const g = join(a, T, RING.map(i => { const q = PI + i / 5 * PI * 2 + .15; return standAt(r, x + Math.sin(q) * R, z + Math.cos(q) * R, q + PI); })); if (!g || !(yield go(a, g, 2.9))) { leaveTeam(a); return !!g; }
    a.ready = true; let t = rand(14, 24), last = null;
    while ((t -= .2) > 0 || T.has === a || T.to === a) {
      if (T.to === a) { a.face = facing(a, T.has || { x, z }); a.anim = 'catch'; yield .12; continue; }
      if (!grab(a, T)) { a.face = facing(a, T.to || T.has || { x, z }); a.anim = 'ready'; yield .2; continue; }
      const l = T.at.filter(o => o && o !== a && o.ready), o = l.length ? pick(l.length > 1 ? l.filter(k => k !== last) : l) : null;
      if (!o) { a.anim = 'bounce'; a.face = g.rot; yield .8; if (t < -4) break; continue; }
      a.anim = chance(.25) ? 'bounce' : 'hold'; a.face = facing(a, o); yield a.anim === 'bounce' ? 1.3 : rand(.3, .7); if (o.team !== T) continue;
      T.to = o; o.anim = 'catch'; o.face = facing(o, a); a.anim = 'pass'; yield .25; yield* fly(a, chestOf(a, .4), chestOf(o, .3), .28, .55); a.ball = 0; T.has = T.to = null; last = o;
      if (o.team === T && o.ready) { T.has = o; o.ball = 1; o.anim = 'hold'; } yield .35; if (chance(.2)) { a.anim = pick(['cheer', 'star']); yield .8; }
    }
    leaveTeam(a); return true;
  }
  function* shoots(a, r, H) { // the ball falls through the net and rolls to the other one
    const T = team(r, 'hoop'), g = join(a, T, [[-1.1, 1.15], [1.1, 1.2], [0, 1.6]].map(([x, z]) => { const p = at(H, x, z); return standAt(r, p.x, p.z, facing(p, at(H, 0, .1))); }).filter(Boolean).slice(0, 2)); if (!g || !(yield go(a, g, 2.9))) { leaveTeam(a); return !!g; }
    const c = at(H, 0, -.04), rim = { x: c.x, y: 1.36, z: c.z }, net = { ...rim, y: .14 }; a.ready = true; let t = rand(13, 20);
    while ((t -= .25) > 0 || T.has === a || T.to === a) {
      a.face = g.rot; if (T.to === a) { a.anim = 'catch'; yield .12; continue; }
      if (!grab(a, T)) { a.face = T.has?.anim === 'shoot' ? g.rot : facing(a, T.has || c); a.anim = 'ready'; yield .25; continue; }
      if (t < -8) break; a.anim = 'bounce'; yield rand(.8, 1.7); a.anim = 'shoot'; yield .45; const hit = chance(.6), side = chance(.5) ? .3 : -.3;
      yield* fly(a, { x: a.x, y: a.size * 1.35, z: a.z }, hit ? rim : { ...rim, x: rim.x + side, y: 1.5 }, .5, .7);
      const o = T.at.find(o => o && o !== a && o.ready) || a; T.to = o; a.anim = hit ? 'cheer' : 'idle'; fx(hit ? '🏀' : '🙈', a); if (o !== a) { o.anim = hit && chance(.5) ? 'cheer' : 'ready'; }
      const from = hit ? net : { ...net, x: rim.x + side * 2 }; yield* fly(a, hit ? rim : { ...rim, x: rim.x + side, y: 1.5 }, from, hit ? 0 : .12, .38); a.anim = o === a ? 'catch' : a.anim; yield* fly(a, from, chestOf(o, .3), .3, .5); a.ball = 0; T.has = T.to = null; if (o.team === T) { T.has = o; o.ball = 1; } yield .4;
    }
    leaveTeam(a); return true;
  }
  function* tumbles(a) { if (!(yield go(a, a.place, 3))) return release(a); a.y += .1; a.face = rand(-.35, .35); for (let n = pick([1, 2, 2, 3]); n--;) { a.anim = 'idle'; yield rand(.2, .5); a.anim = 'roll'; yield 2.6; } a.anim = 'star'; a.face = 0; yield rand(2.5, 4); release(a); }
  function* gym(a, r) {
    a.bag = false; yield a.line ? a.line.at : rand(0, 1); if (!(yield go(a, standIn(r), swift(a)))) { yield 1; return; }
    let list, free, ring, was = '', first = true;
    const look = () => { const I = G.info.get(a.room); if (!I) return false; r = I.r; list = I.free; free = new Set(list); ring = [[r.x + .7, r.z + 1.7], [r.x + r.w - .7, r.z + 1.7], [r.x + r.w - .7, r.z + r.h - .6], [r.x + .7, r.z + r.h - .6]]; return true; };
    let k = Math.floor(rnd() * 4);
    for (;;) {
      if (!look()) return; a.listen = true; a.cue = null; const mats = inRoom(r, 'mat'), hoop = inRoom(r, 'hoop')[0]?.o, ways = [['pass', 5], ['pass', 3], ['shoot', 4], ['mat', 3], ['run', 2], ['star', .6]].filter(w => w[0] !== was); let q = rnd() * ways.reduce((s, w) => s + w[1], 0), way = ways.find(w => (q -= w[1]) < 0)[0];
      if (first) { way = ['pass', 'shoot', 'pass', 'mat', 'pass', 'shoot', 'pass', 'run'][a.n % 8]; first = false; } was = way;
      if (way === 'pass') { a.listen = false; if (yield* passes(a, r)) continue; }
      if (way === 'shoot' && hoop) { a.listen = false; if (yield* shoots(a, r, hoop)) continue; }
      if (way === 'mat' && mats.length && take(a, shuffle(mats))) { a.listen = false; yield* tumbles(a); continue; }
      a.listen = true; if (list.length > 6 && way !== 'star') { let t = rand(6, 10), hold = 0; const v = rand(2.8, 3.6); yield dt => { const [x, z] = ring[k]; if (!roam(a, dt, free, x + a.lx, z + a.lz, v)) hold += dt; if (hold > .3 || Math.hypot(x + a.lx - a.x, z + a.lz - a.z) < .3) { k = (k + 1) % 4; hold = 0; } return (t -= dt) < 0; }; if (chance(.3)) { a.anim = 'idle'; a.face = rand(-.6, .6); fx('😮‍💨', a); yield 1.2; } }
      else { const p = standIn(r); if (p) yield go(a, p, 2.8); a.face = rand(-.4, .4); a.anim = 'star'; yield rand(2.5, 4); }
    }
  }
  function* coach(a, r, icons) { // along the wall with the hoop, the whistle in the mouth and the class in view
    const I = G.info.get(r.id), all = I?.free || [], z0 = Math.min(...all.map(c => cxyz(c).z)), flat = new Set(inRoom(r, 'mat').map(p => p.cell)), l = all.filter(c => cxyz(c).z <= z0 + 1 && !flat.has(c)), p = l.length ? roomy(l) : standIn(r); if (!p || !(yield go(a, { ...p, key: 0 }, 1.9))) { yield 1; return; }
    for (let n = 0; n < 3; n++) { const o = pick(agents.filter(o => o.kind === 'kid' && o.room === r.id && G.room[o.cell] === r.id)); a.face = o ? clamp(turn(facing(a, o)), -1.2, 1.2) : 0; a.anim = pick(['point', 'cheer', 'teach', 'teach', 'star']); if (chance(.5)) fx(pick(icons), a); yield rand(1.8, 3); }
  }
  // One teacher in a room: the next one waits in the corridor beside the door until the other is out.
  const taken = (r, a) => agents.some(o => o !== a && o.kind === 'teacher' && !o.hidden && (G.room[o.cell] === r.id || o.wait?.goal && G.room[o.wait.goal.cell] === r.id));
  function besideDoor(r) {
    const l = G.info.get(r.id)?.doors || [], d = l.find(d => !G.room[ci(r.f, d.x + d.dx, d.z + d.dz)]) || l[0]; if (!d) return hang(r.f, houseOf(r)); const x = d.x + d.dx, z = d.z + d.dz, free = [[d.dz, d.dx], [-d.dz, -d.dx], [d.dx, d.dz]].map(([p, q]) => [x + p, z + q]).filter(([p, q]) => L.isFloor(r.f, p, q) && !G.room[ci(r.f, p, q)] && !G.solid[ci(r.f, p, q)]);
    return spot(ci(r.f, ...(free[0] || [x, z])), { rot: Math.atan2(-d.dx, -d.dz) });
  }
  function* teach(a, c, i) {
    const S = a.ref.subj, sp = special(c, i), r = sp || home(c); a.say = 'teach'; a.subj = S; a.room = r?.id; a.bag = false; release(a); if (!r) return yield* idle(a);
    const F = !sp && L.isF(c), rugOf = () => F && inRoom(r, 'ring').find(p => p.teacher) || null, rug = rugOf(), main = sp ? inRoom(sp, 'piano')[0] || standIn(sp, { rot: 0 }) : inRoom(r, 'board')[0] || rug || standIn(r, { rot: 0 }), icons = SUBJ[S]?.fx || ['✏️'], play = main.o?.t === 'piano', wall = inRoom(r, 'board').length > 0, front = wall ? inRoom(r, 'board')[0].rot + PI : main?.rot || 0, look = front + PI, atBoard = wall ? { ...inRoom(r, 'board')[0], key: 't' + a.id } : null;
    if (!L.linked(r) && G.room[a.cell] !== r.id) { a.say = 'nodoor'; if (yield go(a, hang(a.f, houseAt(a.cell)), 2)) { a.anim = 'idle'; if (chance(.3)) fx('🚪', a); yield rand(2, 4); } else yield 1; return; }
    if (G.many && houseOf(r) !== houseAt(a.cell)) { a.say = 'lead'; if (!(yield go(a, besideDoor(r), swift(a)))) { yield .5; return; } a.say = 'teach'; } // from another house: to the door first, somebody may still be in
    if (taken(r, a)) { a.say = 'wait'; if (!(yield go(a, besideDoor(r), 3.8))) yield .5; while (taken(r, a)) { a.anim = 'idle'; yield .25; } a.say = 'teach'; }
    { const V = visits.on(c, i); if (V) return yield* visits.host(a, V); }
    if (!(yield go(a, { ...main, key: 't' + a.id }, a.line ? a.line.v : clock.slot >= 0 || a.far ? 3.8 : 2.3))) { yield 1; return; }
    if (clock.slot < 0) for (;;) { a.anim = pick(['wave', 'idle', 'idle']); a.face = front; yield rand(2, 4); }
    const k = { t: a, guest: null, room: r.id }; rooms.set(c.id, k); a.anim = 'wave'; a.face = front; fx('👋', a); pupils(c, r).forEach(o => cue(o, 'quiet')); yield .8;
    for (;;) {
      const bd = inRoom(r, 'board')[0]; if (bd?.x !== atBoard?.x || bd?.z !== atBoard?.z || rugOf()?.x !== rug?.x || rugOf()?.z !== rug?.z) return; // the board or the rug was moved: begin again
      if (wall) {
        let B = chalk.get(r.id); if (!B || B.cls !== c.id || B.slot !== i || B.subj !== S || B.wipe) { if (!(yield go(a, atBoard))) { yield 1; continue; } yield* clean(a, r, look); chalk.set(r.id, B = newBoard(c, S, i)); }
        if (B.done < due(B, i)) { if (!(yield go(a, atBoard))) { yield 1; continue; } writes(a, look); if (yield* draw(r, B, 'part', 1.8)) { B.done++; B.part = 0; } a.face = front; a.anim = 'teach'; if (chance(.5)) fx(pick(icons), a); yield 1; continue; }
        if (B.done === steps(textOf(B)) && !solved(B) && !k.guest && (!F || share(i) > .5)) {
          const o = pick(pupils(c, r).filter(o => o.place && o.wait?.t !== undefined)); if (share(i) > .8 || !o) { if (share(i) > .8 && (yield go(a, atBoard))) { yield* answer(a, r, B, 'right', look); a.face = front; } }
          else if (chance(.7)) { a.face = front; a.anim = 'point'; k.guest = o; cue(o, 'board'); for (let n = 0; n < 12 && k.guest; n++) yield 1; k.guest = null; continue; }
        }
      }
      if (F) { const h = rug && halfOf(c, i, S); yield* h ? samling(a, c, rug, icons, h === 'up') : among(a, c, r, icons); continue; }
      const kids = pupils(c, r), d = rnd(), bad = kids.find(o => (o.say === 'nap' || o.say === 'plane') && o.wait?.t !== undefined);
      if (bad && chance(.6)) { // walks over, quietly, and then
        const n = freeBeside(bad); a.anim = 'idle'; a.face = front; yield .5; if (n && (yield go(a, n, 1.7))) { a.face = Math.atan2(bad.x - a.x, bad.z - a.z); a.anim = 'point'; fx('❗', a); cue(bad, 'wake'); yield 1.5; const w = near(bad, kids); if (w) cue(w, 'laugh'); } yield go(a, { ...main, key: 't' + a.id }); continue;
      }
      if (play) { a.anim = 'play_piano'; for (let n = 0; n < 4; n++) { yield rand(1.4, 2); fx(pick(icons), n % 2 ? a : pick(kids) || a); } if (chance(.4)) kids.forEach(o => cue(o, 'cheer')); continue; }
      if (sp?.type === 'gym') { yield* coach(a, sp, icons); continue; }
      if (sp) { // workshop: walks between the children
        const o = pick(kids), n = o ? freeBeside(o) : standIn(sp); if (n && (yield go(a, { ...n, key: 0 }, 1.9))) { const w = o || a; a.face = o && o !== a ? Math.atan2(w.x - a.x, w.z - a.z) : 0; a.anim = pick(['point', 'cheer', 'teach']); fx(pick(icons), a); yield rand(1.6, 3); if (o && chance(.4)) cue(o, 'yes'); } else yield 1; continue;
      }
      if (d < .4) { a.face = front; a.anim = 'teach'; if (chance(.6)) fx(pick(icons), a); yield rand(2.4, 4); if (chance(.4)) { a.anim = 'point'; yield rand(1, 1.6); } }
      else if (d < .72 && kids.length) { // a question: hands go up like rockets
        a.face = front; a.anim = 'teach'; fx('❓', a); yield 1.2; const up = shuffle(kids).slice(0, 1 + Math.floor(rnd() * Math.min(5, kids.length))); up.forEach(o => cue(o, 'raise')); yield 1.3;
        const o = up[0]; a.anim = 'point'; a.face = Math.atan2(o.x - a.x, o.z - a.z); yield .6; if (o.listen) cue(o, 'yes'); yield 1;
      } else if (d < .86 && kids.length > 1 && !k.guest) { const o = pick(kids); if (o.place && o.wait?.t !== undefined && wall && textOf(chalk.get(r.id) || newBoard(c, S, i)).right === null) { a.face = front; a.anim = 'point'; k.guest = o; cue(o, 'board'); for (let n = 0; n < 14 && k.guest; n++) yield 1; k.guest = null; } else yield .5; }
      else if (d < .93) { const o = pick(kids), n = o && freeBeside(o); if (n && (yield go(a, n, 1.5))) { a.anim = 'idle'; a.face = Math.atan2(o.x - a.x, o.z - a.z); yield 1.5; if (chance(.5)) fx('👍', a); } yield go(a, { ...main, key: 't' + a.id }); }
      else { const t = inRoom(r, 'tdesk')[0]; if (t && (yield go(a, t))) { a.anim = 'sit'; fx('☕', a); yield rand(2.5, 4); } yield go(a, { ...main, key: 't' + a.id }); }
    }
  }
  // The morning circle: the teacher sits on the rug too. A question, clapping, a song, a story.
  function* samling(a, c, rug, icons, up) {
    if (Math.hypot(a.x - rug.x, a.z - rug.z) > .05 && !(yield go(a, { ...rug, key: 't' + a.id }, 1.9))) { yield 1; return; }
    if (up) { a.floor = false; a.face = rug.rot; a.anim = pick(['star', 'star', 'jump', 'clap', 'sway']); if (chance(.3)) fx(pick(icons), a); yield rand(1.6, 2.6); return; } // gymnastics, all on their feet
    const kids = pupils(c, home(c)).filter(o => o.floor), all = what => kids.forEach(o => cue(o, what)), d = rnd(); a.face = rug.rot; if (!kids.length) { a.anim = 'wave'; yield 1; return; }
    if (d < .4) { a.anim = 'teach'; fx('❓', a); yield 1.2; const up = shuffle(kids).slice(0, 2 + Math.floor(rnd() * 4)), o = up[0]; up.forEach(o => cue(o, 'raise')); yield 1.3; a.anim = 'point'; a.face = rug.rot + clamp(turn(facing(a, o) - rug.rot), -.9, .9); yield .6; if (o.listen) cue(o, 'yes'); yield 1.1; if (chance(.5)) { a.anim = 'clap'; all('clap'); yield 2; } }
    else if (d < .65) { a.anim = 'clap'; all('clap'); fx(pick(['👏', '🎵']), a); yield 3; }
    else if (d < .8) { a.anim = 'sway'; all('laugh'); fx('🎵', a); yield 2; }
    else { a.anim = 'teach'; all('quiet'); fx(pick(icons), a); yield rand(2.4, 3.6); if (chance(.6)) { all('laugh'); a.anim = 'sway'; yield 1.2; } }
  }
  // The second half: from child to child between the tables.
  function* among(a, c, r, icons) {
    const o = pick(pupils(c, r)), n = o ? freeBeside(o) : standIn(r); if (!n || !(yield go(a, { ...n, key: 0 }, 1.8))) { yield 1; return; }
    if (o) a.face = facing(a, o); a.anim = pick(['idle', 'point', 'teach', 'clap']); fx(pick([...icons, '👍', '🖍️']), a); yield rand(1.8, 3); if (o && chance(.45)) cue(o, 'yes');
  }
  function freeBeside(o) { const p = cxyz(cellAt(o.f, o.x, o.z)), r = G.room[ci(p.f, p.x, p.z)]; for (const [dx, dz] of AROUND) { const x = p.x + dx, z = p.z + dz; if (x < 0 || z < 0 || x >= GX || z >= NZ) continue; const n = ci(p.f, x, z); if (r && G.room[n] === r && !G.solid[n]) return spot(n); } return null; }

  /* ---------- the blackboard: room id -> what is on it, see chalk.js ---------- */
  const share = i => clamp((clock.min - FIRST) / 60 - i, 0, 1), textOf = B => texts(B.subj, B.grade)[B.n], sheet = (c, i, more) => ({ cls: c.id, slot: i, subj: null, grade: c.grade, n: 0, done: 0, part: 0, ans: null, apart: 0, face: 0, wipe: 0, ...more });
  function newBoard(c, S, i) { const same = c.plan.map(p => p?.k === 'lesson' && L.teacherById(p.t)?.subj === S); return sheet(c, i, { subj: S, n: choose(S, c.grade, c.id, L.s.day, same.slice(0, i).filter(Boolean).length, Math.max(1, same.filter(Boolean).length)) }); }
  const due = (B, i) => B.grade === 0 ? steps(textOf(B)) : Math.min(steps(textOf(B)), 1 + Math.floor(share(i) / .2)), solved = B => textOf(B).right === null || B.ans === 'right' && B.apart >= 1;
  function* draw(r, B, key, seconds) { while (B[key] < 1) { if (chalk.get(r.id) !== B) return false; B[key] = Math.min(1, B[key] + .1 / seconds); yield .1; } return true; }
  function* clean(a, r, look) { const B = chalk.get(r.id); if (!B) return; a.face = look; a.anim = 'wash'; if (yield* draw(r, B, 'wipe', .7)) chalk.delete(r.id); }
  const writes = (a, look) => { a.face = look + 1.95; a.anim = 'chalk'; }; // half turned to the class
  function* answer(a, r, B, what, look) { writes(a, look); if (B.ans !== what) { B.ans = what; B.apart = 0; } yield* draw(r, B, 'apart', 1.1); }
  function resumeBoards() { // loaded in the middle of the day: as much as would be there by now
    for (const c of L.s.classes) { const r = home(c); if (r && inRoom(r, 'board').length) for (let i = Math.min(5, clock.slot); i >= 0; i--) {
      const p = c.plan[i], S = p?.k === 'lesson' && !special(c, i) && L.teacherById(p.t)?.subj; if (S) { const B = newBoard(c, S, i); B.done = due(B, i); if (textOf(B).right !== null && share(i) > .75) { B.ans = 'right'; B.apart = 1; } chalk.set(r.id, B); break; }
      if (!p && share(i) > .4) { chalk.set(r.id, sheet(c, i, { face: silly(c.id, L.s.day, i), part: 1 })); break; }
    } }
  }

  /* ---------- lunch, toilet, rest ---------- */
  // One place, many who want it: they stand calmly in line; the first one gets what is free. True: a.place is theirs. most: seconds of patience
  function* lineUp(a, free, line, most = 1e9) {
    for (let t = 0; t < most; t += .2) {
      const i = a.place ? a.place.i : line.length; if (line.slice(0, i).every(p => held.get(p.key)?.say !== a.say) && take(a, free())) return true;
      const n = line.findIndex(p => !held.has(p.key)); if (n >= 0 && n < i && take(a, [line[n]]) && (yield go(a, a.place, 2.4))) continue; a.anim = 'idle'; yield .2;
    }
    release(a); return false;
  }
  /* Where they wait for a toilet: always outside, along the wall beside the door, clear of every door; where that wall is too short, on along the walls of
     the same corridor (or of the room the door leads to), one place a cell in the narrow parts; in the last resort in the yard at the entrance. Never inside. */
  function wcLine(r) {
    const key = r.id + 'wc'; if (G.lines.has(key)) return G.lines.get(key); const D = G.info.get(r.id)?.doors[0], line = [], f = r.f, l = [], used = new Set(); if (!D) return line;
    const fronts = new Set(); for (const i of G.info.values()) for (const d of i.doors) { fronts.add(ci(i.r.f, d.x, d.z)); fronts.add(ci(i.r.f, d.x + d.dx, d.z + d.dz)); } for (const d of L.s.doors) { fronts.add(ci(0, d.x, d.z)); fronts.add(ci(0, d.x + d.dx, d.z + d.dz)); }
    const X0 = D.x + D.dx, Z0 = D.z + D.dz, c0 = ci(f, X0, Z0), id = G.room[c0], own = (x, z) => x >= 0 && z >= 0 && x < GX && z < NZ && L.isFloor(f, x, z) && G.room[ci(f, x, z)] === id, W = id && waysOf(G.info.get(id).r), put = (c, x, z, rot) => { if (W && !W.free(x, z)) return; used.add(c); line.push({ x, z, cell: c, rot, f }); };
    for (let n = 1; n < 6; n++) for (const s of [1, -1]) {
      const x = X0 + D.dz * s * n, z = Z0 + D.dx * s * n, c = ci(f, x, z); if (l[s + 1] === 0 || !own(x, z) || G.solid[c] || fronts.has(c)) { l[s + 1] = 0; continue; }
      for (const k of [-.25, .25]) put(c, x + .5 - D.dx * .2 + D.dz * s * k, z + .5 - D.dz * .2 + D.dx * s * k, Math.atan2(D.dx, D.dz));
    }
    if (line.length < 6) { // on along the walls, the nearest first
      const q = [c0], got = new Set(q); for (let i = 0; i < q.length && i < 90 && line.length < 10; i++) { const c = q[i], p = cxyz(c); for (const [dx, dz] of NEAR) { const x = p.x + dx, z = p.z + dz, n = ci(f, x, z); if (!own(x, z) || got.has(n) || G.solid[n]) continue; got.add(n); q.push(n); }
        const w = NEAR.find(([a, b]) => !own(p.x + a, p.z + b)); if (w && !used.has(c) && !fronts.has(c)) put(c, p.x + .5 + w[0] * .25, p.z + .5 + w[1] * .25, Math.atan2(-w[0], -w[1])); }
    }
    if (!line.length) { const a = { x: X0, z: Z0, cell: c0 }, l = G.many ? nearBy(a) : G.loiter || []; for (const c of l.slice(0, 8)) { const p = cxyz(c); line.push({ x: p.x + .5, z: p.z + .5, cell: c, rot: PI, f: 0 }); } }
    const out = line.map((p, i) => ({ ...p, y: p.f * FH, i, key: 'line' + key + ':' + i, thing: { id: 'line' + r.id } })); G.lines.set(key, out); return out;
  }
  const queued = r => wcLine(r).reduce((n, p) => n + held.has(p.key), 0), wcFull = a => { const r = toilets(a)[0]; return !r || queued(r) > inRoom(r, 'toilet').length + 2; }; // a long line: later
  /* A cloud stands over every toilet in use: there before the child is, gone when the child is well away. Nothing is done there: the child only stands.
     covered: toilet id -> { id, x, z, y, f, rot, k } with k 0..1, how far it has grown. a.loo: the cloud of this child; a.veil: near it or in it, no jumps or looks; a.covered: stands in it, is not drawn. */
  const GROW = .33, cloudAt = p => ({ id: p.thing.id, key: p.key, ...centre(p.thing), y: p.f * FH, f: p.f, rot: angle(p.thing), px: p.x, pz: p.z });
  const beyond = (q, x, z) => { const s = Math.sin(q.rot), k = Math.cos(q.rot), X = x - q.x, Z = z - q.z; return Math.max(Math.abs(X * k - Z * s) - .6, Math.abs(X * s + Z * k - .28) - .8); }; // cells to the rim, below 0 inside
  const closed = a => !!a.loo && a.place?.key === a.loo.key && a.f === a.loo.f && beyond(a.loo, a.x, a.z) < .4 && !(covered.get(a.loo.id)?.k >= 1); // not yet grown: wait a moment
  function clouds(dt) {
    let want = null; for (const a of agents) if (a.loo) {
      const q = a.loo, e = a.f === q.f ? beyond(q, a.x, a.z) : 9, coming = a.place?.key === q.key; if (a.hidden || a.dead || !coming && e > .25) { a.loo = null; a.veil = a.covered = false; continue; }
      a.veil = e < .4; a.covered = e < .25 && Math.hypot(a.x - q.px, a.z - q.pz) < .35; if (a.covered && a.anim !== 'walk' && a.anim !== 'run') a.anim = 'stand'; if (e < 1.7) { want ||= new Map(); want.set(q.id, Math.max(want.get(q.id) || 0, e < .25 ? 1 : 0)); if (!covered.has(q.id)) covered.set(q.id, { ...q, k: 0 }); }
    }
    for (const [id, c] of covered) { const w = want?.get(id); c.k = w === undefined ? c.k - dt / GROW : w || instant ? 1 : Math.min(1, c.k + dt / GROW); if (c.k <= 0) covered.delete(id); }
  }
  const toilets = a => { const l = L.readyRooms('wc'); if (!G.many) return l.sort((p, q) => Math.abs(p.f - a.f) - Math.abs(q.f - a.f)); return l.map(r => [r, far(a.cell, doorCell(r))]).sort((p, q) => p[1] - q[1]).map(q => q[0]); };
  const wcTime = a => { const r = toilets(a)[0], d = r && far(a.cell, doorCell(r)); return !r || houseOf(r) === houseAt(a.cell) || tillBell() > d * 2 / 3 + 7; }; // there and back before the bell
  function* toilet(a) {
    const l = toilets(a); if (!l.length) return; if (G.many) a.went = { what: 'wc', slot: clock.slot, t: time }; a.say = 'wc'; a.anim = 'idle'; const keep = a.place; release(a);
    const spots = r => inRoom(r, 'toilet'), r = l.find(r => spots(r).some(p => !held.has(p.key)) && !wcLine(r).some(p => held.has(p.key))) || l[0];
    const w = wcLine(r).find(p => !held.has(p.key)); if (w && (w.f !== a.f || Math.hypot(w.x - a.x, w.z - a.z) > 2.5)) yield go(a, { x: w.x, z: w.z, y: w.y, cell: w.cell, rot: w.rot }, 3.4); // first to the door: no toilet stays empty for somebody who is still far away
    if (yield* lineUp(a, () => spots(r), wcLine(r), 20)) { a.loo = cloudAt(a.place); if (yield go(a, a.place, 3.4)) { a.unwashed = r.id; a.anim = 'stand'; yield rand(2, 3.5); } else release(a); }
    if (a.unwashed) yield* washUp(a); a.say = null; if (keep) take(a, [keep]);
  }
  // After the toilet, always: also when the bell has rung meanwhile (decide). Without a sink one can walk to they leave as they are.
  function* washUp(a) { const r = G.info.get(a.unwashed)?.r; a.say = 'hands'; if (r) { for (;;) { const S = inRoom(r, 'sink'); if (!S.length || S.some(p => !held.has(p.key) || held.get(p.key) === a)) break; a.anim = a.covered ? 'stand' : 'idle'; yield .2; } /* stays in the cloud until a sink is free: no second line inside */ yield* washHands(a, () => inRoom(r, 'sink'), 'wc'); } release(a); a.unwashed = 0; }
  /* Washing hands, for everybody the same: a free place, or the line; then both hands up to the camera and a star (event 'clean').
     places(): the places now; what: which count of `washed`; line: places to wait at, may be empty; most: seconds of patience; many(): others wait, be quick; turn(places): another way to come to a place than lineUp.
     False when there is no place one can walk to, or patience is over. */
  function* washHands(a, places, what, line = [], most, many, turn) {
    const no = {}, open = () => places().filter(p => p.cell >= 0 && !(no[p.key] > 2)), far = p => Math.hypot(p.x - a.x, p.z - a.z) + (a.loo && beyond(a.loo, p.x, p.z) < .25 ? 3 : 0); release(a);
    while (open().length) {
      if (!(yield* turn ? turn(open) : lineUp(a, () => open().sort((p, q) => far(p) - far(q)), line, most))) return false; const p = a.place;
      if (!(yield go(a, p, most ? 3 : 2.4))) { no[p.key] = (no[p.key] || 0) + 1; release(a); yield .3; continue; }
      a.loo = null; a.veil = a.covered = false; a.anim = 'wash'; yield many?.() ? .8 : 1.4; a.unwashed = 0; a.face = 0; a.anim = 'cheer';
      if (!instant) { washed[what]++; emit('clean', { id: a.id, what }); } if (many?.()) { yield .5; a.done = true; release(a); if (a.room) serve(a.room); } else yield 1; a.anim = 'idle'; release(a); return true;
    }
    return false;
  }
  /* Before lunch: wash, then food, then a chair. The line at the basin has an end: food and eating need MEAL seconds before the bell, and who cannot be
     at a tap in time goes and eats at once. Without a basin (an old canteen) a free sink on the way will do. Once per lunch; never when a saved day is resumed. */
  // The way from this canteen to the next lesson, when that is in another house: seconds to be gone before the bell.
  function wayBack(a, can) { const i = (a.early ?? clock.slot) + 1; if (!G.many || a.c.plan[i]?.k !== 'lesson') return 0; const r = special(a.c, i) || home(a.c); return !r || houseOf(r) === houseOf(can) ? 0 : clamp(far(doorCell(can), doorCell(r)) / 3.8 - 1.5, 0, 9); }
  const MEAL = 9.6, TURN = 1.9, WASH = 1.6, STEP = 2.2; // eating; one child at a tap when others wait, with walking up; a quick wash; cells a second
  function* cleanHands(a, can) {
    const key = L.s.day + ':' + (a.early ?? clock.slot), taps = () => inRoom(can, 'basin').filter(p => p.cell >= 0), T = taps(); if (instant || a.neat === key) return; const has = T.length;
    const sink = has ? null : L.readyRooms('wc').filter(r => r.f === a.f && r.f === can.f && (!G.many || [houseOf(can), houseAt(a.cell)].includes(houseOf(r)))).flatMap(r => inRoom(r, 'sink')).filter(p => p.cell >= 0 && !held.has(p.key) && detour(a, p, can) < 9)[0]; if (!has && !sink) return;
    if (has && !(yield go(a, doorOf(can, a), swift(a)))) return; const crowd = () => agents.reduce((n, o) => n + (o !== a && o.say === 'hands' && o.room === can.id && !o.done), 0);
    const d = doorOf(can, a), way = p => Math.abs(p.x - d.x) + Math.abs(p.z - d.z), tables = inRoom(can, 'table'), far = tables.reduce((n, p) => n + way(p), 0) / (tables.length || 1);
    const left = tillBell() + (a.early > clock.slot ? BREAK : 0) - wayBack(a, can) - MEAL - WASH - ([...(eaters?.map.values() || [])].filter(r => r.id === can.id).length > tables.length ? 7 : 0) /* some eat after others */ - (way(sink || T[0]) * 1.5 + far) / STEP, wait = has ? Math.max(0, crowd() + 1 - has) * TURN / has : 0; if (left < wait || has && T.every(p => held.has(p.key)) && tapLine(can).every(p => held.has(p.key))) return; // too long, or no room to wait
    a.say = 'hands'; a.done = false; if (yield* washHands(a, sink ? () => [sink] : taps, 'lunch', [], .1, () => crowd() >= has, has ? open => tapTurn(a, can, open, tapLine(can), left) : null)) a.neat = key; a.say = 'lunch'; a.wants = 0; if (has) serve(can.id);
  }
  /* At the basin a free tap goes to whoever came first, also when that one is still walking to a place in the line: no tap stays empty while they move up.
     a.wants: { can, n, open }, n the order in which they came. */
  let came = 0; const patient = id => agents.filter(o => o.wants?.can === id && !o.hidden && !o.dead).sort((p, q) => p.wants.n - q.wants.n);
  function serve(id) { for (const o of patient(id)) { const p = o.wants.open().filter(p => !held.has(p.key)).sort((p, q) => broke(p.thing) - broke(q.thing) || Math.hypot(p.x - o.x, p.z - o.z) - Math.hypot(q.x - o.x, q.z - o.z))[0]; if (!p) continue; release(o); held.set(p.key, o); o.place = p; o.wants = 0; o.wait = { t: 0 }; } }
  function* tapTurn(a, can, open, line, most) {
    const end = time + most, mine = a.wants = { can: can.id, n: came++, open }; serve(can.id);
    while (a.wants === mine && time < end) {
      const i = a.place ? a.place.i : line.length, n = line.findIndex(p => !held.has(p.key));
      if (n >= 0 && n < i && take(a, [line[n]])) yield go(a, a.place, 2.4); else if (!a.place) break; else { a.anim = 'idle'; yield .2; } if (a.wants === mine) serve(can.id);
    }
    if (a.wants !== mine) return true; a.wants = 0; release(a); return false;
  }
  const detour = (a, p, can) => { const d = doorOf(can, a), w = (s, t) => Math.abs(s.x - t.x) + Math.abs(s.z - t.z); return w(a, p) + w(p, d) - w(a, d); };
  // Where they wait for a tap: on along the wall from the basin, clear of the door, the taps and the chairs. The places are those of lineOf, one child on each.
  function tapLine(r) {
    const key = r.id + 'taps'; if (G.lines.has(key)) return G.lines.get(key); const taps = inRoom(r, 'basin'), chairs = inRoom(r, 'table'), doors = G.info.get(r.id).doors, near = p => Math.min(...taps.map(q => Math.hypot(p.x - q.x, p.z - q.z)));
    const line = lineOf(r).filter(p => near(p) > .5 && chairs.every(q => Math.hypot(p.x - q.x, p.z - q.z) > .5) && doors.every(d => Math.hypot(p.x - d.x - .5, p.z - d.z - .5) > .95)).sort((p, q) => near(p) - near(q)).map((p, i) => ({ ...p, i })); G.lines.set(key, line); return line;
  }
  // The line of those who wait for a seat: along the walls, half a cell apart, away from the door.
  function lineOf(r) {
    if (G.lines.has(r.id)) return G.lines.get(r.id); const I = G.info.get(r.id), line = [], inn = (x, z) => x >= 0 && z >= 0 && x < GX && z < NZ && G.room[ci(r.f, x, z)] === r.id;
    const rim = I.cells.map(([x, z]) => ({ x, z, n: NEAR.filter(([a, b]) => !inn(x + a, z + b)) })).filter(p => p.n.length), door = I.doors[0] || rim[0]; let last = door;
    while (rim.length) {
      let k = 0, bd = 1e9; rim.forEach((p, i) => { const d = Math.hypot(p.x - last.x, p.z - last.z); if (d < bd) { bd = d; k = i; } }); const [p] = rim.splice(k, 1); last = p; const c = ci(r.f, p.x, p.z), [a, b] = p.n[0];
      if (G.solid[c] || I.doors.some(d => d.x === p.x && d.z === p.z)) continue;
      for (const k of [-.25, .25]) { const x = p.x + .5 + a * .15 + b * k, z = p.z + .5 + b * .15 + a * k; if (line.every(q => Math.hypot(q.x - x, q.z - z) > .42)) line.push({ x, z, y: r.f * FH, cell: c, rot: Math.atan2(-a, -b), i: line.length, key: 'line' + r.id + ':' + line.length, thing: { id: 'line' + r.id } }); }
    }
    G.lines.set(r.id, line); return line;
  }
  // Who eats where: a class stays together if it fits, then every canteen is filled, then the lines; the rest stay in class.
  function canteenOf(a, slot = a.early ?? clock.slot) {
    const key = slot + ':' + version + ':' + count + L.s.classes.map(c => c.plan[slot]?.k).join(); if (eaters?.key !== key) {
      eaters = { key, map: new Map() }; const all = L.readyRooms('canteen').map(r => ({ r, left: inRoom(r, 'table').length, line: lineOf(r).length })), nearest = c => { const r = G.many && home(c), l = r ? all.filter(q => q.left >= c.kids.length) : []; return l.map(q => [q, far(doorCell(r), doorCell(q.r))]).sort((p, q) => p[1] - q[1])[0]?.[0]; };
      for (const c of L.s.classes) if (c.plan[slot]?.k === 'lunch' && all.length) {
        const big = nearest(c) || all.reduce((p, q) => q.left > p.left ? q : p);
        for (const k of c.kids) { const e = big.left >= c.kids.length || big.whole === c ? (big.whole = c, big) : all.reduce((p, q) => q.left > p.left ? q : p); if (e.left > 0) { e.left--; eaters.map.set(k, e.r); } else { const q = all.reduce((p, q) => q.line > p.line ? q : p); if (q.line > 0) { q.line--; eaters.map.set(k, q.r); } } }
      }
    }
    return eaters.map.get(a.ref) || null;
  }
  function* lunch(a, c) {
    release(a); a.say = 'lunch'; a.bag = false; a.tray = false; a.anim = chance(.5) ? 'cheer' : a.anim; yield a.early === undefined ? .2 + a.n * .3 : .2;
    const can = canteenOf(a); a.room = can?.id; if (can) yield* cleanHands(a, can); const hot = can && L.kitchen(), F = FOOD[L.s.food] || { icon: '🍲', joy: 5 };
    if (!can) { const g = seat(a, home(c), sitsAt(c)); a.say = 'sandwich'; if (!g || !(yield go(a, g))) { yield 1; return; } a.anim = 'eat'; fx('🥪', a); yield rand(6, 9); litter(a, pick(['peel', 'paper']), .5); return yield* rest(a, c); }
    if (hot) { if (!(yield go(a, doorOf(can, a), a.neat ? a.hurry : swift(a) - .4))) { yield 1; return; } a.tray = L.s.food; if (chance(.4)) fx(F.icon, a); }
    if (hot && tillBell() > MEAL + 13 && chance(.08)) { // the tray flies, the canteen applauds
      const m = standIn(can); if (m) yield go(a, m, 1.8); a.tray = false; fx('💥', a); a.anim = 'jump'; litter(a, 'peel', 1, true); agents.filter(o => o !== a && o.say === 'lunch' && o.sit && o.wait?.t !== undefined && G.room[o.cell] === can.id).forEach(o => { o.pour = 1; }); yield 1; fx('🙈', a); a.anim = 'idle'; yield .8; yield go(a, doorOf(can, a), 3); a.tray = L.s.food; yield .4;
    }
    const seats = shuffle(inRoom(can, 'table')).sort((p, q) => p.thing.id - q.thing.id || Math.cos(q.rot) - Math.cos(p.rot)), line = lineOf(can), first = i => { for (let k = 0; k < i; k++) if (held.get(line[k].key)?.say === 'queue') return false; return true; };
    for (;;) {
      const i = a.place ? a.place.i : line.length; if (first(i) && take(a, seats)) break; // the first in the line gets the free seat
      const n = line.findIndex(p => !held.has(p.key)); a.say = 'queue';
      if (n >= 0 && (!a.place || n < i)) { take(a, [line[n]]); yield go(a, a.place, 2); } else { a.anim = chance(.06) ? 'jump' : 'idle'; yield .4; if (chance(.012)) fx('🪑', a); }
    }
    a.say = 'lunch'; if (!(yield go(a, a.place, hot ? 1.9 : a.pace))) { yield 1; return; }
    if (!hot) fx('🥪', a); const back = wayBack(a, can); if (G.many) a.went = { what: 'canteen', slot: clock.slot, t: time };
    for (let n = 0; n < 5; n++) { const hurry = held.get(line[0]?.key)?.say === 'queue', left = Math.max(.8, (tillBell() - 1 - back) / (5 - n)); a.anim = a.pour ? pick(['cheer', 'sway', 'wave', 'cheer', 'eat']) : 'eat'; a.pour = 0; yield Math.min(left, hurry ? rand(.8, 1.1) : rand(1.4, 2)); if (n === 3 && chance(.35)) fx(!hot ? '🙂' : F.joy > 7 ? '😋' : '🙂', a); }
    a.mood = clamp(a.mood + (hot ? F.joy : 2), 0, 100); if (!hot) litter(a, 'peel', .6); if (chance(.3)) { a.anim = 'sway'; yield 1; }
    release(a); if (hot) { yield go(a, doorOf(can, a), 2.4); a.tray = false; } if ((called || back && tillBell() < back + 3) && c.plan[clock.slot + 1]?.k === 'lesson') { a.early = clock.slot + 1; a.far = back > 0; return; } yield* rest(a, c); // the others have set off already
  }
  function* rest(a, c) {
    release(a); a.tray = false; a.bag = false; yield rand(0, 1); a.say = 'free'; yield* loved(a, a.pace);
    for (;;) {
      if (a.call && (yield* called2(a))) continue; if (chance(.8) && news(a) && (yield* admire(a, fresh(a)))) continue; if (chance(.4) && (yield* admire(a, chance(L.isF(c) ? .75 : .35) ? toys(a) : chance(.6) ? byMe(a, 16) : undefined))) continue;
      if (guests.length && chance(.35) && (yield* visit(a))) continue; release(a); const d = rnd(), f = a.f; a.say = 'free';
      if (d < .2 && L.ready('wc') && !wcFull(a)) yield* toilet(a);
      else if (d < .4) { const l = things('seat').flatMap(placesOf); if (l.length && take(a, shuffle(l))) { if (yield go(a, a.place)) { a.anim = 'sit'; yield rand(4, 7); } release(a); } }
      else if (d < .55 && things('swing').length) { const l = things('swing').filter(o => !broke(o)).flatMap(placesOf); if (take(a, shuffle(l))) yield* ride(a); }
      else if (d < .72) { const g = seat(a, home(c), sitsAt(c)); if (g && (yield go(a, g))) { a.anim = pick(['nap', 'write', 'paint', 'sit']); if (a.anim === 'nap') { a.say = 'nap'; fx('💤', a); } yield rand(4, 7); } release(a); }
      else { // talk to somebody in the corridor
        const o = pick(agents.filter(k => k !== a && k.say === 'chat' && k.f === f && k.wait?.t !== undefined && !G.room[k.cell] && (!G.many || houseAt(k.cell) === houseAt(a.cell)))), n = o && beside(o), g = n || hang(f, houseAt(a.cell)); if (!(yield go(a, g, chance(.3) ? 3.3 : a.pace))) { yield 1; continue; }
        a.say = 'chat'; if (n) { a.face = Math.atan2(o.x - a.x, o.z - a.z + .6); if (!o.seg) o.face = Math.atan2(a.x - o.x, a.z - o.z + .6); } // half towards each other, half towards us
        for (let k = 0; k < 4 && !a.call; k++) { a.anim = pick(['idle', 'idle', 'wave', 'point', 'jump', 'cheer']); if (chance(.16)) fx(pick(['😄', '💬', '🤣', '🤫', '⚽', '🎮']), a); yield rand(1, 2); } litter(a, pick(['paper', 'can', 'peel']), .35);
      }
    }
  }
  function beside(o) { const p = cxyz(o.cell); for (const [dx, dz] of [[1, 0], [-1, 0]]) { const x = p.x + dx; if (x < 0 || x >= GX) continue; const n = ci(p.f, x, p.z); if (!G.room[n] && !G.solid[n] && L.isFloor(p.f, x, p.z)) return { ...spot(n), x: o.x + dx * .7, z: o.z, ...(Math.floor(o.x + dx * .7) === x ? {} : { x: x + .5 }) }; } return null; }

  /* ---------- the moose and the snowmen ---------- */
  function invite() { // they stand where the world draws them; looked up again after every change
    today = L.s.today || null; const g = today ? surprise() : { snowmen: [] }; guests.length = 0;
    if (g.moose) guests.push({ id: 'moose', kind: 'elk', ...g.moose }); g.snowmen.forEach((q, i) => guests.push({ id: 'snowman' + i, kind: 'snowman', ...q }));
  }
  const round = (g, n, r) => Array.from({ length: n }, (_, i) => { const q = i / n * PI * 2, x = g.x + Math.sin(q) * r, z = g.z + Math.cos(q) * r; return { x, z, y: 0, cell: cellAt(0, x, z), rot: Math.atan2(g.x - x, g.z - z), key: g.id + ':' + i, i, thing: { id: g.id } }; }).filter(p => G.yard?.set.has(p.cell));
  function* visit(a) { // stare at the moose; build a snowman or throw snow
    if (!G.yard || !guests.length) return false;
    if (today === 'moose') { const g = guests[0]; if (!take(a, shuffle(round(g, 9, 1.9)))) return false; a.say = 'stare'; if (!(yield go(a, a.place, a.hurry))) return false; for (let n = 0; n < 5; n++) { a.face = Math.atan2(g.x - a.x, g.z - a.z); a.anim = pick(['idle', 'idle', 'point', 'wave', 'jump']); if (chance(.25)) fx(pick(['😮', '🫎', '🤩', '🤫']), a); yield rand(1.2, 2.4); } release(a); a.say = 'play'; return true; }
    a.say = 'snow';
    if (chance(.5) && take(a, shuffle(round(pick(guests), 5, .95)))) { if (!(yield go(a, a.place, a.hurry))) return false; for (let n = 0; n < 4; n++) { a.anim = 'dig'; yield rand(1, 2); } release(a); a.anim = 'cheer'; fx('⛄', a); yield 1.2; return true; }
    if (!(yield go(a, outside(a), a.hurry))) return false;
    for (let n = 0; n < 4; n++) { const o = near(a, agents.filter(k => k.kind === 'kid' && !k.hidden && !k.inside && Math.hypot(k.x - a.x, k.z - a.z) < 7)); a.anim = 'dig'; yield .9; if (o) a.face = Math.atan2(o.x - a.x, o.z - a.z); a.anim = 'wave'; yield .5; if (o && !o.hidden) { fx('❄️', o); if (!o.over && !o.on) o.over = { anim: 'jump', t: .7, was: o.anim }; } yield .5; } return true;
  }

  /* ---------- things children play with or look at ---------- */
  // A child may go to things outside, in corridors, in the own classroom and in shared rooms nobody has a lesson in.
  function welcome(a, p) {
    const id = G.room[p.cell]; if (!id) return true; const type = G.info.get(id)?.r.type; if (feast.on) return !['kitchen', 'dish', 'stairs'].includes(type); if (a.kind !== 'kid') return ['staff', 'kitchen', 'dish', 'rektor', 'wc', 'stairs'].includes(type); if (type === 'wc' || type === 'stairs') return true;
    return L.isHome({ type }) ? a.c.room === id : ['canteen', 'gym', 'music', 'work'].includes(type) && ![...rooms.values()].some(k => k.room === id) && !agents.some(o => o.say === 'teach' && o.room === id);
  }
  const glances = new Map(); // how often each thing was looked at
  function* admire(a, where = () => true, v = a.pace, most = 99) {
    const l = [], P = cxyz(a.cell), rank = o => Math.min(glances.get(o.id) || 0, 4) * 20 + (G.tried.has(o.id) ? 60 : 0) + ((o.f || 0) === P.f ? 0 : 15) + (G.many && o.f !== undefined && houseAt(ci(0, o.x, o.z)) !== houseAt(a.cell) ? 12 : 0) + Math.hypot(o.x - a.x, o.z - a.z) * .6 + rand(0, 14);
    for (const [o] of G.deeds.filter(o => !broke(o) && where(o)).map(o => [o, rank(o)]).sort((p, q) => p[1] - q[1])) { const all = placesOf(o), free = all.filter(p => !held.has(p.key) && welcome(a, p)); if (free.length) l.push({ o, free, some: free.length < all.length && all.some(p => held.has(p.key)) }); if (l.length > 3) break; } if (!l.length) return false;
    const best = !glances.has(l[0].o.id) && l[0] || l.find(q => q.some) || l[0], { o, free } = best, U = THINGS[o.t].use; release(a); if (!take(a, free)) return false; a.say = 'thing'; a.words = null;
    if (!(yield go(a, a.place, v))) { G.tried.add(o.id); release(a); return false; } const p = a.place; if (!p) return false;
    a.deed = true; glances.set(o.id, (glances.get(o.id) || 0) + 1); if (!U) { a.words = pick(['Красиво!', 'Ого!', 'Смотри!']); a.anim = pick(['point', 'idle', 'cheer']); if (chance(.6)) fx(pick(['😍', '😊', '⭐', '🤔']), a); yield Math.min(most, rand(2, 3.5)); }
    else {
      if (a.kind === 'kid' && !best.some && free.length > 1) { const k = near(a, agents.filter(k => k.kind === 'kid' && (k.say === 'free' || k.say === 'chat' || k.say === 'play') && k.wait?.t !== undefined && !k.call && !k.on && Math.hypot(k.x - a.x, k.z - a.z) < 9)); if (k && welcome(k, free[1])) { k.call = o; k.wait.t = 0; } } // calls a friend
      a.anim = p.anim || 'idle'; a.sit = !!p.seat; let left = Math.min(most, (U.seconds || 4) * rand(.8, 1.4)); while (left > 0) { a.words = U.say?.length ? pick(U.say) : null; if (chance(.7) && U.icon) fx(U.icon, a, a.words); const w = Math.min(left, 3); left -= w; yield w; }
    }
    a.deed = false; a.words = null; a.mood = Math.min(100, a.mood + 2); release(a); return true;
  }
  // Something nobody has looked at yet and nobody is on the way to: children cannot wait.
  const fresh = a => o => !broke(o) && !glances.has(o.id) && !G.tried.has(o.id) && placesOf(o).some(p => welcome(a, p)) && !placesOf(o).some(p => held.has(p.key));
  const inOwn = (a, o) => o.f !== undefined && !!a.c.room && G.room[ci(o.f, o.x, o.z)] === a.c.room;
  const toys = a => o => inOwn(a, o); // what stands in the own room
  const news = a => G.deeds.some(fresh(a));
  const outdoors = o => o.f === undefined || L.s.out.includes(o), byMe = (a, d) => o => (o.f || 0) === a.f && (!G.many || outdoors(o) || houseAt(ci(0, o.x, o.z)) === houseAt(a.cell)) && Math.abs(o.x - a.x) + Math.abs(o.z - a.z) < d;
  function* called2(a) { const o = a.call; a.call = null; return !!o && (yield* admire(a, q => q === o, a.hurry)); }

  /* ---------- something is going on: a van, a balloon ---------- */
  const fun = { halt: null }, looks = [];
  const tillBell = () => clock.slot < 0 || clock.slot > 5 ? 0 : (60 - (clock.min - FIRST) % 60) / 60 * (L.s.classes.some(c => ['play', 'lunch'].includes(c.plan[clock.slot]?.k)) ? BREAK : HOUR);
  function lure(x, z, seconds, max = 8) {
    if (!L.s || !clock.on || party > 0 || clock.slot < 0 || clock.slot > 5 || !G.yard) return 0; const zz = Math.min(z, GZ - .5), until = time + seconds, spots = [];
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { // places in a loose pattern, near ones first
      const X = x + (i + (j & 1) / 2) * .68, Z = zz + j * .6, d = Math.hypot(X - x, Z - z); if (d < .95 || X < .3 || Z < .3 || X > GX - .3 || Z > GZ - .3) continue;
      const c = cellAt(0, X, Z); if (G.solid[c] || G.busy.has(c) || L.isFloor(0, Math.floor(X), Math.floor(Z)) || agents.some(o => !o.f && (o.lured || !o.wait?.goal) && !o.hidden && Math.hypot((o.lured || o).x - X, (o.lured || o).z - Z) < .5) || L.nextCell(c, G.entries[0]) < 0 && c !== G.entries[0]) continue; spots.push({ x: X, z: Z, y: 0, cell: c, rot: Math.atan2(x - X, z - Z), d });
    }
    spots.sort((p, q) => p.d - q.d); let n = 0;
    const free = agents.filter(a => a.kind === 'kid' && !a.hidden && !a.outside && !a.tied && !a.on && !a.off && !a.tray && !a.leaving && !a.lured && !a.over && a.early === undefined && ['play', 'free'].includes(a.c.plan[clock.slot]?.k) && ['play', 'free', 'tag', 'chat', 'thing'].includes(a.say)).map(a => ({ a, d: Math.hypot(a.x - x, a.z - zz) + a.f * 25 })).filter(q => q.d / 3.2 + 3 < Math.min(seconds, tillBell() - 7)).sort((p, q) => p.d - q.d);
    for (const { a } of free) { if (n >= max || n >= spots.length) break; const p = spots[n++]; release(a); setJob(a, gather(a, p, x, z, until)); a.lured = p; }
    return n;
  }
  function* gather(a, p, x, z, until) {
    a.say = 'free'; if (chance(.4)) fx('😃', a); if (yield go(a, p, a.hurry + rand(0, .4))) while (time < until && tillBell() > 5) { a.face = p.rot; a.anim = pick(['idle', 'idle', 'cheer', 'jump', 'point']); yield Math.min(rand(1, 2), Math.max(.1, until - time)); }
    a.lured = null; a.mood = Math.min(100, a.mood + 5);
  }
  function lookAt(x, z, seconds = 2) {
    if (!L.s || feast.on) return 0; let n = 0; const wins = L.s.wall.filter(w => w.t === 'window' && !L.isFloor(w.f, w.x + w.dx, w.z + w.dz) && (x - w.x) * w.dx + (z - w.z) * w.dz > 0), room = new Map();
    for (const a of agents) {
      if (a.hidden || a.over || a.on || a.off || a.tied || a.leaving || a.wait?.fn || a.kind === 'guest' || a.kind === 'parent' && a.stage !== 'fetch' || a.outside && !a.inside && a.z > GZ || a.wait?.goal && !LEISURE.has(a.say) || looks.some(l => l.a === a)) continue;
      const out = !a.inside, d = Math.hypot(x - a.x, z - a.z); if (out ? d > 24 : !wins.some(w => w.f === a.f && Math.hypot(w.x + .5 - a.x, w.z + .5 - a.z) < 2.6)) continue;
      const id = G.room[a.cell], q = Math.atan2(x - a.x, z - a.z); if (!out) { if (a.say === 'teach' || a.artist || (room.get(id) || 0) > 3) continue; room.set(id, (room.get(id) || 0) + 1); }
      if ((a.sit || a.floor) && Math.abs(turn(q - a.face)) > 1.8) continue; looks.push({ a, q, at: time + rand(0, .8), t: out ? seconds * rand(.6, 1) : Math.min(seconds, 2.2) }); n++;
    } return n;
  }
  function lookers() { for (let i = looks.length; i--;) { const l = looks[i], a = l.a; if (time < l.at) continue; looks.splice(i, 1); if (a.veil || a.over || a.on || a.off || a.tied || a.dead || a.hidden || a.wait?.fn) continue; a.over = { anim: a.sit || a.floor ? 'sit' : chance(.6) ? 'point' : 'idle', t: l.t, was: a.anim, back: a.face, wow: true }; a.wow = true; a.face = l.q; } }

  /* ---------- the last feast ---------- */
  function* celebrate(a) {
    release(a); a.say = 'party'; a.bag = a.tray = false; const n = agents.indexOf(a), d = L.s.doors[G.many ? n % L.s.doors.length : 0];
    if (a.hidden || a.outside) { a.hidden = true; yield .1 + n * .13; if (d) put(a, d.x + .5, d.z + .5); else put(a, GX / 2, GZ); a.hidden = a.outside = a.gone = false; } else yield rand(0, 1);
    const l = G.yard?.list; yield go(a, l ? spot(l[n * (l.length > agents.length * 1.6 ? 1.5 : 1) % l.length | 0]) : outside(), a.hurry);
    while (party > 0) { a.face = rand(-.7, .7); a.anim = pick(['cheer', 'cheer', 'jump', 'jump', 'wave']); if (chance(.22)) fx(pick(['🎉', '🎈', '🥳', '❤️', '⭐']), a); yield rand(1.2, 2.6); }
    if (a.kind === 'kid' && !clock.on) yield* goHome(a);
  }
  function startParty(seconds = 40) { if (!L.s) return; if (L.s !== state || L.version !== version) sync(); party = seconds; for (const a of agents) if (!a.leaving && !a.dead) { release(a); if (a.kind === 'guest') continue; if (a.kind === 'parent') { a.wheels = a.here = false; helmet(a, false); a.bike = null; if (a.stage === 'meet' || a.stage === 'home') a.stage = 'fetch'; if (a.hidden) { a.dead = true; continue; } } a.behind = null; helmet(a, false); setJob(a, null); } }

  /* ---------- the playground ---------- */
  // Better together: two friends of a class stick to each other, and a toy where somebody is already and a place is free counts ten times.
  const friend = a => agents.find(k => k.cls === a.cls && k.kind === 'kid' && k.n === (a.n ^ 1) && !k.hidden);
  function toy(a) {
    const o = friend(a)?.place?.thing; if (o && L.s.out.includes(o) && size(o.t).play && o.t !== 'stadium' && !broke(o) && placesOf(o).some(p => !held.has(p.key))) return o;
    let q = 0; const l = whole(L.s.out.filter(o => size(o.t).play)).map(o => { const p = o.t === 'stadium' ? [] : placesOf(o), n = p.filter(p => held.has(p.key) && held.get(p.key) !== a).length; return { o, w: n && n < p.length ? 10 : n ? 0 : 1 }; }); for (const e of l) q += e.w; q *= rnd(); return l.find(e => (q -= e.w) < 0)?.o;
  }
  // A break begins with the thing one likes best, if the school has it and a place at it is free.
  function* loved(a, v) {
    const l = [...L.s.out, ...L.s.items].concat(L.s.wall || []).filter(o => o.t === a.ref.like && !broke(o)); if (!l.length) return false; if (THINGS[a.ref.like]) return yield* admire(a, o => o.t === a.ref.like, v);
    for (const o of shuffle(l)) if (o.t === 'stadium' ? yield* football(a, o) : take(a, shuffle(placesOf(o))) && (yield* ride(a))) return true; return false;
  }
  function* play(a, c) {
    release(a); a.say = 'play'; a.bag = false; a.anim = chance(.6) ? 'cheer' : 'idle'; yield a.n * .16 + rand(.1, .4); yield* loved(a, a.hurry);
    for (;;) {
      a.say = 'play'; if (a.call && (yield* called2(a))) continue; if (chance(.8) && news(a) && (yield* admire(a, fresh(a), a.hurry))) continue; if (chance(L.isF(c) ? .5 : .3) && (yield* admire(a, L.isF(c) && chance(.6) ? toys(a) : outdoors, a.hurry))) continue; if (guests.length && chance(.45) && (yield* visit(a))) { a.mood = Math.min(100, a.mood + 6); continue; } release(a); a.say = 'play'; const tagged = friend(a)?.group === 'tag', o = chance(tagged ? .15 : .8) ? toy(a) : null; let ok = false;
      if (o?.t === 'stadium') ok = yield* football(a, o);
      else if (o && take(a, shuffle(placesOf(o)))) ok = yield* ride(a);
      if (!ok) ok = yield* chase(a);
      if (!ok) { if (yield go(a, hang(0, houseAt(a.cell)), 3.3)) { a.anim = pick(['jump', 'cheer', 'wave']); yield rand(1.5, 3); } else yield 1; }
      a.mood = Math.min(100, a.mood + 5); if (chance(.2)) litter(a, pick(['can', 'peel', 'paper']), .7);
    }
  }
  function* ride(a) {
    const p = a.place, o = p.thing, c = centre(o), T = angle(o), M = moving[o.id]; if (o.t !== 'slide' && o.t !== 'rink' && !(yield go(a, p, a.hurry + .3))) { release(a); return false; }
    if (o.t === 'swing') {
      a.on = true; a.anim = 'swing'; a.face = T; let t = rand(8, 13), up = false; yield dt => { const q = M.seats[p.i], y = SWING.pivot - SWING.rope * Math.cos(q) - .26, s = -SWING.rope * Math.sin(q), x = p.x + s * Math.sin(T), z = p.z + s * Math.cos(T); if (!up) { up = step3(a, dt, x, y, z, 5); return false; } a.x = x; a.y = y; a.z = z; a.tilt = q; t -= dt; return t < 0 && Math.abs(q) < .25; };
      a.on = false; a.y = 0; a.tilt = 0; if (chance(.4)) { a.anim = 'jump'; fx('🤸', a); yield .7; }
    } else if (o.t === 'carousel') {
      a.on = true; let t = rand(8, 12), up = false; const th = p.i * PI / 3; yield dt => { const q = M.a + th + T, x = c.x + Math.sin(q) * CAROUSEL.r, z = c.z + Math.cos(q) * CAROUSEL.r; if (!up) { a.anim = 'run'; a.face = Math.atan2(x - a.x, z - a.z); up = step3(a, dt, x, CAROUSEL.deck, z, 4); return false; } a.x = x; a.z = z; a.y = CAROUSEL.deck; a.rot = a.face = q; a.anim = (t % 5) < 1.4 ? 'cheer' : 'sit'; t -= dt; return t < 0; };
      a.on = false; a.y = 0; a.off = false; a.cell = p.cell; a.seg = null; a.cell = exitCell(a); { const e = cxyz(a.cell); yield go(a, { x: e.x + .5, z: e.z + .5, y: 0, cell: a.cell }, 1.4); }
      if (chance(.6)) { fx('😵‍💫', a); a.anim = 'idle'; let w = 1.6; yield dt => { a.face += dt * 5; return (w -= dt) < 0; }; }
    } else if (o.t === 'slide') {
      const wait = cxyz(p.cell), L0 = SLIDE, b = () => { const k = busy.get(o.id); return k && k !== a && k.place?.thing.id === o.id; };
      for (let n = 0; n < 3; n++) {
        const q = { x: wait.x + .25 + (p.i % 2) * .5, z: wait.z + .3 + (p.i >> 1) * .4, y: 0, cell: p.cell, rot: PI / 2 + T }; if (!(yield go(a, q, n ? 3 : a.hurry + .3))) { release(a); return false; }
        for (let k = 0; k < 40 && b(); k++) { a.anim = k % 5 ? 'idle' : 'jump'; yield .35; }
        busy.set(o.id, a); const foot = at(o, L0.ladder - .25, L0.z), top = at(o, L0.top[0], L0.z); a.off = true; a.at = null; a.anim = 'walk'; a.face = Math.atan2(foot.x - a.x, foot.z - a.z);
        yield dt => step3(a, dt, foot.x, 0, foot.z, 2.4); a.face = PI / 2 + T; yield dt => step3(a, dt, top.x, L0.top[1], top.z, 1.5); a.anim = 'cheer'; yield .4; a.anim = 'slide'; let v = .6;
        let leg = 0; a.tilt = .55; yield dt => { v = Math.min(3.4, v + dt * 3.2); const [x, y] = L0.path[leg], q = at(o, x, L0.z); if (step3(a, dt, q.x, y, q.z, v)) { leg++; if (leg === 2) a.tilt = 0; } return leg >= L0.path.length; }; a.tilt = 0; if (busy.get(o.id) === a) busy.delete(o.id); const e = at(o, 2.6, 0), out = besideThing(o, e.x, e.z); a.cell = out < 0 ? p.cell : out; a.anim = 'cheer'; if (chance(.3)) fx('😄', a); yield .6;
      }
    } else if (o.t === 'rink') { // round and round; now and then somebody sits down
      a.off = false; if (!(yield go(a, { ...spot(p.cell), key: 0 }, a.hurry))) { release(a); return false; } a.off = a.on = true; a.at = null; const gate = at(o, 0, size(o.t).d / 2 - .6); a.anim = 'skate'; a.face = PI + T; yield dt => step3(a, dt, gate.x, RINK.y, gate.z, 2.6); let t = rand(12, 18), up = false, fall = 0; const th = p.i * PI / 4, k = p.i % 2 ? .86 : 1, end = cxyz(p.cell);
      yield dt => {
        const q = M.a + th, { x, z } = at(o, Math.sin(q) * RINK.x * k, Math.cos(q) * RINK.z * k); t -= dt; a.anim = 'skate';
        if (!up) { a.face = Math.atan2(x - a.x, z - a.z); up = step3(a, dt, x, RINK.y, z, 4.6); return false; }
        a.x = x; a.z = z; a.y = RINK.y; a.face = Math.atan2(Math.cos(q) * RINK.x, -Math.sin(q) * RINK.z) + T;
        if (fall > 0) { fall -= dt; a.anim = 'slide'; } else if (chance(dt * .035)) { fall = 1.5; fx('💫', a); }
        return t < -9 || t < 0 && Math.hypot(end.x + .5 - x, end.z + .5 - z) < 2.6;
      }; yield dt => { a.anim = 'skate'; a.face = Math.atan2(gate.x - a.x, gate.z - a.z); return step3(a, dt, gate.x, RINK.y, gate.z, 2.4); }; a.on = false; a.y = 0;
    } else if (o.t === 'climb') {
      a.on = true; let t = rand(9, 14), goal = CLIMB.high; const v = rand(.5, .85); a.face = PI + T;
      yield dt => { t -= dt; a.anim = 'climb'; a.face = PI + T; if (step3(a, dt, p.x, goal, p.z, goal < a.y ? 1.3 : v)) { if (goal === 0) return true; if (goal === CLIMB.high) fx(pick(['🔔', '😎', '💪']), a); goal = t < 0 ? 0 : goal === CLIMB.high ? CLIMB.low : CLIMB.high; } return false; };
      a.on = false; a.y = 0; a.anim = 'cheer'; yield .8;
    } else { a.anim = 'dig'; yield rand(6, 10); if (chance(.3)) { a.anim = 'cheer'; fx('🏰', a); yield 1.2; } }
    release(a); return true;
  }
  function step3(a, dt, x, y, z, v) { const dx = x - a.x, dy = y - a.y, dz = z - a.z, d = Math.hypot(dx, dy, dz), s = v * dt; if (d <= s) { a.x = x; a.y = y; a.z = z; return true; } a.x += dx / d * s; a.y += dy / d * s; a.z += dz / d * s; return false; }
  const court = a => G.yards.length < 2 ? G.yards[0] : G.yards.map(Y => { const p = cxyz(Y.entries[0]); return [Y, Math.hypot(p.x - a.x, p.z - a.z) - (agents.some(o => o.group === 'tag' && o.court === Y) ? 12 : 0)]; }).sort((p, q) => p[1] - q[1])[0][0]; // where to play tag: near, and rather where others are
  function* chase(a) { // tag; one is "it"
    let Y = court(a); if (!Y || !(yield go(a, spot(pick(Y.entries)), a.hurry + .3)) || !G.yards.includes(Y) || !Y.set.has(a.cell)) return false; const tag = Y.tag; a.court = Y;
    a.group = 'tag'; a.say = 'tag'; let t = rand(9, 15), goal = null, hold = 0;
    yield dt => {
      t -= dt; const all = agents.filter(o => o.group === 'tag' && o.court === Y); if (!all.includes(tag.it)) { tag.it = a; tag.cool = 1; }
      if (all.length < 2) { goal ||= pick(Y.list); }
      else if (tag.it === a) {
        if (tag.cool > 0) { tag.cool -= dt; a.anim = 'jump'; return false; }
        const o = near(a, all.filter(k => k !== tag.last || all.length < 3)); if (o) { roam(a, dt, Y.set, o.x, o.z, a.fast + .35); if (Math.hypot(o.x - a.x, o.z - a.z) < .5) { tag.last = a; tag.it = o; tag.cool = 1.3; fx('✋', o); } } return t < 0;
      } else {
        const it = tag.it, d = Math.hypot(it.x - a.x, it.z - a.z); if (d < 3.2 && !goal?.run) goal = null;
        if (!goal && d < 3.2) { let b = null, bd = -1; for (let i = 0; i < 6; i++) { const c = pick(Y.list), p = cxyz(c), e = Math.hypot(p.x - it.x, p.z - it.z) - .4 * Math.hypot(p.x - a.x, p.z - a.z); if (e > bd) { bd = e; b = c; } } goal = { c: b, run: true }; }
      }
      const c = goal && typeof goal === 'object' ? goal.c : goal ||= pick(Y.list); if (c == null) { goal = null; return t < 0; }
      const p = cxyz(c); if (!roam(a, dt, Y.set, p.x + .5, p.z + .5, goal.run ? a.fast : 2.2)) hold += dt; if (hold > .3 || Math.hypot(p.x + .5 - a.x, p.z + .5 - a.z) < .4) { goal = null; hold = 0; } return t < 0;
    };
    a.group = null; if (chance(.3)) { a.anim = 'idle'; fx('😮‍💨', a); yield 1.4; } return true;
  }
  function* football(a, o) {
    const M = moving[o.id], T = angle(o), D = dims(o), team = agents.filter(k => k.group === o.id); if (team.length >= 14) return false;
    const reds = team.filter(k => k.side < 0).length, side = reds * 2 <= team.length ? -1 : 1;
    if (!(yield go(a, spot(cellAt(0, ...Object.values(at(o, side * 2, rand(-2, 2))))), a.hurry + .3))) return false;
    a.group = o.id; a.side = side; a.say = 'ball'; const no = agents.filter(k => k.group === o.id && k.side === side).length - 1, slot = [[-1.6, -1.6], [-1.6, 1.6], [-5.4, 0], [-3.5, 0], [.5, 2.4], [.5, -2.4], [-3, 2.4]][no % 7]; let t = rand(14, 22), kick = 0;
    const set = { has: k => { const p = cxyz(k); return p.x >= o.x && p.x < o.x + D.w && p.z >= o.z && p.z < o.z + D.d; } };
    yield dt => {
      t -= dt; kick -= dt; const b = M.b, { x: X, z: Z } = back(o, a.x, a.z), B = at(o, b.x, b.z), d = Math.hypot(b.x - X, b.z - Z);
      if (b.stop > 0) { a.anim = b.won === side ? 'cheer' : 'idle'; a.face = 0; return t < 0; }
      if (kick > .5) { a.anim = 'kick'; return false; }
      const mine = agents.filter(k => k.group === o.id && k.side === side), first = near({ x: B.x, z: B.z, f: 0 }, mine) === a;
      if (first) { const g = at(o, b.x + side * .15, b.z); roam(a, dt, set, g.x, g.z, a.fast); if (d < .5 && kick <= 0) { const far = Math.abs(side * -PITCH.x - b.x), e = Math.atan2(rand(-1.3, 1.3) - b.z, side * -PITCH.x - b.x), p = far < 4 ? 8 : rand(4, 7); b.vx = Math.cos(e) * p; b.vz = Math.sin(e) * p + rand(-1, 1); a.anim = 'kick'; a.face = Math.atan2(b.vx, b.vz) + T; kick = .95; } }
      else { const [hx, hz] = slot, x = clamp(side * -hx + b.x * (hx < -5 ? 0 : .55), -6, 6), z = clamp(hx < -5 ? clamp(b.z, -1, 1) : hz + b.z * .4, -3.5, 3.5); if (Math.hypot(x - X, z - Z) > .5) { const g = at(o, x, z); roam(a, dt, set, g.x, g.z, 2.7); } else { a.anim = 'idle'; a.face = Math.atan2(b.x - X, b.z - Z) + T; } }
      return t < 0;
    };
    a.group = null; return true;
  }
  function stepThings(dt) {
    for (const o of L.s.out) {
      const M = moving[o.id]; if (!M) continue;
      if (o.t === 'swing') for (let i = 0; i < 2; i++) { const on = held.get(o.id + ':' + i)?.on; M.amp[i] += ((on ? .8 : 0) - M.amp[i]) * Math.min(1, dt * (on ? .5 : .9)); M.ph[i] += dt * 2.7; M.seats[i] = M.amp[i] * Math.sin(M.ph[i]); }
      else if (o.t === 'carousel') { let on = 0; for (let i = 0; i < 6; i++) if (held.get(o.id + ':' + i)?.on) on++; M.v += ((on ? 1.5 : 0) - M.v) * Math.min(1, dt * .7); M.a = (M.a + M.v * dt) % (PI * 2); }
      else if (o.t === 'rink') M.a = (M.a + dt * .85) % (PI * 2);
      else if (o.t === 'stadium') {
        const b = M.b;
        if (b.stop > 0) { if ((b.stop -= dt) <= 0) b.x = b.z = b.vx = b.vz = 0; }
        else {
          b.x += b.vx * dt; b.z += b.vz * dt; const k = Math.exp(-dt * .9); b.vx *= k; b.vz *= k; if (Math.abs(b.z) > PITCH.z) { b.z = Math.sign(b.z) * PITCH.z; b.vz *= -.7; }
          if (Math.abs(b.x) > PITCH.x) { if (Math.abs(b.z) < PITCH.goal) { b.won = b.x > 0 ? -1 : 1; b.stop = 2.2; emit('fx', { icon: '⚽', ...at(o, b.x, b.z), y: 1, f: 0 }); } else { b.x = Math.sign(b.x) * PITCH.x; b.vx *= -.7; } }
        }
        M.ball.x = b.x; M.ball.z = b.z; M.ball.y = .13 + Math.min(.5, Math.abs(Math.sin(time * 9)) * Math.hypot(b.vx, b.vz) * .06);
      }
    }
  }

  /* ---------- grown-ups ---------- */
  function* watch(a) { release(a); a.bag = false; a.say = 'watch'; for (;;) { if (!(yield go(a, outside(a), 2.3))) { yield 1; return; } a.face = 0; for (let i = 0; i < 4; i++) { a.anim = pick(['idle', 'idle', 'point', 'wave', 'cheer']); yield rand(2, 3.5); } } }
  const coffee = o => o.t === 'coffee';
  function* idle(a) {
    release(a); a.bag = false; a.tray = false;
    for (;;) {
      a.say = clock.on ? 'break' : 'evening'; const sofas = L.readyRooms('staff').flatMap(r => inRoom(r, 'sofa')), d = rnd();
      if (d < .3 && (yield* admire(a, coffee, 1.8))) continue; // without a machine or a free place at it: the sofa
      if (sofas.length && d < .65 && take(a, G.many ? shuffle(sofas).map(p => [p, far(a.cell, p.cell)]).sort((p, q) => p[1] - q[1]).map(q => q[0]) : shuffle(sofas))) { if (yield go(a, a.place)) { a.anim = 'sit'; if (chance(.6)) fx('☕', a); yield rand(5, 9); if (chance(.4)) { a.anim = 'nap'; fx('💤', a); yield rand(4, 7); a.anim = 'jump'; fx('😳', a); yield .8; } } release(a); }
      else if ((d < .75 || news(a)) && (yield* admire(a, news(a) ? fresh(a) : undefined, 1.8))) continue;
      else if (d < .8 && L.s.doors.length) { if (yield go(a, hang(a.f, houseAt(a.cell)), 1.8)) { a.anim = pick(['idle', 'idle', 'idle', 'wave']); yield rand(3, 6); } else yield 1; }
      else if (yield go(a, outside(a), 1.8)) { a.anim = 'idle'; yield rand(3, 6); if (chance(.3)) { a.anim = 'wave'; yield 1.4; } } else yield 1;
    }
  }
  function* boss(a) { // sits in the office, walks round, looks in on lessons, once in each
    if (!clock.on || clock.slot >= 6) return yield* idle(a); const been = new Set(); let thirsty = false;
    for (;;) {
      release(a); a.say = 'boss'; a.room = 0; const r = L.s.rooms.find(q => q.type === 'rektor' && G.info.get(q.id)?.doors.length), d = rnd(), c = pick(L.s.classes.filter(c => rooms.get(c.id) && !been.has(c.id + ':' + clock.slot))), k = c && rooms.get(c.id), q = k && G.info.get(k.room);
      if (d < .15) thirsty = true; if (thirsty && (yield* admire(a, coffee, 2))) { thirsty = false; continue; } // taken: later again
      if (r && d < .3) { const l = ['tdesk', 'sofa', 'chair'].flatMap(t => inRoom(r, t)); if (yield go(a, take(a, shuffle(l)) || standIn(r), 2)) { a.anim = a.sit ? pick(['write', 'sit']) : 'idle'; yield rand(4, 8); } else yield 1; }
      else if (q?.free.length && q.doors.length && d < .75) {
        a.room = k.room; const e = doorAt(q.r, a.x, a.z), l = [...q.free].sort((p, s) => dist(p, e) - dist(s, e)); if (!(yield go(a, spot(l[0]), 2.3))) { yield 1; continue; } if (rooms.get(c.id) !== k) continue;
        been.add(c.id + ':' + clock.slot); const T = k.t; a.face = Math.atan2(T.x - a.x, T.z - a.z); a.anim = 'wave'; pupils(c).forEach(o => cue(o, 'straight')); fx('👋', a); yield 1.6; a.anim = 'idle'; yield rand(1.5, 2.5); if (chance(.5)) { a.anim = 'cheer'; fx('👍', a); pupils(c).forEach(o => cue(o, 'cheer')); yield 1.2; }
      } else if (yield go(a, d < .9 ? about(a) : outside(a), 2)) { const o = near(a, agents.filter(o => o.kind === 'kid' && !o.hidden)); if (o && Math.hypot(o.x - a.x, o.z - a.z) < 3) { a.face = Math.atan2(o.x - a.x, o.z - a.z); a.anim = 'wave'; yield 1.2; } a.anim = 'idle'; yield rand(2, 4); } else yield 1;
    }
  }
  /* ---------- things that break, and the caretaker who mends them ---------- */
  // Places to stand at a thing, the best first: about .45 from it, in front of it if possible, not on somebody's chair. Farther away when it is built in. [] when nobody can get near.
  function mendSpots(o) {
    if (G.mend.has(o.id)) return G.mend.get(o.id); const f = o.f || 0, out = L.s.out.includes(o), wall = o.dx !== undefined, c = centre(o), D = dims(o), own = G.room[ci(f, o.x, o.z)], w = wall ? Math.max(0, size(o.t).w / 2 - .4) : 0, list = [];
    const box = wall ? { a: c.x - (o.dz ? w : 0), b: c.x + (o.dz ? w : 0), n: c.z - (o.dx ? w : 0), m: c.z + (o.dx ? w : 0) } : { a: o.x, b: o.x + D.w, n: o.z, m: o.z + D.d }, chairs = own ? G.info.get(own).items.flatMap(placesOf) : [];
    const open = (x, z) => { const k = ci(f, x, z), id = G.room[k]; if (G.solid[k] || L.isFloor(f, x, z) === out) return false; if (id !== own && !(wall && o.t === 'door')) return false; if (!id) return k === PAVE || L.nextCell(k, PAVE) >= 0; return G.info.get(id).doors.some(d => L.nextCell(ci(f, d.x + d.dx, d.z + d.dz), PAVE) >= 0 || G.room[ci(f, d.x + d.dx, d.z + d.dz)]); };
    for (let R = 1; R < 13 && !list.length; R += R < 3 ? 1 : 3) for (let z = Math.max(0, o.z - R); z < Math.min(out ? GZ : NZ, o.z + D.d + R); z++) for (let x = Math.max(0, o.x - R); x < Math.min(GX, o.x + D.w + R); x++) {
      if (!open(x, z)) continue; const qx = clamp(x + .5, box.a, box.b), qz = clamp(z + .5, box.n, box.m), l = Math.hypot(x + .5 - qx, z + .5 - qz) || 1, tx = clamp(qx + (x + .5 - qx) / l * .45, x + .18, x + .82), tz = clamp(qz + (z + .5 - qz) / l * .45, z + .18, z + .82), away = Math.hypot(tx - qx, tz - qz);
      const p = { x: tx, z: tz, y: f * FH, cell: ci(f, x, z), rot: Math.atan2(qx - tx, qz - tz) }; list.push({ p, cost: Math.abs(away - .45) * 1.5 + (wall || back(o, tx, tz).z > 0 ? 0 : .5) + (chairs.some(q => Math.hypot(q.x - tx, q.z - tz) < .42) ? .6 : 0) + Math.min(.3, Math.hypot(tx - c.x, tz - c.z) * .06) });
    }
    const l = list.sort((a, b) => a.cost - b.cost).slice(0, 4).map(q => q.p); G.mend.set(o.id, l); return l;
  }
  const mendAt = (a, o) => { const l = mendSpots(o).filter(p => !a.shut?.has(p.cell)); return l[0] || null; };
  const jobOf = a => instant || !L.s.mend.now.length || party > 0 ? null : L.takeJob(a.ref.id, b => { const p = mendAt(a, b.it); return !p ? Infinity : G.many && houseAt(p.cell) !== houseAt(a.cell) ? far(a.cell, p.cell) : Math.abs(p.x - a.x) + Math.abs(p.z - a.z) + Math.abs(b.f - a.f) * 25; });
  const RUSH = 4.2; let snapped = new Set(), ask = 0, look = 0;
  // Something may break, or did (the first thing breaks with its task); and every caretaker has the right job: called ones at once, away from the broom or from another way.
  function mending(dt) {
    if (instant) return; if (clock.on && clock.slot >= 0 && clock.slot < 6 && party <= 0 && (ask -= dt) < 0) { ask = .3; L.breakNow(clock.min, o => mendSpots(o).length > 0 && !agents.some(a => a.place?.thing.id === o.id && (a.on || a.off || a.tied))); }
    const now = L.s.mend.now; if (now.length || snapped.size) { for (const id of snapped) if (!now.some(b => b.id === id)) snapped.delete(id); for (const b of now) if (!snapped.has(b.id)) { snapped.add(b.id); const o = L.broken().find(q => q.id === b.id); if (o) snap(o); } }
    if ((look -= dt) > 0) return; look = .2; if (!now.length && !agents.some(a => a.job4)) return;
    for (const a of agents) if (a.kind === 'worker' && a.ref.role === 'cleaner' && !a.leaving && !a.hidden && !a.outside && !a.dead) {
      if (a.shut && time > a.shutTill) a.shut = null; if (a.mending?.done) continue;
      if (a.mending) { const o = L.broken().find(b => b.id === a.job4), p = o && mendAt(a, o.it); if (!p || Math.hypot(p.x - a.x, p.z - a.z) > .1) setJob(a, null); continue; } // sold, or carried to another place
      const j = jobOf(a), id = j?.id || 0; if (a.job4 && (a.job4 !== id || a.wait?.goal && mendAt(a, j.it)?.cell !== a.wait.goal.cell) || !a.job4 && id && (j.called || a.wait?.goal)) setJob(a, null); else if (a.job4 && j.called) a.v = Math.max(a.v, RUSH);
    }
  }
  // It breaks: whoever plays with it steps back, surprised, and laughs; whoever has a lesson, food or wet hands there laughs and goes on.
  const atLeisure = k => k.kind === 'kid' && LEISURE.has(k.say) && ['play', 'free', 'lunch'].includes(k.c.plan[clock.slot]?.k) && k.early === undefined && !k.unwashed && !k.on && !k.off && !k.tied && !k.wait?.fn; // in a lunch only those who have eaten say so
  function snap(b) {
    emit('broke', { id: b.id, kind: b.t, how: b.how }); const c = centre(b.it); let n = 0;
    for (const a of agents) if (!a.hidden && !a.outside && !a.leaving && a.f === b.f && a.kind !== 'parent' && a.kind !== 'guest' && !a.veil) {
      const at = a.place?.thing.id === b.id && !a.wait?.goal, idle = atLeisure(a); if (!at && !(idle && G.room[a.cell] === b.room && Math.hypot(a.x - c.x, a.z - c.z) < 1.9 && n < 3)) continue;
      n++; if (at && idle) { release(a); setJob(a, stepBack(a, c)); } else if (!a.over) { a.over = { anim: 'cheer', t: .9, was: a.anim, go: true, hop: true }; fx('😄', a); }
    }
  }
  function* stepBack(a, c) {
    a.say = 'free'; const l = Math.hypot(a.x - c.x, a.z - c.z) || 1, x = a.x + (a.x - c.x) / l * .7, z = a.z + (a.z - c.z) / l * .7, k = cellAt(a.f, x, z); a.anim = 'jump'; fx('😮', a); yield .6;
    if (x > 0 && z > 0 && x < GX && z < GZ && G.room[k] === G.room[a.cell] && !G.solid[k] && L.isFloor(a.f, Math.floor(x), Math.floor(z)) === L.isFloor(a.f, Math.floor(a.x), Math.floor(a.z))) yield go(a, { x, z, y: a.f * FH, cell: k }, 2.6);
    a.face = Math.atan2(c.x - a.x, c.z - a.z); a.anim = 'cheer'; fx('😄', a); yield 1.1; a.mood = Math.min(100, a.mood + 2);
  }
  const LOOP = 4; // seconds of the anim repair, shown whole
  function* mendIt(a, j) {
    a.say = 'fix'; a.job4 = j.id; a.room = 0; a.anim = 'idle'; a.hand = 'toolbox'; if (!j.called) yield .3; const p = mendAt(a, j.it);
    if (!p || !(yield go(a, { ...p }, j.called ? RUSH : 2.4))) { if (p) { (a.shut ||= new Set()).add(p.cell); a.shutTill = time + 20; } a.job4 = 0; a.hand = 0; yield .4; return; } // no way after all: another place at it, or later
    const m = a.mending = { id: j.id, x: a.x, z: a.z, f: a.f, room: G.room[a.cell], n: 0, cells: new Set(), done: false, gone: false }; a.face = p.rot; a.fix = { y: j.y, tool: j.tool }; const n = !j.called && chance(.25) ? 2 : 1; a.anim = 'repair'; for (let t = n * LOOP; t > .01; t--) { if (t > 2) audience(a, m, t); yield 1; }
    const r = L.fixed(j.id); m.done = true; if (r.ok) { snapped.delete(j.id); emit('mended', { id: j.id, kind: j.t, how: j.how, coins: r.coins, star: r.star, by: a.id }); a.anim = 'fixed'; yield 1.7; }
    a.mending = null; a.fix = null; a.job4 = 0; a.hand = 0; a.anim = 'idle';
  }
  // Up to six children at leisure near by come and look, and clap when it is whole again.
  function audience(a, m, seconds) {
    if (clock.on && tillBell() < seconds + 5) return; const near = agents.filter(k => atLeisure(k) && !k.hidden && !k.outside && !k.leaving && !k.gone && k.f === m.f && !k.tray && !k.bag && !k.call && !k.lured && !k.over && k.say !== 'tag' && G.room[k.cell] === m.room && Math.hypot(k.x - m.x, k.z - m.z) < Math.min(7, 1.5 + seconds * 1.8)).sort((p, q) => Math.hypot(p.x - m.x, p.z - m.z) - Math.hypot(q.x - m.x, q.z - m.z)).slice(0, 6 - m.n);
    if (!near.length) return; const cells = []; for (let z = Math.floor(m.z) - 2; z <= m.z + 2; z++) for (let x = Math.floor(m.x) - 2; x <= m.x + 2; x++) { if (x < 0 || z < 0 || x >= GX || z >= GZ) continue; const c = ci(m.f, x, z), d = Math.hypot(x + .5 - m.x, z + .5 - m.z); if (d > .9 && d < 2.6 && !G.solid[c] && G.room[c] === m.room && L.isFloor(m.f, x, z) === L.isFloor(m.f, Math.floor(m.x), Math.floor(m.z)) && !G.info.get(m.room)?.doors.some(q => q.x === x && q.z === z) && !m.cells.has(c)) cells.push({ c, d }); }
    cells.sort((p, q) => p.d - q.d); near.forEach((k, i) => { if (!cells[i]) return; m.n++; m.cells.add(cells[i].c); release(k); setJob(k, watchMend(k, m, spot(cells[i].c), seconds)); });
  }
  function* watchMend(k, m, p, seconds) {
    k.say = 'watch'; const end = time + seconds + 2; yield go(k, p, Math.max(k.pace, 2.6)); while (!m.done && !m.gone && time < end) { k.face = Math.atan2(m.x - k.x, m.z - k.z); k.anim = pick(['idle', 'idle', 'point']); yield .4; }
    if (m.done) { k.face = Math.atan2(m.x - k.x, m.z - k.z); k.anim = 'clap'; yield rand(1.3, 1.8); k.mood = Math.min(100, k.mood + 3); }
  }
  // The caretaker: repairs first, then what lies about.
  function* cleaner(a) {
    a.tray = false; const bad = new Set();
    for (;;) {
      const j = jobOf(a); if (j) { yield* mendIt(a, j); continue; }
      a.say = 'clean'; let b = null, bd = 1e9; for (const l of L.s.litter) if (!bad.has(l.id)) { const c = G.many && cellAt(l.f, l.x, l.z), d = G.many && houseAt(c) !== houseAt(a.cell) ? far(a.cell, c) : Math.hypot(l.x - a.x, l.z - a.z) + Math.abs(l.f - a.f) * 25; if (d < bd) { bd = d; b = l; } }
      if (b) { const c = cellAt(b.f, b.x, b.z); if (yield go(a, { x: clamp(b.x + .25, cxyz(c).x + .1, cxyz(c).x + .9), z: b.z, y: b.f * FH, cell: c, rot: -PI / 2 }, clock.on ? 2.9 : 2)) { a.anim = 'sweep'; if (chance(.2)) fx('😤', a); yield 1.2; if (pickLitter(b.id)) a.done = (a.done || 0) + 1; } else { bad.add(b.id); yield .5; } }
      else if (yield go(a, L.s.doors.length ? chance(.6) ? hang(a.f, houseAt(a.cell)) : about(a) : outside(), 1.8)) { a.anim = 'sweep'; yield rand(3, 5); a.anim = 'idle'; if (chance(.3)) fx('✨', a); yield 1.2; bad.clear(); } else yield 1;
    }
  }
  function* cook(a) {
    const big = a.ref.role === 'cook', own = l => take(a, shuffle(l).filter(p => !agents.some(o => o !== a && o.place && o.place.f === p.f && Math.hypot(o.place.x - p.x, o.place.z - p.z) < .6))); // a place where nobody else of the kitchen works, also round a corner
    for (;;) {
      a.say = big ? 'cook' : 'wash'; const fed = L.kitchen(), r = L.readyRooms(big || fed === 'kitchen' ? 'kitchen' : 'dish')[0] || L.readyRooms('kitchen')[0], T = vehicles.find(v => v.kind === 'truck' && v.boxes > 0 && v.parked);
      if (!r || clock.on && clock.slot >= 6 || !clock.on) { const j = idle(a), end = time + 12; let v; while (time < end) { const n = j.next(v); v = yield n.value; } release(a); continue; }
      const work = [...inRoom(r, 'counter'), ...inRoom(r, 'fridge')], can = L.ready('canteen') && L.s.classes.some(c => c.plan[clock.slot]?.k === 'lunch') && L.readyRooms('canteen'), nr = Math.max(0, L.s.workers.filter(w => ['cook', 'washer'].includes(w.role)).indexOf(a.ref)); release(a);
      if (T) { // boxes from the truck to the kitchen
        const c = cellAt(0, T.x + 1.6, T.z + .8); if ((yield go(a, spot(c, { rot: -PI / 2 }), 2.7)) && T.boxes > 0) { T.boxes--; a.tray = L.s.food; fx('📦', a); yield .5; yield go(a, own(work) || standIn(r), 2.2); a.tray = false; yield .5; } else yield 1; continue;
      }
      if (can) { // hands out lunch beside the canteen door
        const q = can[nr % can.length], d = doorAt(q, a.x, a.z), l = [...G.info.get(q.id).free].sort((p, q) => dist(p, d) - dist(q, d)); const at = l[Math.floor(nr / can.length) % l.length]; if (at !== undefined && (yield go(a, spot(at), 2.6))) { const z = cxyz(at); a.face = Math.atan2(d.x + .01 - z.x, d.z - z.z); a.anim = pick(['wave', 'point', 'idle']); yield rand(1.5, 3); } else yield 1; continue;
      }
      const helped = big && L.s.workers.some(w => w.role === 'washer'), main = big && (helped || clock.slot < 4) ? 'stove' : 'sink', p = own(inRoom(r, helped || chance(.75) ? main : 'counter')) || own(inRoom(r, main)) || own(inRoom(r, 'counter')); // with a washer there the cook keeps to the stove
      if (!p || !(yield go(a, p))) { release(a); a.anim = 'idle'; yield 1; continue; }
      const cooks = p.o.t === 'stove'; a.anim = cooks ? 'cook' : 'wash'; yield rand(3, 5); if (cooks && chance(.25)) { const good = chance(.7); fx(good ? '😋' : '🔥', a); yield 1.1; if (!good) { a.anim = 'jump'; yield .8; } } else if (chance(.3)) fx(cooks ? '♨️' : '🫧', a);
    }
  }
  const dist = (c, d) => { const p = cxyz(c); return Math.abs(p.x - d.x) + Math.abs(p.z - d.z); };

  /* ---------- litter ---------- */
  function litter(a, kind, k, always, where) {
    if (instant || L.s.opts.litter === 'none' || L.s.litter.length >= 40 || a.hidden || a.z > NZ - .2 || !always && !chance(L.litterChance() * k)) return;
    const from = where?.cell ?? a.cell, o = cxyz(from), id = G.room[from], inn = L.isFloor(o.f, o.x, o.z); if (G.info.get(id)?.r.type === 'stairs') return;
    const free = (x, z) => x >= 0 && z >= 0 && x < GX && z < NZ && G.room[ci(o.f, x, z)] === id && !G.solid[ci(o.f, x, z)] && L.isFloor(o.f, x, z) === inn, at = [[0, 0], ...AROUND].map(([x, z]) => [o.x + x, o.z + z]).find(q => free(...q)); if (!at) return;
    const [x, z] = at, side = (p, dx, dz) => +(p + rand(free(x - dx, z - dz) ? .1 : .4, free(x + dx, z + dz) ? .9 : .6)).toFixed(2); // on free floor, a good step from walls and furniture
    L.s.litter.push({ id: L.s.id++, kind, x: side(x, 1, 0), z: side(z, 0, 1), f: o.f }); emit('litter');
  }
  function pickLitter(id) { const l = L.s.litter, i = l.findIndex(e => e.id === id); if (i < 0) return false; const [e] = l.splice(i, 1); emit('fx', { icon: '✨', x: e.x, y: e.f * FH + .3, z: e.z, f: e.f }); emit('litter'); return true; }

  /* ---------- cars, bus, truck ---------- */
  const line = (...p) => p, curve = (a, b, c, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
  function drive(v, pts, { back = false, max = 9 } = {}) {
    const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = at[at.length - 1]; let d = 0, hold = 0, wait = 0; v.v ||= 0;
    const P = s => { s = clamp(s, 0, len); let i = 1; while (i < pts.length - 1 && at[i] < s) i++; const k = (s - at[i - 1]) / (at[i] - at[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    return dt => {
      const n = P(d + 1.9 + v.v * .2); // lets people pass first
      if (fun.halt?.(v, ...n) && (v.halted = (v.halted || 0) + dt) < 12) { v.v = 0; return false; }
      if (hold < 2.5 && n[1] < 33 && agents.some(o => !o.hidden && !o.f && Math.abs(o.x - n[0]) < .9 && Math.abs(o.z - n[1]) < 1.1)) { hold += dt; v.v = Math.max(0, v.v - dt * 22); } else v.v = Math.min(max, v.v + dt * 7, Math.sqrt(2 * 6 * Math.max(0, len - d)) + .25);
      const lane = q => q > 32.8 && q < 34.8, first = !back && v.x < EAST && lane(v.z) && wait < 25 && vehicles.some(o => o !== v && !o.gone && lane(o.z) && o.x < v.x && v.x - o.x < 2.3 + (o.kind === 'car' ? 1.5 : 3) + (v.kind === 'car' ? .6 : 2)); if (first) { v.v = 0; wait += dt; } // one after another
      const kerbs = v.kind !== 'car' && lane(v.z) && vehicles.some(o => o.kerb && o.parked && Math.abs(o.x - v.x) < 6); v.dodge = (v.dodge || 0) + ((kerbs ? .75 : 0) - (v.dodge || 0)) * Math.min(1, dt * 3);
      d += v.v * dt; const p = P(d), a = P(d - .7), b = P(d + .7); v.x = p[0]; v.z = p[1] + v.dodge; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > .05) v.rot = Math.atan2(b[0] - a[0], b[1] - a[1]) + (back ? PI : 0); if (d >= len) { v.v = 0; return true; } return false;
    };
  }
  const WEST = -14, EAST = GX + 14;
  function spawn(kind, color, x, z, rot, job) { const v = { id: kind + '-' + ++vid, kind, color, x, z, rot, hidden: false, v: 0, wait: null }; v.job = job(v); vehicles.push(v); return v; }
  function* roll(v, ...a) { yield drive(v, ...a); }
  function* busTrip(v, s, mode) { // mode: come, home, hello
    const x = centre(s).x, z = LANE.west; yield* roll(v, line([EAST, z], [x, z])); emit('fx', { icon: '🚌', x, y: 2, z, f: 0 }); v.crowd = agents.filter(a => a.byBus).length; v.open = true;
    const wait = p => agents.some(a => a.kind === 'kid' && a.byBus && !a.dead && p(a));
    if (mode === 'come') { let t = 14; yield dt => (t -= dt) < 0 || t < 12.5 && !wait(a => a.hidden); }
    else if (mode === 'home') {
      let t = 46; yield dt => (t -= dt) < 0 || clock.slot >= 6 && !wait(a => !a.gone && a !== late);
      if (late && !late.gone && !late.hidden && stop()) { // "Wait for me!"
        v.open = false; const far = Math.max(4, x - 5); yield* roll(v, line([x, z], [far, z]), { max: 4 }); if (late) fx('📢', late); v.open = true; let w = 24; yield dt => (w -= dt) < 0 || !late || late.gone; yield .5;
      }
    } else yield 2.5;
    v.open = false; yield .4; yield* roll(v, line([v.x, z], [WEST, z]));
  }
  function* truckTrip(v, o) {
    const x = centre(o).x, z = LANE.west, bay = [...curve([x + 4, z], [x, z], [x, z - 3.6]), [x, centre(o).z]]; yield* roll(v, [[EAST, z], ...bay], { max: 7.5 });
    v.parked = true; v.boxes = L.kitchen() ? 3 : 0; emit('fx', { icon: '📦', x, y: 1.6, z: v.z, f: 0 }); let t = v.boxes ? 34 : 7, e = 2; yield dt => { t -= dt; if (!v.boxes) e -= dt; return t < 0 || v.boxes === 0 && e < 0 && t < 31; };
    v.parked = false; v.boxes = 0; yield* roll(v, bay.slice().reverse(), { back: true, max: 2.6 }); yield .3; yield* roll(v, line([v.x, z], [WEST, z]));
  }
  function* carTrip(v, a, o, i) {
    const x = centre(o).x + CAR_X[i], z = LANE.west; v.lot = o; v.place = i; yield 0.01; yield* roll(v, [[EAST, z], ...curve([x + 3, z], [x, z], [x, z - 3]), [x, centre(o).z]], { max: 8 }); v.parked = true; for (;;) yield 60;
  }
  // A place to stop at the kerb, away from the bus stop and the driveways; two wheels on the pavement.
  function kerb() {
    const no = [...things('busstop').map(o => [centre(o).x, 7]), ...things('truck').map(o => [centre(o).x + 1, 5.5]), ...things('cars').map(o => [centre(o).x + 1, 7]), ...vehicles.filter(v => v.kerb && !v.gone).map(v => [v.kerb, 4.4])];
    const l = []; for (let x = 3; x < GX - 1; x += 1.5) if (no.every(([c, r]) => Math.abs(c - x) >= r)) l.push(x); return l.length ? pick(l) : null;
  }
  function* family(v, P, x) {
    const z = LANE.west; yield* roll(v, [[EAST, z], ...curve([x + 5, z], [x + 2.5, z], [x + 1.6, 31.9]), [x, 31.9]], { max: 8 }); v.parked = true; let t = 0; yield dt => v.go || !agents.includes(P) || (t += dt) > (feast.on ? 400 : 150);
    yield .4; v.parked = false; v.kerb = 0; yield* roll(v, [[x, 31.9], ...curve([x - 1.6, 31.9], [x - 2.5, z], [x - 5, z]), [WEST, z]], { max: 8 });
  }
  function* passing(v) { yield* roll(v, line([WEST, LANE.east], [EAST, LANE.east]), { max: rand(7, 10) }); }
  function cars(fresh) { // every teacher with a place has a car; a new car park fills up at once
    if (empty || clock.kind === 'holiday') return;
    const lots = things('cars'), teachers = agents.filter(a => a.kind === 'teacher' && !a.leaving && !a.dead);
    if (fresh) for (const v of vehicles) if (v.kind === 'car' && v.lot) v.gone = true;
    teachers.forEach((a, n) => {
      const o = lots[n >> 2]; if (a.car && (a.car.gone || !lots.some(l => l.id === a.car.lot.id && l.x === a.car.lot.x))) { a.car.gone = true; a.car = null; }
      if (o && !a.car) { const taken = new Set(teachers.map(t => t.car).filter(c => c && c.lot.id === o.id).map(c => c.place)), i = [0, 1, 2, 3].find(i => !taken.has(i)); if (i === undefined) return; const hue = CAR_COLORS[a.ref.id % CAR_COLORS.length]; a.car = spawn('car', hue, EAST, LANE.west, -PI / 2, v => carTrip(v, a, o, i)); a.car.lot = o; a.car.place = i; a.car.wait = { t: n * 1.1 }; }
    });
  }
  let nextCar = 3, known = new Set();
  function traffic(dt) {
    if ((nextCar -= dt) < 0) { nextCar = rand(7, 16); spawn('car', pick(CAR_COLORS), WEST, LANE.east, PI / 2, passing); }
    for (const v of vehicles) {
      const w = v.wait; if (w?.t !== undefined ? (w.t -= dt) > 0 : w?.fn && !w.fn(dt)) continue;
      const r = v.job.next(); if (r.done) v.gone = true; else v.wait = typeof r.value === 'number' ? { t: r.value } : { fn: r.value };
    }
    for (let i = vehicles.length - 1; i >= 0; i--) if (vehicles[i].gone) vehicles.splice(i, 1);
  }

  /* ---------- keeping up with the school ---------- */
  function person(kind, ref, cls, n) {
    const a = { id: kind === 'kid' ? 1e5 + cls.id * 10 + n : ref.id, kind, ref, cls: cls ? cls.id : null, c: cls, n, look: ref.look, size: kind === 'kid' ? .74 + (cls.grade - 1) * .0325 : 1.12, x: 0, y: 0, z: 0, f: 0, inside: false, rot: 0, anim: 'idle', phase: rnd(), bag: false, tray: false, hidden: true, mood: 60,
      face: 0, lx: rand(-.2, .2), lz: rand(-.2, .2), pace: kind === 'kid' ? rand(2, 2.6) : 2, fast: rand(3.1, 3.7), hurry: rand(3.4, 4.4), v: 2, outside: true, gone: kind === 'kid', sx: 0, sz: 0 };
    if (cls) a.mood = clamp(cls.happy + rand(-15, 15), 5, 100); put(a, -2, GZ + .5); agents.push(a); people.set(ref, a); return a;
  }
  function wipe() { leavers = null; empty = false; visits.clear(); feast.stop(); busy.clear(); covered.clear(); guests.length = 0; party = 0; today = null; agents.length = 0; vehicles.length = 0; people.clear(); held.clear(); rooms.clear(); for (const k in moving) delete moving[k]; late = null; }
  const tally = () => L.s.classes.length + ',' + L.s.classes.reduce((h, c) => c.kids.reduce((h, k) => (h * 31 + k.id) % 1e9, h + c.id), 7) + ',' + L.s.teachers.length + ',' + L.s.workers.length + ',' + (L.s.teachers.at(-1)?.id || 0) + ',' + (L.s.workers.at(-1)?.id || 0);
  function sync() {
    const fresh = L.s !== state; if (fresh) { state = L.s; chalk.clear(); wipe(); clock.on = false; clock.min = OPEN; clock.slot = -1; snapped = new Set(L.s.mend.now.map(b => b.id)); }
    if (fresh || L.version !== version) rebuilt(fresh);
    const live = new Set(); count = tally();
    for (const c of L.s.classes) c.kids.forEach((k, n) => { live.add(k); const a = people.get(k) || person('kid', k, c, n); a.n = n; });
    for (const t of L.s.teachers) { live.add(t); if (!people.has(t)) { const a = person('teacher', t); if (fresh) place(a); } }
    for (const w of L.s.workers) { live.add(w); if (!people.has(w)) { const a = person('worker', w); if (fresh) place(a); } }
    for (const [ref, a] of people) if (!live.has(ref)) { people.delete(ref); release(a); if (a.hidden || a.kind === 'kid') a.dead = true; else { a.leaving = true; if (a.car) a.car.gone = true; for (const [k, r] of rooms) if (r.t === a) rooms.delete(k); setJob(a, null); } }
    const kids = agents.filter(a => a.kind === 'kid' && !a.dead); kids.forEach((a, i) => { a.trip = small(a) ? (L.isF(a.c) ? TINY : TRIPS)[(a.n * 3 + a.cls) % 8] : 'bus'; if (a.trip === 'bus' && !stop()) a.trip = 'foot'; a.byBus = !small(a) || a.trip === 'bus'; a.turnNo = i; });
    for (const a of kids) if (clock.on && clock.slot < 5 && a.gone && a.job === undefined) { a.gone = false; fromGate(a); }
    sweep(); cars();
  }
  // Just accepted and still at the gate: jumps, then goes in from there, a small one with the parent.
  function fromGate(a) {
    const q = gate.take(a.ref.id); if (!q) return; const at = (b, o, anim) => { put(b, o.x, o.z); b.rot = b.face = o.rot; b.hidden = b.gone = false; b.outside = true; b.over = { anim, t: 1.8, was: 'idle' }; }; at(a, q.k, 'jump'); a.job = a.wait = null;
    if (small(a)) { const P = spawnParent(a, 'come'); at(P, q.p, 'clap'); P.look = q.p.look; P.trip = 'foot'; P.push = undefined; } else gate.home(q.k, q.p);
  }
  function place(a) { const l = G.hang.flat(), c = l.length ? pick(l) : G.entries.length ? pick(G.entries) : ci(0, Math.floor(rand(14, 30)), GZ), p = cxyz(c); put(a, p.x + .5, p.z + .5, p.f); a.outside = false; a.hidden = false; a.job = undefined; }
  function sweep() { for (let i = agents.length - 1; i >= 0; i--) if (agents[i].dead) { release(agents[i]); agents.splice(i, 1); } }
  // Something was built or erased while people are walking about.
  function rebuilt(first) {
    survey(); invite(); look = 0;
    const out = new Set([...L.s.out, ...L.s.items, ...(L.s.wall || [])]), ids = new Map(); for (const o of out) ids.set(o.id, o);
    const n = L.s.litter.length; L.s.litter = L.s.litter.filter(l => !l.f || L.isFloor(l.f, Math.floor(l.x), Math.floor(l.z))); if (n !== L.s.litter.length) emit('litter');
    for (const a of agents) {
      if (a.hidden) { if (a.place && !ids.has(a.place.thing.id)) release(a); continue; }
      if (a.tied) continue; // the parent looks after that
      const s = a.seg, ramp = s?.stair !== undefined && [0, 1].every(k => L.roomAt(s.stair + k, Math.floor(a.x), Math.floor(a.z))?.type === 'stairs'); if (ramp) continue;
      const p = a.place, o = p && ids.get(p.thing.id), same = o && o.x === p.thing.x && o.z === p.thing.z && placesOf(o).some(q => q.i === p.i && q.cell === p.cell && Math.hypot(q.x - p.x, q.z - p.z) < .01); // the way to it may have changed too
      if (a.off && same && (a.f || !L.isFloor(0, cxyz(a.cell).x, cxyz(a.cell).z))) continue;       // still on the swing
      const wasOff = a.off || a.on; a.on = false; a.seg = null; a.off = false;
      if (a.x >= 0 && a.x < GX && a.z >= 0 && a.z < NZ) a.cell = cellAt(a.f, a.x, a.z); a.y = a.f * FH;
      if (a.f && !L.isFloor(a.f, Math.floor(a.x), Math.floor(a.z))) { release(a); rescue(a); setJob(a, null); continue; }
      const g = a.wait?.goal, bad = g && (g.o && !ids.has(g.o.id) || g.cell >= 0 && cxyz(g.cell).f && !L.isFloor(cxyz(g.cell).f, cxyz(g.cell).x, cxyz(g.cell).z));
      if (p && !same || wasOff || a.wait?.fn && !a.leaving && !a.gone && !(a.x < 0 || a.x > GX || a.z > NZ) || bad || a.group) { release(a); if (a.outside && !a.gone && !bad) continue; setJob(a, null); }
      else if (a.room && (!G.info.has(a.room) || a.wait?.t !== undefined && ['teach', 'lesson', 'alone'].includes(a.say) && G.room[a.cell] !== a.room && !a.outside) || clock.on && !a.outside && lessonMoved(a) || G.many && a.say === 'teach' && g && G.room[g.cell] && G.room[a.cell] !== G.room[g.cell]) { a.room = 0; release(a); setJob(a, null); }
      else if (a.wait?.t !== undefined && !G.room[a.cell] && L.nextCell(a.cell, PAVE) === -1 && a.cell !== PAVE) { release(a); rescue(a); setJob(a, null); }
    }
    for (const [k, r] of rooms) if (!r.t?.job || !G.info.has(r.room)) rooms.delete(k);
    for (const id of chalk.keys()) if (!inRoom(G.info.get(id)?.r, 'board').length) chalk.delete(id);
    for (const o of L.s.out) { if (!first && !known.has(o.id) && !clock.on) { if (o.t === 'busstop' && !bus()) spawn('bus', C.red, EAST, LANE.west, -PI / 2, v => busTrip(v, o, 'hello')); if (o.t === 'truck' && !vehicles.some(v => v.kind === 'truck')) spawn('truck', C.white, EAST, LANE.west, -PI / 2, v => truckTrip(v, o)); } }
    known = new Set(L.s.out.map(o => o.id)); cars();
  }
  function lessonMoved(a) {
    const i = a.early ?? clock.slot, kid = a.kind === 'kid'; if (i < 0 || i > 5 || a.kind === 'worker' || a.kind === 'parent' || !kid && !['teach', 'wait', 'lead'].includes(a.say)) return false;
    const c = kid ? a.c : L.s.classes.find(k => k.plan[i]?.k === 'lesson' && k.plan[i].t === a.ref.id); if (!c) return !kid;
    return c.plan[i]?.k === 'lesson' && (!kid || a.say === 'lesson') && (special(c, i) || home(c))?.id !== a.room;
  }

  /* ---------- the clock ---------- */
  let fetched = false, called = false, trucked = false, homeBus = false, planOf = '';
  function startDay({ min = OPEN } = {}) {
    if (clock.on) return; sync(); const kind = clock.kind; if (empty !== (kind === 'holiday')) shut(!empty); feast.stop(); visits.clear(); party = 0; covered.clear(); washed.wc = washed.lunch = 0; clock.on = true; clock.min = OPEN; clock.slot = -1; trucked = homeBus = false; held.clear(); rooms.clear(); chalk.clear(); planOf = '';
    for (const a of agents) { a.place = null; a.on = a.sit = false; a.parent = a.behind = null; a.look4 = false; helmet(a, false); a.hand = 0; if (a.leaving || a.kind === 'parent' || a.kind === 'guest') { a.dead = true; continue; } a.outside = true; a.hidden = true; a.loo = null; a.veil = a.covered = false; a.unwashed = 0; a.gone = false; a.off = false; a.tray = false; a.left = chance(.5); a.early = undefined; a.far = false; a.went = a.told = null; setJob(a, null); if (a.kind === 'kid') a.mood = clamp(a.c.happy + rand(-15, 15), 5, 100); }
    sweep(); if (kind === 'holiday') { for (const a of agents) a.gone = true; L.s.min = OPEN; if (min > OPEN) { clock.min = clamp(min, OPEN, REST); L.s.min = Math.round(clock.min); } return; }
    cars(true); for (const a of agents) if (a.car?.gone) a.car = null; cars();
    if (min <= OPEN) for (const a of agents.filter(a => a.kind === 'kid')) fromGate(a);
    for (let i = vehicles.length - 1; i >= 0; i--) if (vehicles[i].gone || vehicles[i].kind === 'bus' || vehicles[i].kerb !== undefined) vehicles.splice(i, 1);
    if (stop() && L.kids()) spawn('bus', C.red, EAST, LANE.west, -PI / 2, v => busTrip(v, stop(), 'come'));
    const kids = agents.filter(a => a.kind === 'kid'); late = kids.length > 5 ? pick(kids.filter(a => !small(a))) || null : null; L.s.min = OPEN; fetched = false; if (kind === 'feast') { late = null; feast.start(OPEN, min > OPEN); } visits.plan(); for (const a of agents) a.eager = a.kind === 'kid' && !!visits.here(a.c, 0); // a guest first thing: they cannot wait
    if (min > OPEN) resume(clamp(min, OPEN, OVER + 5));
  }
  // The day goes on after loading: everybody is where they would be by now.
  function resume(min) {
    if (feast.on) return resumeFeast(min);
    clock.min = min; clock.slot = min < FIRST ? -1 : Math.min(6, Math.floor((min - FIRST) / 60)); trucked = min >= 630; L.s.min = Math.round(min);
    for (let i = vehicles.length - 1; i >= 0; i--) if (vehicles[i].kind !== 'car') vehicles.splice(i, 1);
    for (const v of vehicles) if (v.lot) { const o = centre(v.lot); v.x = o.x + CAR_X[v.place]; v.z = o.z; v.rot = PI; v.parked = true; v.wait = { t: 1e9 }; }
    for (const a of agents) { place(a); a.gone = false; const r = a.c && home(a.c); if (r) { const g = seat(a, r, sitsAt(a.c)); put(a, g.x, g.z, r.f); a.cell = g.cell; a.at = g.key; } a.job = a.wait = null; }
    if (clock.slot === 6) return void (homeT = 0);
    visits.resume(); resumeBoards(); instant = true; try { for (const grown of [true, false]) for (let i = 0; i < 9; i++) for (const a of agents) if ((a.kind !== 'kid') === grown) run(a, .5); clouds(1); } finally { instant = false; }
    for (const a of agents) a.rot = a.face;
  }
  function resumeFeast(min) {
    clock.min = min; L.s.min = Math.round(min); for (let i = vehicles.length - 1; i >= 0; i--) if (vehicles[i].kind !== 'car') vehicles.splice(i, 1);
    for (const a of agents) { place(a); a.gone = false; } sweep(); const step = feast.start(min); for (const a of agents.filter(small)) if (!parentOf(a)) { const P = spawnParent(a, 'come'); P.stage = 'stay'; P.trip = P.trip === 'bus' ? 'bus' : 'foot'; P.push = undefined; P.hidden = false; feast.dress(); }
    if (step === 'home') { clock.slot = 6; homeT = 0; return; } instant = true; try { for (const grown of [true, false]) for (let i = 0; i < 6; i++) for (const a of agents) if ((a.kind !== 'kid') === grown) run(a, .5); } finally { instant = false; } for (const a of agents) a.rot = a.face;
  }
  // Holidays: nobody is there, no car either; and everybody is back on the morning after.
  const REST = 870; function shut(on) {
    empty = on; for (const a of agents) if (a.kind !== 'kid') { release(a); if (on) { if (a.kind === 'parent' || a.kind === 'guest') a.dead = true; a.hidden = a.outside = a.gone = true; a.car = null; } else if (!a.leaving) { place(a); a.gone = false; } setJob(a, null); } else if (on) { a.hidden = a.outside = a.gone = true; }
    if (on) for (const v of vehicles) if (v.lot) v.gone = true; sweep(); if (!on) cars();
  }
  const endNow = () => { if (!clock.on || clock.kind !== 'holiday') return false; finish(); return true; };
  function bell(slot) {
    clock.slot = slot; called = false; leavers = null; const eats = new Set(agents.filter(a => a.kind === 'kid' && a.early === slot && a.c.plan[slot]?.k === 'lunch' || a.far && a.early === slot && (a.line || a.wait?.goal))); rooms.clear(); for (const a of agents) { a.early = undefined; a.far = false; a.fetch = 0; } marched.clear(); for (const Y of G.yards) for (const k in Y.tag) delete Y.tag[k]; planOf = ''; emit('bell', { slot }); if (slot === 6) homeT = 0;
    for (const a of agents) if (!a.leaving && !a.outside && a.kind !== 'parent' && a.kind !== 'guest') { if (a.kind === 'worker' && (slot !== 6 || a.job4) || eats.has(a)) continue; const nap = a.anim === 'nap' && !a.hidden; a.tray = false; if (!a.unwashed) release(a); /* keeps the sink */ setJob(a, null); if (nap) { a.over = { anim: 'jump', t: .7 }; fx('😳', a); } }
  }
  // Shortly before the bell those who play or rest set off for the next lesson.
  function callIn(i) {
    called = true; const lesson = c => c?.plan[i]?.k === 'lesson';
    for (const a of agents) if (!a.outside && !a.leaving && (a.kind === 'kid' ? lesson(a.c) && ['play', 'free'].includes(a.c.plan[i - 1]?.k) || lesson(a.c) && a.c.plan[i - 1]?.k === 'lunch' && !a.tray && a.say !== 'lunch' && a.say !== 'sandwich' : a.kind === 'teacher' && (a.say !== 'teach' && a.say !== 'host' || L.s.classes.every(c => c.plan[i - 1]?.t !== a.ref.id)) && L.s.classes.some(c => lesson(c) && c.plan[i].t === a.ref.id))) { a.early = i; if (!a.unwashed) release(a); setJob(a, null); }
  }
  /* Before a lunch the children set off a few seconds before the bell, one after another, so that the taps are in use all the time:
     the more children there are for a tap, the sooner. Only when there is a basin to go to. */
  let leavers = null, stroll = 0; const marched = new Set(), slotLong = () => L.s.classes.some(c => ['play', 'lunch'].includes(c.plan[clock.slot]?.k)) ? BREAK : HOUR;
  /* Several houses: whoever has the next lesson in another one sets off so that they are there about as soon as they would be in one big house.
     A class goes together, in a loose line, with the teacher in front when that one can come. a.line: { v, at, side }; a.far: the bell does not begin the way anew. */
  const early = (a, i, line) => { a.early = i; a.far = true; release(a); setJob(a, null); a.line = line || null; }, washing = a => a.say === 'wc' || a.say === 'hands' || !!a.unwashed, nextRoom = (c, i) => { const r = c.plan[i]?.k === 'lesson' && (special(c, i) || home(c)); return r && L.linked(r) ? r : null; };
  const paceOf = d => d > 24 ? 3.7 : d > 14 ? 3.4 : 3, lessonOf = (a, i) => L.s.classes.find(c => c.plan[i]?.k === 'lesson' && c.plan[i].t === a.ref.id);
  function* leads(a, r, v) { a.say = 'lead'; a.room = 0; a.bag = false; if (yield go(a, besideDoor(r), v)) { a.anim = 'wave'; fx('👋', a); yield 1.4; } }
  function* fetches(a, R) { a.say = 'lead'; a.room = 0; a.bag = false; if (yield go(a, besideDoor(R), 3.4)) for (;;) { a.anim = pick(['idle', 'idle', 'wave']); yield 1; } } // waits for the class at its door
  function ahead4(c, i, R, r, v) { // who walks in front from room R to room r
    const h = houseOf(R), next = agents.find(a => a.kind === 'teacher' && c.plan[i].k === 'lesson' && a.ref.id === c.plan[i].t && !a.outside && !a.leaving), now = rooms.get(c.id)?.t, can = a => a && !a.leaving && a.kind === 'teacher' && (a.early === undefined || a.fetch === c.id && a.early === i) && houseAt(a.cell) === h;
    if (can(next) && (next === now || next.say !== 'teach')) return early(next, i, { v, at: 0, side: 0 }); if (!can(now)) return; const own = lessonOf(now, i), o = own && nextRoom(own, i);
    if (own) { if (o && houseOf(o) === houseOf(r)) early(now, i, { v, at: 0, side: 0 }); return; } early(now, i); setJob(now, leads(now, r, v));
  }
  const aheadOf = (c, i) => { const r = i < 6 && nextRoom(c, i), R = home(c); if (!r || !R || houseOf(r) === houseOf(R)) return 0; const d = far(doorCell(R), doorCell(r)); return clamp(d / paceOf(d) - 1, 0, 9); }; // seconds before the bell that a class sets off to another house
  function setOff(dt) {
    if ((stroll -= dt) > 0) return; stroll = .2; const i = clock.slot + 1; if (i > 5) return; const t = i ? tillBell() : (FIRST - clock.min) * .9; if (t > 23 || t <= 0) return; 
    for (const c of L.s.classes) {
      if (i && visits.on(c, i - 1)) continue; /* the guest ends in time for them */ const r = nextRoom(c, i), R = !i ? home(c) : c.plan[i - 1]?.k === 'lesson' ? special(c, i - 1) || home(c) : null; if (!r) continue; const h = houseOf(r), key = c.id, all = agents.filter(a => a.cls === c.id && a.kind === 'kid' && a.early === undefined && !a.outside && !a.leaving && !a.gone && !washing(a));
      if (R && G.info.has(R.id) && houseOf(R) !== h && !marched.has(key)) {
        const l = all.filter(a => G.room[a.cell] === R.id), d = far(doorCell(R), doorCell(r)), v = paceOf(d), when = Math.min(12, d / v + Math.min(3.9, l.length * .16) - 5);
        const T = t > when && !marched.has('f' + key) && l.length && agents.find(a => a.kind === 'teacher' && a.ref.id === c.plan[i].t && a.early === undefined && !a.outside && !a.leaving && !lessonOf(a, i - 1) && houseAt(a.cell) !== houseOf(R)); if (T && t < when + far(T.cell, doorCell(R)) / 3.4 + 1) { marched.add('f' + key); early(T, i); T.fetch = key; setJob(T, fetches(T, R)); }
        if (t > when) continue; marched.add(key);
        const e = doorAt(R, cxyz(doorCell(r)).x, cxyz(doorCell(r)).z) || R; ahead4(c, i, R, r, v); l.sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)).forEach((a, n) => early(a, i, { v: v + .1, at: .3 + n * .16, side: n % 2 ? 1 : -1 }));
      } else if (t < 14) for (const a of all) if (houseAt(a.cell) !== h && !a.tray && !['lunch', 'sandwich', 'queue'].includes(a.say) && t < Math.min(12, far(a.cell, doorCell(r)) / a.hurry - 1)) early(a, i);
    }
    if (t < 14) for (const a of agents) if (a.kind === 'teacher' && a.say !== 'host' && a.early === undefined && !a.outside && !a.leaving) { const c = lessonOf(a, i), r = c && nextRoom(c, i); if (r && houseOf(r) !== houseAt(a.cell) && t < Math.min(10, far(a.cell, doorCell(r)) / 3.8 - 1)) early(a, i); }
  }
  function trickle(i) {
    if (!leavers) {
      leavers = []; for (const r of L.readyRooms('canteen')) {
        const taps = inRoom(r, 'basin').filter(p => p.cell >= 0).length, l = taps || G.many ? agents.filter(a => a.kind === 'kid' && !a.gone && !a.outside && !a.leaving && a.c.plan[i]?.k === 'lunch' && a.c.plan[i - 1]?.k !== 'lunch' && canteenOf(a, i) === r) : [];
        const lead = taps ? clamp(l.length / taps * TURN - 4, 3, 6.5) : 0, over = a => G.many && houseAt(a.cell) !== houseOf(r) ? clamp(far(a.cell, doorCell(r)) / 3.6 - 2.5, 0, 12) : 0;
        l.forEach((a, n) => { const add = over(a), row = add > 0 && a.c.plan[i - 1]?.k === 'lesson'; if (taps || add) leavers.push({ a, t: lead * (1 - n / l.length * .6) + add + (taps ? 0 : (l.length - n) * .1), add, row: row && n % 2 * 2 - 1, r }); });
      }
    }
    const t = tillBell(); for (const o of leavers) if (o.t > t && !o.gone) { const a = o.a; if (a.say === 'wc' || a.say === 'hands' || a.say === 'guest' || a.unwashed) continue; o.gone = true; if (a.dead || a.leaving) continue; a.early = i; release(a); setJob(a, null); if (o.add) a.far = true; if (o.row) { const R = i && (special(a.c, i - 1) || home(a.c)); if (R && !marched.has(a.cls)) { marched.add(a.cls); ahead4(a.c, i, R, o.r, 3.4); } a.line = { v: 3.5, at: 0, side: o.row }; } }
  }
  function tick(dt) {
    if (empty) { clock.min += dt * 7; L.s.min = Math.floor(clock.min); if (clock.min >= REST) finish(); return; } // about a minute
    if (feast.on) {
      clock.min += feast.tick(dt); L.s.min = Math.floor(clock.min); const kids = agents.some(a => a.kind === 'kid' && !a.gone); if (!homeBus && ['cheer', 'home'].includes(feast.step) && stop() && kids) { homeBus = true; spawn('bus', C.red, EAST, LANE.west, -PI / 2, v => busTrip(v, stop(), 'home')); }
      if (feast.step === 'home') { clock.slot = 6; homeT += dt; if (homeT > 2 && !kids || homeT > 75) finish(); } return;
    }
    visits.tick(dt);
    const m = clock.min, kids = agents.length && L.s.classes.length, rate = m < FIRST ? 30 / 27 : m < OVER ? 60 / (L.s.classes.some(c => c.plan[clock.slot]?.k === 'play' || c.plan[clock.slot]?.k === 'lunch') ? BREAK : HOUR) : .8;
    clock.min = m + dt * rate * (kids ? 1 : 4); L.s.min = Math.floor(clock.min);
    if (m < FIRST && clock.min >= FIRST) return bell(0);
    if (m < OVER) { const slot = Math.floor((clock.min - FIRST) / 60); if (slot > clock.slot && clock.slot >= 0) bell(Math.min(6, slot)); else if (!called && slot < 5 && (clock.min - FIRST) % 60 > 46) callIn(slot + 1); if (!instant && clock.slot >= 0 && clock.slot < 5 && ((clock.min - FIRST) % 60 > 46 || G.many && tillBell() < 16)) trickle(clock.slot + 1); }
    if (G.many && !instant && clock.slot < 5) setOff(dt);
    if (!trucked && clock.min >= 630) { trucked = true; const o = things('truck')[0]; if (o) spawn('truck', C.white, EAST, LANE.west, -PI / 2, v => truckTrip(v, o)); }
    if (!fetched && clock.min >= OVER - 32) { fetched = true; for (const a of agents.filter(a => small(a) && !a.gone && !a.outside)) if (parentOf(a)?.stage !== 'fetch') spawnParent(a, 'fetch'); }
    if (!homeBus && clock.min >= OVER - 14 && stop() && kids) { homeBus = true; spawn('bus', C.red, EAST, LANE.west, -PI / 2, v => busTrip(v, stop(), 'home')); }
    if (clock.slot === 6) { homeT += dt; const left = agents.some(a => a.kind === 'kid' && !a.gone); if (homeT > 2 && !left || homeT > 75) finish(); }
    // the plan was changed in the middle of the day (somebody let go, a new teacher)
    const now = Math.max(0, clock.slot), p = now < 6 ? L.s.classes.map(c => c.id + ':' + (c.plan[now]?.k || '') + (c.plan[now]?.t || '')).join() + clock.slot : '';
    if (p !== planOf) { if (planOf && p) for (const a of agents) if (!a.outside && !a.leaving && a.kind !== 'worker' && a.kind !== 'parent' && a.kind !== 'guest') { const k = a.kind === 'kid' ? planKey(a.c) : 'x'; if (a.kind === 'kid' ? a.pk !== k || lessonMoved(a) : true) { if (!a.unwashed) release(a); setJob(a, null); } } planOf = p; rooms.forEach((r, k) => { if (!r.t.job) rooms.delete(k); }); for (const a of agents) if (a.c) a.pk = planKey(a.c); }
  }
  const planKey = c => clock.slot + (c.plan[clock.slot]?.k || '') + (c.plan[clock.slot]?.t || '');
  function finish() {
    for (const a of agents) if (a.kind === 'kid') { release(a); a.hidden = a.gone = a.outside = true; a.tray = a.bag = false; setJob(a, null); } late = null; rooms.clear();
    clock.on = false; for (const a of agents) if (a.kind !== 'kid' && a.kind !== 'parent' && a.kind !== 'guest' && !a.leaving && !a.outside) { release(a); setJob(a, null); }
    L.s.min = null; feast.stop(); const r = L.endDay({ washed: { ...washed } }); visits.clear(); count = tally(); emit('dayEnd', r);
  }
  function step(real) {
    if (!L.s) return; gate.tick(); let left = Math.min(1, real) * (party > 0 ? 1 : clock.on ? clock.speed : Math.min(1, clock.speed || 1));
    if (L.s !== state || tally() !== count) sync(); else if (L.version !== version) rebuilt(); if (empty !== (clock.kind === 'holiday')) shut(!empty);
    while (left > 1e-6) {
      const dt = Math.min(.1, left); left -= dt; time += dt; budget = 2; inner = 8;
      if (party > 0) party -= dt; else if (clock.on) tick(dt); mending(dt); stepThings(dt); if ((L.s.today || null) !== today) invite(); traffic(dt); lookers(); crowd(); const snowy = L.s.today === 'snow'; let gone = false;
      for (const a of agents) {
        if (a.over) { if (a.veil) a.over.t = 0; a.over.t -= dt; if (a.over.t <= 0) { a.anim = a.over.was; { if (a.over.back !== undefined && !a.seg) a.face = a.over.back; if (a.over.wow) a.wow = false; } a.over = null; } else { if (a.anim !== a.over.anim) a.over.was = a.anim; a.anim = a.over.anim; if (!a.on && !a.wait?.fn && !a.over.go) { if (guests.length && !a.wait?.goal) part(a, dt); a.rot += turn(a.face - a.rot) * Math.min(1, dt * 11); continue; } } }
        if (a.over) a.anim = a.over.was ?? a.anim; run(a, dt); part(a, dt); if (a.over) { a.over.was = a.anim; a.anim = a.over.anim; }
        if (!a.sit && !a.floor && !a.on && !a.deed && STANDING[a.anim] && !feast.on && a.say !== 'guest' && a.say !== 'host') a.anim = STANDING[a.anim]; if (a.veil && a.anim !== 'walk' && a.anim !== 'run') a.anim = 'stand';
        if (a.fall) { a.y = Math.max(0, a.y - dt * 3.5); if (!a.y || a.f || a.on) a.fall = false; }
        a.rot += turn(a.face - a.rot) * Math.min(1, dt * 11); a.inside = a.x >= 0 && a.x < GX && a.z >= 0 && L.isFloor(a.f, Math.floor(a.x), Math.floor(a.z)); a.winter = snowy && !a.inside; if (a.dead) gone = true;
      }
      if (gone) sweep(); clouds(dt);
    }
  }
  /* A press: a little answer, never in the way. Only a child at leisure that stands about stops for it; whoever walks or has something to do
     (toilet, washing, food, a lesson, work) goes on and jumps or waves meanwhile (over.go). At most one answer in PAUSE seconds, then only a sign, then nothing. */
  const PAUSE = 4, LEISURE = new Set(['play', 'free', 'chat', 'tag', 'thing']);
  function hop(id) {
    const a = agents.find(o => o.id === id); if (!a || a.hidden || a.veil) return; const kid = a.kind === 'kid', sign = () => { a.signed = time; fx(pick(kid ? ['👋', '😄', '😜', '🤸'] : ['👋', '🙂']), a); };
    if (a.over || time - (a.hopped ?? -9) < PAUSE) { if (time - (a.signed ?? -9) > .8) sign(); return; }
    const walks = !!a.wait?.goal, stops = kid && !walks && !a.on && !a.wait?.fn && a.early === undefined && !a.unwashed && !a.tray && LEISURE.has(a.say); a.hopped = time; sign();
    a.over = { anim: walks && kid ? 'jump' : kid ? pick(['jump', 'wave', 'cheer']) : 'wave', t: walks ? .5 : 1.1, was: a.anim, go: !stops, hop: true }; if (stops && !a.seg) a.face = 0;
  }

  const FEASTS = { feast: ['', 'Сегодня праздник!'], parade: ['🎶', 'Идём все вместе'], dance: ['💃', 'Держи меня крепче!'], show: ['🤩', 'Как весело!'], best: ['🏆', 'Моя самая вкусная!'], food: ['😋', 'Вкуснота!'], party: ['🎉', 'Ура!'], stay: ['📷', 'Какие молодцы!'] };
  function thought(id) {
    const a = agents.find(o => o.id === id); if (!a) return { icon: '💭', text: '' }; const S = SUBJ[a.subj], t = (icon, text) => ({ icon, text });
    if (a.leaving) return t('👋', 'Пока'); if (feast.on && FEASTS[a.say]) { const f = FEASTS[a.say]; return t(f[0] || SEASONS.find(q => q.id === L.calendar().season).feast.icon, f[1]); }
    if (a.kind === 'kid') {
      if (a.anim === 'nap') return t('💤', 'Мне снятся каникулы');
      switch (a.say) {
        case 'come': return clock.slot >= 0 ? t('⏰', 'Опаздываю') : t('🎒', 'Иду в школу');
        case 'nodoor': return t('🚪', 'Как туда войти?'); case 'thing': return t(THINGS[a.place?.thing.t]?.use?.icon || '😍', a.words || 'Что там такое?'); case 'morning': return t('🥱', 'Скоро звонок'); case 'plane': return t('✈️', 'Лети');
        case 'guest': return t('🤩', a.words || 'У нас гость!');
        case 'alone': return t('🤷', 'А где учитель?'); case 'wc': return t('🙂', 'Скоро вернусь'); case 'hands': return t('🫧', 'Мою руки');
        case 'lunch': return !L.kitchen() ? t('🥪', 'Хочу горячий обед') : t(FOOD[L.s.food]?.icon || '🍲', (FOOD[L.s.food]?.joy || 0) > 7 ? 'Моя любимая еда' : 'Вкусно, но мало');
        case 'sandwich': return L.ready('canteen') ? t('🪑', 'В столовой нет места') : t('🥪', 'Хочу в столовую'); case 'queue': return t('🪑', 'Где мне сесть?'); case 'stare': return t('🫎', 'Какие у него рога'); case 'snow': return t('⛄', 'Снег отлично лепится'); case 'party': return t('🎉', 'Это наша школа'); case 'tag': return a.court?.tag.it === a ? t('✋', 'Сейчас догоню') : t('🏃', 'Не догонишь');
        case 'watch': return t('🔧', 'Сейчас починят'); case 'ball': return t('⚽', 'Дай пас'); case 'play': return L.outs(o => size(o.t).play) ? t('🛝', 'Ещё разок') : t('🛝', 'Хочу качели');
        case 'home': return t('🏠', 'Домой'); case 'chat': return t('💬', 'Секрет, не скажу'); case 'free': return t('😌', 'Можно отдохнуть');
      }
      if (L.s.litter.length > 12) return t('🗑️', 'Тут много мусора'); if (a.mood < 35) return t('😕', 'Мне скучно');
      if (a.floor && S) return t('🌼', a.phase < .5 ? 'Мы сидим в кругу' : 'Я знаю, я!');
      return S ? t(S.icon, a.mood > 75 ? 'Всё понятно' : 'Трудно, но интересно') : t('🙂', 'Всё хорошо');
    }
    if (a.kind === 'guest') return t(GUESTS.find(g => g.id === a.ref.role)?.icon || '👋', a.say === 'bye' ? 'Хороший класс!' : a.words || 'Иду в гости'); if (a.kind === 'parent') return { stay: t('📷', 'Какие молодцы!'), come: t('👋', 'Почти пришли'), bye: t('❤️', 'Хорошего дня'), off: t('🙂', 'Пора на работу'), fetch: t('⌚', 'Скоро выйдут'), meet: t('🤗', 'Как прошёл день?'), home: t('🏠', 'Идём домой') }[a.stage] || t('🙂', 'Хорошая школа');
    switch (a.say) {
      case 'nodoor': return t('🚪', 'Где же дверь?'); case 'boss': return t('🧐', 'Всё ли в порядке?'); case 'thing': return t(THINGS[a.place?.thing.t]?.use?.icon || '👀', a.words || 'Красиво');
      case 'party': return t('🎉', 'Мы это построили'); case 'host': return t('😄', 'Мне тоже интересно');
      case 'teach': return S ? t(S.icon, ['Кто знает ответ?', L.roomAt(a.f, Math.floor(a.x), Math.floor(a.z))?.type === 'fklass' ? 'Хлопаем вместе' : 'Откройте тетради', 'Тише, пожалуйста'][Math.floor(time / 9 + a.phase * 3) % 3]) : t('✏️', 'Начинаем урок'); case 'lead': return t('👋', 'Идём все вместе'); case 'watch': return t('👀', 'Все целы?'); case 'wait': return t('🚪', 'Сейчас мой урок'); case 'break': return t('☕', 'Пять минут покоя');
      case 'fix': return t('🔧', a.mending ? 'Ещё чуть-чуть' : 'Иду чинить'); case 'clean': return L.s.litter.length ? t('🧹', 'Кто это бросил?') : t('✨', 'Чистота'); case 'cook': return t('🍳', 'Нужно больше соли'); case 'wash': return t('🫧', 'Тарелки, тарелки'); case 'evening': return t('🌙', 'Тихо без детей');
    }
    return t('🙂', 'Хорошая школа');
  }
  const on = (n, f) => { (listeners[n] ||= []).push(f); return () => { listeners[n] = listeners[n].filter(g => g !== f); }; };
  /* ---------- guests of a class and festivals, see visit.js and feast.js ---------- */
  const X = { clock, agents, go, fx, emit, pick, rand, chance, shuffle, home, put, inRoom, besideDoor, setJob, release, tillBell, far, doorCell, waysOf, standIn, spot, ci, cellAt, pupils, cue, seat, sitsAt, swift, aside, admire, outside, FH, FIRST, OPEN, PAVE, lessons: rooms, aheadOf,
    guest(ref) { const a = person('guest', ref, null, 0); people.delete(ref); return a; }, // belongs to no list of the school
    nextId: () => ++vid, time: () => time, long: i => L.s.classes.some(c => ['play', 'lunch'].includes(c.plan[i]?.k)) ? BREAK : HOUR, get G() { return G; }, get instant() { return instant; } };
  const visits = createVisits(X), feast = createFeast(X);
  if (L.s) sync();
  return { agents, gate, clock, covered, washed, boards: chalk, lure, lookAt, fun, vehicles, guests, moving, party: startParty, step, startDay, endNow, feast, visits, sync, hop, on, pickLitter, thought };
}
