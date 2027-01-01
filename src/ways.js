// Ways inside a room, round the real shape of the furniture. A point every quarter of a cell; what a point costs grows with how deep a body there would be in a thing,
// so where there is no free way at all people squeeze past beside the thing, never through its middle. Used by sim.js only.
import { back, hull } from './spots.js';
const Q = 4, S = 1 / Q, BODY = .2, AR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
// how much a body at x, z is in the way of a thing: 0 clear, up to 3 touching, more the deeper
export function press(o, boxes, x, z) {
  const p = back(o, x, z); let b = 0;
  for (const [x0, x1, z0, z1, soft] of boxes) {
    const dx = Math.max(x0 - p.x, p.x - x1), dz = Math.max(z0 - p.z, p.z - z1), out = dx > 0 || dz > 0, d = out ? Math.hypot(Math.max(0, dx), Math.max(0, dz)) : -Math.max(dx, dz);
    b = Math.max(b, (out ? Math.max(0, 1 - d / BODY) * 3 : 3 + d * 60) * (soft ? .7 : 1));
  } return b;
}
// inn(x, z): is this cell in the room. things: what stands there, without rugs.
export function createWays(r, inn, things) {
  const w = r.w * Q + 1, h = r.h * Q + 1, N = w * h, cost = new Float32Array(N).fill(-1), fields = new Map(), X = i => r.x + (i % w) * S, Z = i => r.z + Math.floor(i / w) * S, list = things.map(o => ({ o, b: hull(o.t) }));
  const wall = (x, z) => [-.2, .2].some(a => [-.2, .2].some(b => !inn(Math.floor(x + a), Math.floor(z + b))));
  const at = (x, z) => { let m = 0; for (const { o, b } of list) { const e = press(o, b, x, z); if (e > m) m = e; } return m; };
  for (let i = 0; i < N; i++) { const x = X(i), z = Z(i); if (!wall(x, z)) cost[i] = at(x, z); }
  const node = (x, z) => { const a = Math.min(w - 1, Math.max(0, Math.round((x - r.x) * Q))), b = Math.min(h - 1, Math.max(0, Math.round((z - r.z) * Q))), i = b * w + a; if (cost[i] >= 0) return i; let m = -1, d = 1e9; for (let v = Math.max(0, b - 3); v <= Math.min(h - 1, b + 3); v++) for (let u = Math.max(0, a - 3); u <= Math.min(w - 1, a + 3); u++) { const n = v * w + u, e = Math.hypot(u - a, v - b); if (cost[n] >= 0 && e < d) { d = e; m = n; } } return m; };
  // the cost of the way from every point to the goal
  function field(g) {
    if (fields.has(g)) return fields.get(g); const F = new Float32Array(N).fill(1e9), heap = [g], V = [0]; F[g] = 0;
    const push = (i, v) => { let k = heap.length; heap.push(i); V.push(v); while (k) { const p = (k - 1) >> 1; if (V[p] <= v) break; heap[k] = heap[p]; V[k] = V[p]; k = p; } heap[k] = i; V[k] = v; };
    while (heap.length) {
      const c = heap[0], d = V[0], i = heap.pop(), v = V.pop(), n = heap.length; if (n) { let k = 0; for (;;) { let j = 2 * k + 1; if (j >= n) break; if (j + 1 < n && V[j + 1] < V[j]) j++; if (V[j] >= v) break; heap[k] = heap[j]; V[k] = V[j]; k = j; } heap[k] = i; V[k] = v; }
      if (d > F[c] + 1e-4) continue; const a = c % w, b = (c - a) / w;
      for (const [dx, dz] of AR) { const x = a + dx, z = b + dz, m = z * w + x; if (x < 0 || z < 0 || x >= w || z >= h || cost[m] < 0 || dx && dz && (cost[c + dx] < 0 || cost[c + dz * w] < 0)) continue; const e = d + (dx && dz ? 1.414 : 1) * S * (1 + (cost[c] + cost[m]) / 2); if (e < F[m] - 1e-5) { F[m] = e; push(m, e); } }
    }
    if (fields.size > 300) fields.clear(); fields.set(g, F); return F;
  }
  const free = (x, z) => { const a = Math.floor((x - r.x) * Q + 1e-6), b = Math.floor((z - r.z) * Q + 1e-6), i = b * w + a, u = (x - r.x) * Q - a > .02 ? 1 : 0, v = (z - r.z) * Q - b > .02 ? w : 0; return !(cost[i] || cost[i + u] || cost[i + v] || cost[i + u + v]); };
  const line = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .12); for (let i = 0; i <= n; i++) if (!free(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false; return true; };
  const next = (c, F) => { const a = c % w, b = (c - a) / w; let m = -1, d = F[c]; for (const [dx, dz] of AR) { const x = a + dx, z = b + dz, n = z * w + x; if (x < 0 || z < 0 || x >= w || z >= h || F[n] >= d || dx && dz && (cost[c + dx] < 0 || cost[c + dz * w] < 0)) continue; d = F[n]; m = n; } return m; };
  return {
    near(x, z) { let b = null, d = 1.3; for (let i = 0; i < N; i++) if (!cost[i]) { const e = Math.hypot(X(i) - x, Z(i) - z); if (e < d) { d = e; b = { x: X(i), z: Z(i) }; } } return b; }, // the nearest clear point
    at, free, line, node, known: g => fields.has(g), cost: i => cost[i], X, Z,
    far(x, z, g) { const n = node(x, z); return n < 0 ? 1e9 : field(g)[n]; },
    // from x, z to the goal point g: { x, z, press, last }, or null when there is no way
    step(x, z, g) {
      const F = field(g), a = (x - r.x) * Q, b = (z - r.z) * Q; let c = -1, bd = 1e9, near = 0;
      for (const v of new Set([Math.floor(b + .01), Math.ceil(b - .01)])) for (const u of new Set([Math.floor(a + .01), Math.ceil(a - .01)])) { const n = v * w + u; if (u < 0 || v < 0 || u >= w || v >= h || cost[n] < 0 || F[n] > 9e8) continue; const d = Math.hypot(u - a, v - b) * S, e = F[n] + d * (1 + cost[n]); if (e < bd) { bd = e; c = n; near = d; } }
      if (c < 0) { c = node(x, z); if (c < 0 || F[c] > 9e8) return null; return { x: X(c), z: Z(c), press: 0, last: c === g }; }
      const out = (n, p) => ({ x: X(n), z: Z(n), press: p, last: n === g }); if (c === g) return out(c, near > .05 ? cost[c] : 0);
      let m = c, best = -1; if (free(x, z)) for (let k = 0; k < 40; k++) { const n = next(m, F); if (n < 0) break; m = n; if (!line(x, z, X(m), Z(m))) break; best = m; if (m === g) break; }
      if (best >= 0) return out(best, 0); if (near > .05) return out(c, cost[c]);
      const n = next(c, F), q = n - c; let p = Math.max(cost[c], cost[n]); m = n; while (m !== g && cost[m] && next(m, F) === m + q) { m += q; p = Math.max(p, cost[m]); } return n < 0 ? null : out(m, p);
    },
  };
}
