// Who walks through what: the real shape of every thing (its model) against a body of .2, for the test and for measuring.
import * as L from '../src/logic.js'; import { model } from '../src/world/art.js'; import { dims, size, back, hull } from '../src/spots.js'; import { press } from '../src/ways.js';
const STEP = .05, PAD = .5, OPEN = new Set(['path', 'stadium', 'cars', 'busstop', 'truck', 'rink']), shapes = new Map(); // open: one walks there
// three.js takes its uuids from Math.random, and a model is built only once in a process: without this, the chance in a test hangs on the tests before it.
const calm = f => { const was = Math.random; let n = 0; Math.random = () => (n = (n + .618034) % 1); try { return f(); } finally { Math.random = was; } };
// how far every point round a thing is from its model, below the head
function shape(t, out) {
  if (shapes.has(t)) return shapes.get(t); const D = size(t), W = D.w / 2 + PAD, H = D.d / 2 + PAD, w = Math.round(2 * W / STEP) + 1, h = Math.round(2 * H / STEP) + 1, hit = new Uint8Array(w * h), g = calm(() => model(t)), p = g.attributes.position, I = g.index?.array, n = I ? I.length : p.count, at = i => (i = I ? I[i] : i, [p.getX(i), p.getY(i), p.getZ(i)]), low = .12, high = out ? 1 : 2;
  for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2); if (Math.min(a[1], b[1], c[1]) > high || Math.max(a[1], b[1], c[1]) < low) continue; const l = Math.max(...[[a, b], [b, c], [c, a]].map(([q, r]) => Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]))), m = Math.max(1, Math.ceil(l / STEP));
    for (let u = 0; u <= m; u++) for (let v = 0; u + v <= m; v++) { const e = j => a[j] + (b[j] - a[j]) * u / m + (c[j] - a[j]) * v / m, y = e(1); if (y < low || y > high) continue; const X = Math.round((e(0) + W) / STEP), Z = Math.round((e(2) + H) / STEP); if (X >= 0 && Z >= 0 && X < w && Z < h) hit[Z * w + X] = 1; } }
  const dist = new Float32Array(w * h).fill(9), R = 6; for (let Z = 0; Z < h; Z++) for (let X = 0; X < w; X++) if (hit[Z * w + X]) for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const x = X + a, z = Z + b; if (x >= 0 && z >= 0 && x < w && z < h) dist[z * w + x] = Math.min(dist[z * w + x], Math.hypot(a, b) * STEP); }
  const q = (x, z) => { const X = Math.round((x + W) / STEP), Z = Math.round((z + H) / STEP); return X < 0 || Z < 0 || X >= w || Z >= h ? 9 : dist[Z * w + X]; }; shapes.set(t, q); return q;
}
export const BODY = .2, DEEP = .08; // the body; its middle as good as in the thing
export function bumps(sim) {
  let ver = -1, map = null; const last = new Map(), left = new Map(), kinds = {}, causes = {}, still = {}, where = {}, T = { moving: 0, middle: 0, touch: 0, deep: 0, own: 0, still: 0, standing: 0, passes: 0 }, on = new Set(), add = (o, k, v) => o[k] = (o[k] || 0) + v;
  const fill = () => { ver = L.version; map = new Map(); for (const [l, out] of [[L.s.items, 0], [L.s.out, 1]]) for (const o of l) { const D = size(o.t); if (D.flat || D.thin || OPEN.has(o.t)) continue; const q = shape(o.t, out), d = dims(o), f = o.f || 0; for (let z = o.z - 1; z <= o.z + d.d; z++) for (let x = o.x - 1; x <= o.x + d.w; x++) { const k = f + ':' + x + ',' + z; if (!map.has(k)) map.set(k, []); map.get(k).push({ o, q }); } } };
  const near = (f, x, z) => { let b = null, d = BODY; for (const e of map.get(f + ':' + Math.floor(x) + ',' + Math.floor(z)) || []) { if (!!L.s.out.includes(e.o) === L.isFloor(f, Math.floor(x), Math.floor(z))) continue; const p = back(e.o, x, z), r = e.q(p.x, p.z); if (r < d) { d = r; b = e.o; } } return b && { o: b, d }; };
  return { T, kinds, causes, still, where, near: (...p) => { if (ver !== L.version) fill(); return near(...p); }, look(dt) {
    if (ver !== L.version) fill();
    for (const a of sim.agents) {
      const p = last.get(a), moved = p && !p.h && Math.hypot(a.x - p.x, a.z - p.z) > 1e-4, same = p && p.f === a.f; last.set(a, { x: a.x, z: a.z, f: a.f, h: a.hidden });
      if (a.hidden || !same || a.covered || a.on || a.seg?.stair !== undefined || a.behind || a.x < 0 || a.z < 0 || a.x >= 44 || a.z >= 30) { on.delete(a); continue; }
      const mine = a.place?.thing?.id ?? a.wait?.goal?.o?.id, n = near(a.f, a.x, a.z); T[moved ? 'moving' : 'standing'] += dt; if (!n) { on.delete(a); left.delete(a); continue; }
      if (n.o.id === mine) left.set(a, mine); else if (n.o.id !== left.get(a)) left.delete(a); // left: what they sat at, until they are clear of it
      if (n.o.id === left.get(a) || n.o.id === a.wait?.goal?.thing?.id) { if (moved && n.d < DEEP) T.own += dt; on.delete(a); continue; }
      if (!moved) { if (n.d < .12) { T.still += dt; add(still, n.o.t + ' ' + a.say, dt); } continue; }
      T.touch += dt; if (press(n.o, hull(n.o.t), a.x, a.z) > 12) T.middle += dt; // through the middle of it
      if (n.d < DEEP) T.deep += dt; if (!on.has(a)) { on.add(a); T.passes++; } add(kinds, n.o.t, dt);
      const X = Math.floor(a.x), Z = Math.floor(a.z), in1 = L.thingAt(a.f, X, Z), full = in1 && !size(in1.t).flat && !size(in1.t).thin && in1.t !== 'path', s = a.seg, room = L.roomAt(a.f, X, Z);
      const cause = s?.press > 1 ? 'squeezing past' : a.wait?.fn ? 'free run ' + a.say : a.off ? 'to or from a toy' : full ? a.way?.pass === 2 ? 'through solids, no way' : room ? 'solid cell, seat' : 'solid cell, outside' : Math.abs(a.sway || 0) > .25 ? 'stepping aside' : a.line ? 'line' : s && Math.abs(Math.sin(2 * a.face)) > .5 ? 'corner' : 'beside the middle';
      add(causes, cause, dt); if (n.d < DEEP) add(causes, cause + ' DEEP', dt); add(where, room?.type || (L.isFloor(a.f, X, Z) ? 'corridor' : 'yard'), dt);
    }
  } };
}
