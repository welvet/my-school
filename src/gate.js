// The queue at the edge of the school's ground: the first five of L.s.queue, each with a parent, beside the way in. Pure, no three.
// They are not part of the day (not in sim.agents): the world calls step(dt) for every picture, so they are there and move
// also while the child builds, reads a board or has stopped the day.
import * as L from './logic.js'; import { guests } from './world/guests.js'; import { CARS } from './art/palette.js';
const { GX, GZ } = L, PI = Math.PI, MOST = 5, APART = 1.75, SIDE = .56, PAVE = GZ + .4, turn = d => Math.atan2(Math.sin(d), Math.cos(d));
export const parentLook = (look, n) => { const woman = n * 7 % 5 < 3; return { ...look, style: woman ? 1 + n % 2 : n % 3 ? 0 : 3, skirt: woman && n % 3 === 0 ? 1 : 0, shirt: CARS[n % 8] }; };

// Where they may stand: open grass at the pavement, nearest to the way in, clear of paths, things, driveways and today's guests.
export function gatePlaces() {
  const d = L.s.doors[0], dx = d ? d.x + d.dx + .5 : GX / 2, foot = Object.keys(L.s.paths).map(k => k.split(',').map(Number)).filter(p => p[1] > GZ - 4).sort((a, b) => b[1] - a[1] || Math.abs(a[0] - dx) - Math.abs(b[0] - dx))[0];
  const way = foot ? foot[0] + .5 : dx, g = guests(), men = [...g.snowmen, ...(g.moose ? [g.moose] : [])], open = (x, z) => x >= 0 && x < GX && !L.isFloor(0, x, z) && !L.thingAt(0, x, z) && !L.s.paths[x + ',' + z], list = [], all = [];
  for (let x = 1; x < GX - 1.5; x += .35) { let ok = Math.abs(x + SIDE / 2 - way) > 1.7 && men.every(m => Math.hypot(m.x - x - SIDE / 2, m.z - GZ + 1) > 2.6); for (let a = Math.floor(x - .5); ok && a <= Math.floor(x + SIDE + .5); a++) for (let z = GZ - 2; z < GZ; z++) ok &&= open(a, z); if (ok) all.push(x); }
  for (const x of all.sort((a, b) => Math.abs(a + SIDE / 2 - way) - Math.abs(b + SIDE / 2 - way))) if (list.length < MOST && list.every(q => Math.abs(q.x - x) >= APART)) list.push({ x, z: GZ - (list.length % 2 ? 1.3 : .85), look: Math.atan2(dx - x, (d ? d.z : GZ / 2) - GZ + 1) });
  return list;
}

export function createGate({ rnd = Math.random, fx = () => {} } = {}) {
  const pairs = [], folk = []; let state = null, sign = '', first = '', places = [], ran = false;
  const rand = (a, b) => a + rnd() * (b - a), pick = l => l[Math.floor(rnd() * l.length)];
  function pair(q) {
    const look = q.look, one = (id, kind, more) => ({ id, kind, ref: { name: q.name, role: kind }, look, x: 0, y: 0, z: 0, f: 0, rot: PI, face: PI, anim: 'idle', phase: rnd(), mood: 85, hidden: false, inside: false, t: 0, ...more });
    const k = one('gate:' + q.id, 'kid', { size: .74 + (q.grade - 1) * .0325 }), p = one('gate:' + q.id + 'p', 'parent', { look: parentLook(look, q.id), size: 1.06 + q.id % 9 * .01 }); k.parent = p; p.kid = k;
    const o = { id: q.id, k, p, at: null, mode: 'stand', t: 0, way: [] }; pairs.push(o); return o;
  }
  const free = () => places.find(q => !pairs.some(o => o.at === q)), stand = (o, q) => { o.at = q; o.mode = 'stand'; o.way = []; Object.assign(o.k, { x: q.x, z: q.z, t: rand(0, 2) }); Object.assign(o.p, { x: q.x + SIDE, z: q.z, t: rand(0, 3) }); };
  const come = (o, q) => { o.at = q; o.mode = 'come'; o.way = [[q.x + SIDE, PAVE], [q.x + SIDE, q.z]]; };
  const off = o => { const x = o.p.x < GX / 2 ? -1.8 : GX + 1.8; o.at = null; o.mode = 'off'; o.way = [[o.p.x, PAVE], [x, PAVE]]; };
  // Who is there now, and who should be?
  function meet() {
    const s = L.s, fresh = s !== state, line = L.calendar().kind === 'holiday' ? [] : s.queue /* holidays: at home */, now = line.slice(0, MOST).map(q => q.id).join(), sg = L.version + ':' + s.today + s.day; if (!fresh && now === first && sg === sign && pairs.filter(o => o.at).length >= Math.min(places.length, line.length, MOST)) return;
    if (fresh) { state = s; pairs.length = 0; }
    if (sg !== sign || fresh) { sign = sg; const l = gatePlaces(); for (const o of pairs) if (o.at) { const q = l.find(q => q.x === o.at.x && q.z === o.at.z); if (q) o.at = q; else { o.at = null; o.lost = true; } } places = l; }
    first = now; const want = line.slice(0, MOST);
    for (const o of pairs) if (!want.some(q => q.id === o.id)) { if (o.mode === 'joy' || o.mode === 'off') continue; if (s.classes.some(c => c.kids.some(k => k.id === o.id))) { o.mode = 'joy'; o.t = 2.6; o.k.t = o.p.t = 0; fx('🎉', o.k); } else off(o); }
    for (const q of want) {
      let o = pairs.find(o => o.id === q.id); if (o && o.at && o.mode !== 'joy') continue; if (o?.at) { o.mode = 'stand'; continue; } // taken back at once
      const p = free(); if (!p) { if (o?.lost) off(o); continue; } if (o) { come(o, p); continue; } o = pair(q); if (fresh) stand(o, p); else { come(o, p); const l = p.x < GX / 2; o.p.x = o.k.x = l ? -1.8 : GX + 1.8; o.p.z = o.k.z = PAVE; }
    }
    for (const o of pairs) o.lost = false;
  }
  const to = (a, x, z, d) => { const X = x - a.x, Z = z - a.z, l = Math.hypot(X, Z); if (l <= d + 1e-6) { a.x = x; a.z = z; return true; } a.x += X / l * d; a.z += Z / l * d; a.face = Math.atan2(X, Z); return false; };
  function walk(o, dt) {
    const { k, p } = o, v = o.mode === 'come' ? 2.3 : 2; p.anim = 'walk'; if (o.way.length && to(p, ...o.way[0], v * dt)) o.way.shift(); if (!o.way.length) return true;
    const h = Math.sin(p.face) > .4 ? -1 : 1, x = p.x + Math.cos(p.face) * h * SIDE, z = p.z - Math.sin(p.face) * h * SIDE, near = Math.hypot(x - k.x, z - k.z) < .3; to(k, x, z, (v + 1.5) * dt); k.anim = 'walk'; k.face = near ? p.face : k.face; k.hand = near ? -h : 0; p.hand = near ? h : 0; return false;
  }
  // Waiting is not boring: they look at the school, wave to it, hop, point, whisper to each other.
  function wait(o, dt) {
    const { k, p } = o, q = o.at, there = to(k, q.x, q.z, 2.6 * dt); to(p, q.x + SIDE, q.z, 2 * dt); k.hand = p.hand = 0; if (!there) return void (k.anim = 'walk');
    if ((p.t -= dt) < 0) { p.anim = pick(['idle', 'idle', 'idle', 'wave', 'point']); p.face = p.anim === 'idle' ? pick([q.look, -.7, -PI / 2 - .3]) : q.look - .3; p.t = p.anim === 'idle' ? rand(3, 6) : rand(1.4, 2.4); }
    if ((k.t -= dt) > 0) return; const d = rnd(); k.gaze = 0;
    if (d < .24) { k.anim = 'idle'; k.face = q.look; k.gaze = rand(-.5, .5); k.t = rand(2, 4); }
    else if (d < .42) { k.anim = 'wave'; k.face = pick([q.look + .5, rand(-.6, .6)]); k.t = rand(1.6, 2.8); }
    else if (d < .58) { k.anim = 'jump'; k.face = pick([q.look, rand(-.6, .6)]); k.t = rand(1.3, 2.6); }
    else if (d < .68) { k.anim = 'point'; k.face = q.look + .4; k.t = rand(1.4, 2.4); p.anim = 'idle'; p.face = q.look; p.t = k.t; }
    else if (d < .86) { k.anim = 'whisper'; k.face = PI / 2 - .25; k.t = rand(2, 3.4); p.anim = 'listen'; p.face = -PI / 2 + .25; p.t = k.t; }
    else { k.anim = pick(['idle', 'sway']); k.face = rand(-.7, .7); k.t = rand(2, 3.5); }
  }
  // A place in the school! The jump goes on until the board is closed, then home by the hand.
  function joy(o, dt) { const { k, p } = o; if (ran) o.t -= dt; k.gaze = 0; if ((k.t -= dt) < 0) { k.anim = pick(['jump', 'jump', 'star', 'cheer']); k.face = rand(-.7, .7); k.t = rand(1, 1.8); } if ((p.t -= dt) < 0) { p.anim = pick(['clap', 'cheer', 'clap']); p.face = -.7; p.t = rand(1.2, 2); } if (o.t < 0) off(o); }
  function step(dt) {
    if (!L.s?.queue) return; dt = Math.max(0, dt); meet(); const snow = L.s.today === 'snow';
    for (let i = pairs.length; i--;) { const o = pairs[i]; if (o.mode === 'stand') wait(o, dt); else if (o.mode === 'joy') joy(o, dt); else if (walk(o, dt)) { if (o.mode === 'come') { o.mode = 'stand'; o.k.t = o.p.t = 0; } else pairs.splice(i, 1); } }
    folk.length = 0; for (const o of pairs) { folk.push(o.k, o.p); for (const a of [o.k, o.p]) { a.winter = snow; a.rot += turn(a.face - a.rot) * Math.min(1, dt * 9); } } ran = false;
  }
  // The day runs: this child goes in now. Gives the two of them away to the simulation.
  function take(id) { const i = pairs.findIndex(o => o.id === id); if (i < 0) return null; const [{ k, p }] = pairs.splice(i, 1); folk.splice(0, 99, ...pairs.flatMap(o => [o.k, o.p])); return { k, p }; }
  return { folk, step, take, get places() { return places; }, tick: () => { ran = true; }, home: (k, p) => { const o = { id: 'alone', k: { ...k, hidden: true }, p, at: null, mode: 'off', t: 0, way: [] }; pairs.push(o); off(o); } };
}
