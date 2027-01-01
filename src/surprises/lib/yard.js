// What a surprise may ask about the school: what the child sees, where the grass is free, which way leads there. No three.
import * as L from '../../logic.js';
import { way } from './walk.js';
export const FENCE = { y: .62, x0: -.35, x1: L.GX + .35, z0: -.35, z1: 28 }; // top of the fence and where it runs
export const ROAD = { west: 33.8, east: 35.7, far: 38.45, zebra: [18.6, 23.9] }; // lanes, the pavement across the street, the crossing
const X0 = -3, W = 50, H = 30;
// cam: { x, z, d, aspect }, top: how high the school is drawn now
export function createYard({ cam, sim, view = 0, top = 3, rnd = Math.random, season = L.calendar().season }) {
  const { x, z, d, aspect = 16 / 9 } = cam, hw = d * .268 * aspect * .92, see = { x0: x - hw, x1: x + hw, z0: z - .36 * d, z1: z + .2 * d, x, z, d };
  const open = (a, c) => { a = Math.floor(a); c = Math.floor(c); return a >= X0 && a < X0 + W && c >= 0 && c < H && (a < 0 || a >= L.GX || !L.isFloor(0, a, c) && !L.thingAt(0, a, c)); };
  const seen = (a, c, m = 1) => a > see.x0 + m && a < see.x1 - m && c > see.z0 + m && c < see.z1 - m, id = (a, c) => (Math.floor(c)) * W + Math.floor(a) - X0;
  const line = (a, b, w = .3) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .3); for (let i = 0; i <= n; i++) { const px = a[0] + (b[0] - a[0]) * i / n, pz = a[1] + (b[1] - a[1]) * i / n; if (!open(px - w, pz - w) || !open(px + w, pz + w) || !open(px + w, pz - w) || !open(px - w, pz + w)) return false; } return true; };
  const narrow = open, wide = (x, z, w) => { for (const a of [-w, 0, w]) for (const c of [-w, 0, w]) if (!open(x + a, z + c)) return false; return true; };
  const y = {
    see, sim, view, top, rnd, season, open, seen, L,
    pick: l => l[Math.floor(rnd() * l.length)], between: (a, b) => a + rnd() * (b - a),
    clear: (a, c, r) => { for (let i = -r; i <= r; i += .5) for (let j = -r; j <= r; j += .5) if (!open(a + i, c + j) || a + i < 0 || a + i > L.GX) return false; return !L.s.doors.some(q => Math.hypot(q.x + q.dx - a, q.z + q.dz - c) < r + 1.5); },
    // a free place in sight, r cells free on every side, near the middle of the picture
    spot(r = .5, test = () => true) { for (let i = 0; i < 90; i++) { const k = .25 + i / 120, a = Math.round(x + (rnd() - .5) * 2 * hw * k), c = Math.round(z - .06 * d + (rnd() - .5) * .5 * d * k); if (seen(a, c, r) && y.clear(a, c, r) && !L.s.paths[a + ',' + c] && !y.people().some(o => Math.hypot(o.x - a, o.z - c) < r + .6) && test(a, c)) return [a, c]; } return null; },
    // where somebody comes into the picture: just outside it, on the left (-1) or the right (1)
    edge(side) { const a = side < 0 ? Math.max(X0 + .5, see.x0 - 2) : Math.min(L.GX + 2.5, see.x1 + 2); for (let i = 0; i < 40; i++) { const c = z + (rnd() - .55) * .5 * d; if (c > .6 && c < 28 && open(a, c)) return [a, c]; } return null; },
    // the way over free grass from a to b, or null. w: how much room it needs on each side, .95 for somebody big
    way(a, b, w = .3) { const open = w > .5 ? (x, z) => wide(x, z, w) : narrow; if (!a || !b || !open(...a) || !open(...b)) return null; const from = new Int32Array(W * H).fill(-1), A = id(...a), B = id(...b), q = [A]; from[A] = A;
      for (let i = 0; i < q.length && from[B] < 0; i++) { const n = q[i], cx = n % W + X0, cz = Math.floor(n / W); for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (open(cx + e, cz + f) && open(cx + e, cz) && open(cx, cz + f)) { const m = id(cx + e, cz + f); if (from[m] < 0) { from[m] = n; q.push(m); } } }
      if (from[B] < 0) return null; const p = [b]; for (let n = from[B]; n !== A && B !== A; n = from[n]) p.push([n % W + X0 + .5, Math.floor(n / W) + .5]); p.push(a); p.reverse();
      const s = [p[0]]; for (let i = 0; i < p.length - 1;) { let j = p.length - 1; while (j > i + 1 && !line(p[i], p[j], w)) j--; s.push(p[j]); i = j; } return way(s); },
    trees: () => L.s.out.filter(o => o.t === 'tree').map(o => [o.x + .5, o.z + .5]),
    people: () => (sim?.agents || []).filter(a => !a.hidden && !a.inside && !a.f), kids: () => y.people().filter(a => a.kind === 'kid' && a.x > 0 && a.z < 29),
    // a straight way through the picture for somebody big: over the lawn when no children are about, on the pavement across the street or on the cycle path behind the school. null: none in sight
    lane(r = .9) { const l = [], school = sim?.clock.on && y.people().length; if (!school) for (let c = Math.max(1.5, see.z0 + 2); c < Math.min(28, see.z1 - 1); c++) { let ok = true; for (let a = Math.max(0, Math.floor(see.x0 - 2)); a < Math.min(L.GX, see.x1 + 2) && ok; a++) for (let e = c - r; e <= c + r; e += .45) if (!open(a, e)) { ok = false; break; } if (ok) l.push(c); } if (see.z1 > ROAD.far) l.push(ROAD.far, ROAD.far, ROAD.far); if (see.z0 < -2.6) l.push(-1.65, -1.65); return l.length ? y.pick(l) : null; },
    // height and depth for something large in the air: low enough to be seen, never through the roof. r: half its depth, tall: its height
    sky(r = 2, low = 4.2, tall = 5.6) { const s = Math.max(.6, Math.min(1.45, d / 34)), l = []; for (let c = z - .25 * d; c <= z + .25 * d; c += 1) { let hit = false; for (let a = Math.max(0, Math.floor(see.x0 - 3)); a < Math.min(L.GX, see.x1 + 3) && !hit; a++) for (let e = c - r * s; e <= c + r * s; e++) if (L.isFloor(0, a, Math.floor(e))) { hit = true; break; }
      const h = hit ? Math.max(low, top + .8) : low, at = c - .78 * h, out = Math.max(0, z - .43 * d + tall * s - at, at - z - .02 * d); l.push([h + out * 3, h, c, rnd()]); } l.sort((a, b) => a[0] - b[0] || a[3] - b[3]); return { y: l[0][1], z: l[0][2], s }; }, // at: where it seems to be on the ground, seen from the camera; out: how far that is from the good part of the picture
  };
  return y;
}
// What the school must have for a surprise to come: needs: ['tree', 'road']
export const NEEDS = {
  tree: y => y.trees().some(t => y.seen(...t)), road: y => y.see.z1 > 33 && !!y.sim?.fun, street: y => y.see.z1 > 30 || y.kids().length > 2, quiet: y => !y.sim?.clock.on || y.sim.clock.slot >= 0 && y.sim.clock.slot < 6 && !(y.sim.vehicles || []).some(v => v.kind !== 'car' && !v.parked),
  kids: y => y.kids().length > 0, fence: y => y.see.z0 < -1 || y.see.x0 < -1 || y.see.x1 > L.GX + 1, wide: y => y.see.d >= 24, autumn: y => y.season === 'autumn', winter: y => y.season === 'winter', spring: y => y.season === 'spring', green: y => y.season === 'spring' || y.season === 'summer', warm: y => y.season !== 'winter', // the seasons
  noschool: y => !y.sim?.clock.on,
};
