// What stands where in the town, as cells of a tenth of a metre: for town.test.js.
import * as THREE from 'three';
import { model } from '../src/world/art.js'; import { ROAD, RAIL, stream, inStream } from '../src/world/street.js';
export const CELL = .1, key = (x, z) => Math.round(x / CELL) * 10000 + Math.round(z / CELL);
const LOW = .07, HIGH = 1.9, known = new Map(), V = new THREE.Vector3(); // below: a mat of grass or gravel. Above: a roof, a crown, one can go under it
// the ground a model covers: points on all its triangles between LOW and HIGH
function feet(name) {
  if (known.has(name)) return known.get(name); const g = model(name), p = g.attributes.position, I = g.index?.array, n = I ? I.length : p.count, at = i => (i = I ? I[i] : i, [p.getX(i), p.getY(i), p.getZ(i)]), seen = new Set(), out = [];
  for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2); if (Math.min(a[1], b[1], c[1]) > HIGH || Math.max(a[1], b[1], c[1]) < LOW) continue;
    const l = Math.max(...[[a, b], [b, c], [c, a]].map(([q, r]) => Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]))), m = Math.max(1, Math.ceil(l / .06));
    for (let u = 0; u <= m; u++) for (let v = 0; u + v <= m; v++) { const e = j => a[j] + (b[j] - a[j]) * u / m + (c[j] - a[j]) * v / m, y = e(1); if (y < LOW || y > HIGH) continue; const x = e(0), z = e(2), k = Math.round(x / .05) * 10000 + Math.round(z / .05); if (!seen.has(k)) { seen.add(k); out.push([x, z]); } } }
  known.set(name, out); return out;
}
// all covered cells: cell -> what stands there
export function covered(solids) {
  const map = new Map(); for (const o of solids) { if (o.gone) continue; const l = `${o.key} ${o.x.toFixed(1)},${o.z.toFixed(1)}`;
    if (o.r) { for (let x = -o.r; x <= o.r; x += .05) for (let z = -o.r; z <= o.r; z += .05) map.set(key(o.x + x, o.z + z), l); continue; }
    const c = Math.cos(o.rot), s = Math.sin(o.rot); for (const [x, z] of feet(o.key)) map.set(key(o.x + (x * c + z * s) * o.k, o.z + (z * c - x * s) * o.k), l); }
  return map;
}
// the cells of a way: everything nearer to its middle line than half its width, and more
export function* cells(way, more = 0) { const r = way.w / 2 + more; for (let i = 1; i < way.pts.length; i++) { const [ax, az] = way.pts[i - 1], [bx, bz] = way.pts[i], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; for (let x = Math.min(ax, bx) - r; x <= Math.max(ax, bx) + r; x += CELL) for (let z = Math.min(az, bz) - r; z <= Math.max(az, bz) + r; z += CELL) { const q = ((x - ax) * dx + (z - az) * dz) / l, t = Math.max(0, Math.min(1, q)); if (q < 0 && i === 1 || q > 1 && i === way.pts.length - 1) continue; if (Math.hypot(x - ax - dx * t, z - az - dz * t) <= r) yield [x, z]; } } }
export const near = (map, x, z, r) => { const hit = new Set(); for (let a = -r; a <= r + .001; a += CELL) for (let c = -r; c <= r + .001; c += CELL) if (a * a + c * c <= r * r + .001) { const h = map.get(key(x + a, z + c)); if (h) hit.add(h); } return hit; };
export function audit({ town }) {
  const map = covered(town.solids), out = []; const say = (name, list, room) => { const hit = new Map(); for (const [x, z] of list) { const h = map.get(key(x, z)); if (h && !(name.startsWith('drive') && h.startsWith('v:car'))) hit.set(h, (hit.get(h) || 0) + 1); } for (const [h, n] of hit) out.push(`${name}${room ? ` (+${room})` : ''}: ${h} [${n}]`); };
  for (const w of town.ways) { const n = `${w.kind} ${w.pts.map(p => p.map(v => +v.toFixed(1)).join(',')).join(' > ')}`; say(n, cells(w)); }
  const band = (z0, z1) => function* () { for (let x = -58; x < 102; x += .1) for (let z = z0; z < z1; z += .1) yield [x, z]; };
  say('street', band(31.95, 37.05)()); say('near pavement', band(30.05, 31.9)()); say('far pavement', band(37.2, 39.15)()); say('rails', band(-18.8, -16.98)());
  say('stream', (function* () { for (let z = -15.5; z < 65; z += .1) if (inStream(z)) for (let q = -1; q <= 1; q += .1) yield [stream(z) + q, z]; })());
  // houses into one another, or trees and hedges into houses
  const seen = new Map(), pair = new Map(); for (const o of town.solids) { const l = `${o.key} ${o.x.toFixed(1)},${o.z.toFixed(1)}`; for (const k of covered([o]).keys()) { const b = seen.get(k); if (b && b !== l) { const q = b + ' x ' + l; pair.set(q, (pair.get(q) || 0) + 1); } else seen.set(k, l); } }
  for (const [q, n] of pair) if (n > 3 && !/hedge.*hedge|(pine|birch|rock).* x (pine|birch|rock)/.test(q)) out.push(`together: ${q} [${n}]`);
  return out;
}
