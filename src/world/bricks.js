// Fat round building bricks for the Batch: walls with a round cap, posts, rails along any path, soft boxes, dark patches.
import * as THREE from 'three';
import { soft, puff, sausage, outline } from './art.js';
import { col, at } from './mesh.js';
export const T = .2, OVER = .045, CAPH = .17; // wall thickness, how far the cap sticks out, how high it is
const cache = new Map(), PI = Math.PI, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(1, 1, 1);
export const keep = (k, f) => { let g = cache.get(k); if (!g) { g = f(); const N = g.attributes.normal, a = new Float32Array(N.count * 3).fill(1); if (g.userData.edge) for (let i = 0; i < N.count; i++) { const x = Math.abs(N.getX(i)), y = N.getY(i), z = Math.abs(N.getZ(i)); if (y > .25 && Math.max(x, y, z) < .97) a.fill(1.06, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); cache.set(k, g); } return g; };
// A box with fat round edges, standing on y. o: r edge, R corners seen from above, open = no underside, ry, top
export const pad = (b, w, h, d, x, y, z, c, o = {}) => b.geo(keep(`p${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${JSON.stringify({ ...o, ry: 0 })}`, () => soft([w, d], h, { r: .045, R: .09, open: true, ...o }).translate(0, h / 2, 0)), at(x, y, z, o.ry || 0), c);
// A round piece standing on y: r1 above, r2 below
export const knob = (b, r1, r2, h, x, y, z, c, o = {}) => b.geo(keep(`k${r1},${r2},${h.toFixed(3)},${JSON.stringify({ ...o, ry: 0 })}`, () => puff(r1, r2, h, { seg: 14, ...o }).translate(0, h / 2, 0)), at(x, y, z), c);
// A round bar between two points
export function bar(b, p, q, r, c, seg = 7) { const A = new THREE.Vector3(...p), D = new THREE.Vector3(...q).sub(A), l = D.length(); b.geo(keep(`s${r},${l.toFixed(3)},${seg}`, () => sausage(r, r, l, seg, 2)), M.compose(A.addScaledVector(D, .5), Q.setFromUnitVectors(U, D.normalize()), S), c); }
// one quad from four corners [x, y, z] with their normals
export const face = (b, p, n, c) => { const a = b.n; p.forEach((v, i) => b.vert(...v, ...n[i], c[i] || c[0])); const [A, B, C] = p, u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], k = (u[1] * v[2] - u[2] * v[1]) * n[0][0] + (u[2] * v[0] - u[0] * v[2]) * n[0][1] + (u[0] * v[1] - u[1] * v[0]) * n[0][2]; k > 0 ? b.idx.push(a, a + 1, a + 2, a, a + 2, a + 3) : b.idx.push(a, a + 2, a + 1, a, a + 3, a + 2); };
const profile = (t, over, capH) => { const r = Math.min(capH * .49, t / 2 + over), w = t / 2 + over, P = [[-t / 2, -capH, 0, -1], [-w + r * .5, -capH, -.5, -.87]]; for (const s of [-1, 1]) for (let k = 0; k <= 3; k++) { const a = (s < 0 ? k : 3 - k) / 3 * PI / 2; P.push([s * (w - r + r * Math.cos(a)), -r + r * Math.sin(a), s * Math.cos(a), Math.sin(a)]); } P.push([w - r * .5, -capH, .5, -.87], [t / 2, -capH, 0, -1]); return P; };
const CAP = profile(T, OVER, CAPH), dark = c => { const q = col(c); return { r: q.r * .9, g: q.g * .9, b: q.b * .92 }; };
// A straight piece of wall. a, z: ends of its middle line [x, z]; n: the way outwards; y0..y1; o: out, ins, cap colours, flat = no cap,
// hole { w, y0, y1, r, at, door }: at = distance of its middle from a; door = open to the floor
export function wall(b, a, z, n, y0, y1, o) {
  const l = Math.hypot(z[0] - a[0], z[1] - a[1]), d = [(z[0] - a[0]) / l, (z[1] - a[1]) / l], P = (s, q, y) => [a[0] + d[0] * s + n[0] * q, y, a[1] + d[1] * s + n[1] * q], top = o.flat ? y1 : y1 - CAPH + .01, H = o.hole && { ...o.hole, at: o.hole.at ?? l / 2, y0: o.hole.door ? y0 : o.hole.y0 }, t = T / 2;
  for (const side of [1, -1]) { const N = [n[0] * side, 0, n[1] * side], c = col(side > 0 ? o.out : o.ins), foot = dark(side > 0 ? o.out : o.ins);
    if (!H) { const m = Math.min(y0 + .34, top); face(b, [P(0, t * side, y0), P(l, t * side, y0), P(l, t * side, m), P(0, t * side, m)], [N, N, N, N], [foot, foot, c, c]); if (top > m) face(b, [P(0, t * side, m), P(l, t * side, m), P(l, t * side, top), P(0, t * side, top)], [N, N, N, N], [c]); }
    else { const [box, hole] = cut(l, y0, top, H), V = q => new THREE.Vector2(q[0], q[1]), at0 = b.n, all = hole ? [...box, ...hole] : box; for (const q of all) { const k = Math.min(1, (q[1] - y0) / .34), e = k < 1 && q[1] < y0 + .01 ? foot : c; b.vert(...P(q[0], t * side, q[1]), ...N, e); } for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(box.map(V), hole ? [hole.map(V)] : [])) { const [A, B, C] = [all[i], all[j], all[k]], up = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); up * (d[0] * n[1] - d[1] * n[0]) * side > 0 ? b.idx.push(at0 + i, at0 + j, at0 + k) : b.idx.push(at0 + i, at0 + k, at0 + j); } } }
  if (H) { const e = rim(l, H), c = col(o.cap); for (let i = 0; i < e.length - 1; i++) { const p = e[i], q = e[i + 1], N = k => [-(d[0] * k[2]), -k[3], -(d[1] * k[2])]; face(b, [P(p[0], t, p[1]), P(q[0], t, q[1]), P(q[0], -t, q[1]), P(p[0], -t, p[1])], [N(p), N(q), N(q), N(p)], [c]); } }
  if (!o.flat) { const c = col(o.cap); for (let i = 0; i < CAP.length - 1; i++) { const p = CAP[i], q = CAP[i + 1], N = k => [n[0] * k[2], k[3], n[1] * k[2]]; face(b, [P(0, p[0], y1 + p[1]), P(l, p[0], y1 + p[1]), P(l, q[0], y1 + q[1]), P(0, q[0], y1 + q[1])], [N(p), N(p), N(q), N(q)], [c]); } }
  if (b.now) b.now.b = b.n;
}
// The edge of a hole from the lower left corner over the top to the lower right one, and (when it does not reach the floor) back. [s, y, nx, ny], n looks out of the hole
function rim(l, H) { const m = H.at, w = H.w / 2, r = Math.min(H.r ?? 0, w), door = H.door, out = []; const turn = (cx, cy, a0) => { const n = r > .3 ? 6 : 3; if (!r) return void out.push([m + Math.sign(cx - m) * w, cy, Math.cos(a0), Math.sin(a0)]); for (let i = 0; i <= n; i++) { const a = a0 - i / n * PI / 2; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]); } };
  if (door) out.push([m - w, H.y0, -1, 0]); else turn(m - w + r, H.y0 + r, PI * 1.5); turn(m - w + r, H.y1 - r, PI); turn(m + w - r, H.y1 - r, PI / 2); if (door) out.push([m + w, H.y0, 1, 0]); else { turn(m + w - r, H.y0 + r, 0); out.push(out[0]); } return out; }
function cut(l, y0, y1, H) { const e = rim(l, H).map(q => [q[0], q[1]]); if (!H.door) return [[[0, y0], [l, y0], [l, y1], [0, y1]], e.slice(0, -1)]; return [[[0, y0], ...e, [l, y0], [l, y1], [0, y1]], null]; }
// The round post where walls meet, turn or end
export function post(b, x, z, y0, y1, o, r = T / 2) { b.geo(keep(`t${r},${(y1 - y0).toFixed(2)}`, () => new THREE.CylinderGeometry(r, r, y1 - y0, 14, 1, true).translate(0, (y1 - y0) / 2, 0)), at(x, y0, z), o.out); if (!o.flat) knob(b, r + OVER, r + OVER, CAPH, x, y1 - CAPH, z, o.cap, { r: CAPH * .49, n: 3 }); }
// A round bead of half profile along a wall face: skirting outside, bands. n: the way it looks
export function bead(b, a, z, n, y, h, r, c) { const k = col(c), P = [[0, 0, 0, -1], [r * .7, .06 * h, .6, -.8], [r, h * .3, 1, 0], [r, h * .7, 1, 0], [r * .7, h * .94, .6, .8], [0, h, 0, 1]]; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], N = e => [n[0] * e[2], e[3], n[1] * e[2]], V = (e, s) => [s[0] + n[0] * e[0], y + e[1], s[1] + n[1] * e[0]]; face(b, [V(p, a), V(p, z), V(q, z), V(q, a)], [N(p), N(p), N(q), N(q)], [k]); } if (b.now) b.now.b = b.n; }
// The rounded lip of a floor slab: P = [out, y, n out, n y], pulled along an edge or turned round a corner
const LIP = (w, h, r) => { const P = [[0, 0, 0, 1], [w - r, 0, 0, 1]]; for (let k = 1; k <= 3; k++) { const a = k / 3 * PI / 2; P.push([w - r + r * Math.sin(a), -r + r * Math.cos(a), Math.sin(a), Math.cos(a)]); } P.push([w, -h, 1, 0]); return P; };
export function lip(b, a, z, n, y, w, h, c, r = .06) { const P = LIP(w, h, r), k = col(c), V = (e, s) => [s[0] + n[0] * e[0], y + e[1], s[1] + n[1] * e[0]], N = e => [n[0] * e[2], e[3], n[1] * e[2]]; for (let i = 0; i < P.length - 1; i++) face(b, [V(P[i], a), V(P[i], z), V(P[i + 1], z), V(P[i + 1], a)], [N(P[i]), N(P[i]), N(P[i + 1]), N(P[i + 1])], [k]); if (b.now) b.now.b = b.n; }
export function lipTurn(b, x, z, n, m, y, w, h, c, r = .06, steps = 5) { const a0 = Math.atan2(n[1], n[0]); let da = Math.atan2(m[1], m[0]) - a0; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI; const P = LIP(w, h, r), k = col(c); P[0][0] = .004;  for (let j = 0; j < steps; j++) { const u = [a0 + da * j / steps, a0 + da * (j + 1) / steps].map(a => [Math.cos(a), Math.sin(a)]), V = (e, s) => [x + s[0] * e[0], y + e[1], z + s[1] * e[0]], N = (e, s) => [s[0] * e[2], e[3], s[1] * e[2]]; for (let i = 0; i < P.length - 1; i++) face(b, [V(P[i], u[0]), V(P[i], u[1]), V(P[i + 1], u[1]), V(P[i + 1], u[0])], [N(P[i], u[0]), N(P[i], u[1]), N(P[i + 1], u[1]), N(P[i + 1], u[0])], [k]); } if (b.now) b.now.b = b.n; }
// A profile [p, q, np, nq] pulled along a path of points [x, y, z] that lies in one plane; side: the way across that plane
export function tube(b, path, side, prof, c, closed) { const k = col(c), n = path.length, R = path.map((p, i) => { const a = path[i ? i - 1 : closed ? n - 2 : 0], z = path[i < n - 1 ? i + 1 : closed ? 1 : i], t = new THREE.Vector3(z[0] - a[0], z[1] - a[1], z[2] - a[2]).normalize(), s = new THREE.Vector3(...side), o = new THREE.Vector3().crossVectors(t, s).normalize(); return prof.map(([p1, q1, n1, m1]) => ({ v: [p[0] + s.x * p1 + o.x * q1, p[1] + s.y * p1 + o.y * q1, p[2] + s.z * p1 + o.z * q1], n: [s.x * n1 + o.x * m1, s.y * n1 + o.y * m1, s.z * n1 + o.z * m1] })); });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < prof.length; j++) { const A = R[i][j], B = R[i][(j + 1) % prof.length], D = R[i + 1][j], E = R[i + 1][(j + 1) % prof.length]; face(b, [A.v, B.v, E.v, D.v], [A.n, B.n, E.n, D.n], [k]); } if (b.now) b.now.b = b.n; }
// fat rounded square w x d as a profile for tube()
export const fat = (w, d, r = .05, n = 2) => outline([w, d], r, n);
// An arch standing on y: inner width w, height to the top h. axis: along the wall [x, z]
export const arch = (cx, y, cz, axis, w, h) => { const r = w / 2, P = [[-r, 0], [-r, (h - r) * .5]]; for (let i = 0; i <= 10; i++) { const a = PI - i / 10 * PI; P.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); } P.push([r, (h - r) * .5], [r, 0]); return P.map(([s, v]) => [cx + axis[0] * s, y + v, cz + axis[1] * s]); };

/* ---------- dark patches: a list of positions with alpha, one mesh per layer ---------- */
export class Shade { constructor() { this.p = []; this.c = []; this.i = []; }
  v(x, y, z, a) { this.p.push(x, y, z); this.c.push(.14, .1, .25, a); return this.p.length / 3 - 1; }
  // under a thing w x d with its middle at x, z; reach: how far the dark goes past it. y may be a function of x, z
  under(x, y, z, w, d, turn = 0, a = 1, reach = .24, round) { const Y = typeof y === 'function' ? y : () => y, c = Math.cos(turn), s = Math.sin(turn), at2 = (u, v, q) => { const X = x + u * c + v * s, Z = z - u * s + v * c; return this.v(X, Y(X, Z) + .014, Z, q); }, n = round ? 24 : 16, m = at2(0, 0, a), I = [], O = [];
    for (let k = 0; k < n; k++) { const t = (k + .5) / n * PI * 2, e = v => Math.sign(v) * Math.abs(v) ** (round ? 1 : .45), u = e(Math.cos(t)), v = e(Math.sin(t)); I.push(at2(u * Math.max(.02, w / 2 - reach * .5), v * Math.max(.02, d / 2 - reach * .5), a)); O.push(at2(u * (w / 2 + reach), v * (d / 2 + reach), 0)); }
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; this.i.push(m, I[j], I[k], I[k], I[j], O[k], I[j], O[j], O[k]); } }
  along(a, z, n, y, w = .34, k = .6) { const i = [this.v(a[0], y, a[1], k), this.v(z[0], y, z[1], k), this.v(a[0] + n[0] * w, y, a[1] + n[1] * w, 0), this.v(z[0] + n[0] * w, y, z[1] + n[1] * w, 0)]; this.i.push(i[0], i[1], i[2], i[1], i[3], i[2]); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4)); g.setIndex(this.i); return g; }
}

// Is a model round, seen from above? Then its shadow is round too
export function isRound(g) {
  if (g.userData.round != null) return g.userData.round; if (!g.boundingBox) g.computeBoundingBox(); const B = g.boundingBox, w = (B.max.x - B.min.x) / 2, d = (B.max.z - B.min.z) / 2, x = (B.max.x + B.min.x) / 2, z = (B.max.z + B.min.z) / 2, p = g.attributes.position; let far = 0;
  for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot((p.getX(i) - x) / w, (p.getZ(i) - z) / d)); return g.userData.round = far < 1.1;
}
// The part of a model above a sloping plane: y > h + s * z. What a roof hides does not poke through between its tiles
export function above(g, h, s) {
  const names = Object.keys(g.attributes).filter(k => k !== 'uv'), out = names.map(() => []), size = names.map(k => g.attributes[k].itemSize), n = g.index ? g.index.count : g.attributes.position.count, P = g.attributes.position;
  const get = i => names.map((k, j) => Array.from({ length: size[j] }, (_, c) => g.attributes[k].getComponent(i, c))), at = names.indexOf('position'), D = v => v[at][1] - h - s * v[at][2], mid = (a, b, t) => a.map((l, j) => l.map((v, c) => v + (b[j][c] - v) * t));
  for (let i = 0; i < n; i += 3) { const T = [0, 1, 2].map(k => g.index ? g.index.getX(i + k) : i + k), up = T.map(k => P.getY(k) - h - s * P.getZ(k)); if (up.every(v => v <= 0)) continue; const V = T.map(get); let Q = [];
    for (let k = 0; k < 3; k++) { const a = V[k], b = V[(k + 1) % 3], p = up[k], q = up[(k + 1) % 3]; if (p > 0) Q.push(a); if (p > 0 !== q > 0) Q.push(mid(a, b, p / (p - q))); }
    for (let k = 1; k < Q.length - 1; k++) for (const v of [Q[0], Q[k], Q[k + 1]]) v.forEach((l, j) => out[j].push(...l)); }
  const r = new THREE.BufferGeometry(); names.forEach((k, j) => r.setAttribute(k, new THREE.Float32BufferAttribute(out[j], size[j]))); return r;
}

/* ---------- a set of cells as one round shape ---------- */
// loops of points [x, z, nx, nz], n looks out of the shape. inset: smaller by this much (negative = larger); R: round corners
export function region(cells, inset = 0, R = .24) {
  const has = new Set(cells.map(c => c[0] + ',' + c[1])), next = new Map(), loops = []; const add = (a, b) => { const k = a.join(); (next.get(k) || next.set(k, []).get(k)).push(b); }, F = (x, z) => has.has(x + ',' + z);
  for (const [x, z] of cells) { if (!F(x, z - 1)) add([x, z], [x + 1, z]); if (!F(x + 1, z)) add([x + 1, z], [x + 1, z + 1]); if (!F(x, z + 1)) add([x + 1, z + 1], [x, z + 1]); if (!F(x - 1, z)) add([x, z + 1], [x, z]); }
  for (const k of [...next.keys()]) while (next.get(k)?.length) { let p = k.split(',').map(Number), dir = null; const start = k, pts = []; do { const l = next.get(p.join()); if (!l?.length) break; let i = 0; if (l.length > 1 && dir) i = Math.max(0, l.findIndex(q => (q[0] - p[0]) * -dir[1] + (q[1] - p[1]) * dir[0] > 0)); const q = l.splice(i, 1)[0], d = [q[0] - p[0], q[1] - p[1]]; if (!dir || d[0] !== dir[0] || d[1] !== dir[1]) pts.push(p); dir = d; p = q; } while (p.join() !== start);
    const n = pts.length, area = pts.reduce((s, [x, z], i) => { const [a, c] = pts[(i + 1) % n]; return s + x * c - a * z; }, 0), hole = area < 0;
    const moved = pts.map(([x, z], i) => { const [a, c] = pts[(i + n - 1) % n], [e, f] = pts[(i + 1) % n], u = [Math.sign(x - a), Math.sign(z - c)], v = [Math.sign(e - x), Math.sign(f - z)]; return [x - (u[1] + (v[1] !== u[1] ? v[1] : 0)) * inset, z + (u[0] + (v[0] !== u[0] ? v[0] : 0)) * inset]; });
    const o = outline(moved, R).map(([x, z, a, c]) => hole ? [x, z, -a, -c] : [x, z, a, c]); loops.push({ hole, pts: o }); }
  return loops;
}
// fills loops at height y; a rim of width w in another colour just above
export function sheet(b, loops, y, c, rim, w = .07, B = b) { const outer = loops.filter(l => !l.hole), k = col(c), V = p => new THREE.Vector2(p[0], p[1]), inside = (p, l) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > p[1]) !== (l[j][1] > p[1]) && p[0] < (l[j][0] - l[i][0]) * (p[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) r = !r; return r; };
  for (const o of outer) { const H = loops.filter(l => l.hole && inside(l.pts[0], o.pts)), all = [o, ...H].flatMap(l => l.pts), a = b.n; for (const p of all) b.vert(p[0], y, p[1], 0, 1, 0, k); for (const [i, j, q] of THREE.ShapeUtils.triangulateShape(o.pts.map(V), H.map(h => h.pts.map(V)))) { const [A, C, D] = [all[i], all[j], all[q]]; (C[0] - A[0]) * (D[1] - A[1]) - (C[1] - A[1]) * (D[0] - A[0]) < 0 ? b.idx.push(a + i, a + j, a + q) : b.idx.push(a + i, a + q, a + j); } }
  if (rim) { const e = col(rim), U = [0, 1, 0]; for (const { pts } of loops) for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; face(B, [[p[0], y + .012, p[1]], [q[0], y + .012, q[1]], [q[0] - q[2] * w, y + .012, q[1] - q[3] * w], [p[0] - p[2] * w, y + .012, p[1] - p[3] * w]], [U, U, U, U], [e]); } } if (b.now) b.now.b = b.n; }
