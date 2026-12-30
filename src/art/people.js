// All people in a few draw calls. A texture holds one matrix and one colour for each part of each person. Parts are sorted
// into groups (body, one per hair style, clothes, tools): a person is only drawn in the groups they use, at most 1500
// triangles in all. A part of a group that this person does not use gets a zero matrix and vanishes.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from './kit.js';
import { C, traits } from './palette.js';
import { bikeFrame, bikeRest, strollerTop, strollerRest, wheel, R as WHEEL } from './town.js';

const PI = Math.PI, TAU = PI * 2, HIP = .42, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor, max = Math.max, min = Math.min;
const LEG = .2, ARM = .145, W = '#ffffff', clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };

/* ---------- body parts, each around its own joint ---------- */
// Rounded head shape. pull(dir) moves the skin in or out: that is how hair gets its hairline.
function blob(w, h, d, pull, sx = 16, sy = 11, p = 2.7) {
  const g = new THREE.SphereGeometry(1, sx, sy), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const r = 1 / (abs(v.x) ** p + abs(v.y) ** p + abs(v.z) ** p) ** (1 / p), k = pull ? pull(v) : 1;
    P.setXYZ(i, v.x * r * w / 2 * k, v.y * r * h / 2 * k, v.z * r * d / 2 * k); const e = a => Math.sign(a) * abs(a) ** (p - 1); v.set(e(v.x) / w, e(v.y) / h, e(v.z) / d).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
// front may be a function of x: a parting, a fringe
const hairline = (front, side, back) => v => { const F = typeof front === 'function' ? front(v.x) : front, t = v.z > .3 ? F : v.z > -.25 ? side + (F - side) * clamp((v.z - .05) / .25) : back; return v.y > t - .04 ? 1 : .84; };
const HY = .115;
const cap = (k, front, side, back, s = 1, sx = 15, sy = 10) => { // what lies under the skin is cut away
  const pull = hairline(front, side, back), hid = [], g = blob(.25 * s, .25 * s, .246 * s, v => { const q = pull(v); hid.push(q < 1); return q; }, sx, sy), I = g.index.array, keep = [];
  for (let i = 0; i < I.length; i += 3) if (!(hid[I[i]] && hid[I[i + 1]] && hid[I[i + 2]])) keep.push(I[i], I[i + 1], I[i + 2]); g.setIndex(keep); k.add(g, W, 0, HY + .012, -.004); };
// Turned piece: points are [radius, y] from top to bottom
const limb = (k, pts, seg, color = W) => k.add(new THREE.LatheGeometry(pts.slice().reverse().map(p => new THREE.Vector2(...p)), seg), color);
const disc = (k, rx, ry, x, y, z, color, o = {}) => k.add(new THREE.CircleGeometry(1, o.n || 8), color, x, y, z, { ...o, s: [rx, ry, 1] });
const arc = (k, r, th, x, y, z, color, from, len, o = {}) => k.add(new THREE.RingGeometry(r - th, r + th, o.n || 6, 1, from, len), color, x, y, z, o);
// Half a ball that looks away from the head
const curl = (k, r, x, y, z, color, cy = HY + .02) => { const g = new THREE.SphereGeometry(r, 5, 2, 0, TAU, 0, PI * .56); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y - cy, z).normalize())); k.add(g, color, x, y, z); };
const PARTS = {
  torso(k) { k.box(.25, .32, .155, 0, .155, 0, W, { r: .022, top: [.94, .92] }); k.cyl(.05, .055, .035, 0, .32, 0, '#e9e2dc', { seg: 7, open: 1 }); },
  pelvis(k) { k.box(.236, .1, .152, 0, -.01, 0, W, { r: .03 }); },
  armL: sleeve, armR: sleeve, foreL: fore, foreR: fore, handL: hand, handR: hand,
  thighL: thigh, thighR: thigh, shinL: shin, shinR: shin, shoeL: shoe, shoeR: shoe,
  head(k) {
    const dirs = [], g = blob(.222, .228, .214, v => { dirs.push(v.y > .62 || v.z < -.2 && v.y > -.1); return 1; }, 14, 9), I = g.index.array, keep = []; // no skin under the hair
    for (let i = 0; i < I.length; i += 3) if (!(dirs[I[i]] && dirs[I[i + 1]] && dirs[I[i + 2]])) keep.push(I[i], I[i + 1], I[i + 2]); g.setIndex(keep); k.add(g, W, 0, HY, 0);
    for (const s of [-1, 1]) k.add(new THREE.OctahedronGeometry(.036), '#f6e3da', s * .11, .1, -.005, { s: [.6, 1, .9] }); k.add(new THREE.OctahedronGeometry(.019), '#f1d6c9', 0, .09, .11); for (const s of [-1, 1]) disc(k, .021, .015, s * .068, .068, .103, '#ffb8a8', { n: 6, ry: s * .5 }); },
  eyes(k) { for (const s of [-1, 1]) { disc(k, .0185, .027, s * .048, 0, .111, '#1d2230', { ry: s * .25 }); disc(k, .0075, .0075, s * .048 + .006, .011, .1135, '#fff', { n: 4 }); } },
  shut(k) { for (const s of [-1, 1]) arc(k, .02, .0055, s * .048, .012, .112, '#3a2a2a', PI, PI, { n: 5, ry: s * .25 }); },
  smile(k) { arc(k, .032, .0075, 0, .012, .111, '#8c2f2a', PI * 1.1, PI * .8); },
  sad(k) { arc(k, .026, .007, 0, -.024, .111, '#8c2f2a', PI * .15, PI * .7); },
  mouth(k) { disc(k, .03, .03, 0, 0, .11, '#7a231f'); disc(k, .017, .01, 0, -.014, .1125, '#e8736c', { n: 5 }); k.add(new THREE.PlaneGeometry(.036, .011), '#fff', 0, .018, .1125); },
  hair0(k) { cap(k, x => .5 + x * .28, .0, -.5); k.ball(.05, -.035, .235, .03, W, { seg: 7, s: [1.5, .55, 1.3], rz: .3, rx: .3 }); k.cyl(.002, .022, .06, .02, .262, -.05, W, { seg: 4, rx: -.7, open: 1 }); },
  hair1(k) { cap(k, .3, -.2, -.9, 1.02); k.box(.245, .24, .09, 0, .03, -.085, W, { r: .035, top: [.95, 1] }); for (const s of [-1, 1]) k.slab(.045, .23, .11, s * .112, .05, -.02, W); },
  hair2(k) { cap(k, x => .62 - abs(x - .05) * .75, -.05, -.6); },
  tie(k) { k.ball(.036, 0, .002, -.012, W, { rough: 1 }); }, ties(k) { for (const s of [-1, 1]) k.ball(.034, s * .13, .15, -.03, W, { rough: 1 }); },
  tail(k) { k.at(0, 0, -.05, 0, () => limb(k, [[0, .012], [.042, -.02], [.05, -.07], [.034, -.17], [0, -.235]], 7)); },
  pigs(k) { for (const s of [-1, 1]) k.at(s * .165, .125, -.03, 0, () => { const q = new Kit(); limb(q, [[0, .045], [.045, .01], [.038, -.05], [0, -.14]], 6); k.add(q.build(0), W, 0, 0, 0, { rz: s * .16 }); }); },
  hair3(k) { cap(k, .4, -.05, -.65, 1, 12, 7); let n = 0; for (const [y, r, m] of [[.262, .0, 1], [.24, .082, 6], [.165, .118, 7], [.09, .118, 7]]) for (let i = 0; i < m; i++) { const a = i / m * TAU + n * .5, z = cos(a) * r; if (y < .2 && z > .05) continue; curl(k, .056 + (n++ % 3) * .004, sin(a) * r, y + (n % 2) * .012, z - .004, n % 3 ? W : '#ececec'); } },
  skirt(k) { k.cyl(.12, .19, .185, 0, -.062, 0, W, { seg: 11, s: [1, 1, .85], open: 1 }); }, stripe(k) { k.add(new THREE.CylinderGeometry(.158, .158, .06, 8, 1, true, PI / 8), W, 0, .15, 0, { s: [.262 / .292, 1, .167 / .292] }); k.slab(.258, .056, .12, 0, .15, 0, W); k.slab(.21, .056, .165, 0, .15, 0, W); },
  badge(k) { for (const s of [-1, 1]) k.add(new THREE.PlaneGeometry(.011, .165), C.flagBlue, s * .024, .238, .083, { rz: -s * .3, rx: -.04 }); k.add(new THREE.PlaneGeometry(.055, .07), '#fff', 0, .13, .087); k.add(new THREE.PlaneGeometry(.03, .025), C.metalDark, 0, .14, .089); },
  apron(k) { k.slab(.2, .36, .02, 0, .06, .082, W); k.slab(.1, .06, .012, 0, .05, .097, '#dfe6ea'); k.slab(.262, .03, .167, 0, .1, 0, W); },
  hat(k) { k.cyl(.125, .122, .085, 0, .235, -.005, W, { seg: 10, open: 1 }); for (let i = 0; i < 5; i++) curl(k, .08, sin(i / 5 * TAU) * .075, .3, cos(i / 5 * TAU) * .075 - .005, i % 2 ? W : '#f0f0f0', .26); curl(k, .085, 0, .322, -.005, W, .2); },
  glasses(k) { for (const s of [-1, 1]) { arc(k, .034, .0065, s * .049, 0, .118, W, 0, TAU, { n: 9, ry: s * .18 }); k.slab(.006, .01, .11, s * .112, .004, .055, W); } k.add(new THREE.PlaneGeometry(.036, .011), W, 0, .004, .12); },
  band(k) { const g = new THREE.CylinderGeometry(1, 1, .04, 10, 1, true, -PI * .55, PI * 1.1); const P = g.attributes.position; g.rotateX(-PI / 2); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), q = .138 / (abs(x) ** 2.7 + abs(y) ** 2.7) ** (1 / 2.7); P.setXY(i, x * q, y * q); } k.add(g, W, 0, HY + .012, -.012, { rx: -.12 }); },
  bag(k) { k.box(.21, .25, .11, 0, .15, -.132, W, { r: .03 }); k.slab(.15, .11, .04, 0, .1, -.195, '#dedede'); for (const s of [-1, 1]) k.add(new THREE.PlaneGeometry(.03, .26), '#cfcfcf', s * .078, .18, .084); },
  /* grown-ups in their coats, the head teacher's suit, bicycle and stroller */
  coat(k) { k.cyl(.128, .172, .2, 0, -.06, 0, W, { seg: 10, s: [1, 1, .84], open: 1 }); k.slab(.012, .3, .01, 0, .13, .086, '#c9c9c9', { rx: -.03 }); for (const y of [.06, .15, .24]) k.add(new THREE.OctahedronGeometry(.013), '#333b48', .025, y, .087); },
  scarf(k) { k.ring(.07, .032, 0, .325, 0, W, { rx: PI / 2 + .12, seg: 5, n: 9 }); k.slab(.055, .19, .025, .045, .225, .092, '#e6e6e6', { rz: .1 }); },
  beanie(k) { cap(k, .3, .0, -.35, 1.17, 11, 8); k.ball(.045, 0, .285, -.01, '#f4f4f4', { rough: 1 }); },
  helmet(k) { k.add(new THREE.SphereGeometry(.142, 12, 5, 0, TAU, 0, PI / 2), W, 0, .15, -.005); k.cyl(.15, .16, .02, 0, .152, .015, W, { seg: 12 }); },
  suit(k) { k.add(new THREE.CircleGeometry(.1, 3), '#ffffff', 0, .245, .0815, { rz: -PI / 2, s: [1.3, .62, 1], rx: -.04 }); k.slab(.034, .15, .012, 0, .215, .087, C.red); for (const s of [-1, 1]) k.slab(.022, .18, .012, s * .052, .23, .084, '#cfcfcf', { rz: -s * .3 }); k.slab(.05, .012, .01, .075, .2, .085, '#fff'); },
  racket(k) { k.slab(.022, .022, .2, 0, 0, .06, C.dark); k.ring(.095, .012, 0, 0, .25, C.red, { rx: PI / 2, seg: 4, n: 12, s: [.85, 1, 1] }); for (const q of [-.04, 0, .04]) { k.slab(.004, .004, .17, q, 0, .25, '#fff'); k.slab(.15, .004, .004, 0, 0, .25 + q, '#fff'); } },
  bike(k) { bikeFrame(k, W); }, bikeRest(k) { bikeRest(k); }, wheelF(k) { wheel(k, 0, 0, 0, WHEEL); }, wheelB(k) { wheel(k, 0, 0, 0, WHEEL); }, pram(k) { strollerTop(k, W); }, pramRest(k) { strollerRest(k); },
  /* tools: held in the fist, sticking out along +z of the hand */
  pencil(k) { k.slab(.018, .018, .14, 0, -.01, .025, C.yellow, { rx: .7 }); }, chalk(k) { k.slab(.014, .014, .07, 0, 0, .03, '#fff'); },
  spoon(k) { k.slab(.012, .012, .12, 0, 0, .03, '#dfe5ea'); k.add(new THREE.OctahedronGeometry(.024), '#f0f4f6', 0, 0, .1, { s: [1, .4, 1.3] }); },
  brush(k) { k.slab(.018, .018, .17, 0, 0, .035, C.woodDark); k.slab(.032, .032, .05, 0, 0, .14, C.red); },
  bread(k) { k.slab(.09, .05, .08, 0, .004, .03, C.woodLight); k.slab(.098, .016, .088, 0, .006, .03, C.leafLight); },
  tray(k) { k.slab(.32, .016, .22, 0, 0, 0, C.orange); k.cyl(.07, .05, .035, -.06, .024, 0, '#fff', { seg: 9, open: 1 }); k.slab(.05, .07, .05, .09, .04, -.04, C.glass); k.slab(.06, .025, .05, .08, .022, .055, C.wood); },
  meal(k) { disc(k, .062, .062, -.06, .04, 0, W, { rx: -PI / 2, n: 9 }); for (const [x, z] of [[-.08, .015], [-.04, .02], [-.06, -.02]]) k.add(new THREE.OctahedronGeometry(.02), '#f0dcc0', x, .046, z); },
  plane(k) { for (const s of [-1, 1]) { const p = [new THREE.Vector3(0, 0, .15), new THREE.Vector3(s * .1, .025, -.09), new THREE.Vector3(0, 0, -.09)]; for (const q of [p, [p[0], p[2], p[1]]]) { const g = new THREE.BufferGeometry().setFromPoints(q); g.computeVertexNormals(); k.add(g, q === p ? W : '#e6ecf5'); } } k.slab(.012, .045, .2, 0, -.02, -.01, '#dfe7f2'); },
  ladle(k) { k.slab(.022, .022, .29, 0, 0, .095, C.woodDark); k.add(new THREE.OctahedronGeometry(.05), C.wood, 0, -.01, .26, { s: [1, .5, 1.2] }); },
  hammer(k) { k.slab(.026, .026, .22, 0, 0, .06, C.woodLight); k.slab(.045, .12, .05, 0, 0, .18, C.metalDark); },
  pointer(k) { k.slab(.015, .015, .48, 0, 0, .18, C.woodDark); k.add(new THREE.OctahedronGeometry(.02), C.red, 0, 0, .42); },
  spade(k) { k.slab(.022, .022, .17, 0, 0, .035, C.yellow); k.slab(.08, .012, .11, 0, 0, .17, C.red); k.add(new THREE.OctahedronGeometry(.045), C.sand, 0, .02, .17, { ry: .6 }); },
  sponge(k) { k.slab(.09, .045, .06, 0, -.03, .01, C.yellow); for (const [x, y, z] of [[.04, -.05, .03], [-.03, -.055, .02]]) k.add(new THREE.OctahedronGeometry(.022), '#f4fbff', x, y, z); },
  /* tools: placed against the body */
  plate(k) { k.cyl(.1, .07, .02, 0, 0, 0, '#fff', { seg: 10, rx: PI / 2 }); },
  mop(k) { k.slab(.024, .8, .024, 0, .46, 0, C.yellow); k.slab(.3, .035, .09, 0, .045, 0, C.blue); k.slab(.32, .03, .12, 0, .015, 0, '#eef3f5'); },
};
function sleeve(k) { limb(k, [[0, .058], [.034, .042], [.046, .005], [.046, -.13], [0, -.13]], 7); }
function fore(k) { limb(k, [[0, .034], [.034, .012], [.03, -.125]], 6); }
function hand(k) { k.ball(.039, 0, -.135, .003, W, { seg: 6, s: [.88, 1.1, 1] }); }
function thigh(k) { limb(k, [[0, .057], [.057, .015], [.05, -.2]], 7); }
function shin(k) { limb(k, [[0, .048], [.047, .015], [.038, -.17]], 7); }
function shoe(k) { k.box(.087, .078, .147, 0, -.18, .026, W, { r: .02, top: [.9, .8] }); }
const NAMES = Object.keys(PARTS), NB = NAMES.length, ID = Object.fromEntries(NAMES.map((n, i) => [n, i])), ROW = NB * 4;
// What is drawn together. The first group is everybody's body. flat: too small or too close to the body to need a shadow
const GROUPS = [
  { parts: 'torso pelvis armL armR foreL foreR handL handR thighL thighR shinL shinR shoeL shoeR head eyes shut smile sad mouth' }, { parts: 'hair0' }, { parts: 'hair1' }, { parts: 'hair2 tie ties tail pigs' }, { parts: 'hair3' },
  { parts: 'skirt stripe band bag' }, { parts: 'apron hat' }, { parts: 'glasses badge', flat: 1 }, { parts: 'coat scarf beanie suit helmet racket' }, { parts: 'bike bikeRest wheelF wheelB' }, { parts: 'pram pramRest' }, { parts: 'pencil chalk spoon brush bread tray meal plane' }, { parts: 'ladle hammer pointer spade sponge plate mop' },
].map(g => ({ ...g, parts: g.parts.split(' ') })), GROUP = NAMES.map(n => GROUPS.findIndex(g => g.parts.includes(n)));
function solid(g) { // triangles without area cost time and show nothing
  const p = g.attributes.position, A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), I = g.index.array, keep = [];
  for (let i = 0; i < I.length; i += 3) { A.fromBufferAttribute(p, I[i]); B.fromBufferAttribute(p, I[i + 1]).sub(A); D.fromBufferAttribute(p, I[i + 2]).sub(A); if (B.cross(D).lengthSq() > 1e-16) keep.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(keep); return g;
}
let shared; const geometries = () => shared ??= GROUPS.map(G => solid(mergeVertices(mergeGeometries(G.parts.map(n => { const k = new Kit(); PARTS[n](k); const g = k.build(0); g.setAttribute('bone', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(ID[n]), 1)); return g; })))));

/* ---------- poses ---------- */
// lift dx dz: whole body. pitch roll yaw: body around the hips. t*: chest, h*: head (hp > 0 looks down).
// l/r + f (forward, PI = straight up), o (outward), t (turned inward), e (elbow). L/R + f, o, k (knee). eye 0..1, open: mouth 0..1, long and fist: cartoon stretch of the arms and the right hand
const REST = { lift: 0, dx: 0, dz: 0, fist: 1, pitch: 0, roll: 0, yaw: 0, tp: 0, tr: 0, ty: 0, hp: -.1, hy: 0, hr: 0, lf: 0, lo: .12, lt: 0, le: .15, rf: 0, ro: .12, rt: 0, re: .15, Lf: 0, Lo: .02, Lk: 0, Rf: 0, Ro: .02, Rk: 0, eye: 1, open: 0, long: .05 };
const KEYS = Object.keys(REST);
// 0..1 bump that comes once per period; the seed makes everybody different
const now_ = (t, period, len, seed = 0) => { const x = ((t + seed * 7.31) % period + period) % period; return x < len ? sin(x / len * PI) ** .5 : 0; };
const legsDown = (p, t, q) => { p.Lf = p.Rf = 1.5; p.Lk = 1.45 + sin(t * 2.2 + q) * .22; p.Rk = 1.45 + sin(t * 2.2 + q + 2.2) * .22; p.Lo = p.Ro = .06; };
function seated(p, size, t, q) { p.lift = .26 / size + .05 - HIP; legsDown(p, t, q); }
function onGround(p, size, y = 0) { p.lift = y / size + .07 - HIP; p.Lf = p.Rf = 1.3; p.Lo = p.Ro = .55; p.Lk = p.Rk = 1.9; }
// Everybody gets the legs first (seat or floor), then the pose of the upper body. on: sits on a seat now. w: worker
const A = {
  idle(p, t, a, q, s) { p.tr = sin(t * .7 + q) * .04; if (!s.on) p.roll = p.tr * -.5; p.hy = sin(t * .5 + q * 3) * .55 * now_(t, 7, 4, q); p.hr = sin(t * .9 + q) * .06; p.tp = sin(t * 1.8 + q) * .015; const f = now_(t, 11, 2.2, q); p.lf += f * 2.5; p.le += f * 1.5; p.lt += f * .3; },
  walk(p, t, a, q, s) { const w = s.stride, k = sin(w); p.Lf = k * .62; p.Rf = -k * .62; p.Lk = max(0, -cos(w)) * .95; p.Rk = max(0, cos(w)) * .95; p.lift = abs(cos(w)) * .028 - .012; p.lf = -k * .55; p.rf = k * .55; p.le = p.re = .4; p.ty = k * .1; p.tr = sin(w) * .035; p.hy = -k * .06 + sin(t * .8 + q) * .15; p.hr = -p.tr; p.tp = .05; },
  run(p, t, a, q, s) { const w = s.stride, k = sin(w); p.Lf = .25 + k * 1; p.Rf = .25 - k * 1; p.Lk = .3 + max(0, -cos(w)) * 1.5; p.Rk = .3 + max(0, cos(w)) * 1.5; p.lift = abs(sin(w)) * .09 - .02; p.pitch = .16; p.lf = -k * 1.1; p.rf = k * 1.1; p.le = p.re = 1.45; p.lo = p.ro = .22; p.ty = k * .2; p.hp = -.28; p.open = .7; },
  sit(p, t, a, q, s) { if (!s.on) onGround(p, a.size); p.lf = p.rf = .55; p.le = p.re = .95; p.lt = p.rt = .25; p.hy = sin(t * .6 + q * 2) * .5; p.hr = sin(t * .43 + q) * .12; p.tr = sin(t * .5 + q) * .05; },
  write(p, t, a, q, s) {
    if (!s.on) { p.rf = 2.05 + sin(t * 1.9 + q) * .14; p.re = .35 + sin(t * 9) * .05; p.rt = -.05 + sin(t * 1.3 + q) * .3; p.hp = -.3; p.hy = -.12; p.lf = -.15; p.lo = .5; p.le = 1.4; p.Lk = .08; s.tool('chalk'); return; }
    p.tp = .24; p.hp = .22; p.rf = 1.28 + sin(t * 9) * .035; p.re = .78; p.rt = .42 + sin(t * 2.3 + q) * .16; p.lf = 1.22; p.le = 1; p.lt = .62; p.hy = .1; p.hr = .14; const think = now_(t, 9, 2.4, q); p.hp -= think * .65; p.hr += think * .25; p.tp -= think * .14; p.rf += think * 1.0; p.re += think * 1.05; p.rt -= think * .1; s.tool('pencil'); },
  raise(p, t, a, q, s) { const b = abs(sin(t * 7 + q)); if (s.on) { p.lift += .26 + b * .2; p.Lf = p.Rf = .35 - b * .3; p.Lk = p.Rk = .6 - b * .5; } else { p.lift += b * .1; p.Lk = p.Rk = (1 - b) * .2; } p.rf = 3.12; p.ro = .2 + sin(t * 14 + q) * .13; p.re = 0; p.long = .8 + b * .5; p.fist = 2; p.lf = .9; p.le = .8; p.lt = .3; p.tr = .1; p.hp = -.35; p.hr = .16; p.open = .85; },
  nap(p, t, a, q, s) { const br = sin(t * 1.6 + q), j = now_(t, 8, .5, q); p.eye = 0; p.open = .25 + br * .2; if (!s.on) { onGround(p, a.size); p.tp = .35 + br * .04 - j * .3; p.hp = .5; p.hr = .3; p.lf = p.rf = .7; p.le = p.re = .7; p.lt = p.rt = .4; return; } if (a.place?.thing.t !== 'desk' && !a.desk) { p.tp = -.12 + br * .02; p.hp = -.42; p.hr = .4 - j * .5; p.lf = p.rf = .5; p.le = p.re = 1.1; p.lt = p.rt = .5; return; }
    // the whole upper body lies on the desk, arms wide, bottom off the chair
    p.lift += .27 / a.size; p.dz = .14 / a.size; p.tp = 1.42 + br * .03; p.hp = -.1; p.hr = .3; p.hy = 1.1; p.lf = p.rf = .75 + br * .02; p.lo = p.ro = 1.25; p.le = .25; p.re = .35; p.long = .2; p.Lf = .2; p.Rf = .1; p.Lk = .35; p.Rk = .55 - j * .5; p.lift += br * .008; },
  jump(p, t, a, q, s) { const x = (s.age * 1.55) % 1, up = sin(clamp((x - .22) / .66) * PI), sq = x < .22 ? sin(x / .22 * PI) : x > .88 ? sin((x - .88) / .12 * PI) * .7 : 0; if (s.on) p.lift += up * .13; else { p.lift = up * .34 - sq * .07; p.Lf = p.Rf = sq * .75 + up * .3; p.Lk = p.Rk = sq * 1.4 + up * .75; } p.lf = p.rf = .3 + up * 2.5 - sq * .8; p.lo = p.ro = .2 + up * .35; p.tp = sq * .25; p.open = up; p.hp = -.2; },
  sway(p, t, a, q, s) { const w = sin(t * 2.6); p.tr = w * .2; p.hr = w * .22; p.hy = sin(t * 1.3 + q) * .2; p.hp = -.25; p.open = .35 + .55 * abs(sin(t * 5.2 + q * .3)); p.lf = p.rf = 1.0 + sin(t * 5.2) * .12; p.le = p.re = 1.25; p.lt = p.rt = .45; if (!s.on) { p.dx = w * .05; p.Lk = max(0, w) * .5; p.Rk = max(0, -w) * .5; p.Lf = p.Lk * .5; p.Rf = p.Rk * .5; p.lift = -.015 - abs(w) * .015; } },
  cheer(p, t, a, q, s) { const b = abs(sin(t * 6 + q)); p.lift += b * (s.on ? .05 : .13); p.lf = p.rf = 2.95; p.lo = .3 + sin(t * 12 + q) * .2; p.ro = .3 - sin(t * 12 + q) * .2; p.le = p.re = .1 + (1 - b) * .35; if (!s.on) { p.Lk = p.Rk = (1 - b) * .5; p.Lf = p.Rf = (1 - b) * .25; } p.open = 1; p.hp = -.3; p.hr = sin(t * 6 + q) * .1; p.long = .2; },
  teach(p, t, a, q, s) { const g = sin(t * 1.7 + q); p.rf = .95 + sin(t * 2.6) * .4; p.re = 1.05 + sin(t * 3.1) * .35; p.ro = .35; p.lf = .75 + sin(t * 2.1 + 1) * .3; p.le = 1.2 + cos(t * 2.7) * .25; p.lo = .3; p.hy = sin(t * .8 + q) * .5; p.ty = p.hy * .35; if (!s.on) p.roll = g * .03; p.hr = g * .08; p.open = max(0, sin(t * 11)) * .6 * (sin(t * 1.9) > -.6 ? 1 : 0); },
  point(p, t, a, q, s) { p.rf = 2.15 + sin(t * 3) * .12; p.ro = .3; p.re = .08; p.rt = sin(t * 1.5) * .12; p.lf = -.2; p.lo = .5; p.le = 1.5; p.ty = .15; p.hy = -.1; p.open = max(0, sin(t * 10)) * .5; p.tp = .06; if (a.kind === 'teacher') s.tool('pointer'); },
  hammer(p, t, a, q, s) { const x = (t * 1.9 + q) % 1, up = x < .62 ? ease(x / .62) : 1 - ease((x - .62) / .12); p.rf = 1.15 + up * 1.35; p.re = .55 + up * .75; p.rt = .2; p.ro = up * .25; p.lf = 1.25; p.le = .75; p.lt = .55; p.tp = .2 - up * .16; p.hp = .2; p.eye = x > .66 && x < .85 ? .15 : 1; if (s.on) p.lift += x > .72 && x < .85 ? .015 : 0; s.tool('hammer'); },
  swing(p, t, a, q, s) { seated(p, a.size, 0, q); const u = a.place ? Math.asin(clamp((a.z - a.place.z) / 1.35, -1, 1)) : sin(t * 2.4) * .5, v = clamp(u * 1.7, -1, 1); p.pitch = -u; p.lf = p.rf = 2.3; p.le = p.re = .5; p.lo = p.ro = .02; p.Lk = p.Rk = .8 - v * .75; p.tp = -.1 - v * .16; p.hp = -.1; p.open = .8; },
  slide(p, t, a, q) { p.lift = .03 / a.size + .05 - HIP; p.pitch = a.tilt ?? .3; p.tp = -.55; p.Lf = p.Rf = 1.72; p.Lk = p.Rk = .12; p.Lo = p.Ro = .16; p.lf = p.rf = 2.9; p.lo = .35 + sin(t * 14) * .15; p.ro = .35 - sin(t * 14) * .15; p.le = p.re = .1; p.open = 1; p.hp = .1; },
  eat(p, t, a, q, s) { const x = (t * .62 + q) % 1, up = x < .3 ? ease(x / .3) : x < .45 ? 1 : 1 - ease((x - .45) / .25); p.tp = .2 - up * .05; p.hp = .12 - up * .1; p.rf = 1.1 + up * .28; p.re = .8 + up * 1.15; p.rt = .3 + up * .22; p.lf = 1.1; p.le = 1; p.lt = .55; p.open = up > .7 ? .9 : x > .5 ? max(0, sin(t * 13)) * .3 : 0; p.hy = x > .6 ? sin(t * 1.1 + q) * .4 : 0; if (!s.on) { p.lf = .3; p.le = .5; p.lt = 0; p.tp = 0; } s.tool(a.tray && s.on ? 'spoon' : 'bread'); },
  wave(p, t, a, q, s) { p.long = .2; p.rf = 2.85; p.ro = .55 + sin(t * 11) * .3; p.re = .25 + sin(t * 11 + .6) * .25; p.lf = -.05; p.lo = .25; p.hr = .14; p.tr = .07; p.open = .6; p.lift += abs(sin(t * 5.5)) * .03; },
  sweep(p, t, a, q, s) { const w = sin(t * 3.2 + q); p.tp = .26; p.hp = .0; p.ty = w * .35; p.lf = 1.15; p.rf = .85; p.le = .75; p.re = .5; p.lt = .5; p.rt = .55; p.roll = -w * .03; p.Lf = .28; p.Lk = .15; p.Rf = -.2; p.Rk = .1; p.hy = -w * .15; s.tool('mop'); s.mop = w; },
  cook(p, t, a, q, s) { const w = t * 4.5 + q; p.tp = .14; p.hp = .2; p.rf = 1.3 + sin(w) * .1; p.re = .55 + cos(w) * .16; p.rt = .22 + cos(w) * .22; p.lf = .5; p.lo = .5; p.le = 1.5; p.tr = sin(w * .5) * .04; const taste = now_(t, 8, 1.8, q); p.rf += taste * .1; p.re += taste * 1.35; p.hp -= taste * .3; p.open = taste * .5; s.tool('ladle'); },
  wash(p, t, a, q, s) { const w = t * 8 + q; p.tp = .16; p.hp = .2; p.lf = 1.0; p.le = 1.0; p.lt = .45; p.rf = 1.05 + sin(w) * .12; p.re = 1.0 + cos(w) * .14; p.rt = .5 + cos(w) * .14; p.tr = sin(w * .5) * .035; if (a.kind === 'worker') { s.tool('sponge'); s.tool('plate'); } },
  kick(p, t, a, q, s) { const x = clamp(s.age * 2.6 % 1.5), wind = ease(x / .3) * (1 - ease((x - .3) / .12)), hit = ease((x - .3) / .12) * (1 - ease((x - .6) / .4)); p.Rf = -wind * .9 + hit * 1.45; p.Rk = wind * 1.35 + .1; p.Lk = .15 + wind * .2; p.Lf = .08; p.pitch = wind * .12 - hit * .28; p.lf = wind * 1 - hit * .4; p.rf = -wind * .5 + hit * .9; p.lo = p.ro = .75; p.open = hit; p.lift = hit * .03; },
  dig(p, t, a, q, s) { onGround(p, a.size, .1); p.Lk = p.Rk = .5; const x = (t * .95 + q) % 1, d = x < .4 ? ease(x / .4) : 1 - ease((x - .4) / .18); p.tp = .1 + d * .38; p.rf = 1.55 - d * .75 + (x > .4 && x < .75 ? .5 : 0); p.re = .55 - d * .3; p.rt = .15; p.lf = .8; p.lo = .3; p.le = .5; p.hp = -.05; p.open = x > .45 && x < .7 ? .7 : 0; s.tool('spade'); },
  paint(p, t, a, q, s) { const w = t * 3.4 + q; p.rf = 1.3 + sin(w) * .12; p.re = .72; p.rt = .22 + cos(w * .7) * .42; p.lf = 1.2; p.le = 1; p.lt = .6; p.tp = .2; p.hp = .2; p.hr = sin(w * .35) * .3; p.tr = -p.hr * .3; const j = now_(t, 7, 1.5, q); p.hp -= j * .5; p.tp -= j * .22; p.re += j * .8; p.open = j * .4; if (!s.on) { p.rf += .5; p.tp = 0; p.hp = 0; p.lf = .6; } s.tool('brush'); },
  play_piano(p, t, a, q, s) { p.Lk = 1.45; p.lf = 1.3 + max(0, sin(t * 9)) * .3; p.rf = 1.3 + max(0, -sin(t * 9)) * .3; p.le = .5; p.re = .5; p.lt = -.05 + sin(t * 1.6) * .28; p.rt = -.05 - sin(t * 1.6 + .8) * .28; p.tr = sin(t * 1.6) * .13; p.hr = sin(t * 3.2) * .16; p.hp = -.1 + sin(t * 4.5) * .12; const f = now_(t, 7, .9, q); p.rf += f * 1.4; p.hp -= f * .3; if (s.on) p.Rk = 1.2 + max(0, sin(t * 9)) * .15; },
  // hands and feet follow the height, so a climber who stops hangs still; now and then one looks back and waves
  climb(p, t, a, q, s) { const w = a.y * 8 + q, k = sin(w), back = now_(t, 8, 1.6, q); p.lf = 2.55 + k * .5; p.rf = 2.55 - k * .5; p.le = .25 - k * .2 + .25; p.re = .25 + k * .2 + .25; p.lo = p.ro = .32; p.long = .3; p.Lf = .85 - k * .55; p.Rf = .85 + k * .55; p.Lk = 1.25 - k * .5; p.Rk = 1.25 + k * .5; p.Lo = p.Ro = .5; p.tr = k * .12; p.roll = -k * .06; p.hp = -.45; p.pitch = .05; p.lift = .03; p.rf += back * (2.6 - p.rf); p.ro += back * (.8 + sin(t * 12) * .3); p.re *= 1 - back; p.hy = -back * 1.1; p.tr -= back * .15; p.open = back * .8; },
  // every third one is a beginner with arms like a windmill, the others glide
  skate(p, t, a, q, s) { const w = t * 3.6 + q, k = sin(w); if (floor(q * 7) % 3 === 0) { const f = t * 9 + q; p.lift = -.03; p.pitch = .1 + sin(t * 2.3 + q) * .22; p.roll = sin(t * 3.1 + q) * .16; p.lf = 1.3 + sin(f) * .9; p.rf = 1.3 - sin(f) * .9; p.lo = p.ro = .8; p.le = p.re = .1; p.Lf = .3 + sin(t * 4 + q) * .2; p.Rf = .3 - sin(t * 4 + q) * .2; p.Lk = p.Rk = .5; p.Lo = p.Ro = .22; p.open = .9; p.hp = -.05; return; }
    p.pitch = .32; p.hp = -.4; p.lift = -.035 - abs(k) * .01; p.Lf = .5 - max(0, k) * 1.05; p.Rf = .5 - max(0, -k) * 1.05; p.Lk = .62 - max(0, k) * .3; p.Rk = .62 - max(0, -k) * .3; p.Lo = max(0, k) * .45; p.Ro = max(0, -k) * .45; p.roll = k * .1; p.ty = -k * .2; if (floor(q * 5) % 2) { p.lf = p.rf = -.55; p.le = p.re = .5; p.lt = p.rt = -.45; } else { p.lf = k * .9; p.rf = -k * .9; p.lo = p.ro = .35; p.le = p.re = .5; } },
  straight(p, t, a, q, s) { p.tp = -.06; p.hp = -.16; p.lf = p.rf = 1.02; p.le = p.re = .72; p.lt = p.rt = .5; p.Lk = p.Rk = 1.5; p.Lf = p.Rf = 1.5; p.Lo = p.Ro = 0; p.hy = sin(t * .7 + q) * .1; if (!s.on) { p.Lf = p.Rf = p.Lk = p.Rk = 0; p.lf = p.rf = 0; p.le = p.re = .05; p.lo = p.ro = .04; p.lt = p.rt = 0; } p.lift += .012; },
  // two people face to face, .34 apart: the big one bends down, the small one reaches up
  hug(p, t, a, q, s) { const sq = sin(t * 5) * .04; if (a.kind === 'kid') { p.lf = p.rf = 2.05 + sq; p.lt = p.rt = .35; p.le = p.re = .35; p.lift = .03 + abs(sin(t * 5)) * .02; p.hp = -.25; p.hr = .2; } else { p.tp = .42; p.lift = -.13; p.Lf = p.Rf = .85; p.Lk = p.Rk = 1.5; p.dz = -.03; p.lf = p.rf = .95 + sq; p.lt = p.rt = .62; p.le = p.re = .55; p.hp = -.1; p.hr = -.22; } p.eye = 0; p.roll = sin(t * 2.5) * .04; },
  ride(p, t, a, q, s) { const w = s.stride * .55, L = (d, c) => { const y = .27 + cos(c) * .075, z = -.03 + sin(c) * .075, hy = HIP + p.lift, dy = hy - y - .15, dz = z + .16 - .03, D = min(.385, Math.hypot(dy, dz)), k = Math.acos(clamp((D * D - .2 * .2 - .19 * .19) / (2 * .2 * .19), -1, 1)); p[d + 'k'] = k; p[d + 'f'] = Math.atan2(dz, dy) + k * .5; p[d + 'o'] = .03; }; p.lift = .69 - HIP; p.dz = -.16; L('L', w); L('R', w + PI); p.tp = .3; p.lf = p.rf = 1.02; p.le = p.re = .08; p.lt = p.rt = .04; p.lo = p.ro = .04; p.hp = -.3; p.long = .22; p.open = .2; },
  passenger(p, t, a, q, s) { p.lift = .05 - HIP; p.Lf = p.Rf = 1.1; p.Lo = p.Ro = .5; p.Lk = p.Rk = .75 + sin(t * 3 + q) * .1; p.lf = p.rf = 1.3; p.le = p.re = .4; p.lt = p.rt = .15; p.hy = sin(t * .9 + q) * .7; p.hp = -.15; p.open = .5; },
  // beat runs from -1 to 1, the ball is hit at 0
  tennis(p, t, a, q, s) { const b = s.beat ?? a.beat ?? ((t * .67 + q) % 2) - 1, wind = ease((b + .7) / .4) * (1 - ease((b + .16) / .16)), hit = ease((b + .16) / .16) * (1 - ease((b - .15) / .4)), rest = 1 - max(wind, hit); p.Lo = p.Ro = .22; p.Lk = p.Rk = .35 + abs(sin(t * 7 + q)) * .2 * rest; p.Lf = p.Rf = p.Lk * .5; p.lift = -.02 + abs(sin(t * 7 + q)) * .03 * rest; p.tp = .16; p.ty = -wind * .75 + hit * .7; p.rf = .8 * rest + wind * .5 + hit * 1.5; p.ro = .2 + wind * 1.1; p.rt = hit * .5; p.re = .6 * rest + .15; p.lf = .8; p.le = .9; p.lo = .3 + hit * .5; p.hp = -.18; p.hy = -p.ty * .8; p.open = hit * .7; s.tool('racket'); },
  plane(p, t, a, q, s) { const x = s.age % 3.4, back = ease(x / .45) * (1 - ease((x - .5) / .12)), thr = ease((x - .5) / .12) * (1 - ease((x - 1.2) / .5)); p.rf = 1.5 + back * 1.15 + thr * .35; p.re = .8 + back * 1.1 - thr * .7; p.lf = 1.2; p.le = .9; p.lt = .5; p.tp = .06 - back * .18 + thr * .25; p.ty = -back * .3 + thr * .2; p.hp = -.12; p.open = thr * .8; if (s.on) { const up = max(back, thr); p.lift += up * .24; p.Lf = p.Rf = 1.5 - up * 1.1; p.Lk = p.Rk = 1.45 - up * .95; } p.long = back * .3 + thr * .7; p.fist = 1 + max(back, thr) * .4; p.ro = .25; if (x < .6) { s.tool('plane'); s.armed = true; } else if (s.armed) { s.armed = false; s.launch = true; } },
};
// Spots with every/at: the high moment of the pose (hit, top of the jump, arm up) comes at `at`, then again every `every` seconds.
// [length of one round, its high moment, 1 = done once and then waits, otherwise repeats as often as fits]
const HIGH = { jump: [1 / 1.55, .355, 1], kick: [.4, .16, 1], tennis: [2, 1, 1], raise: [PI / 7, PI / 14], cheer: [TAU / 6, PI / 12], wave: [TAU / 11, 0], sway: [TAU / 2.6, PI / 5.2], hammer: [1 / 1.9, .39], eat: [1 / .62, .6], dig: [1 / .95, .42], sweep: [TAU / 3.2, PI / 6.4], cook: [TAU / 4.5, 0], wash: [TAU / 8, 0], hug: [TAU / 5, 0] };
export const TIMED = Object.keys(HIGH);
function inTime(anim, E, at, t, s) {
  const [P, H, once] = HIGH[anim], d = ((t - at + E / 2) % E + E) % E - E / 2; if (anim === 'tennis') { s.beat = clamp(d / min(1.5, E / 2), -1, 1); return t; }
  return s.age = once ? clamp(H + d * max(1, P / E), 0, P * .999) : H + d * max(1, Math.round(E / P)) * P / E;
}
export const ANIMS = Object.keys(A); // every pose there is
const SEATS = new Set(['desk', 'bench', 'chair', 'tdesk', 'table', 'sofa', 'piano', 'seat', 'carousel']);
// On a seat right now? The simulation keeps the taken spot in agent.place
const onSeat = a => a.seat ?? (a.anim !== 'walk' && a.anim !== 'run' && !!a.place && (a.place.seat || SEATS.has(a.place.thing.t)) && (a.place.thing.t === 'carousel' ? a.on && a.y > .15 : abs(a.x - a.place.x) + abs(a.z - a.place.z) < .08));
const MEAL = { soup: '#d9772b', pasta: '#8a4a2a', fish: '#f0a08a', pancake: '#e8b860', pizza: '#e0a030' };

/* ---------- drawing ---------- */
const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), col = new THREE.Color();
const ride = new THREE.Matrix4(), root = new THREE.Matrix4(), hip = new THREE.Matrix4(), chest = new THREE.Matrix4(), head = new THREE.Matrix4(), hands = [new THREE.Matrix4(), new THREE.Matrix4()], out = new THREE.Matrix4();
// child = parent * move(x,y,z) * turn(rx,ry,rz) * scale
const joint = (to, parent, x, y, z, rx, ry, rz, order = 'YXZ', s = 1) => to.multiplyMatrices(parent, m1.compose(P3.set(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz, order)), S3.set(s, s, s)));
const lin = c => { col.set(c); return [col.r, col.g, col.b]; };

function colours(a) {
  const L = a.look || {}, t = traits(L), kid = a.kind === 'kid', parent = a.kind === 'parent', boss = a.kind === 'rektor' || a.ref?.role === 'rektor', c = {}, set = (v, ...n) => n.forEach(k => c[ID[k]] = lin(v));
  set(L.skin || '#f6c39a', 'head', 'foreL', 'foreR', 'handL', 'handR'); set(L.hair || '#6b4426', 'hair0', 'hair1', 'hair2', 'hair3', 'tail', 'pigs'); set(L.shirt || C.blue, 'torso', 'armL', 'armR'); set(L.pants || C.dark, 'pelvis', 'skirt', 'thighL', 'thighR', 'shinL', 'shinR');
  c[ID.badge] = [1, 1, 1];
  if (L.skirt) set(t.alt ? L.skin : '#f4f0ea', 'thighL', 'thighR', 'shinL', 'shinR'); else if (kid && t.stripe) set(L.skin, 'shinL', 'shinR'); // shorts
  if (!kid && !L.hat && t.alt) set(L.shirt, 'foreL', 'foreR'); set(L.shirt === '#ffffff' ? C.red : '#ffffff', 'stripe'); set('#ffffff', 'apron', 'hat'); set('#2a2e36', 'glasses'); set(t.bag, 'bag', 'band', 'tie', 'ties'); set(kid ? t.shoe : C.dark, 'shoeL', 'shoeR');
  if (parent) { set(t.coat, 'coat', 'torso', 'armL', 'armR', 'foreL', 'foreR'); set(t.warm, 'scarf', 'beanie'); } if (boss) { set('#2c3a5c', 'torso', 'armL', 'armR', 'foreL', 'foreR', 'pelvis', 'skirt'); set('#ffffff', 'suit'); if (!L.skirt) set('#2c3a5c', 'thighL', 'thighR', 'shinL', 'shinR'); } set(C.flagYellow, 'helmet'); set(t.bag, 'bike', 'pram');
  const on = ['torso', 'pelvis', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thighL', 'thighR', 'shinL', 'shinR', 'shoeL', 'shoeR', 'head'], beanie = parent && t.beanie && L.style !== 3; if (!beanie || L.style) on.push('hair' + (L.style || 0));
  if (parent) { on.push('coat'); if (t.scarf) on.push('scarf'); if (beanie) on.push('beanie'); } if (boss) { on.push('suit'); if (!t.glasses) on.push('glasses'); } if (a.helmet) on.push('helmet'); if (a.apron) on.push('apron'); if (L.skirt && !parent) on.push('skirt'); if (a.kind === 'teacher' && !boss) on.push('badge'); if (!parent && !boss && t.stripe || a.ref?.role === 'cleaner') on.push('stripe'); if (t.glasses) on.push('glasses'); if (L.hat) on.push('hat', 'apron'); if (a.ref?.role === 'washer') on.push('apron'); if (L.style === 2) on.push(...t.alt && !parent && !boss ? ['pigs', 'ties'] : ['tail', 'tie']); if (L.style === 1 && t.alt && !L.hat) on.push('band');
  return { c, on: on.map(n => ID[n]) };
}

export class People {
  constructor(scene, maxCount = 150) {
    this.max = maxCount; this.state = new Map(); this.data = new Float32Array(ROW * maxCount * 4);
    this.tex = new THREE.DataTexture(this.data, ROW, maxCount, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    const patch = (m, key) => { m.onBeforeCompile = s => { s.uniforms.uParts = { value: this.tex }; s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float bone; attribute float person; uniform highp sampler2D uParts; mat4 partM; vec3 partC;
        void readPart() { int x = int(bone + .5) * 4, y = int(person + .5); vec4 a = texelFetch(uParts, ivec2(x, y), 0), b = texelFetch(uParts, ivec2(x + 1, y), 0), c = texelFetch(uParts, ivec2(x + 2, y), 0); partC = texelFetch(uParts, ivec2(x + 3, y), 0).rgb; partM = transpose(mat4(a, b, c, vec4(0., 0., 0., 1.))); }`)
      .replace('void main() {', 'void main() {\nreadPart();').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= partC;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = mat3(partM) * objectNormal;').replace('#include <begin_vertex>', 'vec3 transformed = (partM * vec4(position, 1.)).xyz;'); }; m.customProgramCacheKey = () => key; return m; };
    const mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), 'people'), depth = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'people-depth');
    this.groups = geometries().map((src, i) => {
      const g = new THREE.InstancedBufferGeometry(), person = new THREE.InstancedBufferAttribute(new Float32Array(maxCount), 1).setUsage(THREE.DynamicDrawUsage); g.setIndex(src.index); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setAttribute('person', person); g.instanceCount = 0;
      const mesh = new THREE.Mesh(g, mat); mesh.customDepthMaterial = depth; mesh.frustumCulled = false; mesh.castShadow = !GROUPS[i].flat; mesh.receiveShadow = true; mesh.raycast = () => {}; scene.add(mesh); return { g, mesh, person, n: 0, last: -1, tris: src.index.count / 3 };
    });
  }
  // Triangles sent to the graphics card for one picture (shadows cost about the same again)
  get triangles() { return this.groups.reduce((a, G) => a + G.n * G.tris, 0); }
  put(part, m, c) { // rows of the matrix, then the colour
    const d = this.data, e = m.elements; let o = this.at + part * 16; const G = this.groups[GROUP[part]]; if (G.last !== this.row) { G.last = this.row; G.person.array[G.n++] = this.row; } d[o] = e[0]; d[o + 1] = e[4]; d[o + 2] = e[8]; d[o + 3] = e[12]; d[o + 4] = e[1]; d[o + 5] = e[5]; d[o + 6] = e[9]; d[o + 7] = e[13]; d[o + 8] = e[2]; d[o + 9] = e[6]; d[o + 10] = e[10]; d[o + 11] = e[14];
    if (c) { d[o + 12] = c[0]; d[o + 13] = c[1]; d[o + 14] = c[2]; } else d[o + 12] = d[o + 13] = d[o + 14] = 1;
  }
  update(agents, time, isVisible = () => true) {
    const dt = clamp(time - (this.time ?? time), 0, .1); this.time = time; let n = 0; this.tick = (this.tick || 0) + 1; for (const G of this.groups) { G.n = 0; G.last = -1; }
    for (const a of agents) {
      if (a.hidden || n >= this.max || !isVisible(a)) continue;
      let s = this.state.get(a.id);
      if (!s || s.look !== a.look) { s = { look: a.look, paint: colours(a), pose: null, stride: (a.phase || 0) * 9, x: a.x, z: a.z, anim: '', t0: time, q: ((a.phase || 0) * 97 + String(a.id).length) % TAU, tools: [], tail: 0, tool(name) { this.tools.push(ID[name]); } }; this.state.set(a.id, s); }
      s.seen = this.tick; const moved = Math.hypot(a.x - s.x, a.z - s.z); s.x = a.x; s.z = a.z;
      if (a.anim !== s.anim) { s.anim = a.anim; s.t0 = time; } s.age = time - s.t0; s.tools.length = 0; s.on = onSeat(a);
      if (moved < 1.5) s.stride += moved * TAU / ((a.anim === 'run' ? 1.25 : .8) * (a.size || .85)); s.roll = ((s.roll || 0) + (moved < 1.5 ? moved : 0) / (WHEEL * (a.size || .85))) % TAU;
      const T = this.T ||= {}; Object.assign(T, REST); const q = s.q, size = a.size || .85; if (s.on) seated(T, size, time, q); s.beat = undefined; const beat = a.place?.every && HIGH[a.anim]; (A[a.anim] || A.idle)(T, beat ? inTime(a.anim, a.place.every, a.place.at || 0, time, s) : time, a, beat ? 0 : q, s);
      if (a.tray && !s.on) { T.lf = T.rf = .75; T.le = T.re = 1.0; T.lt = T.rt = .12; T.lo = T.ro = .02; T.ty = 0; }
      if (a.push && a.anim !== 'ride') { T.lf = T.rf = .62; T.le = T.re = .5; T.lo = T.ro = .03; T.lt = T.rt = -.02; T.ty = 0; T.long = .12; }
      if (a.hand && (a.anim === 'walk' || a.anim === 'idle' || a.anim === 'run')) { const h = a.hand > 0 ? 'l' : 'r', kid = a.kind === 'kid'; T[h + 'f'] = .05; T[h + 'o'] = kid ? 1.25 : .42; T[h + 'e'] = kid ? .25 : .05; T[h + 't'] = 0; T.ty = 0; }
      if (T.eye === 1 && now_(time, 3.4, .16, q)) T.eye = .08;
      const p = s.pose ||= { ...T }, k = 1 - Math.exp(-dt * 17); for (const key of KEYS) p[key] += (T[key] - p[key]) * k;
      this.row = n; this.at = n * ROW * 4; this.data.fill(0, this.at, this.at + ROW * 4); this.figure(a, p, s, size, time); n++;
    }
    if (this.tick % 300 === 0) for (const [id, s] of this.state) if (this.tick - s.seen > 300) this.state.delete(id);
    for (const G of this.groups) { G.g.instanceCount = G.n; G.mesh.visible = G.n > 0; G.person.needsUpdate = true; } this.tex.needsUpdate = true;
  }
  bike(m, c, roll) { this.put(ID.bike, m, c[ID.bike]); this.put(ID.bikeRest, m); for (const [i, z] of [[ID.wheelF, .42], [ID.wheelB, -.42]]) this.put(i, joint(out, m, 0, WHEEL, z, roll, 0, 0)); }
  figure(a, p, s, size, time) {
    const { c, on } = s.paint, has = i => on.includes(i), put = (i, m) => { if (has(i)) this.put(i, m, c[i]); }, hs = clamp(1.16 - (size - .72) * .55, .9, 1.18);
    let X = a.x, Y = a.y, Z = a.z, turn = a.anim === 'play_piano' ? PI : a.rot; const b = a.anim === 'passenger' && a.behind; if (b) { const bs = b.size || 1.1; turn = b.rot; X = b.x - sin(turn) * .47 * bs; Y = b.y + .54 * bs; Z = b.z - cos(turn) * .47 * bs; }
    root.compose(P3.set(X, Y, Z), Q.setFromEuler(EU.set(0, turn + p.yaw, 0)), S3.set(size, size, size));
    if (a.anim === 'ride') this.bike(root, c, s.roll); else if (a.bike) this.bike(ride.compose(P3.set(a.bike.x, a.bike.y || 0, a.bike.z), Q.setFromEuler(EU.set(0, a.bike.rot || 0, -.12)), S3.set(size, size, size)), c, 0);
    if (a.push) { m2.makeTranslation(0, 0, .74); this.put(ID.pram, out.multiplyMatrices(root, m2), c[ID.pram]); this.put(ID.pramRest, out); }
    joint(hip, root, p.dx, HIP + p.lift, p.dz, p.pitch, 0, p.roll); put(ID.pelvis, hip); if (has(ID.skirt)) { const f = clamp((p.Lf + p.Rf) / 2, 0, 1.5), w = 1 + abs(p.Lf - p.Rf) * .12; joint(out, hip, 0, 0, 0, -f * .8, 0, 0); m2.makeScale(1, 1, w); put(ID.skirt, out.multiply(m2)); }
    joint(chest, hip, 0, .015, 0, p.tp, p.ty, p.tr); put(ID.torso, chest); put(ID.stripe, chest); put(ID.apron, chest); put(ID.badge, chest); put(ID.suit, chest); put(ID.scarf, chest); if (has(ID.coat)) { const f = clamp((p.Lf + p.Rf) / 2, 0, 1.5), w = 1 + abs(p.Lf - p.Rf) * .12; joint(out, hip, 0, 0, 0, -f * .7 + p.tp * .3, 0, 0); m2.makeScale(1, 1, w); put(ID.coat, out.multiply(m2)); } if (a.bag) this.put(ID.bag, chest, c[ID.bag]);
    joint(head, chest, 0, .335, 0, p.hp, p.hy, p.hr, 'YXZ', hs); for (const n of ['head', 'hair0', 'hair1', 'hair2', 'hair3', 'pigs', 'ties', 'band', 'hat', 'beanie', 'helmet']) put(ID[n], head);
    if (has(ID.tail)) { s.tail += ((p.lift * 5 + sin(s.stride) * .25 - p.hp * .8) - s.tail) * .2; joint(out, head, 0, .2, -.125, s.tail, 0, sin(s.stride) * .2); put(ID.tail, out); put(ID.tie, out); }
    m2.makeTranslation(0, .125, 0); out.multiplyMatrices(head, m2); put(ID.glasses, out); if (p.eye > .06) { m2.makeScale(1, p.eye, 1).setPosition(0, .125, 0); out.multiplyMatrices(head, m2); this.put(ID.eyes, out); } else this.put(ID.shut, out);
    const o = p.open; if (o > .12) { m2.makeScale(.65 + o * .35, .3 + o * .75, 1).setPosition(0, .048, 0); this.put(ID.mouth, out.multiplyMatrices(head, m2)); } else { m2.makeTranslation(0, .05, 0); this.put((a.mood ?? 70) < 35 ? ID.sad : ID.smile, out.multiplyMatrices(head, m2)); }
    for (const [i, d, f, u, t, e] of [[0, 1, p.lf, p.lo, p.lt, p.le], [1, -1, p.rf, p.ro, p.rt, p.re]]) {
      joint(out, chest, d * .152, .27, 0, 0, -d * t, 0); m2.makeRotationFromEuler(EU.set(-f, 0, d * u, 'XZY')); out.multiply(m2); const wide = i ? 1 + (p.fist - 1) * .45 : 1; m2.makeScale(wide, 1 + p.long, wide); out.multiply(m2); put(i ? ID.armR : ID.armL, out);
      const H = hands[i]; joint(H, out, 0, -ARM, 0, -e, 0, 0); put(i ? ID.foreR : ID.foreL, H); if (i && p.fist > 1.01) { const g = p.fist / (1 + (p.fist - 1) * .45); m2.makeScale(g, 1, g); put(ID.handR, out.multiplyMatrices(H, m2)); } else put(i ? ID.handR : ID.handL, H); m2.makeTranslation(0, -.135, .01); H.multiply(m2);
    }
    for (const [i, d, f, u, k] of [[0, 1, p.Lf, p.Lo, p.Lk], [1, -1, p.Rf, p.Ro, p.Rk]]) { joint(out, hip, d * .066, 0, 0, -f, 0, d * u, 'XZY'); put(i ? ID.thighR : ID.thighL, out); joint(m2, out, 0, -LEG, 0, k, 0, 0); put(i ? ID.shinR : ID.shinL, m2); put(i ? ID.shoeR : ID.shoeL, m2); }
    if (a.tray) { if (s.on) { m2.makeScale(1 / size, 1 / size, 1 / size).setPosition(0, .53 / size, .43 / size); out.multiplyMatrices(root, m2); } else joint(out, hip, 0, .16, .25, 0, 0, 0); this.put(ID.tray, out); this.put(ID.meal, out, lin(MEAL[a.tray] || '#d9772b')); }
    for (const t of s.tools) {
      if (t === ID.mop) joint(out, root, s.mop * .2, 0, .36 + abs(s.mop) * -.04, -.32, s.mop * .3, -s.mop * .18);
      else if (t === ID.plate) joint(out, hands[0], -.02, -.05, .03, .9, 0, 0);
      else if (t === ID.plane) joint(out, hands[1], 0, -.02, .04, -PI / 2 + .3, 0, 0, 'YXZ', 1.9);
      else if (t === ID.pointer) joint(out, hands[1], 0, 0, 0, 1.15, 0, 0);
      else out.copy(hands[1]);
      this.put(t, out);
    }
    // a thrown plane flies on by itself, whatever its owner does next
    if (s.launch) { s.launch = false; s.flight = { t: time, from: root.clone() }; }
    if (s.flight) { const f = time - s.flight.t; if (f > 2.4) s.flight = null; else { joint(out, s.flight.from, sin(f * 2) * .35, .95 + sin(f * 1.7) * .95 - f * f * .15, .3 + f * 1.8, -.5 + f * .55, sin(f * 2 + 1.2) * .5, sin(f * 5) * .35, 'YXZ', 2.4); this.put(ID.plane, out); } }
  }
}
export const height = a => (a.size || .85) * (a.look?.hat ? 1.12 : 1) * (a.anim === 'swing' || onSeat(a) ? .8 : 1);
