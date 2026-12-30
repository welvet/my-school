// PROPOSAL: a round replacement for src/art/kit.js. Same exports and the same calls, so models work unchanged, plus new bricks.
// Everything is a soft shape: few triangles, but normals that turn smoothly over the bevel and stay flat on the faces.
// Notes for the change are at the end of this file and in wiki/style/shape.md.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { C } from './palette.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), min = Math.min, max = Math.max;

/* ---------- how round, for calls that do not say it themselves ---------- */
export const STYLE = {
  bevel: .4, most: .1,     // bevel = this part of the thinnest side, but never more than `most`
  plan: .16, planMost: .09, // the corners of a flat thing, seen from above or from the front: part of its shorter side
  bar: 1.35, thin: .02,    // bars get fatter, and never thinner than this radius
  sheen: .07,              // edges that look up are this much lighter: a painted highlight that costs nothing
};
// Steps in a quarter turn. From our camera one more step is not visible (see the table in shape.md).
export const steps = r => r < .035 ? 1 : r < .16 ? 2 : r < .5 ? 3 : 4; // over an edge: the normals hide the rest
export const turns = r => clamp(Math.ceil(8.2 * Math.sqrt(r)), 1, 8); // round a corner seen as an outline: here every step shows (less than half a pixel off at the nearest zoom)

/* ---------- geometry ---------- */
const geo = (pos, nor, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; };
// Turns every triangle to the side its normals look at, and drops the empty ones
function tidy(pos, nor, idx) {
  const a = V(), b = V(), c = V(), n = V(), out = []; for (let i = 0; i < idx.length; i += 3) { const [p, q, r] = [idx[i], idx[i + 1], idx[i + 2]]; a.fromArray(pos, p * 3); b.fromArray(pos, q * 3).sub(a); c.fromArray(pos, r * 3).sub(a); b.cross(c); if (b.lengthSq() < 1e-14) continue;
    n.set(nor[p * 3] + nor[q * 3] + nor[r * 3], nor[p * 3 + 1] + nor[q * 3 + 1] + nor[r * 3 + 1], nor[p * 3 + 2] + nor[q * 3 + 2] + nor[r * 3 + 2]); b.dot(n) < 0 ? out.push(p, r, q) : out.push(p, q, r); }
  return geo(pos, nor, out);
}
// Rounded rectangle, or any rounded polygon: points of the outline with the way each looks out. R: corner radius
export function outline(points, R, n) {
  if (!Array.isArray(points[0])) { const [w, d] = points; points = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]; }
  let area = 0; points.forEach(([x, y], i) => { const [a, b] = points[(i + 1) % points.length]; area += x * b - a * y; }); if (area < 0) points = [...points].reverse(); const L = points.length, out = [];
  points.forEach(([x, y, own], i) => { const [px, py] = points[(i + L - 1) % L], [qx, qy] = points[(i + 1) % L], la = Math.hypot(x - px, y - py), lb = Math.hypot(qx - x, qy - y), ax = (x - px) / la, ay = (y - py) / la, bx = (qx - x) / lb, by = (qy - y) / lb, turn = Math.atan2(ax * by - ay * bx, ax * bx + ay * by), t = Math.tan(Math.abs(turn) / 2);
    const r = min(own ?? R, .499 * min(la, lb) / (t || 1e-6)), s = Math.sign(turn) || 1, cx = x - ax * r * t - ay * r * s, cy = y - ay * r * t + ax * r * s, a0 = Math.atan2(-ax * s, ay * s), m = Math.abs(turn) < .05 ? 0 : max(1, Math.round((n ?? turns(r)) * Math.abs(turn) / (PI / 2)));
    if (!m) { out.push([x, y, ay, -ax]); return; } for (let k = 0; k <= m; k++) { const a = a0 + turn * k / m, c = Math.cos(a), e = Math.sin(a); out.push([cx + c * r, cy + e * r, c * s, e * s]); } });
  return out;
}
// The main brick: an outline in x and z raised to height h, with round upper and lower edges.
// o.nR steps round the corners (books, planks: 1)
// o.R corners of the outline · o.r upper edge · o.rb lower edge · o.top [sx, sz] size of the upper end · o.belly sides swell by this much · o.open no underside · o.n steps
export function soft(shape, h, o = {}) {
  const r = min(o.r ?? .03, h * .499), rb = min(o.rb ?? r, h * .499), n = o.n ?? steps(r), P = outline(shape, max(o.R ?? r, max(r, rb) * 1.001), o.nR), N = P.length, [tx, tz] = o.top || [1, 1], belly = o.belly || 0, rings = [];
  const arc = (rad, y0, s) => { const m = rad < .001 ? 0 : s < 0 && o.r === undefined ? n : max(1, min(n, steps(rad) + (o.n ? 9 : 0))); for (let k = 0; k <= m; k++) { const a = m ? k / m * PI / 2 : 0; rings.push([rad * (1 - Math.cos(a)), y0 + s * rad * Math.sin(a), Math.cos(a), s * Math.sin(a)]); } };
  arc(rb, rb, -1); rings.reverse(); if (belly) for (const t of [.3, .7]) rings.push([0, rb + (h - rb - r) * t, 1, 0]); arc(r, h - r, 1);
  const pos = [], nor = [], idx = []; for (const [inset, y, c, s] of rings) { const t = y / h, b = belly * Math.sin(PI * t), sx = 1 + (tx - 1) * t, sz = 1 + (tz - 1) * t, sw = -belly * PI / h * Math.cos(PI * t); for (const [x, z, nx, nz] of P) { pos.push((x - nx * (inset - b)) * sx, y - h / 2, (z - nz * (inset - b)) * sz); const tilt = (1 - tx) * Math.abs(x * nx) / h + (1 - tz) * Math.abs(z * nz) / h + sw, l = Math.hypot(c * nx, c * nz, s + c * tilt) || 1; nor.push(c * nx / l, (s + c * tilt) / l, c * nz / l); } }
  const M = rings.length; for (let j = 0; j < M - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
  const lid = (j, ny) => { const at = pos.length / 3, own = Math.abs(nor[j * N * 3 + 1]) > .999, f = own ? j * N : at; if (!own) for (let i = 0; i < N; i++) { pos.push(...pos.slice((j * N + i) * 3, (j * N + i) * 3 + 3)); nor.push(0, ny, 0); } const T = Array.isArray(shape[0]) ? THREE.ShapeUtils.triangulateShape(P.map((_, i) => new THREE.Vector2(pos[(f + i) * 3], pos[(f + i) * 3 + 2])), []) : Array.from({ length: N - 2 }, (_, i) => [0, i + 1, i + 2]); for (const [a, b, c] of T) idx.push(f + a, f + b, f + c); };
  lid(M - 1, 1); if (!o.open) lid(0, -1); const g = tidy(pos, nor, idx); g.userData.edge = 1; return g;
}
// A shape drawn from the front (x right, y up) and made d thick, round on both faces: a car body, a house gable, a sign. A point may carry its own radius: [x, y, r]
export const cookie = (points, d, o = {}) => soft(points.map(([x, y, r]) => [x, -y, r]), d, o).rotateX(PI / 2);
// A box with soft edges. The thin side decides what lies flat, so the big faces get the big corners.
export function chamfer(w, h, d, r, top, o = {}) {
  const T = min(w, h, d), R0 = clamp(T * STYLE.bevel, 0, STYLE.most); r = min(max(r || 0, R0), T * .499); const face = top || T === h ? [w, d] : T === d ? [w, h] : [h, d], R = o.R ?? max(r, min(STYLE.plan * min(...face), STYLE.planMost)), q = { ...o, r, R };
  if (top || T === h) return soft([w, d], h, { ...q, top }); if (T === d) return soft([w, h], d, q).rotateX(PI / 2); return soft([h, d], w, q).rotateZ(PI / 2);
}
// Turned piece with round rims. r1 above, r2 below; belly: swells in the middle
export function puff(r1, r2, h, o = {}) {
  const seg = o.seg || 14, lim = r => min(r, h * .499), a = lim(o.r ?? min(max(r1, r2) * .4, h * .4, STYLE.most)), ra = min(a, r1), rb = min(a, r2), n = o.n ?? min(3, steps(a) + 1), P = []; // [radius, y, nr, ny]
  const tilt = (r2 - r1) / h, lie = Math.atan(tilt), belly = o.belly || 0, bend = (r, y0, a0, a1) => { for (let k = 0; k <= n; k++) { const t = a0 + (a1 - a0) * k / n; P.push([r + (y0 < 0 ? rb : ra) * Math.cos(t), y0 + (y0 < 0 ? rb : ra) * Math.sin(t), Math.cos(t), Math.sin(t)]); } };
  P.push([0, -h / 2, 0, -1]); bend(r2 - rb, min(-h / 2 + rb, -1e-6), -PI / 2, lie); if (belly) for (const t of [.3, .5, .7]) P.push([r2 + (r1 - r2) * t + belly * Math.sin(PI * t), (t - .5) * h, 1, tilt - belly * PI / h * Math.cos(PI * t)]); bend(r1 - ra, max(h / 2 - ra, 1e-6), lie, PI / 2); P.push([0, h / 2, 0, 1]);
  return turn(P, seg);
}
const turn = (P, seg) => { const pos = [], nor = [], idx = [], N = seg + 1; for (const [r, y, nr, ny] of P) { const l = Math.hypot(nr, ny); for (let i = 0; i < N; i++) { const a = i / seg * PI * 2, s = Math.sin(a), c = Math.cos(a); pos.push(s * r, y, c * r); nor.push(s * nr / l, ny / l, c * nr / l); } } for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * N + i; idx.push(a, a + 1, a + N, a + 1, a + N + 1, a + N); } return tidy(pos, nor, idx); };
// A sausage of length l along y; r1 above, r2 below
export function sausage(r1, r2, l, seg = 8, n = 2) { const P = [], H = l / 2; for (let k = 0; k <= n; k++) { const t = k / n * PI / 2; P.push([r2 * Math.sin(t), -H - r2 * .8 * Math.cos(t), Math.sin(t), -Math.cos(t)]); } for (let k = 0; k <= n; k++) { const t = k / n * PI / 2; P.push([r1 * Math.cos(t), H + r1 * .8 * Math.sin(t), Math.cos(t), Math.sin(t)]); } return turn(P, seg); }
// Cushion: p 2 is an egg, 3 a pillow, 5 nearly a box
export function pillow(w, h, d, p = 3, sx = 14, sy = 8) { const g = new THREE.SphereGeometry(1, sx, sy), P = g.attributes.position, N = g.attributes.normal, e = (a, q) => Math.sign(a) * Math.abs(a) ** q; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = (Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p) ** (-1 / p), v = V(e(x, p - 1) / w, e(y, p - 1) / h, e(z, p - 1) / d).normalize(); P.setXYZ(i, x * r * w / 2, y * r * h / 2, z * r * d / 2); N.setXYZ(i, v.x, v.y, v.z); } g.deleteAttribute('uv'); return g; }
// Throws away triangles that lie wholly where hide(x, y, z) is true: skin under hair, a trunk inside a crown
export const without = (g, hide) => { const P = g.attributes.position, I = g.index.array, h = Array.from({ length: P.count }, (_, i) => hide(P.getX(i), P.getY(i), P.getZ(i))), out = []; for (let i = 0; i < I.length; i += 3) if (!(h[I[i]] && h[I[i + 1]] && h[I[i + 2]])) out.push(I[i], I[i + 1], I[i + 2]); g.setIndex(out); return g; };
// Several balls melted into one skin, all seen from the middle: a tree crown, a bush, a cloud, curly hair. balls: [x, y, z, r]; melt: how soft the valleys are
export function blob(balls, o = {}) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, o.detail ?? 5).deleteAttribute('uv').deleteAttribute('normal'), 1e-3), P = g.attributes.position, v = V(), melt = o.melt ?? 26, big = max(...balls.map(b => b[3]));
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); let s = 0; for (const [x, y, z, r] of balls) { const b = v.x * x + v.y * y + v.z * z, q = r * r - (x * x + y * y + z * z - b * b); if (q > 0) s += Math.exp(melt * (b + Math.sqrt(q)) / big); } const k = Math.log(s || 1) / melt * big; P.setXYZ(i, v.x * k, max(v.y * k, o.flat ?? -1e9), v.z * k); }
  g.computeVertexNormals(); return g;
}
// A profile [z, y, nz, ny] pulled along x, open at both ends
export function strip(P, l) { const pos = [], nor = [], idx = []; for (const [z, y, nz, ny] of P) { const q = Math.hypot(nz, ny); for (const s of [-.5, .5]) { pos.push(s * l, y, z); nor.push(0, ny / q, nz / q); } } for (let i = 0; i < P.length - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); return tidy(pos, nor, idx); }
const smooth = g => { for (const k in g.attributes) if (k !== 'position') g.deleteAttribute(k); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); return g; };

const FONT = { Q: '111101101111001', W: '101101111111101', X: '101101010101101', Z: '111001010100111', '!': '010010010000010', '?': '111001011000010', '.': '000000000000010', V: '101101101101010', G: '111100101101111', D: '110101101101110', F: '111100110100100', C: '111100100100111', J: '001001001101111', Y: '101101010010010', S: '111100111001111', K: '101101110101101', O: '111101101101111', L: '100100100100111', A: '010101111101101', B: '110101110101110', U: '101101101101111', M: '101111111101101', T: '111010010010010', P: '111101111100100', H: '101101111101101', I: '111010010010111', N: '110101101101101', R: '110101110101101', E: '111100110100111', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001011001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111', '+': '000010111010000', '=': '000111000111000', '-': '000000111000000', ':': '000010000010000' };

export class Kit {
  list = []; m = new THREE.Matrix4();
  // o: rx ry rz, s (number or [x,y,z]), light: colour at the top of a big soft thing
  add(g, color, x = 0, y = 0, z = 0, o = {}) {
    g = g.clone(); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); g.morphAttributes = {};
    for (const k in g.attributes) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const s = o.s ?? 1, m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s));
    let lo, hi; if (o.light) { g.computeBoundingBox(); lo = g.boundingBox.min.y; hi = g.boundingBox.max.y - lo; } const E = g.userData.edge && Array.from(g.attributes.normal.array), Y = o.light && Array.from({ length: g.attributes.position.count }, (_, i) => (g.attributes.position.getY(i) - lo) / hi);
    g.applyMatrix4(m.premultiply(this.m)); const c = new THREE.Color(color), e = o.light && new THREE.Color(o.light), q = new THREE.Color(), n = g.attributes.position.count, a = new Float32Array(n * 3), N = g.attributes.normal;
    for (let i = 0; i < n; i++) { q.copy(c); if (e) q.lerp(e, clamp((Y[i] - .35) / .6, 0, 1)); const u = N.getY(i), k = 1 + (E && u > .25 && max(Math.abs(E[i * 3]), Math.abs(E[i * 3 + 1]), Math.abs(E[i * 3 + 2])) < .97 ? STYLE.sheen * (1 - .7 * min(q.r, q.g, q.b)) : 0); a.set([min(1, q.r * k), min(1, q.g * k), min(1, q.b * k)], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.list.push(g); return this;
  }
  // o.r is the least bevel wanted; 0 keeps the edges sharp. o.R: corners of the big face. o.belly: swelling
  box(w, h, d, x, y, z, color, o = {}) { return this.add(o.r === 0 ? new THREE.BoxGeometry(w, h, d) : chamfer(w, h, d, o.r, o.top, { R: o.R, belly: o.belly, n: o.n, nR: o.nR }), color, x, y, z, o); }
  // For tiny and flat things: sharp when nobody can see it, soft when it is thick enough to show
  slab(w, h, d, x, y, z, color, o = {}) { return this.sharp || min(w, h, d) < .055 ? this.box(w, h, d, x, y, z, color, { ...o, r: 0 }) : this.add(chamfer(w, h, d, min(.05, min(w, h, d) * .25), null, { n: 1, nR: 1, R: 0 }), color, x, y, z, o); }
  cyl(r1, r2, h, x, y, z, color, o = {}) { const seg = o.seg && o.seg < 7 ? o.seg : max(o.seg || 12, max(r1, r2) > .3 ? 24 : max(r1, r2) > .12 ? 16 : 12); return this.add(o.open || h < .03 || seg < 7 ? new THREE.CylinderGeometry(r1, r2, h, seg, 1, !!o.open) : puff(max(r1, .012), max(r2, .012), h, { seg, r: o.r, belly: o.belly }), color, x, y, z, o); }
  ball(r, x, y, z, color, o = {}) { return this.add(o.rough ? smooth(new THREE.IcosahedronGeometry(r, o.rough - 1 || 1)) : new THREE.SphereGeometry(r, o.seg || 14, Math.round((o.seg || 14) * .7)), color, x, y, z, o); }
  ring(r, t, x, y, z, color, o = {}) { return this.add(new THREE.TorusGeometry(r, max(t, o.thin ? 0 : .012), max(o.seg || 6, 6), o.n || 20, o.arc || PI * 2), color, x, y, z, o); }
  // Bar between two points, with round ends. o.t2: thickness at the second point · o.own: exactly as thick as asked
  bar(a, b, t, color, o = {}) { const A = V(...a), D = V(...b).sub(A), k = t2 => o.own || t2 < .009 ? t2 : max(t2 * STYLE.bar, STYLE.thin), l = D.length(), g = o.square ? chamfer(k(t) * 2, l, k(t) * 2, k(t) * .5, [1, 1], { n: 1 }) : sausage(k(o.t2 ?? t), k(t), l, max(o.seg || 8, t < .009 ? 3 : 6), t < .03 ? 1 : 2);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), D.normalize())); const c = A.addScaledVector(D, l / 2); return this.add(g, color, c.x, c.y, c.z); }
  // Triangular roof, ridge along x; y is the eaves
  prism(w, h, d, x, y, z, color, o = {}) { return this.add(cookie([[-d / 2, 0], [d / 2, 0], [0, h]], w, { r: o.r ?? .03, R: o.R ?? .05, n: 1, nR: 2 }).rotateY(PI / 2), color, x, y, z, o); }
  /* new bricks */
  // Flat soft plate: table top, seat, mat, paving stone. R: corners seen from above, r: edge
  pad(w, h, d, x, y, z, color, o = {}) { return this.add(soft([w, d], h, { r: h * .45, R: min(w, d) * .25, ...o }), color, x, y, z, o); }
  pillow(w, h, d, x, y, z, color, o = {}) { return this.add(pillow(w, h, d, o.p, o.sx, o.sy), color, x, y, z, o); }
  cookie(points, d, x, y, z, color, o = {}) { return this.add(cookie(points, d, o), color, x, y, z, o); }
  blob(balls, x, y, z, color, o = {}) { return this.add(blob(balls, o), color, x, y, z, o); }
  // One cell edge of a wall, from corner to corner, with a fat round cap. Every grid corner a wall touches gets one wallPost: that is what makes the corners round.
  // T: thickness, cap: colour, over: how far the cap sticks out, capH: its height
  wall(x0, z0, x1, z1, y, h, T, color, cap, o = {}) { const over = o.over ?? .02, H = o.capH ?? .12, r = min(H * .49, T / 2 + over), l = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0), w = T / 2 + over, y1 = y + h; this.add(strip([[-T / 2, y1 - H + .01, -1, 0], [-T / 2, y, -1, 0]], l), o.back || color, (x0 + x1) / 2, 0, (z0 + z1) / 2, { ry: a }); this.add(strip([[T / 2, y, 1, 0], [T / 2, y1 - H + .01, 1, 0]], l), color, (x0 + x1) / 2, 0, (z0 + z1) / 2, { ry: a });
    const P = [[-w + r * .5, y1 - H, -.5, -.87]], n = 2; for (const s of [-1, 1]) for (let k = 0; k <= n; k++) { const t = (s < 0 ? k : n - k) / n * PI / 2; P.push([s * (w - r + r * Math.cos(t)), y1 - r + r * Math.sin(t), s * Math.cos(t), Math.sin(t)]); } P.push([w - r * .5, y1 - H, .5, -.87]); return this.add(strip(P, l), cap, (x0 + x1) / 2, 0, (z0 + z1) / 2, { ry: a }); }
  wallPost(x, z, y, h, T, color, cap, o = {}) { const over = o.over ?? .02, H = o.capH ?? .12, w = T / 2 + over; this.add(new THREE.CylinderGeometry(T / 2, T / 2, h - H + .01, o.seg || 16, 1, true), color, x, y + (h - H + .01) / 2, z); return this.add(puff(w, w, H, { seg: o.seg || 16, r: min(H * .49, w), n: 2 }), cap, x, y + h - H / 2, z); }
  // Fat leg from the ground up to a point, thinner below, with a rubber shoe
  leg(x0, z0, x1, h, z1, t, color, foot) { this.bar([x0, t * .7, z0], [x1, h, z1], t * .82, color, { t2: t, own: 1, seg: 8 }); if (foot) this.add(puff(t * 1.05, t * 1.2, t * 1.7, { seg: 10, n: 1 }), foot, x0, t * .85, z0); return this; }
  text(str, x, y, z, px, color, o = {}) { str = String(str).toUpperCase(); for (const ch of str) if (!/[ VÄÖÅ]/.test(ch) && !FONT[ch]) console.warn('no letter', ch); // small brick letters on a wall that faces south
    const w = (str.length * 4 - 1) * px; this.sharp = true; this.at(x, y, z, o.ry || 0, () => [...str].forEach((ch, i) => { if (ch === 'V') { for (const s of [-1, 1]) this.slab(px * .95, px * 5.05, px * .5, (i * 4 + 1.5 + s * .62) * px - w / 2, 0, 0, color, { rz: -s * .24 }); return; } const f = FONT[{ Ä: 'A', Ö: 'O', Å: 'A' }[ch] || ch]; if (ch === 'Å') this.slab(px * .95, px * .85, px * .5, (i * 4 + 1.5) * px - w / 2, 3.7 * px, 0, color); if (ch === 'Ä' || ch === 'Ö') for (const d of [.4, 2.6]) this.slab(px * .85, px * .85, px * .5, (i * 4 + d) * px - w / 2, 3.7 * px, 0, color); if (f) for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (f[r * 3 + c] === '1') this.slab(px * 1.02, px * 1.02, px * .5, (i * 4 + c + .5) * px - w / 2, (2 - r) * px, 0, color); }), o.rx); this.sharp = false; return this;
  }
  at(x, y, z, ry, fn, rx = 0) { const old = this.m; this.m = old.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), V(1, 1, 1))); fn(); this.m = old; return this; }
  // ao: a soft darkening near the ground so that things sit on the floor
  build(ao = .2) {
    const g = mergeGeometries(this.list); const p = g.attributes.position, c = g.attributes.color, n = g.attributes.normal;
    if (ao) for (let i = 0; i < p.count; i++) { const k = 1 - ao * Math.exp(-max(0, p.getY(i)) * 7) - max(0, -n.getY(i) - .3) * .22; c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
    g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}

// The kit as files in src/things see it: every brick returns the list of what it made, so bricks can be sorted into parts.
export function thingKit() {
  const kit = new Kit(), k = { C, random: n => () => (n = (n * 16807) % 2147483647) / 2147483647 };
  for (const name of ['add', 'box', 'slab', 'cyl', 'ball', 'ring', 'bar', 'prism', 'text', 'at', 'pad', 'pillow', 'cookie', 'blob', 'leg', 'wall', 'wallPost']) k[name] = (...a) => { const n = kit.list.length; kit[name](...a); return kit.list.slice(n); };
  k.disc = (r, x, y, z, color, o = {}) => k.add(new THREE.CircleGeometry(r, o.seg || 18), color, x, y, z, o);
  return k;
}
export const assemble = (pieces, ao = .2) => { const kit = new Kit(); kit.list = pieces.flat(Infinity).filter(Boolean); return kit.build(ao); };

/* ---------- light on soft things ---------- */
// Lambert has no highlight, so a bevel is only seen as a change of brightness. This adds a wide soft highlight and light on the edges that turn away.
// Works after another patch: soften(mat) keeps an onBeforeCompile that is already there.
export function soften(m, { shine = .16, rim = .14 } = {}) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { old?.call(m, s, r); s.uniforms.uShine = { value: shine }; s.uniforms.uRim = { value: rim };
    s.fragmentShader = 'uniform float uShine, uRim;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 eye = normalize(vViewPosition), nn = normalize(normal);
      #if NUM_DIR_LIGHTS > 0
        vec3 hv = normalize(directionalLights[0].direction + eye); outgoingLight += reflectedLight.directDiffuse * uShine * 3. * pow(max(dot(nn, hv), 0.), 18.);
      #endif
      outgoingLight += (diffuseColor.rgb * .6 + .4) * uRim * pow(1. - max(dot(nn, eye), 0.), 3.) * (.4 + .6 * max(nn.y, 0.)); }
    #include <opaque_fragment>`); }; m.customProgramCacheKey = () => (key ? key() : '') + 'soft'; return m;
}
// Soft dark patches under things: one draw call for all of them. set([[x, y, z, width, depth, turn], ...])
export function contactShadows(max_ = 700, dark = .34) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), im = q.createImageData(64, 64); for (let i = 0; i < 4096; i++) { const x = Math.abs((i % 64) - 31.5) / 32, y = Math.abs((i >> 6) - 31.5) / 32, d = (x ** 3 + y ** 3) ** (1 / 3), a = clamp((1 - d) / .42, 0, 1); im.data[i * 4 + 3] = 255 * a * a * (3 - 2 * a); } q.putImageData(im, 0, 0);
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#2b2140', transparent: true, opacity: dark, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), max_), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V(0, 1, 0);
  m.frustumCulled = false; m.count = 0; m.set = list => { m.count = min(max_, list.length); list.slice(0, max_).forEach(([x, y, z, w, d, t = 0], i) => m.setMatrixAt(i, M.compose(V(x, y + .012, z), Q.setFromAxisAngle(Y, t), V(min(w * 1.45, w + .55), 1, min(d * 1.45, d + .55))))); m.instanceMatrix.needsUpdate = true; }; return m;
}

/* ---------- what changes for the models we have ----------
Tried: this file as src/art/kit.js in a copy of the game, with soften() on the Lambert materials that patch() in world/mesh.js makes. The game built and drew
without page errors, no model was edited. BUT the picture hardly changes (shots/shape/whole-game-kit-swap-only.png): the swap is only the base,
the cartoon comes from new sizes in the models. Not tried: thumbnails, saving, the building tools by hand.

Same calls, other result:
- r is now the least bevel. r: 0 stays crisp: use it for glass, paper, screens and parts pushed into one another.
- bar() is 1.35 times as fat and never under radius .02 (nets and wires under .009 stay thin). own: 1 takes the number as it is.
- slab() is soft from .055 thickness up. Letters from text() stay crisp.
- rough balls are smooth. Every geometry has an index, so do not mix with one that has none in mergeGeometries.
New: pad (table top, seat), pillow (cushion, shoe, head), cookie (a shape drawn from the front: car, door, arch), blob (tree crown), leg (with a foot),
wall and wallPost, without (drops hidden triangles), soften (material), contactShadows.

To do by hand, best first:
1. building.js: wall() per edge and wallPost() per grid corner in place of the caps in part() and the square posts in corners(). Cap colour #efe5d3, not #fffaf0.
2. building.js, stairs: the rail is 24 small boxes and looks like a saw. One bar() along the slope.
3. people.js: head, hands, shoes and head tilt from the table in shape.md. Not tried with the walking animation.
4. Chairs, desks, shelves, doors, windows: the sizes in shape-samples.js.
5. Trees, bushes and grass tufts; then cars and houses.
*/
