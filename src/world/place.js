// Täby around the school: hills, a stream, homes with gardens, shops, a station with its train. Nothing here can be clicked.
import * as THREE from 'three';
import { GX, GZ, isFloor, thingAt, dims, s } from '../logic.js';
import { height, water } from '../ground.js';
import { createNeighbours } from './neighbours.js';
import { model, parts, motion, pose, townsfolk, MAT } from './art.js';
import { Batch, solid, at, shade, col, outMat, landMat, snow, time } from './mesh.js';
import { C, LOOK, calm } from './look.js';
import { pad, knob, bar, face, keep } from './bricks.js';
import { soft } from './art.js';
import { PLACES, GATE, SIDE, stream, inStream } from './street.js';
let seed = 4242; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const noise = (x, z) => .5 + .25 * Math.sin(x * .31 + z * .17) + .25 * Math.sin(x * .13 - z * .37 + 2);
const blend = (a, c, k) => col(a).clone().lerp(col(c), k);
const X0 = -58, X1 = 102, Z0 = -58, Z1 = 66, ASPHALT = C.asphalt, PAVE = C.pavement, GRAVEL = C.path, KERB = C.birch, LINE = C.line, WHITE = C.white;
const GRASS = LOOK.grass.map(col), LAWN = LOOK.lawn.map(col), SOIL = col(C.soil), mixed = new THREE.Color();
// Where the grass is left to grow: above 0 it is wilder, darker, full of tufts and flowers. The same sum runs in the shader of the land.
const wild = (x, z) => Math.sin(x * .33 + 1.3 + Math.sin(z * .21) * 1.4) * Math.sin(z * .37 + .4 + Math.sin(x * .17) * 1.2) + .35 * Math.sin(x * .71 - z * .53) - .42;
const WILD = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float a = vOut.x, c = vOut.z, w = sin(a * .33 + 1.3 + sin(c * .21) * 1.4) * sin(c * .37 + .4 + sin(a * .17) * 1.2) + .35 * sin(a * .71 - c * .53) - .42 + .05 * sin(a * 2.3 + c * 1.1) * sin(c * 2.7 - a);
    float edge = .16 + fwidth(w); diffuseColor.rgb *= mix(vec3(1.025, 1.02, 1.), vec3(.9, .945, .91), smoothstep(-edge, edge, w));
    float mown = smoothstep(-.45, .45, sin((a + c * .35) * 1.55) / max(.35, fwidth(a) * 9.)); diffuseColor.rgb *= 1. + .022 * (mown - .5) * (1. - smoothstep(-.2, 0., w)); }`); };
// darker in hollows and towards the forest, lighter and drier on the tops
const tone = (P, x, y, z, k) => mixed.copy(P[0]).lerp(P[1], clamp(.55 * noise(x, z) + k, 0, 1)).lerp(P[2], clamp(y * .55 + .3 * noise(z * 1.7, x), 0, .75));
const slope = (x, z, e, k) => new THREE.Vector3((height(x - e, z) - height(x + e, z)) * k, 2 * e, (height(x, z - e) - height(x, z + e)) * k).normalize(); // a little steeper than it is, so that the light shows it

// A tuft: fat round tongues, the middle one tallest. Only the side we see, the camera never goes round. rows: how finely
const tuft = (rows, seg) => { const b = new Batch(), W = col('#ffffff'); for (const [x, z, h, a, w] of [[-.085, .02, .14, .62, .066], [.085, .025, .15, -.58, .066], [0, 0, .23, .05, .082]]) { const n0 = b.n; for (let j = 0; j <= rows; j++) { const t = j / rows, r = w * (j === rows ? .02 : Math.sqrt(1 - t ** 2.6) * (.8 + .45 * t)), lean = a * t * t * h * .9, k = .8 + .25 * t; for (let i = 0; i <= seg; i++) { const u = (i / seg - .5) * 3.6, s = Math.sin(u), c = Math.cos(u), up = j === rows ? .9 : t * t * .8, l = Math.hypot(1, up); b.vert(x + s * r - lean, t * h, z + c * r, s / l, up / l, c / l, { r: W.r * k, g: W.g * k, b: W.b * k }); } } for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const p = n0 + j * (seg + 1) + i, q = p + seg + 1; b.idx.push(p, p + 1, q); if (j < rows - 1) b.idx.push(p + 1, q + 1, q); } } return b.build(); };
export const TUFT2 = tuft(4, 6); const TUFT3 = tuft(3, 4), TUFT = tuft(4, 4), FINE = tuft(5, 6), BLOOMS = [C.white, C.flagYellow, new THREE.Color(calm(C.red)).lerp(new THREE.Color(calm(C.white)), .5), new THREE.Color(calm(C.blue)).lerp(new THREE.Color(calm(C.red)), .35).lerp(new THREE.Color(calm(C.white)), .45)];
// A flower: a stem, five round petals in one skin and a yellow button
const bloom = n => { const b = new Batch(), W = col('#ffffff'), Y = { r: 1, g: .72, b: .2 }, G = { r: .45, g: .62, b: .3 }, y = .17, tip = .5, put = (r, h, i, nr, c) => { const a = i / n * Math.PI * 2, R = r * (1 + .2 * Math.cos(a * 5) * (r > .06 ? 1 : 0)), X = Math.cos(a) * R, Z = Math.sin(a) * R; b.vert(X, y + h * Math.cos(tip) - Z * Math.sin(tip) * 1, Z * Math.cos(tip) + h * Math.sin(tip), Math.cos(a) * nr, 1, Math.sin(a) * nr + .4, c); };
  for (const [r, h, nr, c] of [[.115, -.025, 1.2, W], [.1, .012, .5, W], [.03, .012, .1, W]]) for (let i = 0; i < n; i++) put(r, h, i, nr, c); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + (i + 1) % n; b.idx.push(p, p + n, q, q, p + n, q + n); }
  const c0 = b.n; for (let i = 0; i < n; i += 2) put(.045, .014, i, 1, Y); const k = b.n - c0; b.vert(0, y + .04 * Math.cos(tip), .04 * Math.sin(tip), 0, 1, .3, Y); for (let i = 0; i < k; i++) b.idx.push(c0 + i, c0 + k, c0 + (i + 1) % k);
  for (const s of [-1, 1]) b.vert(s * .018, 0, 0, s, .3, .8, G), b.vert(s * .018, y, 0, s, .3, .8, G); const q = b.n - 4; b.idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); return b.build(); }, FLOWER = bloom(15), FLOWER2 = bloom(30);

export function createPlace(scene) {
  const b = new Batch(), flat = new Batch(), chunks = new Map(), LITTLE = /hedge|mailboxes|bicycle|rock|stroller|bikerack/, chunk = (x, z, key = '') => { const k = Math.floor(x / 18) + ',' + Math.floor(z / 14) + (LITTLE.test(key) ? 's' : ''); if (!chunks.has(k)) chunks.set(k, new Batch()); return chunks.get(k); }; // drawn only when in view
  // for the tests: everything that stands here, and every road and path with its width. Nothing of the one may stand on the other
  const town = { solids: [], ways: [] }, stands = (key, x, z, rot = 0, k = 1, r) => town.solids.push({ key, x, z, rot, k, r });
  let nth = 0; const put = (key, x, z, rot = 0, k = 1, tint, y = height(x, z)) => { stands(key, x, z, rot, k); chunk(x, z, key).geo(model(key, null, nth++), at(x, y, z, rot, k), tint); };
  const spots = [], far = (x, z, d) => spots.every(p => Math.hypot(Math.max(p[0] - x, 0, x - p[2]), Math.max(p[1] - z, 0, z - p[3])) > d), keep_ = (x0, z0, x1, z1) => spots.push([x0, z0, x1, z1]);

  /* ---------- the land ---------- */
  const line = (from, to, step) => { const l = []; for (let v = from; v < to - .01; v += step) l.push(v); return l; };
  const xs = [...line(X0, -9, 2), ...line(-9, -1, .5), ...line(-1, 0, 1), ...line(0, 66, 1), ...line(66, X1 + 2, 2.4)], zs = [...line(Z0, -20, 2), ...line(-20, 52, 1), ...line(52, Z1 + 2, 2)], land = new Batch();
  for (const z of zs) for (const x of xs) { const y = height(x, z), n = slope(x, z, .6, 1.7), wet = Math.abs(x - stream(z)) < 1.5 && inStream(z) ? .75 : 0; const near = clamp(1 - Math.hypot(Math.max(-x, 0, x - GX), Math.max(-z, 0, z - GZ)) / 7, 0, 1), own = near && tone(LAWN, x * 2, y * 2.4, z * 2, 0).clone(); land.vert(x, y, z, n.x, n.y, n.z, (near ? tone(GRASS, x, y, z, clamp(-z / 40, 0, .8)).lerp(own, near * near * (3 - 2 * near)) : tone(GRASS, x, y, z, clamp(-z / 40, 0, .8))).lerp(SOIL, wet * clamp(1.9 - Math.abs(x - stream(z)), 0, 1))); }
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { if (xs[i] >= 0 && xs[i] < GX && zs[j] >= 0 && zs[j] < GZ) continue; const n = j * xs.length + i, m = n + xs.length; land.idx.push(n, m, n + 1, n + 1, m, m + 1); }
  // the height of the drawn triangles, so that nothing laid on them is cut through
  const under = (l, v) => { let a = 0, b = l.length - 2; while (a < b) { const m = (a + b + 1) >> 1; l[m] <= v ? a = m : b = m - 1; } return a; };
  const lay = (x, z) => { const i = under(xs, x), j = under(zs, z), u = (x - xs[i]) / (xs[i + 1] - xs[i]), v = (z - zs[j]) / (zs[j + 1] - zs[j]), y = (a, c) => land.pos[((j + c) * xs.length + i + a) * 3 + 1]; return u + v < 1 ? y(0, 0) * (1 - u - v) + y(1, 0) * u + y(0, 1) * v : y(1, 1) * (u + v - 1) + y(0, 1) * (1 - u) + y(1, 0) * (1 - v); };
  // the school's own ground changes with everything that is built
  const lot = new Batch(), W = GX + 1; for (let z = 0; z <= GZ; z++) for (let x = 0; x <= GX; x++) lot.vert(x, 0, z, 0, 1, 0, LAWN[0]);
  for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) { const n = z * W + x, m = n + W; lot.idx.push(n, m, n + 1, n + 1, m, m + 1); }
  const yard = solid(lot, landMat('land', WILD)); yard.renderOrder = 9; yard.castShadow = false; yard.frustumCulled = false; scene.add(yard);
  const lines = []; for (let z = 0; z <= GZ; z++) for (let x = 0; x <= GX; x++) { const n = z * W + x; if (x < GX) lines.push(n, n + 1); if (z < GZ) lines.push(n, n + W); }
  const grid = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', yard.geometry.attributes.position).setIndex(lines), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); grid.position.y = .03; grid.frustumCulled = false; scene.add(grid);

  /* ---------- streets, paths, railway ---------- */
  const rect = (x0, z0, x1, z1, y, c) => { const n = flat.n, k = col(c); for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]) flat.vert(x, y, z, 0, 1, 0, k); flat.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  // a strip that follows the land
  const strip = (pts, w, c, up = .035, edge, open) => { town.ways.push({ pts, w: w + (edge ? .4 : .2), kind: w > 3 ? 'road' : c === ASPHALT ? 'cycle' : up === .085 ? 'drive' : 'path' }); const P = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / .5)); const T = Array.from({ length: n + 1 }, (_, j) => j / n), folds = (l, a, d) => { if (Math.abs(d) > .5) for (const v of l) { const t = (v - a) / d; if (t > 0 && t < 1) T.push(t); } }; folds(xs, ax, bx - ax); folds(zs, az, bz - az); /* also where the ground folds, or it would show through */ T.sort((a, b) => a - b).forEach((t, j) => { if (j ? t - T[j - 1] > .02 / Math.hypot(bx - ax, bz - az) : !i) P.push([ax + (bx - ax) * t, az + (bz - az) * t]); }); }
    // one cross-section from side to side: grass, round kerb, road, kerb, grass. Both ends are round
    const k = col(c), e = edge && col(edge), h = edge ? .075 : .02, half = w / 2, m = Math.max(2, Math.ceil(w / .45)), Q = [[-half - .2, -.05, -1, e || k], [-half - .17, up + h * .7, -.7, e || k], [-half - .1, up + h, 0, e || k], [-half - .02, up + h * .8, .5, e || k], [-half, up, 0, k]]; if (!edge) Q.splice(0, 4, [-half - .1, -.1, -.8, k]); const R = Q.map(([a, y, n, q]) => [-a, y, -n, q]).reverse(); for (let i = 1; i < m; i++) Q.push([-half + w * i / m, up, 0, k]); Q.push(...R);
    const round = Math.min(half, 1.2), along = (l, d) => { let i = 1; for (; i < l.length - 1; i++) { const q = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (d <= q) break; d -= q; } const [a, b] = [l[i - 1], l[i]], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * d / q, a[1] + (b[1] - a[1]) * d / q]; };
    if (!open) for (let e = 0; e < 2; e++) { P.reverse(); const arc = [0, .04, .13, .29, .5, .74].map(q => along(P, q * round)), [x, z] = P[0]; while (P.length > 2 && Math.hypot(P[0][0] - x, P[0][1] - z) < round * .95) P.shift(); P.unshift(...arc); } // round ends need closer steps
    const n0 = flat.n, L = P.length, S = [0]; for (let i = 1; i < L; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const cut = i => { const d = Math.min(S[i], S[L - 1] - S[i]); return open || d >= round ? 1 : Math.sqrt(Math.max(.02, 1 - ((round - d) / round) ** 2)) * (round / half) + 1 - round / half; };
    P.forEach(([x, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(L - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, t = cut(i); for (const [o, y, n, q] of Q) { const X = x + nx * o * t, Z = z + nz * o * t, u = Math.hypot(n, 1); flat.vert(X, lay(X, Z) + y, Z, nx * n / u, 1 / u, nz * n / u, q); } if (i) for (let q = 0; q < Q.length - 1; q++) { const n = n0 + i * Q.length + q, o = n - Q.length; flat.idx.push(o, o + 1, n, o + 1, n + 1, n); } });
    for (const [x, z] of P) keep_(x - w / 2, z - w / 2, x + w / 2, z + w / 2); };
  const mark = (x, z, w, d, y) => pad(b, w, .03, d, x, y - .012, z, LINE, { r: .012, R: Math.min(w, d) * .4, n: 1, nR: 2 });
  rect(X0, 30, X1, 32, .012, PAVE); for (let x = X0; x < X1; x += 2) rect(x, 30, x + .05, 31.8, .016, shade(PAVE, .91)); rect(X0, 32, X1, 37, .01, ASPHALT); for (let x = X0; x < X1; x += 3) if (x < 18 || x > 24.5) mark(x + .75, 34.5, 1.5, .17, .012); rect(X0, 37.1, X1, 39.2, .012, PAVE);
  const kerb = (x0, x1, z) => { for (let x = x0; x < x1; x += 12) bar(b, [x, .015, z], [Math.min(x1, x + 12), .015, z], .115, KERB, 9); }; kerb(X0, SIDE.x0 - .5, 31.95); kerb(SIDE.x1 + .5, X1, 31.95); kerb(X0, X1, 37.05);
  for (let i = 0; i < 6; i++) mark(20.5 + i * .72, 34.5, .42, 4.5, .014);
  const sx = (SIDE.x0 + SIDE.x1) / 2, sw = SIDE.x1 - SIDE.x0; // the side road, its own pavement, a square before the station
  strip([[sx, 32.05], [sx, SIDE.z0]], sw, ASPHALT, .05, KERB, true); strip([[SIDE.x0 - .1, -11.2], [28.8, -11.2]], 2.9, GRAVEL, .045, shade(GRAVEL, .88)); strip([[43.6, -8.35], [31, -8.35]], 1.7, GRAVEL, .085); for (let z = 26; z > -8; z -= 3) mark(sx, z + .7, .15, 1.4, .05 + lay(sx, z + .7)); for (let i = 0; i < 4; i++) mark(SIDE.x0 + .48 + i * .85, 29, .46, 1.3, .06);
  strip([[SIDE.x1 + 1.4, 18.6], [76, 18.6]], 1.3, GRAVEL, .08); // a lane between the houses
  // the asphalt is not new: paler where the wheels go, mended here and there, sand along the kerb
  const spot = (x, z, rx, rz, c, y) => { const n = flat.n, k = col(c), q = Math.abs(x * 7.3) % 6; flat.vert(x, y, z, 0, 1, 0, k); for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI, r = 1 + .13 * Math.sin(a * 3 + q) + .08 * Math.sin(a * 5 + q * 2); flat.vert(x + Math.cos(a) * rx * r, y, z + Math.sin(a) * rz * r, 0, 1, 0, k); flat.idx.push(n, n + 1 + (i + 1) % 16, n + 1 + i); } };
  for (let x = X0 + 2, i = 0; x < X1; x += 3.1, i++) { const h = Math.abs(Math.sin(i * 12.9) * 437.5) % 1, side = i % 2 ? 32.12 : 36.9; if (x < SIDE.x0 - 2.5 || x > SIDE.x1 + 2.5 || i % 2 === 0) spot(x + h * 2, side, .9 + h * .9, .16 + h * .12, blend(ASPHALT, C.sand, .32), .0125); if (i % 3 === 0) spot(x + h, 33 + h * 3, .6 + h * .5, .4 + h * .2, shade(ASPHALT, i % 2 ? .93 : 1.06), .0115); }
  for (const x of [13.8, 30.6]) b.geo(keep('road:skola', () => model('road:skola').clone().scale(1, .12, 1.25)), at(x, .014, x < 20 ? 33.3 : 35.75)); // the word before the crossing, for whoever drives towards it
  strip([[SIDE.x1 + 1, 30], [SIDE.x1 + 1, -4]], 1.1, PAVE, .05); for (const l of [[[-40, -1.6], [-6.1, -1.6]], [[-3, -1.6], [45.8, -1.75]]]) strip(l, 1.25, ASPHALT, .035, KERB); // the cycle path behind the school
  strip([[-8.4, 30.1], [-8.3, 20], [-8.5, 15.4], [-8.2, 4], [-7.7, -.9]], 1.1, GRAVEL, .035, null, true); strip([[-8.6, 15.3], [-29.6, 15.3], [-31, 15.2], [-31.7, 14.8], [-32, 13.9], [-32, 13.1]], 1.1, GRAVEL); strip([[-16, 15.3], [-16, 14.2]], 1.1, GRAVEL, .035, null, true); keep_(-41, -1, -6, 1.6);
  rect(X0, -19.4, X1, -16.4, .015, shade(C.rock, .95)); for (let x = X0; x < X1; x += .9) pad(b, .38, .08, 2.1, x + .17, .005, -17.9, C.woodDark, { r: .03, R: .06, n: 1, nR: 1 }); for (const z of [-18.45, -17.3]) for (let x = X0; x < X1; x += 20) bar(b, [x, .13, z], [Math.min(X1, x + 20), .13, z], .06, C.metal, 6);
  for (let x = -50; x < X1; x += 12) if (x < 24 || x > 46) { stands('mast', x, -19.7, 0, 1, .1); bar(b, [x, 0, -19.7], [x, 4.2, -19.7], .09, C.metalDark, 7); bar(b, [x, 3.75, -19.7], [x, 3.75, -17.8], .06, C.metalDark, 6); } b.box(X0, 3.72, -17.93, X1, 3.75, -17.9, C.metalDark); // the wire
  // a low white fence round the school's ground: fat posts with round heads
  const post = (x, z) => (stands('post', x, z, 0, 1, .12), knob(b, .1, .115, .68, x, -.03, z, WHITE, { seg: 9, r: .09, n: 2 })); for (let x = 0; x <= GX; x += 2) post(x, -.35); for (let z = 1.55; z <= 28.2; z += 1.9) { post(-.35, z); post(GX + .35, z); }
  for (const y of [.24, .47]) { for (let x = 0; x < GX; x += 11) bar(b, [x, y, -.35], [x + 11, y, -.35], .055, WHITE, 7); for (const x of [-.35, GX + .35]) { for (let z = 0; z < 28; z += 9.35) bar(b, [x, y, z - .1], [x, y, Math.min(28.1, z + 9.35)], .055, WHITE, 7); bar(b, [x < 0 ? x : GX, y, -.35], [x < 0 ? 0 : x, y, -.35], .055, WHITE, 7); bar(b, [x, y, -.35], [x, y, 0], .055, WHITE, 7); } } for (const x of [-.35, GX + .35]) post(x, -.35);

  /* ---------- the stream ---------- */
  const wet = new Batch(), WC = [col(C.water), col(LOOK.waterLight)]; let last = null;
  for (let z = -16.3; z <= 66; z += .5) { if (!inStream(z)) { last = null; continue; } const x = stream(z), y = water(z), n = wet.n; for (const q of [-1.25, 0, 1.25]) wet.vert(x + q, y, z, 0, 1, 0, WC[q ? 0 : 1]); if (last != null) for (const q of [0, 1]) wet.idx.push(last + q, n + q, last + q + 1, last + q + 1, n + q, n + q + 1); last = n; }
  const brook = new THREE.Mesh(wet.build(), new THREE.MeshLambertMaterial({ vertexColors: true })); brook.receiveShadow = true; scene.add(brook);
  for (let z = -15.5; z < 64; z += .55 + rnd() * .9) if (inStream(z) && Math.abs(z + 1.6) > 1.2) { const q = (rnd() < .5 ? -1 : 1) * (1 + rnd() * .75), x = stream(z) + q, k = .16 + rnd() * .34; put('rock', x, z, rnd() * 6, k, null, height(x, z) - k * .1); }
  for (const z of [-15.9, 29.1, 40.3]) { const x = stream(z), y = water(z), d = z === 29.1 ? 1 : -1; pad(b, 2.7, .5 - y + .5, .42, x, y - .5, z, C.rock, { R: .1, r: .08 }); pad(b, 3, .18, .62, x, .46, z, shade(C.rock, 1.15), { R: .16, r: .08 }); b.geo(keep('pipe', () => new THREE.CircleGeometry(.5, 20)), at(x, y + .02, z - d * .22, d > 0 ? Math.PI : 0), C.dark); }
  { const z = -1.6, x = stream(z), y = height(x - 2, z); const q = chunk(x, z); for (let i = 0; i < 9; i++) pad(q, .43, .13, 1.6, x - 1.76 + i * .44, y + .0 + .2 * Math.sin((i + .5) / 9 * 3.14), z, i % 2 ? C.wood : C.woodLight, { R: .09, r: .045 }); // a wooden bridge
    for (const s of [-.72, .72]) { const P = [-1.75, -.6, .6, 1.75].map(u => [x + u, y + .06 + .2 * Math.cos(u * .85), z + s]); for (const p of P) { bar(q, [p[0], p[1] - .1, p[2]], [p[0], p[1] + .72, p[2]], .075, C.woodDark, 8); } P.forEach((p, i) => i && bar(q, [P[i - 1][0], P[i - 1][1] + .7, p[2]], [p[0], p[1] + .7, p[2]], .08, C.wood, 8)); } }
  const glint = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 5).scale(.045, .008, .19), new THREE.MeshBasicMaterial({ color: shade(LOOK.waterLight, 1.08) }), 60); glint.frustumCulled = false; scene.add(glint);

  /* ---------- homes and other places ---------- */
  const alive = [], cars = [C.red, C.blue, C.birch, C.green, C.dark, C.yellow], parked = []; let nCar = 0; const auto = (x, z, rot) => { const m = new THREE.Mesh(model('v:car', cars[nCar++ % 6]), outMat); m.position.set(x, height(x, z) + .04, z); m.rotation.y = rot; stands('v:car', x, z, rot); m.receiveShadow = true; scene.add(m); parked.push(m); /* each by itself: it hops when it is clicked */ keep_(x - .9, z - 1.4, x + .9, z + 1.4); };
  for (const p of PLACES) {
    const { key, x, z, rot, w, d, garden } = p, c = Math.abs(Math.sin(rot)) > .7, hw = (c ? d : w) / 2, hd = (c ? w : d) / 2, y = height(x, z); put(key, x, z, rot, 1, null, y); keep_(x - hw, z - hd, x + hw, z + hd);
    if (parts(key).length) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; g.userData.key = key; for (const q of parts(key)) { const m = new THREE.Mesh(q.geometry, MAT); m.castShadow = true; m.userData.p = q; g.add(m); } scene.add(g); alive.push(g); }
    if (!/villa/.test(key)) continue; const l = Math.cos(rot), t = Math.sin(rot), put2 = (k, u, v, r = 0, s = 1) => { const a = x + u * l + v * t, e = z - u * t + v * l, q = { shed: 1.6, appletree: .9 }[k] || .6; put(k, a, e, rot + r, s); keep_(a - q, e - q, a + q, e + q); }, i = nCar;
    const front = d / 2 + .15; for (let u = -w / 2 + .5; u < w / 2; u++) if (!(u > w / 2 - 1.6) && (u + .5 < GATE[key][0] || u - .5 > GATE[key][1])) put2('hedge', u, front); // hedge with a gate, and a place for the car
    { const u = w / 2 - .35, a = x + u * l + (d / 2 - 1.6) * t, e = z - u * t + (d / 2 - 1.6) * l, to = z > 40 ? z - 39.1 : t < -.9 ? x - 51.8 : z > 20 ? 30.2 - z : x > 60 ? z > 5 ? 18.4 - z : 5.9 : (-2.36 - z + u * t) / l, a2 = x + u * l + to * t, e2 = z - u * t + to * l; if (z > -20) { strip(x > 60 && Math.abs(z) < 5 ? [[a, e], [a2, e2], [63, e2 + .2], [63, 18.4]] : [[a, e], [a2, e2]], 1.2, GRAVEL, .085, null, true); // as far as the road it belongs to
 auto(a, e, rot + (i % 3 ? 0 : Math.PI)); } }
    put2('mailboxes', .2 - w / 2 + 1, d / 2 + .75, 0, .8); const back = z > 40 ? -1 : garden ? -1 : 0; if (!back) continue;
    // behind the house: apple trees, a shed, and whatever this family likes
    const gz = -d / 2 - .8; put2('appletree', -w / 2 + 1.45, gz + .3, i, .9); if (z > 40) { put2('appletree', w / 2 - 1.45, gz - 2.2, i * 2, 1); put2(i % 2 ? 'trampoline' : 'shed', -.6, gz - 1.6, Math.PI); for (let u = -w / 2 + .5; u < w / 2; u++) put2('hedge', u, gz - 4.4); for (const q of [-1, 1]) for (let v = -4; v < 0; v++) put2('hedge', q * w / 2, gz + v, Math.PI / 2); put2('bicycle', 1.6, gz - .6, 1.2); } else if (i % 2) put2('shed', w / 2 - 1.3, gz + .4); else put2('trampoline', w / 2 - 1.3, gz + .2);
  }
  put('bikerack', 29.6, -8.9, 0); put('bikerack', 45, -8.9, 0); for (const [x, r] of [[32.6, -1], [35.8, 1], [39, -1], [42.2, -1]]) auto(x, -8.35, r * Math.PI / 2); auto(55.4, 20.45, Math.PI / 2); auto(59.6, 20.45, -Math.PI / 2); put('bicycle', -9.6, 27.8, .9); put('bicycle', -17.6, 27.5, -.7); put('stroller', -17.2, 28.6, .5);
  keep_(26, -13, 47, -9.6); for (const [x, z] of [[-9.3, -.3], [-9.6, 13.9], [45.4, 26], [45.4, 12], [45.4, -.4]]) put('lamp', x, z, Math.PI / 2);
  for (let x = -40; x < 90; x += 11) put('lamp', x, 37.7, Math.PI); for (let x = 1; x < 45; x += 14) put('lamp', x, -2.8, 0); put('flag', -2.2, 27.6); keep_(-3.2, 26.6, -1.2, 28.6);
  // the two signs of the crossing, on the grass beside the pavement. What the player builds there comes first: a sign goes a little further out, or away
  const sb = new Batch(); bar(sb, [0, 0, 0], [0, 1.75, 0], .045, C.metal, 7); sb.geo(soft([.66, .66], .07, { r: .03, R: .12 }).rotateX(Math.PI / 2), at(0, 1.6, .06), C.flagBlue); sb.tri([-.2, 1.42, .105], [.2, 1.42, .105], [0, 1.82, .105], LINE);
  const signs = new THREE.InstancedMesh(sb.build(), outMat, 2), posts = [[19.7, -1], [24.9, 1]].map(([x, side]) => { stands('sign', x, 29.7, 0, 1, .06); return { o: town.solids.at(-1), x, side }; }); signs.castShadow = signs.receiveShadow = true; signs.frustumCulled = false; scene.add(signs);
  const clear = x => { const c = Math.floor(x); return !isFloor(0, c, GZ - 1) && !thingAt(0, c, GZ - 1) && !s.paths[c + ',' + (GZ - 1)] && !s.out.some(o => { const [w, d] = dims(o.t, o.rot || 0); return o.z + d >= GZ && x > o.x - .7 && x < o.x + w + .7; }); };
  const setSigns = () => { posts.forEach(({ o, x, side }, i) => { const a = !s ? x : [0, 1, 2, 3].map(k => x + side * k).find(clear); o.gone = a === undefined; if (!o.gone) o.x = a; signs.setMatrixAt(i, at(o.x, o.gone ? -9 : height(o.x, o.z), o.z, 0, 1)); }); signs.instanceMatrix.needsUpdate = true; }; setSigns();

  /* ---------- woods and meadows ---------- */
  const ok = (x, z, d) => !(x > -1.4 && x < GX + 1.4 && z > -1.4 && z < 31) && !(z > 28.6 && z < 40.6) && !(z > -20.8 && z < -15.4) && !(inStream(z) && Math.abs(x - stream(z)) < 1 + d) && far(x, z, d);
  const scatter = (n, x0, z0, x1, z1, keys, d, k0 = .8, k1 = 1.35) => { for (let i = 0; i < n; i++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (!ok(x, z, d)) continue; keep_(x - .3, z - .3, x + .3, z + .3); const key = keys[Math.floor(rnd() * keys.length)], k = k0 + rnd() * (k1 - k0); put(key, x, z, rnd() * 6.28, k, null, height(x, z) - .06 * k); } };
  // rocks smoothed by the ice, half sunk in the grass, as everywhere in Täby
  for (const [x, z, k] of [[-10.6, 4.5, 1.1], [-12.6, 3.7, .7], [-24, 17.5, 1.7], [-22.6, 18.6, 1], [52, -13, 1.2], [77, 6, 1.6], [78.4, 7.2, .9], [20, -24, 2.4], [22.6, -23, 1.5], [36, -25, 2.8], [39, -24, 1.6], [2, -24, 2], [-20, -26, 2.6], [-1, 47.5, 1.3], [10.2, 57, 1.8], [30.9, 57, 1.6], [51.3, 57, 1.9], [8.9, -13.6, .8]]) { put('rock', x, z, x, k, null, height(x, z) - .16 * k); keep_(x - k, z - k * .7, x + k, z + k * .7); }
  scatter(330, X0, -56, X1, -21, ['pine', 'pine', 'pine', 'birch', 'rock'], 1.4, 1, 1.7); scatter(110, X0, -15, X1, -2, ['birch', 'pine', 'birch'], 1.2, .7, 1.1); scatter(80, X0, -2, -7, 28.6, ['birch', 'pine', 'birch', 'rock'], 1.3); scatter(60, 62, -2, X1, 28, ['birch', 'pine', 'birch', 'rock'], 1.3); scatter(150, X0, 50, X1, 65, ['birch', 'pine', 'pine'], 1.1, .9, 1.5); scatter(40, X0, 40.6, X1, 50, ['birch', 'appletree'], 1.5, .7, 1);
  for (let i = 0; i < 2600; i++) { const x = -30 + rnd() * 100, z = -15 + rnd() * 66, k = wild(x, z); if (k < .05 + rnd() * .5 || !ok(x, z, .25)) continue; const y = height(x, z); chunk(x, z, 'rock').geo(i % 14 ? TUFT3 : FLOWER, at(x, y - .01, z, (rnd() - .5) * .7, .8 + rnd() * .8), i % 14 ? shade(LOOK.tuft[i % 2], .94 + rnd() * .1) : BLOOMS[Math.floor(noise(z, x) * 3.99)]); }

  const earth = solid(land, landMat('land', WILD)); earth.castShadow = false; earth.renderOrder = 9; scene.add(earth); // the ground last: what is hidden under a school need not be painted
  const ways = solid(flat, outMat); ways.castShadow = false; ways.renderOrder = 8; scene.add(ways); scene.add(solid(b, outMat)); const casters = []; for (const [k, c] of chunks) { const m = solid(c, outMat); m.castShadow = !k.endsWith('s'); if (m.castShadow) casters.push(m); scene.add(m); } for (const m of parked) { m.updateMatrixWorld(); m.userData.reach = m.position; casters.push(m); } // the little ones throw no shadow
  // tufts and flowers on the lot, in loving clusters where the grass is wild; they make room for anything that is built
  seed = 1541960444; // the meadow of the school stays as it is, whatever changes in the town
  const spots2 = [], blooms = [], free = (x, z) => x > .35 && z > .35 && x < GX - .35 && z < GZ - .8; for (let i = 0; i < 5200 && spots2.length < 380; i++) { const x = rnd() * GX, z = rnd() * GZ, k = wild(x, z); if (free(x, z) && k > .02 + rnd() * .55 || free(x, z) && k > -.1 && rnd() < .05) spots2.push({ x, z, k: .75 + rnd() * .5 + Math.max(0, k) * .55, c: shade(LOOK.tuft[rnd() < .55 ? 0 : 1], .95 + rnd() * .1), r: (rnd() - .5) * .8 }); }
  for (let i = 0; i < 400 && blooms.length < 130; i++) { const X = 1 + rnd() * (GX - 2), Z = 1 + rnd() * (GZ - 3), w = wild(X, Z); if (w < -.02 || w > .3 || blooms.some(p => Math.hypot(p.x - X, p.z - Z) < 2.6)) continue; const c = BLOOMS[Math.floor(rnd() * 4)], n = 4 + Math.floor(rnd() * 5); for (let j = 0; j < n; j++) { const a = j * 2.4, q = .17 + .15 * Math.sqrt(j) * (1 + rnd() * .3); blooms.push({ x: X + Math.cos(a) * q * 1.4, z: Z + Math.sin(a) * q, k: .8 + rnd() * .45, c: shade(c, .95 + rnd() * .08), r: rnd() * 6 }); } }
  const sow = (g, list) => { const m = new THREE.InstancedMesh(g, outMat, list.length); list.forEach((p, i) => m.setColorAt(i, p.c)); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }, tufts = sow(TUFT, spots2), flowers = sow(FLOWER, blooms), m = new THREE.Matrix4();

  /* ---------- what moves ---------- */
  const train = new THREE.Mesh(model('train'), MAT); train.castShadow = true; train.rotation.y = Math.PI / 2; train.position.set(-95, .1, -17.9); scene.add(train); let wait = 4, speed = 13; const STOP = PLACES.find(p => p.key === 'station').x;
  const around = createNeighbours(scene), folk = PLACES.filter(p => /tennis|shop|bakery|kiosk|station|crane/.test(p.key));
  return { town, casters, parked, walkers: around.walkers,
    grid,
    refresh() {
      setSigns();
      const p = yard.geometry.attributes.position, q = yard.geometry.attributes.normal, k = yard.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = height(x, z), n = slope(x, z, 1, 2.3), t = tone(LAWN, x * 2, y * 2.4, z * 2, 0); p.setY(i, y); q.setXYZ(i, n.x, n.y, n.z); k.setXYZ(i, t.r, t.g, t.b); } p.needsUpdate = q.needsUpdate = k.needsUpdate = true;
for (const [mesh, l] of [[tufts, spots2], [flowers, blooms]]) { l.forEach((p, i) => { const x = Math.floor(p.x), z = Math.floor(p.z), near = [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].some(([a, c]) => { const X = Math.floor(p.x + a), Z = Math.floor(p.z + c); return isFloor(0, X, Z) || thingAt(0, X, Z) || s.paths[X + ',' + Z]; }); mesh.setMatrixAt(i, m.copy(at(p.x, height(p.x, p.z) - .01, p.z, p.r, near ? 0 : p.k))); }); mesh.instanceMatrix.needsUpdate = true; }
    },
    // the people of the shops, the station and the tennis court; they are not in the simulation
    ahead: around.at,
    folk: t => folk.flatMap(p => townsfolk(p.key, t, p.x, p.z, p.rot)).concat(around(t)),
    update(dt, t, near = 30) {
      tufts.visible = flowers.visible = snow.value < .4; tufts.geometry = near < 24 ? FINE : TUFT; flowers.geometry = near < 24 ? FLOWER2 : FLOWER; // rounder when somebody looks closely
      for (const g of alive) { const m = motion(g.userData.key, t); for (const o of g.children) pose(o, o.userData.p, m?.[o.userData.p.name]); }
      for (let i = 0; i < 60; i++) { let z = -16 + (i * 1.37 + t * .9 * (.8 + i % 5 * .1)) % 82; const x = stream(z) + Math.sin(i * 7.3) * .5; m.makeRotationY(Math.atan((stream(z + .2) - stream(z)) * 5)).setPosition(x, inStream(z) ? water(z) + .012 : -5, z); glint.setMatrixAt(i, m); } glint.instanceMatrix.needsUpdate = true;
      if (wait > 0) { wait -= dt; return; } // the train slows down, stops at Täby, goes on
      const x = train.position.x, left = STOP - x; if (left > 0 && left < 45) speed = Math.max(.6, Math.min(speed, Math.sqrt(left * 3.6))); else speed = Math.min(13, speed + dt * 2.4);
      train.position.x += dt * speed; if (left > 0 && train.position.x >= STOP - .05) { train.position.x = STOP + .01; speed = 0; wait = 7; } if (x > 125) { train.position.x = -95; speed = 13; wait = 22; }
    },
  };
}
