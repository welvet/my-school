// All people in a few draw calls. A texture holds one matrix and one colour for each part of each person. Parts are sorted
// into groups (body, one per hair, clothes, tools): a person is only drawn in the groups they use. Aim: a child 1300 triangles,
// a grown-up 1700, half of that seen from afar. A part of a group that this person does not use gets a zero matrix and vanishes.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, pillow, without, soften, contactShadows } from './kit.js';
import { C, calm, SKIN } from './palette.js';
import { person } from './face.js';
import { dress, GUEST, HATS, HOLD, parts as wardrobe, SETS, SHARED } from './wardrobe.js'; import { feastPoses } from './feast-poses.js';
export { SHOW } from './wardrobe.js';
import { bikeFrame, bikeRest, strollerTop, strollerRest, wheel, R as WHEEL } from './town.js';

const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor, max = Math.max, min = Math.min, SS = [-1, 1];
// Children: big head, short legs. Grown-ups: longer legs and body, a smaller head. hip: height of the hips, leg: thigh, tx ty: body, head: size of the head, arm: length
const BUILD = { kid: { hip: .335, leg: .15, tx: 1, ty: 1, head: 1, arm: 1 }, big: { hip: .53, leg: .25, tx: 1.1, ty: 1.14, head: .8, arm: 1.12 } };
let HIP = .335, LEG = .15; // of the person being posed now
const ARM = .145, W = '#ffffff', clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const tint = (r, g = r, b = r) => new THREE.Color(r, g, b); // darker or warmer than the colour the person gives this part

/* ---------- body parts, each around its own joint ---------- */
// The head is a rounded box. HY: its middle above the neck
const HW = .4, HH = .37, HD = .36, HP = 2.6, HY = .18;
const surf = (x, y) => max(.02, 1 - abs(x / HW * 2) ** HP - abs(y / HH * 2) ** HP) ** (1 / HP) * HD / 2; // where the face is at x, y (from the middle)
// Something flat laid on the face like a sticker. It bends with the skin, so it shows from every side
function stick(k, g, color, x, y, lift = .004, o = {}) {
  g.scale(...(o.s || [1, 1]), 1); if (o.rz) g.rotateZ(o.rz); const P = g.attributes.position, N = g.attributes.normal, n = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) + x, v = P.getY(i) + y, z = surf(u, v), e = .004; n.set((surf(u - e, v) - surf(u + e, v)) / e / 2, (surf(u, v - e) - surf(u, v + e)) / e / 2, 1).normalize(); P.setXYZ(i, u + n.x * lift, v + n.y * lift, z + n.z * lift); N.setXYZ(i, n.x, n.y, n.z); }
  k.add(g, color);
}
const oval = (k, rx, ry, x, y, color, lift, o = {}) => stick(k, new THREE.CircleGeometry(1, o.n || 10), color, x, y, lift, { ...o, s: [rx, ry] });
const bow = (k, r, th, x, y, color, from, len, o = {}) => stick(k, new THREE.RingGeometry(r - th, r + th, o.n || 7, 1, from, len), color, x, y, o.lift ?? .005, o);
// Hair, hats: one fat shell around the head. edge(x, z): how far down it comes, -1..1. At its edge it dives under the skin
const line = (front, side = -.12, back = -.62) => (x, z) => { const f = typeof front === 'function' ? front(x) : front; return z > .25 ? f : z > -.35 ? side + (f - side) * clamp((z + .05) / .3) : back + (side - back) * clamp((z + .75) / .4); };
// hem: a hat, its edge stands off the hair. Its rows follow the hairline, so the edge is smooth with few triangles. from -1: grows up from the chin, that is a beard
function shell(k, edge, { fat = 1.1, sx = 20, sy = 5, bump, color = W, dome = 0, from = 1, hem } = {}) {
  sx = few(sx, 9); sy = few(sy, 3);
  const pos = [0, from * HH / 2 * fat * (1 + dome), 0], idx = [], on = (a, f) => { const x = sin(a) * sin(f), y = cos(f) * from, z = cos(a) * sin(f), q = 1 / (abs(x) ** HP + abs(y) ** HP + abs(z) ** HP) ** (1 / HP); return [x * q, y * q, z * q]; };
  for (let j = 1; j <= sy + 1; j++) for (let i = 0; i < sx; i++) { const a = i / sx * TAU; let lo = 0, hi = PI; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2, [x, y, z] = on(a, m); (y - edge(x, z)) * from > 0 ? lo = m : hi = m; }
    const last = j > sy, [x, y, z] = on(a, last && !hem ? min(lo + .1, PI) : lo * j / sy), q = last ? hem ? 1.08 : .95 : (j === sy && !hem ? 1 + (fat - 1) * .75 : fat) + (bump ? bump(x, y, z) : 0); pos.push(x * q * HW / 2, y * q * HH / 2 * (1 + dome * max(0, y)), z * q * HD / 2);
    const n = (i + 1) % sx, up = 1 + (j - 2) * sx, me = 1 + (j - 1) * sx; if (j === 1) idx.push(0, me + i, me + n); else idx.push(up + i, me + i, me + n, up + i, me + n, up + n); }
  if (from < 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); k.add(g, color, 0, HY, 0);
}
// A quiet line in the hair: a parting, a lock. Points are [x, z] seen from above, -1..1. It lies on the shell and ends in points at both sides
function lock(k, fat, pts, w = .012) {
  if (FAR) return; const n = 8, pos = [], idx = [], N = new THREE.Vector3(), path = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x * HW / 2, max(0, 1 - abs(x) ** HP - abs(z) ** HP) ** (1 / HP) * HH / 2, z * HD / 2)));
  for (let i = 0; i <= n; i++) { const v = path.getPoint(i / n), d = path.getTangent(i / n), h = fat * (abs(v.x / HW * 2) ** HP + abs(v.y / HH * 2) ** HP + abs(v.z / HD * 2) ** HP) ** (-1 / HP); N.set(v.x / HW ** 2, v.y / HH ** 2, v.z / HD ** 2).normalize(); d.cross(N).normalize().multiplyScalar(w * sin(i / n * PI) ** .5); v.multiplyScalar(h).addScaledVector(N, .003); pos.push(v.x + d.x, v.y + d.y, v.z + d.z, v.x - d.x, v.y - d.y, v.z - d.z); if (i) { const b = i * 2; idx.push(b - 2, b, b - 1, b - 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); k.add(g, tint(.76), 0, HY, 0);
}
// Turned piece: points are [radius, y] from top to bottom
let FAR = false, TS = 12; // FAR: building the simple figures for the distant view. TS: sides of the body; what lies on it has the same, or the body would stick through
const few = (n, least) => FAR ? max(least, Math.round(n * .62)) : n;
const limb = (k, pts, seg, color = W, o = {}) => k.add(new THREE.LatheGeometry(pts.slice().reverse().map(p => new THREE.Vector2(...p)), seg === TS ? seg : few(seg, 5)), color, o.x || 0, o.y || 0, o.z || 0, o);
const pill = (k, w, h, d, x, y, z, color = W, o = {}) => k.add(o.cut ? without(pillow(w, h, d, o.p || 2.6, few(o.sx || 8, 4), few(o.sy || 5, 3)), o.cut) : pillow(w, h, d, o.p || 2.6, few(o.sx || 8, 4), few(o.sy || 5, 3)), color, x, y, z, o);
const flat = (k, w, h, d, x, y, z, color = W, o = {}) => k.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, o);
// The body is a pear. trunk(y): its radius; from front to back it is .8 of that
const TRUNK = [[.05, .34], [.1, .315], [.122, .25], [.142, .14], [.15, .05], [.146, -.02], [.11, -.055]], DEEP = .82;
const trunk = y => { for (let i = 1; i < TRUNK.length; i++) if (y >= TRUNK[i][1]) { const [a, p] = TRUNK[i - 1], [b, q] = TRUNK[i]; return a + (b - a) * clamp((p - y) / (p - q)); } return .11; };
const around = (k, hi, lo, fat, color = W, part = 12, wide = 0) => k.add(new THREE.LatheGeometry([lo, ...TRUNK.map(t => t[1]).filter(y => y > lo + .01 && y < hi - .01).reverse(), hi].map(y => new THREE.Vector2(trunk(y) + fat + (FAR ? .005 : 0) + wide * clamp(-y * 5 + .4), y)), Math.ceil(part * TS / 12), part < 12 ? -part / 12 * PI : 0, part / 12 * TAU), color, 0, 0, 0, { s: [1, 1, DEEP] }); // part: how many twelfths of the way round
const front = (y, x = 0) => sqrtZ(trunk(y) + .004, x), sqrtZ = (r, x) => Math.sqrt(max(0, r * r - x * x)) * DEEP;
// A ring around the neck or head: without its inside, which nobody sees
const outer = g => { const R = g.parameters.radius, r = g.parameters.tube; return without(g, (x, y) => Math.hypot(x, y) < R - r * .2); };
const PARTS = {
  torso(k) { limb(k, TRUNK.slice(1, -1), TS, W, { s: [1, 1, DEEP] }); },
  pelvis(k) { pill(k, .285, .13, .235, 0, -.02, 0, W, { sx: 8, sy: 4, cut: (x, y) => y > .02 }); },
  armL: sleeve, armR: sleeve, foreL: fore, foreR: fore, handL: hand, handR: hand,
  thighL: thigh, thighR: thigh, shinL: shin, shinR: shin, shoeL: shoe, shoeR: shoe,
  head(k) {
    k.add(without(pillow(HW, HH, HD, HP, few(18, 12), few(11, 7)), (x, y, z) => y > HH * .4 || z < -HD * .08 && y > HH * .02 || y < -HH * .42 && z < HD * .2), W, 0, HY, 0);
    for (const s of SS) { pill(k, .05, .085, .07, s * HW * .5, HY - .03, -.01, tint(1, .93, .9), { sx: 5, sy: 4, cut: x => x * s < -.004 }); k.at(0, HY, 0, 0, () => oval(k, .036, .024, s * .12, -.058, tint(1, .7, .64), .003, { n: 8 })); } pill(k, .046, .036, .03, 0, HY - .036, .186, tint(.96, .82, .78), { sx: 6, sy: 4, cut: (x, y, z) => z < -.002 }); },
  eyes(k) { k.at(0, 0, 0, 0, () => { for (const s of SS) { oval(k, .026, .041, s * .077, 0, C.rubber, .004, { n: 11 }); oval(k, .0095, .0115, s * .077 + .009, .017, W, .007, { n: 6 }); } }); },
  shut(k) { for (const s of SS) bow(k, .03, .0075, s * .077, .01, C.rubber, PI * 1.08, PI * .84); },
  glad(k) { for (const s of SS) bow(k, .031, .0085, s * .077, -.018, C.rubber, PI * .06, PI * .88); },
  browL: brow, browR: brow,
  smile(k) { bow(k, .05, .0105, 0, -.05, C.faluDark, PI * 1.14, PI * .72, { n: 8 }); },
  grin(k) { stick(k, new THREE.CircleGeometry(.056, 10, PI, PI), C.faluDark, 0, -.062, .005, { s: [1, 1.15] }); stick(k, new THREE.CircleGeometry(.028, 7), tint(.75, .16, .14), 0, -.106, .007, { s: [1, .5] }); stick(k, new THREE.PlaneGeometry(.09, .013, 3), C.white, 0, -.069, .008); },
  sad(k) { bow(k, .036, .0105, 0, -.114, C.faluDark, PI * .14, PI * .72); },
  laugh(k) { stick(k, new THREE.CircleGeometry(.056, 9, PI, PI), C.faluDark, 0, .022, .005, { s: [1, 1.25] }); stick(k, new THREE.CircleGeometry(.03, 7), tint(.75, .16, .14), 0, -.03, .008, { s: [1, .55] }); stick(k, new THREE.PlaneGeometry(.085, .017, 3), C.white, 0, .012, .008); },
  oh(k) { oval(k, .027, .034, 0, 0, C.faluDark, .005, { n: 9 }); },
  /* hair */
  quiff(k) { shell(k, line(x => .5 + x * .16)); pill(k, .27, .12, .17, .035, HY + .185, .085, W, { rz: -.22, rx: .2, sx: 11, sy: 6, cut: (x, y) => y < -.02 }); lock(k, 1.1, [[-.5, .3], [-.42, -.3], [.05, -.66]]); },
  crew(k) { shell(k, line(.52, .02, -.5), { fat: 1.075 }); pill(k, .1, .055, .11, .02, HY + .197, -.02, W, { rz: .5, sx: 9, sy: 5 }); lock(k, 1.075, [[.5, .55], [.5, -.1], [.15, -.55]]); }, crop(k) { shell(k, line(.52, .02, -.5), { fat: 1.075, sx: 16, sy: 3 }); },
  bowl(k) { shell(k, line(x => .34 + x * x * .05, -.22, -.66), { fat: 1.13 }); limb(k, [[0, .075], [.017, .045], [.036, 0]], 7, W, { x: .015, y: HY + .2, z: -.045, rx: -.5, rz: -.45 }); lock(k, 1.13, [[-.4, .62], [-.42, .05], [-.05, -.2]]); },
  side(k) { shell(k, line(x => .66 - .3 * clamp((.4 - x) * .8), -.05, -.6)); pill(k, .3, .09, .2, -.035, HY + .18, .05, W, { rz: .16, sx: 11, sy: 6, cut: (x, y) => y < -.015 }); lock(k, 1.1, [[.56, .6], [.55, 0], [.3, -.6]], .014); },
  long(k) { shell(k, line(x => .5 - .22 * clamp(-x), -.7, -.95), { fat: 1.11 }); pill(k, .43, .4, .15, 0, .1, -.13, W, { p: 3, sx: 12, sy: 7, cut: (x, y, z) => z > .01 && y > -.12 }); lock(k, 1.11, [[.3, .78], [.26, .1], [.05, -.62]], .014); },
  bob(k) { shell(k, line(.36, -.9, -.96), { fat: 1.16, sx: 20, sy: 6 }); lock(k, 1.16, [[-.3, .78], [-.26, .1], [-.05, -.62]], .014); },
  parted(k) { shell(k, line(x => .74 - abs(x - .1) * .62, -.18, -.66)); lock(k, 1.1, [[.1, .85], [.09, .2], [.03, -.72]], .014); },
  curls(k) { shell(k, line(.5, -.1, -.62), { fat: 1.1, sx: 16, sy: 4 }); for (const [x, y, z, r] of [[0, .9, .62, .1], [-.62, .74, .5, .095], [.62, .74, .5, .095], [-.36, 1.1, -.05, .105], [.4, 1.08, -.1, .105], [-.95, .3, -.05, .09], [.95, .3, -.05, .09], [-.72, .55, -.6, .1], [.72, .55, -.6, .1], [0, .78, -.75, .11], [0, .1, -1.02, .095]]) pill(k, r * 2, r * 1.8, r * 2, x * HW / 2, HY + y * HH / 2, z * HD / 2, W, { p: 2, sx: 8, sy: 5, cut: (a, b, c) => a * x * HW + b * y * HH + c * z * HD < -.012 }); },
  tail(k) { limb(k, [[0, .03], [.052, -.005], [.07, -.07], [.056, -.17], [0, -.26]], 8); },
  pigs(k) { for (const s of SS) k.at(s * .235, HY + .03, -.05, 0, () => limb(k, [[0, .05], [.055, .01], [.066, -.05], [.045, -.12], [0, -.165]], 8, W, { rz: s * .32 })); },
  buns(k) { for (const s of SS) k.ball(.08, s * .135, HY + .2, -.04, W, { seg: 7 }); }, bun(k) { k.ball(.088, 0, HY + .17, -.16, W, { seg: 8 }); },
  tie(k) { k.ball(.045, 0, .02, 0, W, { seg: 7 }); }, ties(k) { for (const s of SS) k.ball(.04, s * .213, HY + .085, -.05, W, { seg: 7 }); },
  band(k) { const g = new THREE.TorusGeometry(1, .16, 4, few(16, 12), PI * 1.02), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), l = Math.hypot(x, y), a = x / l, b = y / l, q = 1 / (abs(a) ** HP + abs(b) ** HP) ** (1 / HP), r = 1.185 + (l - 1) * .3; P.setXYZ(i, a * q * r * HW / 2, b * q * r * HH / 2, P.getZ(i) * .2); } g.computeVertexNormals(); k.add(g, W, 0, HY, .035, { rx: -.12 }); },
  beard(k) { shell(k, (x, z) => z > -.1 ? min(.02, -.74 + .95 * abs(x) ** 1.8) : -.9, { from: -1, sy: 4, fat: 1.11 }); },
  moustache(k) { for (const s of SS) pill(k, .085, .036, .04, s * .037, HY - .058, .186, tint(.86), { rz: -s * .24, sx: 7, sy: 4 }); },
  /* clothes. What lies on the body is a little fatter than the body */
  skirt(k) { limb(k, [[.13, .045], [.16, 0], [.215, -.115], [.2, -.135]], 12, W, { s: [1, 1, .86] }); },
  stripe(k) { around(k, .235, .185, .005); around(k, .135, .085, .005); },
  star(k) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? .026 : .055; p.push(new THREE.Vector2(sin(a) * r, cos(a) * r)); } k.add(new THREE.ShapeGeometry(new THREE.Shape(p)), W, 0, .175, front(.175) + .008, { rx: -.1 }); },
  bib(k) { around(k, .2, -.02, .007, W, 4); around(k, .06, -.045, .007); for (const s of SS) { flat(k, .034, .17, .014, s * .066, .255, front(.25, .05) - .005, W, { rx: -.24, rz: s * .1 }); flat(k, .034, .2, .014, s * .066, .24, -front(.2, .05) + .004, W, { rx: .14 }); k.ball(.016, s * .066, .187, front(.187, .066) + .012, C.yellow, { seg: 4 }); } },
  badge(k) { for (const s of SS) flat(k, .014, .15, .004, s * .026, .25, front(.25) - .002, C.flagBlue, { rz: -s * .3, rx: -.24 }); flat(k, .066, .08, .008, 0, .15, front(.15) + .008, C.white, { rx: -.1 }); flat(k, .036, .03, .004, 0, .16, front(.15) + .014, C.metalDark, { rx: -.1 }); },
  apron(k) { around(k, .22, -.155, .01, W, 6, .07); around(k, .085, .045, .013, tint(.86)); flat(k, .1, .06, .012, 0, -.05, .17, tint(.86), { rx: -.2 }); for (const s of SS) flat(k, .026, .13, .012, s * .07, .275, front(.27, .05) - .005, W, { rx: -.3, rz: s * .12 }); },
  hat(k) { shell(k, line(.68, .56, .42), { fat: 1.21, sx: 12, sy: 3, hem: 1 }); const g = pillow(.47, .27, .44, 2.2, few(15, 10), few(6, 4)), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = 1 + .1 * cos(Math.atan2(z, x) * 5) * clamp(Math.hypot(x, z) * 8); P.setXYZ(i, x * q, y, z * q); } g.computeVertexNormals(); k.add(g, W, 0, HY + .27, -.03); },
  kerchief(k) { shell(k, line(.52, .06, -.4), { fat: 1.22, sx: 14, sy: 4, hem: 1 }); for (const s of SS) pill(k, .1, .05, .05, s * .045, HY - .04, -.225, tint(.88), { rz: s * .7, sx: 6, sy: 4 }); for (const [x, y] of [[-.11, .118], [0, .134], [.11, .118], [-.055, .155], [.055, .155]]) k.add(new THREE.CircleGeometry(.017, 6), C.white, x, HY + y + .042, HD * .5 * (y > .15 ? .81 : 1.04) + .014, { rx: y > .15 ? -1 : -.55, ry: x * 1.5 }); },
  // the caretaker: a cap with its peak turned up, so that the face is free; rolled sleeves, a belt full of tools, a thumb for "done!"
  cap(k) { shell(k, line(.5, .16, -.2), { fat: 1.21, dome: .12, sx: 14, sy: 3, hem: 1, color: C.orange }); pill(k, .35, .05, .19, 0, HY + .165, .205, C.flagBlue, { p: 2.4, rx: -1.05, sx: 10, sy: 4, cut: (x, y, z) => z < -.05 }); k.ball(.026, 0, HY + .25, 0, C.flagBlue, { seg: 5 }); },
  belt(k) { around(k, .045, -.035, .022, C.woodDark); flat(k, .06, .05, .014, 0, .005, front(.005) + .026, C.yellow); for (const s of SS) pill(k, .075, .125, .13, s * .185, -.02, .02, C.wood, { p: 3, sx: 7, sy: 4, cut: x => x * s < .005 }); k.bar([.195, .02, .045], [.215, .13, .045], .017, C.red, { own: 1, seg: 5, open: 1 }); k.bar([-.195, .02, .04], [-.21, .11, .04], .014, C.metal, { own: 1, seg: 4, open: 1 }); k.ball(.03, -.213, .125, .04, C.metal, { seg: 5 }); flat(k, .09, .06, .012, 0, .115, front(.115) + .012, C.blue, { rx: -.05 }); },
  rollL: roll, rollR: roll, thumb(k) { pill(k, .05, .1, .055, 0, .06, 0, W, { p: 2.2, sx: 5, sy: 4 }); },
  glasses(k) { for (const s of SS) { k.at(0, HY, 0, 0, () => bow(k, .054, .008, s * .077, 0, W, 0, TAU, { n: 12, lift: .013 })); flat(k, .012, .014, .07, s * .19, HY, .105); } k.at(0, HY, 0, 0, () => stick(k, new THREE.PlaneGeometry(.05, .014, 2), W, 0, .004, .014)); },
  bag(k) { pill(k, .27, .3, .17, 0, .16, -.185, W, { p: 3.4, sx: 10, sy: 6 }); pill(k, .2, .13, .07, 0, .105, -.265, tint(.8), { p: 3.4, sx: 8, sy: 5 }); for (const s of SS) flat(k, .038, .25, .012, s * .092, .205, front(.2, .092) + .002, tint(.72), { rx: -.16, rz: s * .2 }); },
  /* grown-ups in their coats, the head teacher's suit, bicycle and stroller */
  coat(k) { limb(k, [[.12, .1], [.162, .05], [.215, -.16], [.2, -.185]], 12, W, { s: [1, 1, .86] }); },
  front(k) { flat(k, .018, .28, .012, 0, .14, front(.1) + .004, tint(.7), { rx: -.1 }); for (const y of [.07, .155, .235]) k.ball(.02, .042, y, front(y, .042) + .004, tint(.45), { seg: 5 }); },
  scarf(k) { k.add(outer(new THREE.TorusGeometry(.105, .043, 5, few(12, 8))), W, 0, .325, .005, { rx: PI / 2 + .1 }); pill(k, .08, .2, .05, .055, .235, front(.24, .05) + .02, tint(.86), { rz: .12, rx: -.2, sx: 7, sy: 5 }); },
  beanie(k) { shell(k, line(.6, .36, .1), { fat: 1.17, dome: .3, sx: 14, hem: 1 }); },
  cuff(k) { k.add(outer(new THREE.TorusGeometry(1, .15, 6, few(14, 9))), W, 0, HY + .1, -.006, { rx: PI / 2 - .09, s: [.219, .2, .29] }); }, pom(k) { k.ball(.078, 0, HY + .325, -.02, W, { seg: 7 }); },
  helmet(k) { shell(k, line(.38, .1, -.2), { fat: 1.24, dome: .04, sx: 14, sy: 4, hem: 1 }); for (const s of [-1, 0, 1]) pill(k, .038, .04, .27, s * .085, HY + .236 - abs(s) * .009, -.01, tint(.78), { sx: 6, sy: 4 }); },
  suit(k) { const z = front(.25); k.add(new THREE.CircleGeometry(.1, 3), C.white, 0, .255, z + .003, { rz: -PI / 2, s: [1.05, .62, 1], rx: -.22 }); pill(k, .046, .15, .024, 0, .215, front(.215) + .008, C.red, { rx: -.16, sx: 6, sy: 5 }); for (const s of SS) flat(k, .034, .16, .014, s * .058, .24, front(.24, .05) + .004, tint(1.5), { rz: -s * .34, rx: -.2 }); },
  racket(k) { k.bar([0, 0, -.05], [0, 0, .16], .02, C.dark, { own: 1, seg: 6 }); k.ring(.105, .016, 0, 0, .26, C.red, { rx: PI / 2, seg: 5, n: 14, s: [.85, 1, 1] }); for (const q of [-.04, 0, .04]) { flat(k, .005, .005, .19, q, 0, .26, C.white); flat(k, .16, .005, .005, 0, 0, .26 + q, C.white); } },
  bike(k) { bikeFrame(k, W); }, bikeRest(k) { bikeRest(k); }, wheelF(k) { wheel(k, 0, 0, 0, WHEEL); }, wheelB(k) { wheel(k, 0, 0, 0, WHEEL); }, pram(k) { strollerTop(k, W); }, pramRest(k) { strollerRest(k); },
  /* tools: held in the fist, sticking out along +z of the hand */
  pencil(k) { k.bar([0, .05, -.03], [0, -.065, .1], .016, C.yellow, { own: 1, seg: 6 }); k.ball(.018, 0, .055, -.036, C.red, { seg: 5 }); }, chalk(k) { k.bar([0, 0, 0], [0, 0, .1], .015, C.white, { own: 1, seg: 6 }); },
  spoon(k) { k.bar([0, 0, -.02], [0, 0, .11], .011, C.metal, { own: 1, seg: 5 }); pill(k, .05, .025, .07, 0, 0, .13, C.metal, { sx: 6, sy: 4 }); },
  brush(k) { k.bar([0, 0, -.04], [0, 0, .13], .016, C.woodDark, { own: 1, seg: 6 }); pill(k, .046, .046, .08, 0, 0, .16, C.red, { sx: 6, sy: 4 }); },
  bread(k) { pill(k, .12, .035, .105, 0, .03, .04, C.woodLight, { p: 3 }); pill(k, .132, .026, .115, 0, .006, .04, C.leafLight, { p: 3 }); pill(k, .12, .035, .105, 0, -.018, .04, C.woodLight, { p: 3 }); },
  tray(k) { k.pad(.38, .026, .27, 0, -.002, 0, C.teal, { R: .06, r: .01, n: 2 }); k.cyl(.108, .075, .022, -.045, .02, 0, C.white, { seg: 14 }); k.bar([.13, .012, -.06], [.13, .1, -.06], .034, C.glass, { own: 1, seg: 8 }); },
  /* the meals: one big shape each, to be read from high above */
  soup(k) { k.cyl(.1, .066, .06, -.045, .045, 0, C.white, { seg: 14 }); disc(k, .084, .077, C.orange); for (const [x, z, c] of [[-.08, .02, C.green], [-.02, .035, C.yellow], [-.035, -.04, C.green]]) k.ball(.018, x, .078, z, c, { seg: 6, s: [1, .5, 1] }); for (const s of SS) k.ball(.024, -.045 + s * .11, .062, 0, C.white, { seg: 6 }); },
  pasta(k) { pill(k, .16, .05, .15, -.045, .042, 0, C.cream, { sx: 10, sy: 4 }); for (const [x, y, z] of [[-.09, .07, .015], [-.02, .072, .03], [-.045, .075, -.04]]) k.ball(.037, x, y, z, C.woodDark, { seg: 8 }); pill(k, .05, .03, .04, .022, .045, -.03, C.red, { sx: 6, sy: 4 }); },
  fish(k) { pill(k, .15, .055, .08, -.06, .055, .012, C.roofRed, { p: 2, sx: 10, sy: 5, ry: .35 }); k.add(new THREE.CylinderGeometry(.055, .055, .022, 3), C.roofRed, .032, .052, -.022, { ry: PI / 6 + .35, s: [1, 1, 1] }); k.ball(.012, -.108, .078, .022, C.dark, { seg: 5 }); k.ball(.026, -.05, .042, .073, C.yellow, { seg: 7 }); for (const x of [-.09, -.055, -.02]) k.ball(.02, x, .042, -.062, C.green, { seg: 6 }); },
  pancake(k) { for (const [x, z, y] of [[0, .006, 0], [.008, -.006, 1], [-.004, .004, 2]]) k.cyl(.084, .084, .023, -.045 + x, .043 + y * .025, z, y % 2 ? C.sand : C.wood, { seg: 12 }); pill(k, .085, .022, .075, -.05, .107, .004, C.red, { sx: 8, sy: 4 }); k.ball(.027, -.035, .122, -.008, C.white, { seg: 7 }); },
  pizza(k) { for (const s of SS) k.add(new THREE.CylinderGeometry(.088, .088, .014, 12, 1, false, -PI / 2, PI), C.yellow, -.045, .032, s * .026, { rx: -PI / 2 + s * .22 }); for (const [x, y, c] of [[-.105, .065, C.green], [-.075, .1, C.leafLight], [-.045, .11, C.red], [-.012, .1, C.green], [.018, .066, C.red]]) k.ball(.027, x, y, 0, c, { seg: 6 }); },
  ball(k) { k.ball(.125, 0, 0, 0, C.orange, { seg: 12 }); for (const o of [{ rx: PI / 2 }, { ry: PI / 2 }, { ry: PI / 4 }]) k.ring(.122, .008, 0, 0, 0, C.rubber, { thin: 1, seg: 4, n: FAR ? 10 : 16, ...o }); },
  plane(k) { for (const s of SS) { const p = [new THREE.Vector3(0, 0, .15), new THREE.Vector3(s * .1, .025, -.09), new THREE.Vector3(0, 0, -.09)]; for (const q of [p, [p[0], p[2], p[1]]]) { const g = new THREE.BufferGeometry().setFromPoints(q); g.setIndex([0, 1, 2]); g.computeVertexNormals(); k.add(g, q === p ? C.white : C.porcelain); } } flat(k, .012, .045, .2, 0, -.02, -.01, C.sky); },
  ladle(k) { k.bar([0, 0, -.05], [0, 0, .25], .02, C.woodDark, { own: 1, seg: 6 }); pill(k, .11, .06, .13, 0, -.01, .28, C.wood, { sx: 8, sy: 5 }); },
  hammer(k) { k.bar([0, 0, -.05], [0, 0, .19], .02, C.woodLight, { own: 1, seg: 6 }); pill(k, .07, .16, .075, 0, 0, .2, C.metalDark, { p: 4, sx: 8, sy: 6 }); },
  spanner(k) { k.bar([0, 0, -.06], [0, 0, .19], .021, C.metal, { own: 1, seg: 6 }); pill(k, .085, .04, .07, 0, 0, .2, C.metal, { p: 3, sx: 8, sy: 4 }); for (const s of SS) pill(k, .036, .042, .085, s * .034, 0, .25, C.metal, { p: 3, sx: 6, sy: 4, ry: -s * .15 }); },
  toolbox(k) { pill(k, .19, .17, .37, 0, -.165, 0, C.red, { p: 5, sx: 12, sy: 6 }); pill(k, .2, .075, .385, 0, -.075, 0, C.faluDark, { p: 4, sx: 12, sy: 5 }); for (const z of SS) { k.bar([0, -.05, z * .09], [0, .005, z * .075], .02, C.dark, { own: 1, seg: 6 }); for (const x of SS) pill(k, .02, .06, .05, x * .098, -.105, z * .1, C.yellow, { p: 4, sx: 6, sy: 4 }); } k.bar([0, .005, -.09], [0, .005, .09], .026, C.dark, { own: 1, seg: 7 }); },
  pointer(k) { k.bar([0, 0, -.06], [0, 0, .42], .014, C.woodDark, { own: 1, seg: 6 }); k.ball(.028, 0, 0, .43, C.red, { seg: 7 }); },
  spade(k) { k.bar([0, 0, -.04], [0, 0, .13], .019, C.yellow, { own: 1, seg: 6 }); pill(k, .1, .03, .14, 0, 0, .19, C.red, { p: 3.4 }); pill(k, .08, .06, .09, 0, .025, .19, C.sand, { sx: 6, sy: 4 }); },
  sponge(k) { pill(k, .12, .06, .085, 0, -.045, .02, C.yellow, { p: 4 }); for (const [x, y, z] of [[.05, -.07, .04], [-.035, -.075, .035], [.01, -.02, .06]]) k.ball(.026, x, y, z, C.porcelain, { seg: 6 }); },
  /* tools: placed against the body */
  plate(k) { k.cyl(.12, .085, .025, 0, 0, 0, C.white, { seg: 12, rx: PI / 2 }); },
  mop(k) { k.bar([0, .04, 0], [0, .92, 0], .022, C.yellow, { own: 1, seg: 7 }); pill(k, .3, .07, .12, 0, .06, 0, C.blue, { p: 4 }); for (const x of [-.12, -.04, .04, .12]) pill(k, .09, .05, .18, x, .025, .01, C.porcelain, { sx: 6, sy: 4 }); },
};
const disc = (k, r, y, c) => k.add(new THREE.CircleGeometry(r, 12), c, -.045, y, 0, { rx: -PI / 2 });
function sleeve(k) { limb(k, [[0, .055], [.043, .036], [.054, -.01], [.054, -.14], [0, -.145]], 7); }
function roll(k) { limb(k, [[.056, -.1], [.075, -.112], [.075, -.135], [.046, -.148]], 7); }
function fore(k) { limb(k, [[.03, .03], [.036, .0], [.034, -.12]], 7); }
function hand(k) { pill(k, .1, .115, .095, 0, -.15, .004, W, { p: 2.2, sx: 7, sy: 4 }); }
function thigh(k) { limb(k, [[0, .06], [.062, .02], [.064, -.2], [0, -.225]], 7); } // .2 long, stretched to the leg
function shin(k) { limb(k, [[0, .045], [.055, .012], [.054, -.18]], 7); } // .16 long
function shoe(k) { pill(k, .13, .108, .2, 0, .05, .034, W, { p: 2.6, sx: 8, sy: 5, cut: FAR && ((x, y) => y < -.03) }); } // near: with a sole, seen when somebody kneels or runs
function brow(k) { pill(k, .066, .021, .024, 0, 0, 0, tint(.72), { p: 2.2, sx: 6, sy: 4, cut: (x, y, z) => z < -.002 }); }
Object.assign(PARTS, wardrobe({ HW, HH, HD, HP, HY, shell, line, pill, flat, limb, around, front, few, stick, tint, outer, trunk }));
// ID: number of a part. SLOT: its place in the texture. Parts that one person never has at the same time share a place (they must be in different groups)
const NAMES = Object.keys(PARTS), ID = Object.fromEntries(NAMES.map((n, i) => [n, i])), SLOT = []; let NB = 0;
for (const n of NAMES) { const mates = [...SHARED, ['soup', 'pasta', 'fish', 'pancake', 'pizza']].find(l => l.includes(n)), first = mates?.map(m => SLOT[ID[m]]).find(x => x !== undefined); SLOT.push(first ?? NB++); }
const ROW = NB * 4;
// What is drawn together. The first group is everybody's body. flat: too small or too close to the body to need a shadow
const GROUPS = [
  { parts: 'torso pelvis armL armR foreL foreR handL handR thighL thighR shinL shinR shoeL shoeR head' }, { parts: 'eyes browL browR', flat: 1 }, { parts: 'shut glad', flat: 1 }, { parts: 'smile grin sad', flat: 1 }, { parts: 'laugh oh', flat: 1 },
  ...'quiff crew crop bowl side long bob curls'.split(' ').map(parts => ({ parts })), { parts: 'parted' }, { parts: 'tail tie' }, { parts: 'pigs ties' }, { parts: 'buns' }, { parts: 'bun' }, { parts: 'beard' }, { parts: 'moustache', flat: 1 }, { parts: 'band', flat: 1 },
  { parts: 'skirt' }, { parts: 'stripe star', flat: 1 }, { parts: 'bib', flat: 1 }, { parts: 'badge glasses', flat: 1 }, { parts: 'bag' }, { parts: 'apron' }, { parts: 'hat' }, { parts: 'kerchief' }, { parts: 'cap belt rollL rollR thumb' }, { parts: 'toolbox spanner' }, { parts: 'coat front' }, { parts: 'scarf' }, { parts: 'beanie cuff pom' }, { parts: 'helmet' }, { parts: 'suit', flat: 1 }, { parts: 'racket' },
  { parts: 'bike bikeRest wheelF wheelB' }, { parts: 'pram pramRest' }, { parts: 'pencil chalk spoon brush' }, { parts: 'bread plane' }, { parts: 'tray' }, { parts: 'soup' }, { parts: 'pasta' }, { parts: 'fish' }, { parts: 'pancake' }, { parts: 'pizza' }, { parts: 'ball' }, { parts: 'ladle hammer pointer spade' }, { parts: 'sponge plate mop' }, ...SETS,
].map(g => ({ ...g, parts: g.parts.split(' ') })), GROUP = NAMES.map(n => GROUPS.findIndex(g => g.parts.includes(n)));
function solid(g) { // triangles without area cost time and show nothing
  const p = g.attributes.position, A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), I = g.index.array, keep = [];
  for (let i = 0; i < I.length; i += 3) { A.fromBufferAttribute(p, I[i]); B.fromBufferAttribute(p, I[i + 1]).sub(A); D.fromBufferAttribute(p, I[i + 2]).sub(A); if (B.cross(D).lengthSq() > 1e-16) keep.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(keep); return g;
}
// Lies on the head or the body: what is wholly under the skin (or under the cap of hair) is left out
const inHead = top => (x, y, z) => { y -= HY; const q = (abs(x / HW * 2) ** HP + abs(y / HH * 2) ** HP + abs(z / HD * 2) ** HP) ** (1 / HP); return q < (top && y > HH * .33 ? 1.05 : .97); };
const inBody = (x, y, z) => y < .3 && y > -.02 && Math.hypot(x, z / DEEP) < trunk(y) - .004;
function bare(g, n) {
  const test = ONTOP.has(n) ? inHead(HAIRY.has(n)) : LAID.has(n) ? inBody : null; if (!test) return g; const p = g.attributes.position, I = g.index ? g.index.array : [...Array(p.count).keys()], keep = [], hid = i => test(p.getX(i), p.getY(i), p.getZ(i));
  for (let i = 0; i < I.length; i += 3) if (!(hid(I[i]) && hid(I[i + 1]) && hid(I[i + 2]))) keep.push(I[i], I[i + 1], I[i + 2]); g.setIndex(keep); return g;
}
const set_ = t => new Set(t.split(' ')), HAIRY = set_('quiff crew side'), ONTOP = set_('quiff crew crop bowl side long bob parted curls pigs buns bun ties moustache hat kerchief cap beanie cuff helmet sou peak sunhat starhat tomtehat nurse vetcap firehat beret bubble hood'), LAID = set_('bag front badge suit bib scarf stetho pens paw');
// Two sets of figures, near and far
const shared = []; const geometries = far => shared[+far] ??= (FAR = far, TS = far ? 8 : 12, GROUPS).map(G => solid(mergeVertices(mergeGeometries(G.parts.map(n => { const k = new Kit(); PARTS[n](k); const g = bare(k.build(0), n); g.setAttribute('bone', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(SLOT[ID[n]]), 1)); return g; })))));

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
const BLOWS = [[.5, 1], [1.15, 1], [1.8, 1], [3.2, .6], [3.52, .6]]; // [second, strength]
// Everybody gets the legs first (seat or floor), then the pose of the upper body. on: sits on a seat now. w: worker
const A = {
  idle(p, t, a, q, s) { p.tr = sin(t * .7 + q) * .04; if (!s.on) p.roll = p.tr * -.5; p.hy = sin(t * .5 + q * 3) * .55 * now_(t, 7, 4, q); p.hr = sin(t * .9 + q) * .06; p.tp = sin(t * 1.8 + q) * .015; const f = now_(t, 11, 2.2, q); p.lf += f * 2.5; p.le += f * 1.5; p.lt += f * .3; },
  walk(p, t, a, q, s) { const w = s.stride, k = sin(w); const g = .26 / HIP; p.Lf = k * g; p.Rf = -k * g; p.Lk = max(0, -cos(w)) * .95; p.Rk = max(0, cos(w)) * .95; p.lift = abs(cos(w)) * .028 - .012; p.lf = -k * .55; p.rf = k * .55; p.le = p.re = .4; p.ty = k * .1; p.tr = sin(w) * .035; p.hy = -k * .06 + sin(t * .8 + q) * .15; p.hr = -p.tr; p.tp = .05; },
  run(p, t, a, q, s) { const w = s.stride, k = sin(w); p.Lf = .25 + k * 1; p.Rf = .25 - k * 1; p.Lk = .3 + max(0, -cos(w)) * 1.5; p.Rk = .3 + max(0, cos(w)) * 1.5; p.lift = abs(sin(w)) * .09 - .02; p.pitch = .16; p.lf = -k * 1.1; p.rf = k * 1.1; p.le = p.re = 1.45; p.lo = p.ro = .22; p.ty = k * .2; p.hp = -.28; p.open = .7; },
  sit(p, t, a, q, s) { if (!s.on) onGround(p, a.size); p.lf = p.rf = .55; p.le = p.re = .95; p.lt = p.rt = .25; p.hy = sin(t * .6 + q * 2) * .5; p.hr = sin(t * .43 + q) * .12; p.tr = sin(t * .5 + q) * .05; },
  write(p, t, a, q, s) {
    if (!s.on) { p.rf = 2.05 + sin(t * 1.9 + q) * .14; p.re = .35 + sin(t * 9) * .05; p.rt = -.05 + sin(t * 1.3 + q) * .3; p.hp = -.3; p.hy = -.12; p.lf = -.15; p.lo = .5; p.le = 1.4; p.Lk = .08; s.tool('chalk'); return; }
    p.tp = .24; p.hp = .22; p.rf = 1.28 + sin(t * 9) * .035; p.re = .78; p.rt = .42 + sin(t * 2.3 + q) * .16; p.lf = 1.22; p.le = 1; p.lt = .62; p.hy = .1; p.hr = .14; const think = now_(t, 9, 2.4, q); p.hp -= think * .65; p.hr += think * .25; p.tp -= think * .14; p.rf += think * 1.0; p.re += think * 1.05; p.rt -= think * .1; s.tool('pencil'); },
  raise(p, t, a, q, s) { const b = abs(sin(t * 7 + q)); if (s.on) { p.lift += .26 + b * .2; p.Lf = p.Rf = .35 - b * .3; p.Lk = p.Rk = .6 - b * .5; } else { p.lift += b * .1; p.Lk = p.Rk = (1 - b) * .2; } p.rf = 3.12; p.ro = .2 + sin(t * 14 + q) * .13; p.re = 0; p.long = .8 + b * .5; p.fist = 2; p.lf = .9; p.le = .8; p.lt = .3; p.tr = .1; p.hp = -.35; p.hr = .16; p.open = .85; },
  nap(p, t, a, q, s) { const br = sin(t * 1.6 + q), j = now_(t, 8, .5, q); p.eye = 0; p.open = .25 + br * .2; if (!s.on) { onGround(p, a.size); p.tp = .35 + br * .04 - j * .3; p.hp = .5; p.hr = .3; p.lf = p.rf = .7; p.le = p.re = .7; p.lt = p.rt = .4; return; } if (a.place?.thing.t !== 'desk' && !a.desk) { p.tp = -.12 + br * .02; p.hp = -.42; p.hr = .4 - j * .5; p.lf = p.rf = .5; p.le = p.re = 1.1; p.lt = p.rt = .5; return; }
    // on the chair, folded arms on the desk, the cheek on them and the face towards the room; now and then a twitch
    const d = floor(q * 5) % 2 ? 1 : -1; p.ty = d * .5; p.tp = 1.08 + br * .03 - j * .06; p.dz = .05; p.hp = -.3; p.hy = d * 1.3; p.hr = -d * (.2 - j * .15); p.lf = p.rf = 2.1 - br * .03; p.lt = p.rt = .35; p.le = p.re = .8; p.lo = p.ro = .55; p.long = .12; },
  jump(p, t, a, q, s) { const x = (s.age * 1.55) % 1, up = sin(clamp((x - .22) / .66) * PI), sq = x < .22 ? sin(x / .22 * PI) : x > .88 ? sin((x - .88) / .12 * PI) * .7 : 0; if (s.on) p.lift += up * .13; else { p.lift = up * .34 - sq * .07; p.Lf = p.Rf = sq * .75 + up * .3; p.Lk = p.Rk = sq * 1.4 + up * .75; } p.lf = p.rf = .3 + up * 2.5 - sq * .8; p.lo = p.ro = .2 + up * .35; p.tp = sq * .25; p.open = up; p.hp = -.2; },
  sway(p, t, a, q, s) { const w = sin(t * 2.6); p.tr = w * .2; p.hr = w * .22; p.hy = sin(t * 1.3 + q) * .2; p.hp = -.25; p.open = .35 + .55 * abs(sin(t * 5.2 + q * .3)); p.lf = p.rf = 1.0 + sin(t * 5.2) * .12; p.le = p.re = 1.25; p.lt = p.rt = .45; if (!s.on) { p.dx = w * .05; p.Lk = max(0, w) * .5; p.Rk = max(0, -w) * .5; p.Lf = p.Lk * .5; p.Rf = p.Rk * .5; p.lift = -.015 - abs(w) * .015; } },
  clap(p, t, a, q, s) { const x = abs(sin(t * 5.2)), g = 1 - x ** .6; p.lf = p.rf = 1.55 + sin(t * 1.3 + q) * .08; p.le = p.re = .55; p.lt = p.rt = .52 - g * .62; p.lo = p.ro = .02 + g * .2; p.hr = sin(t * 2.6 + q) * .1; p.tr = sin(t * 2.6 + q) * .05; p.hp = -.2; p.open = .5 + .3 * x; if (!s.on) p.lift += x * .02; },
  whisper(p, t, a, q, s) { const b = sin(t * 9 + q) * .5 + .5; p.lift = .025; p.tp = .16; p.hp = -.22 + b * .03; p.rf = 2.05; p.re = 1.75; p.ro = .1; p.rt = .55; p.lf = .5; p.le = .9; p.lt = .3; p.open = b * .3; }, // on the toes, a hand at the mouth
  listen(p, t, a, q, s) { p.tp = .5; p.hp = .06; p.hr = -.24 + sin(t * 1.4 + q) * .04; p.lf = p.rf = .75; p.le = p.re = .35; p.Lk = p.Rk = .16; p.Lf = p.Rf = .14; }, // bends down to a child
  cheer(p, t, a, q, s) { const b = abs(sin(t * 6 + q)); p.lift += b * (s.on ? .05 : .13); p.lf = p.rf = 2.95; p.lo = .3 + sin(t * 12 + q) * .2; p.ro = .3 - sin(t * 12 + q) * .2; p.le = p.re = .1 + (1 - b) * .35; if (!s.on) { p.Lk = p.Rk = (1 - b) * .5; p.Lf = p.Rf = (1 - b) * .25; } p.open = 1; p.hp = -.3; p.hr = sin(t * 6 + q) * .1; p.long = .2; },
  teach(p, t, a, q, s) { const g = sin(t * 1.7 + q); p.rf = .95 + sin(t * 2.6) * .4; p.re = 1.05 + sin(t * 3.1) * .35; p.ro = .35; p.lf = .75 + sin(t * 2.1 + 1) * .3; p.le = 1.2 + cos(t * 2.7) * .25; p.lo = .3; p.hy = sin(t * .8 + q) * .5; p.ty = p.hy * .35; if (!s.on) p.roll = g * .03; p.hr = g * .08; p.open = max(0, sin(t * 11)) * .6 * (sin(t * 1.9) > -.6 ? 1 : 0); },
  point(p, t, a, q, s) { p.rf = 2.15 + sin(t * 3) * .12; p.ro = .3; p.re = .08; p.rt = sin(t * 1.5) * .12; p.lf = -.2; p.lo = .5; p.le = 1.5; p.ty = .15; p.hy = -.1; p.open = max(0, sin(t * 10)) * .5; p.tp = .06; if (a.kind === 'teacher') s.tool('pointer'); },
  // at the blackboard, half turned to the class: the right hand writes, the eyes go to and fro
  chalk(p, t, a, q, s) { const w = sin(t * 1.3 + q), look = now_(t, 3.6, 2.2, q); p.rf = 2.85 + w * .15; p.ro = .62 + sin(t * 7) * .07; p.re = .15 + sin(t * 9) * .08; p.lf = .35; p.lo = .3; p.le = 1.3; p.lt = .3; p.ty = -.2; p.hy = -.75 + look * 1.25; p.hp = -.25 + look * .1; p.open = look * max(0, sin(t * 10)) * .6; s.tool('chalk'); },
  hammer(p, t, a, q, s) { const x = (t * 1.9 + q) % 1, up = x < .62 ? ease(x / .62) : 1 - ease((x - .62) / .12); p.rf = 1.15 + up * 1.35; p.re = .55 + up * .75; p.rt = .2; p.ro = up * .25; p.lf = 1.25; p.le = .75; p.lt = .55; p.tp = .2 - up * .16; p.hp = .2; p.eye = x > .66 && x < .85 ? .15 : 1; if (s.on) p.lift += x > .72 && x < .85 ? .015 : 0; s.tool('hammer'); },
  swing(p, t, a, q, s) { seated(p, a.size, 0, q); const u = a.place?.thing.t === 'swing' ? Math.asin(clamp((a.z - a.place.z) / 1.35, -1, 1)) : sin(t * 2.4) * .5, v = clamp(u * 1.7, -1, 1); p.pitch = -u; p.lf = p.rf = 2.3; p.le = p.re = .5; p.lo = p.ro = .02; p.Lk = p.Rk = .8 - v * .75; p.tp = -.1 - v * .16; p.hp = -.1; p.open = .8; },
  slide(p, t, a, q) { p.lift = .03 / a.size + .05 - HIP; p.pitch = a.tilt ?? .3; p.tp = -.55; p.Lf = p.Rf = 1.72; p.Lk = p.Rk = .12; p.Lo = p.Ro = .16; p.lf = p.rf = 2.9; p.lo = .35 + sin(t * 14) * .15; p.ro = .35 - sin(t * 14) * .15; p.le = p.re = .1; p.open = 1; p.hp = .1; },
  eat(p, t, a, q, s) { const x = (t * .62 + q) % 1, up = x < .3 ? ease(x / .3) : x < .45 ? 1 : 1 - ease((x - .45) / .25); p.tp = .16 - up * .05; p.hp = -.04 - up * .08; p.rf = 1.1 + up * .28; p.re = .8 + up * 1.15; p.rt = .3 + up * .22; p.lf = 1.1; p.le = 1; p.lt = .55; p.open = up > .7 ? .9 : x > .5 ? max(0, sin(t * 13)) * .3 : 0; p.hy = x > .6 ? sin(t * 1.1 + q) * .4 : 0; if (!s.on) { p.lf = .3; p.le = .5; p.lt = 0; p.tp = 0; } if (a.hold !== 'bun') s.tool(a.tray && s.on ? 'spoon' : 'bread'); },
  wave(p, t, a, q, s) { p.long = .2; p.rf = 2.85; p.ro = .55 + sin(t * 11) * .3; p.re = .25 + sin(t * 11 + .6) * .25; p.lf = -.05; p.lo = .25; p.hr = .14; p.tr = .07; p.open = .6; p.lift += abs(sin(t * 5.5)) * .03; },
  sweep(p, t, a, q, s) { const w = sin(t * 3.2 + q); p.tp = .26; p.hp = .0; p.ty = w * .35; p.lf = 1.15; p.rf = .85; p.le = .75; p.re = .5; p.lt = .5; p.rt = .55; p.roll = -w * .03; p.Lf = .28; p.Lk = .15; p.Rf = -.2; p.Rk = .1; p.hy = -w * .15; s.tool('mop'); s.mop = w; },
  cook(p, t, a, q, s) { const w = t * 4.5 + q; p.tp = .14; p.hp = .2; p.rf = 1.3 + sin(w) * .1; p.re = .55 + cos(w) * .16; p.rt = .22 + cos(w) * .22; p.lf = .5; p.lo = .5; p.le = 1.5; p.tr = sin(w * .5) * .04; const taste = now_(t, 8, 1.8, q); p.rf += taste * .1; p.re += taste * 1.35; p.hp -= taste * .3; p.open = taste * .5; s.tool('ladle'); },
  wash(p, t, a, q, s) { const w = t * 8 + q; p.tp = .16; p.hp = .2; p.lf = 1.0; p.le = 1.0; p.lt = .45; p.rf = 1.05 + sin(w) * .12; p.re = 1.0 + cos(w) * .14; p.rt = .5 + cos(w) * .14; p.tr = sin(w * .5) * .035; if (a.kind === 'worker') { s.tool('sponge'); s.tool('plate'); } },
  kick(p, t, a, q, s) { const x = clamp(s.age * 2.6 % 1.5), wind = ease(x / .3) * (1 - ease((x - .3) / .12)), hit = ease((x - .3) / .12) * (1 - ease((x - .6) / .4)); p.Rf = -wind * .9 + hit * 1.45; p.Rk = wind * 1.35 + .1; p.Lk = .15 + wind * .2; p.Lf = .08; p.pitch = wind * .12 - hit * .28; p.lf = wind * 1 - hit * .4; p.rf = -wind * .5 + hit * .9; p.lo = p.ro = .75; p.open = hit; p.lift = hit * .03; },
  dig(p, t, a, q, s) { onGround(p, a.size, .1); p.Lk = p.Rk = .5; const x = (t * .95 + q) % 1, d = x < .4 ? ease(x / .4) : 1 - ease((x - .4) / .18); p.tp = .1 + d * .38; p.rf = 1.55 - d * .75 + (x > .4 && x < .75 ? .5 : 0); p.re = .55 - d * .3; p.rt = .15; p.lf = .8; p.lo = .3; p.le = .5; p.hp = -.05; p.open = x > .45 && x < .7 ? .7 : 0; s.tool('spade'); },
  paint(p, t, a, q, s) { const w = t * 3.4 + q; p.rf = 1.3 + sin(w) * .12; p.re = .72; p.rt = .22 + cos(w * .7) * .42; p.lf = 1.2; p.le = 1; p.lt = .6; p.tp = .2; p.hp = .2; p.hr = sin(w * .35) * .3; p.tr = -p.hr * .3; const j = now_(t, 7, 1.5, q); p.hp -= j * .5; p.tp -= j * .22; p.re += j * .8; p.open = j * .4; if (!s.on) { p.rf += .5; p.tp = 0; p.hp = 0; p.lf = .6; } s.tool('brush'); },
  play_piano(p, t, a, q, s) { p.Lk = 1.45; p.lf = 1.3 + max(0, sin(t * 9)) * .3; p.rf = 1.3 + max(0, -sin(t * 9)) * .3; p.le = .5; p.re = .5; p.lt = -.05 + sin(t * 1.6) * .28; p.rt = -.05 - sin(t * 1.6 + .8) * .28; p.tr = sin(t * 1.6) * .13; p.hr = sin(t * 3.2) * .16; p.hp = -.1 + sin(t * 4.5) * .12; const f = now_(t, 7, .9, q); p.rf += f * 1.4; p.hp -= f * .3; if (s.on) p.Rk = 1.2 + max(0, sin(t * 9)) * .15; },
  /* the caretaker. a.fix: { y: height of the hands above the floor, tool: 'hammer' or 'spanner' }; a.hand 'toolbox': the box stands beside */
  // 4 s, again and again. Hammer: three blows, a close look, two quick ones. Spanner: two hard pulls, the third one slips
  repair(p, t, a, q, s) {
    const x = s.age % 4, y = (a.fix?.y ?? .4) / a.size, low = y < .62, pull = a.fix?.tool === 'spanner'; if (low) { p.lift = -.19; p.Rf = .02; p.Rk = 1.5; p.Lf = 1.5; p.Lk = 1.45; p.Lo = .16; p.Ro = .1; } else { p.Lf = .22; p.Lk = .12; p.Rf = -.2; p.Rk = .05; if (y > 1.1) p.lift = .035; }
    const dy = y - (HIP + p.lift + .31), aim = clamp(PI / 2 + Math.atan2(dy, .36), .5, 2.85), look = sin(clamp((x - 2.05) / .85) * PI) ** .7; p.tp = clamp(-dy * .7, -.08, .42); p.long = clamp(Math.hypot(dy, .36) / 1.12 - .32, 0, .4); p.hp = clamp(-dy * .5, -.5, .12);
    p.lf = aim + p.tp - .3; p.le = .5; p.lt = .3; p.ro = .1; let knock = 0;
    if (!pull) { let up = 0; for (const [h, big] of BLOWS) { const u = x - h; if (u > -.42 * big && u < 0) up = max(up, (u < -.09 ? ease((u + .42 * big) / (.33 * big)) : -u / .09) * big); if (u >= 0 && u < .22) knock = sin(u / .22 * PI) * big; } p.rf = aim + p.tp - .3 + up * 1.25 + knock * .15; p.re = .45 + up * .85; p.rt = .22; p.tp -= up * .16; p.eye = knock > .3 ? .12 : 1; p.lift += knock * .018; s.tool('hammer'); }
    else { const slip = ease((x - 3.05) / .1) * (1 - ease((x - 3.5) / .4)), w = x < 1 ? ease(x / .9) : x < 1.2 ? 1 - ease((x - 1) / .2) : x < 2.05 ? ease((x - 1.2) / .8) : x < 2.6 ? 1 - ease((x - 2.05) / .3) : x < 3.05 ? ease((x - 2.6) / .45) * .8 : 0, shake = w > .3 && look < .3 ? sin(t * 38) * .03 : 0; p.rf = aim + p.tp - .15 - w * .5 + slip * 1.1 + shake; p.re = .35 + w * .9; p.rt = .3 - w * .5; p.lf = p.rf + .05 - slip * .3; p.le = p.re; p.lt = .42; p.lo += slip * .5; p.ty = -w * .28; p.tp += -w * .2 - slip * .45; p.hp -= slip * .3; p.dz = -w * .03 - slip * .07; p.open = slip; knock = slip * .5; p.eye = w > .45 && !slip ? .35 : 1; s.tool('spanner'); }
    p.tp += look * .12; p.hr = look * .42; p.hy = look * sin(x * 7) * .3; p.dx = look * .03; s.knock = knock;
  },
  // 1.1 s: wipes the forehead, then thumb up and stays like that
  fixed(p, t, a, q, s) {
    const x = s.age, wipe = ease(x / .14) * (1 - ease((x - .48) / .14)), up = ease((x - .5) / .16), hop = sin(clamp((x - .5) / .3) * PI); p.lift = hop * .1; p.Lk = p.Rk = hop * .4; p.lf = wipe * 1.4; p.le = .15 + wipe; p.lo = .12 + up * .35; s.reach = wipe; s.to = [.1 - clamp((x - .12) / .34) * .2, .1, .225]; if (up) { p.le += up * 1.35; p.lt -= up * .5; } // the fist on the hip
    p.hp = -.12 - wipe * .1; p.hr = -wipe * .16 + up * .16; p.rf = up * 1.35; p.re = .15 + up * .85; p.ro = .12 + up * .22; p.fist = 1 + up * .25; p.long = .05 + up * .15; p.open = up * .55; p.ty = up * -.12; s.thumb = up;
  },
  // full speed, one hand on the cap. Everybody who runs with the toolbox runs like this
  hurry(p, t, a, q, s) { A.run(p, t, a, q, s); const w = s.stride, k = sin(w); p.Lf = .2 + k * 1.15; p.Rf = .2 - k * 1.15; p.lift = abs(k) * .13 - .02; p.pitch = .24; p.tp = .04; p.hp = -.42; p.lf = 1.9; p.le = 1.5; s.reach = 1; s.to = [.14, .2 + abs(k) * .03, .1]; p.ty = k * .1; p.roll = k * .06; },
  // hands and feet follow the height, so a climber who stops hangs still; now and then one looks back and waves
  climb(p, t, a, q, s) { const w = a.y * 8 + q, k = sin(w), back = now_(t, 8, 1.6, q); p.lf = 2.55 + k * .5; p.rf = 2.55 - k * .5; p.le = .25 - k * .2 + .25; p.re = .25 + k * .2 + .25; p.lo = p.ro = .32; p.long = .3; p.Lf = .85 - k * .55; p.Rf = .85 + k * .55; p.Lk = 1.25 - k * .5; p.Rk = 1.25 + k * .5; p.Lo = p.Ro = .5; p.tr = k * .12; p.roll = -k * .06; p.hp = -.45; p.pitch = .05; p.lift = .03; p.rf += back * (2.6 - p.rf); p.ro += back * (.8 + sin(t * 12) * .3); p.re *= 1 - back; p.hy = -back * 1.1; p.tr -= back * .15; p.open = back * .8; },
  // every third one is a beginner with arms like a windmill, the others glide
  skate(p, t, a, q, s) { const w = t * 3.6 + q, k = sin(w); if (floor(q * 7) % 3 === 0) { const f = t * 9 + q; p.lift = -.03; p.pitch = .1 + sin(t * 2.3 + q) * .22; p.roll = sin(t * 3.1 + q) * .16; p.lf = 1.3 + sin(f) * .9; p.rf = 1.3 - sin(f) * .9; p.lo = p.ro = .8; p.le = p.re = .1; p.Lf = .3 + sin(t * 4 + q) * .2; p.Rf = .3 - sin(t * 4 + q) * .2; p.Lk = p.Rk = .5; p.Lo = p.Ro = .22; p.open = .9; p.hp = -.05; return; }
    p.pitch = .32; p.hp = -.4; p.lift = -.035 - abs(k) * .01; p.Lf = .5 - max(0, k) * 1.05; p.Rf = .5 - max(0, -k) * 1.05; p.Lk = .62 - max(0, k) * .3; p.Rk = .62 - max(0, -k) * .3; p.Lo = max(0, k) * .45; p.Ro = max(0, -k) * .45; p.roll = k * .1; p.ty = -k * .2; if (floor(q * 5) % 2) { p.lf = p.rf = -.55; p.le = p.re = .5; p.lt = p.rt = -.45; } else { p.lf = k * .9; p.rf = -k * .9; p.lo = p.ro = .35; p.le = p.re = .5; } },
  straight(p, t, a, q, s) { p.tp = -.06; p.hp = -.16; p.lf = p.rf = 1.02; p.le = p.re = .72; p.lt = p.rt = .5; p.Lk = p.Rk = 1.5; p.Lf = p.Rf = 1.5; p.Lo = p.Ro = 0; p.hy = sin(t * .7 + q) * .1; if (!s.on) { p.Lf = p.Rf = p.Lk = p.Rk = 0; p.lf = p.rf = 0; p.le = p.re = .05; p.lo = p.ro = .04; p.lt = p.rt = 0; } p.lift += .012; },
  /* gym. a.ball: 1 in the hands, { x, y, z } in the air */
  ready(p, t, a, q, s) { const b = abs(sin(t * 4.2 + q)); p.lift = -.05 + b * .05; p.Lf = p.Rf = .5 - b * .3; p.Lk = p.Rk = .85 - b * .5; p.Lo = p.Ro = .2; p.tp = .14; p.lf = p.rf = .95 + b * .12; p.lo = p.ro = .3; p.le = p.re = .75; p.hp = -.2; p.dx = sin(t * 2.1 + q) * .03; },
  hold(p, t, a, q, s) { p.lf = p.rf = 1.0 + sin(t * 2 + q) * .05; p.le = p.re = .95; p.lt = p.rt = .1; p.lo = p.ro = .04; p.Lf = p.Rf = .15; p.Lk = p.Rk = .3; p.Lo = p.Ro = .16; p.lift = -.012; p.hy = sin(t * 2.2 + q) * .3; },
  bounce(p, t, a, q, s) { const h = abs(cos(t * 5 + q)); p.Lf = p.Rf = .35; p.Lk = p.Rk = .7; p.Lo = p.Ro = .22; p.lift = -.05 + h * .02; p.tp = .2; p.rf = .75 + h * .55; p.re = .5; p.ro = .12; p.lf = .5; p.lo = .5; p.le = .9; p.hp = -.15; p.hy = -.15; s.bounce = h; },
  pass(p, t, a, q, s) { const x = s.age, w = ease(x / .22) * (1 - ease((x - .22) / .1)), o = ease((x - .22) / .1) * (1 - ease((x - .7) / .3)); p.lf = p.rf = 1.05 + o * .55; p.le = p.re = 1.0 + w * .7 - o * .95; p.lo = p.ro = .06; p.tp = -.1 * w + o * .3; p.Lf = .2 + o * .6; p.Rf = -o * .45; p.Lk = .2 + w * .5; p.Rk = .15 + w * .5; p.lift = -.03 * w - .02; p.long = o * .3; p.open = o * .8; },
  catch(p, t, a, q, s) { p.lf = p.rf = 1.75; p.lo = p.ro = .14; p.le = p.re = .3; p.long = .2; p.Lf = p.Rf = .3; p.Lk = p.Rk = .55; p.Lo = p.Ro = .22; p.lift = -.03; p.hp = -.3; p.open = .6; },
  shoot(p, t, a, q, s) { const x = s.age, w = ease(x / .35) * (1 - ease((x - .35) / .15)), o = ease((x - .35) / .15) * (1 - ease((x - 1.1) / .4)), up = sin(clamp((x - .38) / .5) * PI); p.lift = -.09 * w + up * .2; p.Lf = p.Rf = w * .8; p.Lk = p.Rk = w * 1.5 + up * .5; p.lf = p.rf = 1.7 + w * .5 + o * .95; p.le = p.re = 1.1 + w * .6 - o * 1.05; p.lo = p.ro = .06; p.hp = -.5; p.long = o * .3; p.open = o * .7; },
  star(p, t, a, q, s) { const x = (s.age * 1.35 + q) % 1, up = sin(clamp((x - .15) / .7) * PI), sq = x < .15 ? sin(x / .15 * PI) : x > .85 ? sin((x - .85) / .15 * PI) * .8 : 0, o = ease(up * 1.5); p.lift = up * .3 - sq * .07; p.Lf = p.Rf = sq * .75; p.Lk = p.Rk = sq * 1.4; p.Lo = p.Ro = .04 + o * .75; p.lf = p.rf = .05 + sq * .4; p.lo = p.ro = .15 + o * 2.0; p.le = p.re = .1; p.long = o * .15; p.hp = -.2; p.open = .3 + up * .7; },
  // a somersault across the mat, 2.6 s: down, round, up with the arms high
  roll(p, t, a, q, s) { const x = s.age % 2.6, dn = ease(x / .4), g = clamp((x - .4) / .85), up = ease((x - 1.25) / .35), tuck = dn * (1 - up), f = up >= 1 ? 0 : g * TAU, R = .27; if (s.pose && s.pose.pitch - f > 4) s.pose.pitch -= TAU; p.pitch = f; p.Lf = p.Rf = tuck * 2.1; p.Lk = p.Rk = tuck * 2.3; p.tp = tuck * .75; p.hp = -.1 + tuck * .75; p.lf = p.rf = tuck * 1.9 + up * 2.8; p.lo = p.ro = .1 + up * .35; p.le = p.re = tuck * .5 + .1; p.open = up; p.eye = tuck > .7 ? .1 : 1; // the middle of the rolled-up child is .15 above and .1 before the hips
    const cy = cos(f) * .15 - sin(f) * .1, cz = sin(f) * .15 + cos(f) * .1; p.lift = tuck * (R - cy - HIP) + sin(clamp((x - 1.7) / .5) * PI) * .1; p.dz = tuck * (-.3 + g * .6 - cz); },
  // two people face to face, .34 apart: the big one bends down, the small one reaches up
  bow(p, t, a, q, s) { const b = sin(clamp(s.age) * PI) ** .7; p.tp = b * .95; p.hp = -.1 + b * .4; p.dz = -b * .07; p.Lf = p.Rf = -b * .06; p.lf = p.rf = .06 + b * .55; p.lo = p.ro = .1; p.le = p.re = .06; },
  hug(p, t, a, q, s) { const sq = sin(t * 5) * .04; if (a.kind === 'kid') { p.lf = p.rf = 2.05 + sq; p.lt = p.rt = .35; p.le = p.re = .35; p.lift = .03 + abs(sin(t * 5)) * .02; p.hp = -.25; p.hr = .42; p.tr = .1; } else { p.tp = .42; p.lift = -.13; p.Lf = p.Rf = .85; p.Lk = p.Rk = 1.5; p.dz = -.15; p.lf = p.rf = .95 + sq; p.lt = p.rt = .62; p.le = p.re = .55; p.hp = .05; p.hr = -.42; p.tr = -.12; } p.eye = 0; p.roll = sin(t * 2.5) * .04; },
  ride(p, t, a, q, s) { const w = s.stride * .55, L = (d, c) => { const y = .27 + cos(c) * .075, z = -.03 + sin(c) * .075, hy = HIP + p.lift, S = HIP - LEG - .02, dy = hy - y - .15, dz = z + .16 - .03, D = min(LEG + S - .005, Math.hypot(dy, dz)), k = Math.acos(clamp((D * D - LEG * LEG - S * S) / (2 * LEG * S), -1, 1)); p[d + 'k'] = k; p[d + 'f'] = Math.atan2(dz, dy) + k * .5; p[d + 'o'] = .03; }; p.lift = .69 - HIP; p.dz = -.16; L('L', w); L('R', w + PI); p.tp = .3; p.lf = p.rf = 1.02; p.le = p.re = .08; p.lt = p.rt = .04; p.lo = p.ro = .04; p.hp = -.3; p.long = .22; p.open = .2; },
  passenger(p, t, a, q, s) { p.lift = .05 - HIP; p.Lf = p.Rf = 1.1; p.Lo = p.Ro = .5; p.Lk = p.Rk = .75 + sin(t * 3 + q) * .1; p.lf = p.rf = 1.3; p.le = p.re = .4; p.lt = p.rt = .15; p.hy = sin(t * .9 + q) * .7; p.hp = -.15; p.open = .5; },
  // beat runs from -1 to 1, the ball is hit at 0
  tennis(p, t, a, q, s) { const b = s.beat ?? a.beat ?? ((t * .67 + q) % 2) - 1, wind = ease((b + .7) / .4) * (1 - ease((b + .16) / .16)), hit = ease((b + .16) / .16) * (1 - ease((b - .15) / .4)), rest = 1 - max(wind, hit); p.Lo = p.Ro = .22; p.Lk = p.Rk = .35 + abs(sin(t * 7 + q)) * .2 * rest; p.Lf = p.Rf = p.Lk * .5; p.lift = -.02 + abs(sin(t * 7 + q)) * .03 * rest; p.tp = .16; p.ty = -wind * .75 + hit * .7; p.rf = .8 * rest + wind * .5 + hit * 1.5; p.ro = .2 + wind * 1.1; p.rt = hit * .5; p.re = .6 * rest + .15; p.lf = .8; p.le = .9; p.lo = .3 + hit * .5; p.hp = -.18; p.hy = -p.ty * .8; p.open = hit * .7; s.tool('racket'); },
  plane(p, t, a, q, s) { const x = s.age % 3.4, back = ease(x / .45) * (1 - ease((x - .5) / .12)), thr = ease((x - .5) / .12) * (1 - ease((x - 1.2) / .5)); p.rf = 1.5 + back * 1.15 + thr * .35; p.re = .8 + back * 1.1 - thr * .7; p.lf = 1.2; p.le = .9; p.lt = .5; p.tp = .06 - back * .18 + thr * .25; p.ty = -back * .3 + thr * .2; p.hp = -.12; p.open = thr * .8; if (s.on) { const up = max(back, thr); p.lift += up * .24; p.Lf = p.Rf = 1.5 - up * 1.1; p.Lk = p.Rk = 1.45 - up * .95; } p.long = back * .3 + thr * .7; p.fist = 1 + max(back, thr) * .4; p.ro = .25; if (x < .6) { s.tool('plane'); s.armed = true; } else if (s.armed) { s.armed = false; s.launch = true; } },
};
Object.assign(A, feastPoses(A, { ease, clamp, now_, onGround, body: () => ({ HIP, LEG }) }));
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
const UPRIGHT = new Set('repair fixed walk run parade ring frog seek find fly give take heart hose read pour drum stroke horn space ski sledge kite tube'.split(' '));
const onSeat = a => a.seat ?? (!UPRIGHT.has(a.anim) && !!a.place && (a.place.seat || SEATS.has(a.place.thing.t)) && (a.place.thing.t === 'carousel' ? a.on && a.y > .15 : abs(a.x - a.place.x) + abs(a.z - a.place.z) < .08));

/* ---------- drawing ---------- */
const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), col = new THREE.Color();
const ride = new THREE.Matrix4(), root = new THREE.Matrix4(), hip = new THREE.Matrix4(), chest = new THREE.Matrix4(), head = new THREE.Matrix4(), hands = [new THREE.Matrix4(), new THREE.Matrix4()], out = new THREE.Matrix4();
// child = parent * move(x,y,z) * turn(rx,ry,rz) * scale
const joint = (to, parent, x, y, z, rx, ry, rz, order = 'YXZ', s = 1) => to.multiplyMatrices(parent, m1.compose(P3.set(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz, order)), S3.set(s, s, s)));
const lin = c => { col.set(calm(c)); return [col.r, col.g, col.b]; };

// What a face does while its owner does something, when nothing better is known: eyes, brows, mouth
const MOODS = { cheer: 'glad', clap: 'glad', listen: 'glad', jump: 'glad', slide: 'glad', sway: 'glad', wave: 'glad', swing: 'glad', hug: 'glad', carousel: 'glad', hammer: 'busy', kick: 'busy', tennis: 'busy', climb: 'busy', plane: 'busy', skate: 'glad', star: 'glad', bounce: 'busy', shoot: 'busy', pass: 'busy', repair: 'busy', fixed: 'glad', ring: 'glad', frog: 'glad', find: 'glad', fly: 'glad', take: 'glad', sledge: 'glad', stroke: 'glad', drum: 'glad', hose: 'busy', horn: 'busy', seek: 'busy', kite: 'glad' };
const MERRY = new Set(['lunch', 'play', 'thing', 'tag', 'ball', 'snow', 'party']); // lunch and play are fun for everybody. Queueing for a chair or eating a sandwich in class is not: the player can mend that
const roleOf = a => a.kind === 'kid' ? 'kid' : a.look?.hat ? 'cook' : a.kind === 'guest' ? a.ref?.role || 'adult' : a.kind === 'rektor' ? 'rektor' : a.ref?.role || (a.kind === 'teacher' || a.kind === 'parent' ? a.kind : 'adult');

// What the colours and parts of a person hang on. When one of these changes, they are dealt anew
const same = (k, a) => k[0] === a.look && k[1] === (a.wear || !!a.winter) && k[2] === a.costume && k[3] === a.part && k[4] === !!a.helmet && k[5] === !!a.apron;
function colours(a) {
  const L = a.look || {}, t = person(L, roleOf(a)), D = dress(a, t, L), kid = t.kid, cold = !!D.cold, coat = !!D.coat, c = {}, set = (v, ...n) => { if (v) { const l = lin(v); for (const k of n) c[ID[k]] = l; } }, on = [], legs = ['thighL', 'thighR', 'shinL', 'shinR'], arms = ['armL', 'armR'], fores = ['foreL', 'foreR'], skin = L.skin || SKIN;
  const wear = (cond, ...n) => { if (cond) on.push(...n); }, party = !!a.costume, guest = !!D.guest, own = !party && !guest; // own: the clothes of every day, a uniform too
  const skirt = L.skirt && own && !t.boss && !t.bib && !t.apron || L.skirt && a.costume === 'midsummer' || L.skirt && a.costume === 'bun', shirt = D.shirt || (own && t.hat ? C.white : L.shirt || C.blue), pants = D.pants || (own || D.plain ? t.pants : L.pants || C.dark), shoe = D.shoe || (kid ? t.shoe : t.boss ? C.rubber : C.woodDark), shorts = kid && t.alt && !cold && t.top !== 'bib' && own && !D.boots || D.short && !L.skirt && (kid || t.seed % 2);
  set(skin, 'head', ...fores, 'handL', 'handR', 'thumb'); set(D.beard ? C.white : t.hairColor, 'quiff', 'crew', 'crop', 'bowl', 'side', 'long', 'bob', 'parted', 'curls', 'tail', 'pigs', 'buns', 'bun', 'beard', 'moustache', 'browL', 'browR');
  set(shirt, 'torso', ...arms, 'rollL', 'rollR'); set(pants, 'pelvis', 'skirt', 'bib', ...legs); set(C.dark, 'glasses'); set(C.white, 'stripe', 'apron', 'hat', 'pom'); set(D.star || t.star, 'star'); set(t.bag, 'bag', 'band', 'tie', 'ties', 'bike', 'pram'); set(shoe, 'shoeL', 'shoeR'); set(C.flagYellow, 'helmet'); set(D.scarf || (own && t.hat ? C.red : t.warm), 'scarf'); set(t.warm, 'beanie'); set(D.plainhat ? t.warm : t.cuff, 'cuff'); set(D.coat || t.coat, 'coat', 'front'); set(C.yellow, 'kerchief'); set(W, 'cap');
  if (shirt === '#ffffff' || shirt === C.white) set(C.red, 'stripe'); if (skirt) set(t.alt || D.skin ? skin : C.white, ...legs); else if (shorts) set(skin, 'shinL', 'shinR');
  if (own && !kid && !t.cap && !D.short && (t.alt || t.hat)) set(shirt, ...fores); if (own && t.role === 'washer') set(C.yellow, ...fores, 'handL', 'handR'); if (guest || D.sleeves) set(D.sleeves || D.jacket || shirt, ...fores);
  if (t.boss && own) set(C.dark, 'torso', ...arms, ...fores, 'pelvis', ...legs); if (coat) set(D.coat, 'torso', ...arms, ...fores, 'pelvis'); if (cold) set(t.warm, 'handL', 'handR'); if (coat && (cold || D.old && !t.alt)) set(shoe, 'shinL', 'shinR'); // winter boots
  if (D.jacket) set(D.jacket, 'jacket', 'torso', ...arms, ...fores, ...(D.long ? ['coat', 'front', 'pelvis'] : [])); if (D.boots) set(D.boots, 'bootL', 'bootR', ...(guest ? [] : ['shoeL', 'shoeR'])); if (D.boots && !guest && skirt) set(t.alt ? skin : C.white, ...legs);
  if (D.gown) { set(D.gown, 'gown'); set(D.gown, 'pelvis', ...(D.sash || a.part ? legs : [])); } if (D.hatColor && ID[D.hat] !== undefined) set(D.hatColor, D.hat);
  // one thing on the head
  const old = own ? t.hat ? 'hat' : t.kerchief ? 'kerchief' : t.cap ? 'cap' : undefined : undefined, hat = a.helmet ? 'helmet' : cold ? t.hat || t.cap ? old : 'beanie' : D.hat || old || (D.old && t.beanie ? 'beanie' : undefined), bare = !hat || D.open && hat === D.hat, tight = hat === 'hood' || hat === 'bubble' || hat === 'starhat'; on.push(...GROUPS[0].parts, 'browL', 'browR');
  if (tight) on.push(hat === 'hood' && (t.hair === 'long' || t.hair === 'bob') ? t.hair : 'crop'); else if (t.hair === 'tail') on.push('parted', 'tail', 'tie'); else if (t.hair === 'bun') { on.push('parted'); wear(bare, 'bun'); } else if (t.hair === 'pigs') { on.push('parted', 'pigs'); wear(bare, 'ties'); } else if (t.hair === 'buns') { on.push('parted'); wear(bare, 'buns'); } else on.push(bare || t.hair === 'long' || t.hair === 'bob' ? t.hair : 'crop');
  wear(hat, hat); wear(hat === 'beanie', 'cuff', 'pom'); wear(t.beard || D.beard, 'beard', 'moustache'); wear(t.moustache && !D.beard, 'moustache'); wear(t.glasses && hat !== 'goggles', 'glasses'); wear(t.band && !hat, 'band');
  wear(coat || D.long, 'coat', 'front'); wear(D.jacket, 'jacket'); wear(D.boots, 'bootL', 'bootR'); wear(cold || D.scarf || own && t.hat || D.old && t.scarf, 'scarf'); wear(t.boss && own && !coat && !D.jacket, 'suit'); wear(own && t.cap, 'thumb'); wear(D.gear, D.gear); wear(D.gown, 'gown'); wear(D.sash, 'sash'); wear(D.pinafore, 'pinafore'); wear(D.rouge, 'rouge');
  const open = !coat && !D.jacket && !D.gown; wear(D.apron || (a.apron || t.apron) && own && open, 'apron'); wear(t.cap && own && open, 'belt', 'rollL', 'rollR'); wear(skirt && !coat, 'skirt'); wear(t.role === 'teacher' && own && open, 'badge'); wear(t.bib && own && open, 'bib'); const top = D.top || (D.beard || D.sleeves ? '' : t.top); wear(top && open && !a.apron && !D.apron, top);
  const H = D.hold && HOLD[D.hold]; return { key: [a.look, a.wear || !!a.winter, a.costume, a.part, !!a.helmet, !!a.apron], c, on: new Set(on.map(n => ID[n])), kid, head: HATS.includes(hat) ? ID[hat] : -1, closed: !bare, ring: t.hair === 'curls' && !tight && bare ? 1.13 : 1, gear: ID[D.gear] ?? -1, hold: a.part === 'star' ? 'star' : D.hold, flat: bare ? 1 : .94, band: t.hair === 'bob' ? .985 : .945 }; // flat: a cap presses the hair down
}

const GAIT = new Set(['walk', 'run', 'hurry', 'parade', 'seek', 'ring', 'kite']), SMALL = {};
const TILT = .22, DOWN = new THREE.Vector3(0, -1, 0), trunkM = new THREE.Matrix4(), shinM = new THREE.Matrix4(), ONBODY = ['torso', 'stripe', 'star', 'bib', 'apron', 'badge', 'suit', 'front', 'scarf', 'belt', 'jacket'].map(n => ID[n]), HAIR = ['quiff', 'crew', 'crop', 'bowl', 'side', 'long', 'bob', 'parted', 'curls'].map(n => ID[n]), ONHEAD = ['head', 'pigs', 'buns', 'bun', 'ties', 'beard', 'moustache', 'glasses', 'hat', 'kerchief', 'beanie', 'cuff', 'pom', 'helmet', 'rouge'].map(n => ID[n]);
const put2 = (P, part, x, y, d, bend, c) => { joint(out, head, x, HY + y, surf(x, y) + .006, 0, d * .28, -d * bend); P.put(part, out, c[part]); };
const STILL = new Set(['repair', 'fixed', 'point', 'wave', 'cheer', 'sweep']); // both hands are needed: the toolbox stands on the floor
const DISTANT = 24; // camera this high above the ground: the simple figures
export class People {
  constructor(scene, maxCount = 150) {
    this.max = maxCount; this.state = new Map(); this.data = new Float32Array(ROW * maxCount * 4);
    this.tex = new THREE.DataTexture(this.data, ROW, maxCount, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    const patch = (m, key) => { m.onBeforeCompile = s => { s.uniforms.uParts = { value: this.tex }; s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float bone; attribute float person; uniform highp sampler2D uParts; mat4 partM; vec3 partC;
        void readPart() { int x = int(bone + .5) * 4, y = int(person + .5); vec4 a = texelFetch(uParts, ivec2(x, y), 0), b = texelFetch(uParts, ivec2(x + 1, y), 0), c = texelFetch(uParts, ivec2(x + 2, y), 0); partC = texelFetch(uParts, ivec2(x + 3, y), 0).rgb; partM = transpose(mat4(a, b, c, vec4(0., 0., 0., 1.))); }`)
      .replace('void main() {', 'void main() {\nreadPart();').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= partC;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = mat3(partM) * objectNormal;').replace('#include <begin_vertex>', 'vec3 transformed = (partM * vec4(position, 1.)).xyz;'); }; m.customProgramCacheKey = () => key; return m; };
    const mat = soften(patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'people')), depth = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'people-depth');
    this.shade = contactShadows(maxCount); scene.add(this.shade); this.far = false; const simple = geometries(true); this.groups = geometries(false).map((fine, i) => {
      const person = new THREE.InstancedBufferAttribute(new Float32Array(maxCount), 1).setUsage(THREE.DynamicDrawUsage), sets = [fine, simple[i]].map(src => { const g = new THREE.InstancedBufferGeometry(); g.setIndex(src.index); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setAttribute('person', person); g.instanceCount = 0; return g; }), g = sets[0];
      const mesh = new THREE.Mesh(g, mat); mesh.customDepthMaterial = depth; mesh.frustumCulled = false; mesh.castShadow = !GROUPS[i].flat; mesh.receiveShadow = true; mesh.raycast = () => {}; if (!i) mesh.onBeforeRender = (r, sc, cam) => { this.height = cam.position.y; }; scene.add(mesh); return { sets, mesh, person, n: 0, last: -1, tris: sets.map(q => q.index.count / 3) };
    });
  }
  // Triangles sent to the graphics card for one picture (shadows cost about the same again). About a quarter are parts this person does not use: they have no size and paint nothing
  get triangles() { return this.groups.reduce((a, G) => a + G.n * G.tris[+this.far], 0); }
  put(part, m, c) { // rows of the matrix, then the colour
    const d = this.data, e = m.elements; let o = this.at + SLOT[part] * 16; const G = this.groups[GROUP[part]]; if (G.last !== this.row) { G.last = this.row; G.person.array[G.n++] = this.row; } d[o] = e[0]; d[o + 1] = e[4]; d[o + 2] = e[8]; d[o + 3] = e[12]; d[o + 4] = e[1]; d[o + 5] = e[5]; d[o + 6] = e[9]; d[o + 7] = e[13]; d[o + 8] = e[2]; d[o + 9] = e[6]; d[o + 10] = e[10]; d[o + 11] = e[14];
    if (c) { d[o + 12] = c[0]; d[o + 13] = c[1]; d[o + 14] = c[2]; } else d[o + 12] = d[o + 13] = d[o + 14] = 1;
  }
  update(agents, time, isVisible = () => true) {
    const dt = clamp(time - (this.time ?? time), 0, .1); this.time = time; const dark = []; let n = 0; this.tick = (this.tick || 0) + 1; this.far = (this.height || 0) > (this.far ? DISTANT - 1 : DISTANT); for (const G of this.groups) { G.n = 0; G.last = -1; }
    for (const a of agents) {
      if (a.hidden || n >= this.max || !isVisible(a)) continue;
      let s = this.state.get(a.id);
      if (!s || !same(s.paint.key, a)) { const was = s; s = { paint: colours(a), pose: was?.pose || null, stride: was?.stride ?? (a.phase || 0) * 9, pace: 0, x: a.x, z: a.z, anim: '', t0: time, q: ((a.phase || 0) * 97 + String(a.id).length) % TAU, tools: [], tail: 0, tool(name) { this.tools.push(ID[name]); } }; this.state.set(a.id, s); }
      s.seen = this.tick; const moved = Math.hypot(a.x - s.x, a.z - s.z); s.x = a.x; s.z = a.z;
      if (a.anim !== s.anim) { s.anim = a.anim; s.t0 = time; } s.age = time - s.t0; s.tools.length = 0; s.on = onSeat(a);
      const B = s.build = BUILD[s.paint.kid ? 'kid' : 'big']; HIP = B.hip; LEG = B.leg; if (moved < 1.5) s.stride += moved * TAU / ((a.anim === 'run' || a.anim === 'hurry' ? 1.25 : .8) * (a.size || .85)); s.pace += (min(1, moved < 1.5 && dt ? moved / dt / .45 : 0) - s.pace) * min(1, dt * 7); s.roll = ((s.roll || 0) + (moved < 1.5 ? moved : 0) / (WHEEL * (a.size || .85))) % TAU;
      const T = this.T ||= {}; Object.assign(T, REST); const q = s.q, size = a.size || .85; if (s.on) seated(T, size, time, q); s.thumb = s.knock = s.reach = s.both = s.reachR = s.put = s.aim = s.back = s.pet = s.horn = s.broom = s.sledge = s.kite = s.pour = s.ski = 0; s.tube = undefined; s.hold = a.hold === undefined ? s.paint.hold : a.hold; const box = a.hand === 'toolbox', rush = s.rush = box && a.anim === 'run' || a.anim === 'hurry'; s.beat = undefined; const beat = a.place?.every && HIGH[a.anim]; (rush ? A.hurry : A[a.anim] || A.idle)(T, beat ? inTime(a.anim, a.place.every, a.place.at || 0, time, s) : time, a, beat ? 0 : q, s);
      if (a.floor && !s.on && a.anim !== 'walk' && a.anim !== 'run') { onGround(T, size, a.anim === 'raise' || a.anim === 'cheer' ? abs(sin(time * 6 + q)) * .035 : 0); T.dx = T.dz = T.pitch = T.roll = T.yaw = 0; } // on the rug: the legs stay crossed, whatever the arms do
      this.carry(a, T, s);
      if (a.tray && !s.on) { T.lf = T.rf = .75; T.le = T.re = 1.0; T.lt = T.rt = .12; T.lo = T.ro = .02; T.ty = 0; }
      if (a.ball === 1 && (a.anim === 'walk' || a.anim === 'run' || a.anim === 'idle')) { T.lf = T.rf = 1; T.le = T.re = .95; T.lt = T.rt = .1; T.lo = T.ro = .04; T.ty = 0; }
      if (a.push && a.anim !== 'ride') { T.lf = T.rf = .62; T.le = T.re = .5; T.lo = T.ro = .03; T.lt = T.rt = -.02; T.ty = 0; T.long = .12; }
      if (box) { if (!STILL.has(a.anim)) { T.rf = T.rf * .25 + .05; T.re = .05; T.ro = .34; T.rt = 0; } } else if (a.hand && (a.anim === 'walk' || a.anim === 'idle' || a.anim === 'run')) { const h = a.hand > 0 ? 'l' : 'r', kid = a.kind === 'kid'; T[h + 'f'] = .05; T[h + 'o'] = kid ? 1.25 : .42; T[h + 'e'] = kid ? .25 : .05; T[h + 't'] = 0; T.ty = 0; }
      if (T.eye === 1 && now_(time, 3.4, .16, q)) T.eye = .08;
      const p = s.pose ||= { ...T }, k = 1 - Math.exp(-dt * 17); for (const key of KEYS) p[key] += (T[key] - p[key]) * k;
      s.grab = (s.grab || 0) + (s.reach - (s.grab || 0)) * k; s.grabR = (s.grabR || 0) + ((s.both ? s.reach : s.reachR) - (s.grabR || 0)) * k; s.gaze = (s.gaze || 0) + ((a.gaze || 0) - (s.gaze || 0)) * (1 - Math.exp(-dt * 7)); this.row = n; this.at = n * ROW * 4; this.data.fill(0, this.at, this.at + ROW * 4); this.figure(a, p, s, size, time); n++;
      if (a.anim !== 'climb' && a.anim !== 'swing' && a.anim !== 'slide' && a.anim !== 'passenger' && a.anim !== 'tube') dark.push([a.x, a.y, a.z, (a.anim === 'ride' ? .3 : .3 * B.tx) * size, (a.anim === 'ride' ? 1 : .26) * size, a.rot]);
    }
    if (this.tick % 300 === 0) for (const [id, s] of this.state) if (this.tick - s.seen > 300) this.state.delete(id);
    for (const G of this.groups) { const g = G.sets[+this.far]; g.instanceCount = G.n; G.mesh.geometry = g; G.mesh.visible = G.n > 0; G.person.needsUpdate = true; } this.shade.set(dark); this.tex.needsUpdate = true;
  }
  // Arms for what is carried. front: both hands before the chest; up: a stick in the fist; down: hangs; strap: the guitar
  carry(a, T, s) {
    const H = HOLD[s.hold]; s.way = H && !(a.tray || a.ball || a.bike || a.hand || a.push) && !s.broom && !s.ski && !s.sledge && !s.kite && s.tube === undefined && a.anim !== 'ride' && a.anim !== 'passenger' ? H[1] : ''; if (!s.way) return;
    const way = s.way, k = a.anim, calm = k === 'walk' || k === 'idle' || k === 'run' || k === 'parade' || k === 'sit' || k === 'straight';
    if (s.on && way !== 'front' || way === 'up' && (k === 'ring' || k === 'frog' || k === 'clap' || k === 'jump' || k === 'cheer' || k === 'hug' || k === 'eat' || k === 'nap' || k === 'slide' || k === 'climb' || k === 'swing') || way === 'front' && (k === 'nap' || k === 'ring' || k === 'frog' || k === 'hug')) { s.way = ''; return; }
    if (s.put || s.pet || s.aim || s.back || s.horn || s.pour !== 0) return;
    if (!calm) { if (k === 'eat' && s.hold === 'bun') s.way = 'bite'; else if (way === 'front' && k !== 'give' && k !== 'take' && k !== 'read') s.way = ''; return; }
    if (way === 'front') { T.lf = T.rf = .82; T.le = T.re = 1.0; T.lt = T.rt = s.hold === 'gift' || s.hold === 'puppy' ? .12 : .34; T.lo = T.ro = .02; T.ty = 0; }
    else if (way === 'up') { T.rf = s.hold === 'flask' ? 1.05 : .8; T.re = .75; T.ro = .16; T.rt = -.1; } else if (way === 'strap') { T.lf = .95; T.le = .75; T.lo = .5; T.lt = -.2; T.rf = .55 + sin(this.time * 9) * .12; T.re = 1.25; T.rt = .55; T.ro = .12; T.ty = 0; }
    else { T.rf = T.rf * .35 + .05; T.re = .05; T.ro = .3; T.rt = 0; }
  }
  // Puts the carried thing where the hands are, upright
  held(a, p, s, size, turn, time) {
    const part = ID[HOLD[s.hold][0]], way = s.way, sway = a.anim === 'idle' ? 0 : sin(s.stride) * .14 * s.pace, at = (rx, rz = 0, ry = 0, f = size) => this.put(part, out.compose(P3, Q.setFromEuler(EU.set(rx, turn + ry, rz, 'YXZ')), S3.set(f, f, f)));
    if (s.pet) { joint(out, root, -.13, .15, .43, 0, 1.15 + sin(time * 9) * .07, sin(time * 5) * .05, 'YXZ', 1.15); return this.put(part, out); }
    if (s.put || s.horn) { if (way === 'up') joint(out, root, -.34, .4, -.02, 0, 0, .1); else joint(out, root, -.34, .25, .05, 0, .3, 0); return this.put(part, out); }
    if (way === 'strap') { if (s.back) joint(out, trunkM, .02, .2, -.19, 0, PI, .9); else joint(out, trunkM, -.04, .07, .205, -.1, 0, .32); return this.put(part, out); }
    if (way === 'bite') return this.put(part, joint(out, hands[1], 0, -.01, .03, 1.2, 0, 0, 'YXZ', .8));
    if (way === 'front' || s.aim) { P3.setFromMatrixPosition(hands[0]).add(S3.setFromMatrixPosition(hands[1])).multiplyScalar(.5); if (a.anim === 'read') P3.setFromMatrixPosition(hands[0]); const f = s.aim ? 0 : .05 * size, d = turn + p.ty; if (a.anim === 'read') { P3.x -= cos(d) * .13 * size; P3.z += sin(d) * .13 * size; } P3.x += sin(d) * f; P3.z += cos(d) * f; return at(s.hold === 'book' ? .5 : s.aim ? -(p.rf - 1.25) : 0, 0, p.ty, s.aim ? size * 1.25 : size); }
    P3.setFromMatrixPosition(hands[1]); if (way === 'down') return at(sway, 0, p.ty * .5); at(sway * .6 + (s.hold === 'flask' ? 0 : .08), s.pour ? -s.pour * 1.45 : s.hold === 'broom' ? .42 : s.hold === 'star' ? .2 : .06, p.ty * .5);
  }
  bike(m, c, roll) { this.put(ID.bike, m, c[ID.bike]); this.put(ID.bikeRest, m); for (const [i, z] of [[ID.wheelF, .42], [ID.wheelB, -.42]]) this.put(i, joint(out, m, 0, WHEEL, z, roll, 0, 0)); }
  // The face. It follows what the figure does: asleep, laughing, surprised, sad, busy
  look(a, p, s, time, c) {
    const merry = MERRY.has(a.say) || a.place?.thing?.t === 'carousel' && s.on, mood = merry ? max(a.mood ?? 70, 80) : a.mood ?? 70, act = a.wow ? 'wow' : MOODS[a.anim] || (merry && s.on && a.anim !== 'eat' ? 'glad' : undefined), beginner = a.anim === 'skate' && floor(s.q * 7) % 3 === 0, wow = act === 'wow' || beginner || a.anim === 'plane' && p.open > .3 || a.anim === 'kick' && p.open > .3, sad = mood < 35 && !wow && act !== 'glad', nap = a.anim === 'nap' && p.eye < .3, o = p.open;
    const at = (part, y, sx, sy) => { m2.makeScale(sx, sy, 1).setPosition(0, HY + y, 0); this.put(part, out.multiplyMatrices(head, m2)); }, laughing = act === 'glad' && !wow && (a.anim === 'hug' || now_(time, 3.1, 1.5, s.q) > 0);
    if (nap || a.anim === 'hug' && a.kind !== 'kid') at(ID.shut, 0, 1, 1); else if (laughing) at(ID.glad, 0, 1, 1); else { const k = p.eye * (wow ? 1.22 : 1); m2.makeScale(wow ? 1.06 : 1, max(.1, k), 1).setPosition(0, HY, 0); this.put(ID.eyes, out.multiplyMatrices(head, m2)); }
    const up = wow ? .022 : sad ? .004 : nap ? -.004 : act === 'busy' ? -.012 : (merry ? .01 : 0) + now_(time, 6, .9, s.q + 1) * .014, bend = sad ? .42 : act === 'busy' ? -.18 : merry ? .2 : .1; // brows: sad ones rise in the middle
    for (const d of SS) put2(this, d > 0 ? ID.browL : ID.browR, d * .08, .074 + up, d, bend, c);
    if (nap) at(ID.oh, -.094, .6 + o, .5 + o); else if (wow) at(ID.oh, -.094, 1, 1 + o * .3); else if (o > .14) at(ID.laugh, -.078, .55 + o * .45, .3 + o * .7); else at(sad ? ID.sad : mood >= 78 || act === 'glad' ? ID.grin : ID.smile, 0, 1, 1);
  }
  // The ball: between the hands, bouncing beside the foot, or on its way through the air. It never jumps, it hurries
  throwBall(a, s, size, time) {
    const b = a.ball, S = 1 + size * .1, q = s.ball ||= { x: 0, y: 0, z: 0, n: -9 }; let k = .55;
    if (b.x !== undefined) P3.set(b.x, a.y + b.y, b.z); else if (a.anim === 'bounce') { P3.set(-.23, .13 / size + (s.bounce || 0) * .3, .27).applyMatrix4(root); k = .8; }
    else { P3.setFromMatrixPosition(hands[0]).add(S3.setFromMatrixPosition(hands[1])).multiplyScalar(.5); P3.x += sin(a.rot) * .06 * size; P3.z += cos(a.rot) * .06 * size; if (a.anim === 'shoot') P3.y += .16 * size; }
    if (this.tick - q.n > 3) k = 1; q.n = this.tick; q.x += (P3.x - q.x) * k; q.y += (P3.y - q.y) * k; q.z += (P3.z - q.z) * k;
    out.compose(P3.set(q.x, q.y, q.z), Q.setFromEuler(EU.set(b.x === undefined ? .4 : time * 7, a.rot, .3)), S3.set(S, S, S)); this.put(ID.ball, out);
  }
  // The kite stands in the wind, a.wind: the way it blows (radians, like rot). The string goes to the right hand
  kite(a, s, size, time) {
    const q = s.q, w = a.wind ?? .9, h = 2.3 + sin(time * .9 + q) * .25, l = 1.5 + sin(time * .6 + q) * .2, sw = sin(time * 1.3 + q) * .45, K = S3.set(a.x + sin(w) * l + cos(w) * sw, a.y + h, a.z + cos(w) * l - sin(w) * sw).clone(), F = P3.setFromMatrixPosition(hands[1]).clone();
    out.compose(K, Q.setFromEuler(EU.set(-.75, .15 * sin(time + q), sin(time * 1.3 + q) * .35)), S3.set(1, 1, 1)); this.put(ID.kite, out); K.sub(F); const d = K.length(); out.compose(F, Q.setFromUnitVectors(S3.set(0, 1, 0), K.divideScalar(d)), P3.set(1, d, 1)); this.put(ID.string, out);
  }
  figure(a, p, s, size, time) {
    if (s.paint.on.has(ID.gown) && GAIT.has(a.anim)) { p = Object.assign(SMALL, p); p.Lf *= .5; p.Rf *= .5; p.Lk *= .35; p.Rk *= .35; } // small steps in a long gown, or the feet come through
    const { c, on, kid } = s.paint, B = s.build, has = i => on.has(i), put = (i, m) => { if (has(i)) this.put(i, m, c[i]); }, hs = kid ? clamp(1.1 - (size - .72) * .5, .96, 1.1) : B.head, SHIN = HIP - LEG, body = [B.tx, B.ty, B.tx];
    let X = a.x, Y = a.y, Z = a.z, turn = a.anim === 'play_piano' ? PI : a.rot; const b = a.anim === 'passenger' && a.behind; if (b) { const bs = b.size || 1.1; turn = b.rot; X = b.x - sin(turn) * .47 * bs; Y = b.y + .54 * bs; Z = b.z - cos(turn) * .47 * bs; }
    root.compose(P3.set(X, Y, Z), Q.setFromEuler(EU.set(s.ski || s.sledge ? a.slope || 0 : 0, turn + p.yaw, 0, 'YXZ')), S3.set(size, size, size));
    if (a.anim === 'ride') this.bike(root, c, s.roll); else if (a.bike) this.bike(ride.compose(P3.set(a.bike.x, a.bike.y || 0, a.bike.z), Q.setFromEuler(EU.set(0, a.bike.rot || 0, -.12)), S3.set(size, size, size)), c, 0);
    if (a.push) { m2.makeTranslation(0, 0, .74); this.put(ID.pram, out.multiplyMatrices(root, m2), c[ID.pram]); this.put(ID.pramRest, out); }
    // a hem that opens with the legs
    const hem = (part, tilt) => { const f = clamp((p.Lf + p.Rf) / 2, 0, 1.5), w = 1 + abs(p.Lf - p.Rf) * (has(ID.gown) ? .3 : .14); joint(out, hip, 0, 0, 0, -f * tilt, 0, 0); const c = part === ID.coat; m2.makeScale(B.tx * (c ? .93 : 1), (kid ? c ? .72 : 1 : c ? .95 : 1.45) * (part === ID.gown || part === ID.pinafore || part === ID.sash ? 1 - .42 * f / 1.5 : 1), w * B.tx * (c ? .93 : 1)); put(part, out.multiply(m2)); };
    joint(hip, root, p.dx, HIP + p.lift, p.dz, p.pitch, 0, p.roll); m2.makeScale(B.tx, 1, B.tx); put(ID.pelvis, out.multiplyMatrices(hip, m2)); if (has(ID.skirt)) hem(ID.skirt, .75); if (has(ID.coat)) hem(ID.coat, .7); if (has(ID.gown)) { hem(ID.gown, .72); if (has(ID.pinafore)) hem(ID.pinafore, .72); if (has(ID.sash)) hem(ID.sash, .72); }
    joint(chest, hip, 0, .015, 0, p.tp, p.ty, p.tr); m2.makeScale(...body); trunkM.multiplyMatrices(chest, m2); for (const n of ONBODY) put(n, trunkM); if (s.paint.gear >= 0 && s.paint.gear !== ID.dots) put(s.paint.gear, trunkM); if (a.bag) this.put(ID.bag, trunkM, c[ID.bag]);
    joint(head, chest, 0, .325 * B.ty, .012, p.hp - (s.on && a.rot && cos(a.rot) < -.5 ? 0 : TILT), clamp(p.hy * (1 - min(1, abs(s.gaze))) + s.gaze, -1.3, 1.3), p.hr, 'YXZ', hs); for (const n of ONHEAD) put(n, head); { const H = s.paint.head; if (H >= 0) { if (s.paint.ring !== 1) { m2.makeScale(s.paint.ring, 1, s.paint.ring); put(H, out.multiplyMatrices(head, m2)); } else put(H, head); } if (s.paint.gear === ID.dots) put(ID.dots, head); }
    const grown = (part, f) => { if (!has(part)) return; m2.makeScale(f, f, f).setPosition(0, HY * (1 - f), 0); put(part, out.multiplyMatrices(head, m2)); }; for (const n of HAIR) grown(n, s.paint.flat); grown(ID.band, s.paint.band);
    if (has(ID.cap)) { const f = s.fly = (s.fly || 0) + ((s.rush ? .055 + abs(sin(s.stride)) * .05 : 0) - (s.fly || 0)) * .3; joint(out, head, 0, f, -f * .5, -f * 3.2, 0, sin(s.stride) * f); put(ID.cap, out); }
    if (has(ID.tail)) { s.tail += ((p.lift * 5 + sin(s.stride) * .25 - p.hp * .8) - s.tail) * .2; joint(out, head, 0, HY + (s.paint.closed ? -.07 : .09), -.215, s.tail + .1, 0, sin(s.stride) * .2); put(ID.tail, out); put(ID.tie, out); }
    this.look(a, p, s, time, c);
    for (const [i, d, f, u, t, e] of [[0, 1, p.lf, p.lo, p.lt, p.le], [1, -1, p.rf, p.ro, p.rt, p.re]]) {
      const up = clamp((f - 1.75) / .7), wideUp = u + max(0, (kid ? .5 : .34) - u * .7) * up; // arms go up beside the big head, not through it
      joint(out, chest, d * .148 * B.tx, .262 * B.ty, 0, 0, -d * t, 0); m2.makeRotationFromEuler(EU.set(-f, 0, d * wideUp, 'XZY')); out.multiply(m2); const wide = i ? 1 + (p.fist - 1) * .45 : 1; m2.makeScale(wide, B.arm + p.long, wide); out.multiply(m2); put(i ? ID.armR : ID.armL, out);
      const roll = i ? ID.rollR : ID.rollL; if (has(roll)) put(roll, out);
      const mate = a.hand && a.hand !== 'toolbox' && (a.hand > 0) === !i && (a.anim === 'walk' || a.anim === 'idle' || a.anim === 'run') && (kid ? a.parent : a.kid);
      const next = a.anim === 'ring' && a.ring?.[i]; if (next) { // the ring dance: every two neighbours hold hands in the middle between them
        P3.set(d * .148 * B.tx, .262 * B.ty, 0).applyMatrix4(chest); S3.set((a.x + next.x) / 2, (a.y + (next.y ?? a.y)) / 2 + (size + (next.size || .85)) * .27 + abs(sin(time * 4.2)) * .05, (a.z + next.z) / 2).sub(P3); const far = S3.length(); Q.setFromUnitVectors(DOWN, S3.divideScalar(far)); out.compose(P3, Q, S3.set(size, size * clamp(far / (.295 * size), .7, 2), size)); put(i ? ID.armR : ID.armL, out);
        joint(hands[i], out, 0, -ARM, 0, 0, 0, 0); put(i ? ID.foreR : ID.foreL, hands[i]); put(i ? ID.handR : ID.handL, hands[i]); continue;
      }
      if (mate) { // hand in hand: both arms reach for the same point between the two
        P3.set(d * .148 * B.tx, .262 * B.ty, 0).applyMatrix4(chest); S3.set(a.x + (mate.x - a.x) * (kid ? .52 : .48), a.y + .5, a.z + (mate.z - a.z) * (kid ? .52 : .48)).sub(P3); const far = S3.length(); Q.setFromUnitVectors(DOWN, S3.divideScalar(far)); out.compose(P3, Q, S3.set(size, size * clamp(far / (.295 * size), .7, 1.7), size)); put(i ? ID.armR : ID.armL, out);
        joint(hands[i], out, 0, -ARM, 0, 0, 0, 0); put(i ? ID.foreR : ID.foreL, hands[i]); put(i ? ID.handR : ID.handL, hands[i]); continue;
      }
      const H = hands[i]; joint(H, out, 0, -ARM, 0, -e, 0, 0);
      const g = i ? s.grabR : s.grab, to = i && !s.both ? s.toR || s.to : s.to; if (g > .02 && to) { // the hand goes to a place on the head, s.to (for both hands: mirrored; s.toR: the right one alone); the elbow points outwards
        S3.fromArray(to); if (i && s.both) S3.x *= -1; S3.y += HY; S3.applyMatrix4(head); const T = P3.set(0, -.15, 0).applyMatrix4(H).lerp(S3, g).clone(), S = P3.set(d * .148 * B.tx, .262 * B.ty, 0).applyMatrix4(chest).clone(), E = S.clone().lerp(T, .5), k = B.arm * size, far = S.distanceTo(T), side = S3.set(d, -.35, 0).transformDirection(chest), l = max(.15 * k, far * .52); E.addScaledVector(side, Math.sqrt(max(0, l * l - far * far / 4)));
        for (const [m, a, b] of [[out, S, E], [H, E, T]]) { const d = a.distanceTo(b); Q.setFromUnitVectors(DOWN, S3.subVectors(b, a).divideScalar(d)); m.compose(a, Q, S3.set(size, d / .15, size)); } put(i ? ID.armR : ID.armL, out); put(i ? ID.rollR : ID.rollL, out);
      } put(i ? ID.foreR : ID.foreL, H); if (i && p.fist > 1.01) { const g = p.fist / (1 + (p.fist - 1) * .45); m2.makeScale(g, 1, g); put(ID.handR, out.multiplyMatrices(H, m2)); } else put(i ? ID.handR : ID.handL, H); m2.makeTranslation(0, -.15, .012); H.multiply(m2);
    }
    for (const [i, d, f, u, k] of [[0, 1, p.Lf, p.Lo, p.Lk], [1, -1, p.Rf, p.Ro, p.Rk]]) { joint(out, hip, d * .073 * B.tx, 0, 0, -f, 0, d * u, 'XZY'); joint(shinM, out, 0, -LEG, 0, k, 0, 0); m2.makeScale(1, LEG / .2, 1); put(i ? ID.thighR : ID.thighL, out.multiply(m2)); m2.makeScale(1, (SHIN - .045) / .17, 1); put(i ? ID.shinR : ID.shinL, out.multiplyMatrices(shinM, m2)); put(i ? ID.bootR : ID.bootL, out); m2.makeTranslation(0, -SHIN, 0); put(i ? ID.shoeR : ID.shoeL, out.multiplyMatrices(shinM, m2)); if (s.ski) { P3.setFromMatrixPosition(out).applyMatrix4(m2.copy(root).invert()); m2.makeTranslation(P3.x, .02, P3.z + .02); this.put(i ? ID.skiR : ID.skiL, out.multiplyMatrices(root, m2)); } }
    if (s.ski) for (const i of [0, 1]) { P3.setFromMatrixPosition(hands[i]); out.compose(P3, Q.setFromEuler(EU.set(s.ski + (i ? p.rf : p.lf) * .3, turn, 0, 'YXZ')), S3.set(size, size, size)); this.put(i ? ID.poleR : ID.poleL, out); }
    if (s.sledge) this.put(ID.sledge, root); if (s.tube !== undefined) this.put(ID.tube, joint(out, root, 0, s.tube, 0, 0, 0, 0)); if (s.broom) this.put(ID.broom, joint(out, hip, 0, -.075, .12, -PI / 2, 0, 0));
    if (s.horn) this.put(ID.horn, joint(out, head, 0, HY - .1, .2, 0, 0, 0)); if (s.kite) this.kite(a, s, size, time); if (s.way) this.held(a, p, s, size, turn, time);
    if (a.tray) { if (s.on) { m2.makeScale(1 / size, 1 / size, 1 / size).setPosition(0, .53 / size, .43 / size); out.multiplyMatrices(root, m2); } else joint(out, hip, 0, .16, .25, 0, 0, 0); this.put(ID.tray, out); this.put(ID[a.tray] ?? ID.soup, out); }
    if (a.hand === 'toolbox') { // hangs from the fist, always upright; on the floor it jumps a little at every blow
      if (STILL.has(a.anim)) joint(out, root, -.36, .25 + (s.knock || 0) * .05, .02, 0, .35, 0); else { P3.setFromMatrixPosition(hands[1]); out.compose(P3, Q.setFromEuler(EU.set(sin(s.stride) * (a.anim === 'idle' ? 0 : s.rush ? .45 : .16), turn, 0, 'YXZ')), S3.set(size, size, size)); }
      this.put(ID.toolbox, out);
    }
    if (s.thumb > .1 && has(ID.thumb)) { P3.setFromMatrixPosition(hands[1]); const f = size * 1.6 * s.thumb; out.compose(P3, Q.setFromEuler(EU.set(0, turn, 0)), S3.set(f, f, f)); put(ID.thumb, out); }
    if (a.ball) this.throwBall(a, s, size, time);
    for (const t of s.tools) {
      if (t === ID.mop) joint(out, root, s.mop * .2, 0, .36 + abs(s.mop) * -.04, -.32, s.mop * .3, -s.mop * .18);
      else if (t === ID.plate) joint(out, hands[0], -.02, -.05, .03, .9, 0, 0);
      else if (t === ID.plane) joint(out, hands[1], 0, -.02, .04, -PI / 2 + .3, 0, 0, 'YXZ', 1.9);
      else if (t === ID.egg || t === ID.beaker) { P3.setFromMatrixPosition(hands[0]); out.compose(P3, Q.setFromEuler(EU.set(0, turn, 0)), S3.set(size, size, size)); }
      else if (t === ID.stickL) joint(out, hands[0], 0, 0, 0, .35, 0, 0); else if (t === ID.stickR || t === ID.probe) joint(out, hands[1], 0, 0, 0, t === ID.probe ? 1.2 : .35, 0, 0);
      else if (t === ID.pointer) joint(out, hands[1], 0, 0, 0, 1.15, 0, 0);
      else if (a.anim === 'repair') joint(out, hands[1], 0, 0, 0, 0, 0, 0, 'YXZ', 1.35);
      else out.copy(hands[1]);
      this.put(t, out);
    }
    // a thrown plane flies on by itself, whatever its owner does next
    if (s.launch) { s.launch = false; s.flight = { t: time, from: root.clone() }; }
    if (s.flight) { const f = time - s.flight.t; if (f > 2.4) s.flight = null; else { joint(out, s.flight.from, sin(f * 2) * .35, .95 + sin(f * 1.7) * .95 - f * f * .15, .3 + f * 1.8, -.5 + f * .55, sin(f * 2 + 1.2) * .5, sin(f * 5) * .35, 'YXZ', 2.4); this.put(ID.plane, out); } }
  }
}
export const height = a => (a.size || .85) * (a.look?.hat || a.costume === 'bun' || a.part === 'tomte' ? 1.12 : a.part === 'star' ? 1.4 : a.part === 'crown' || a.kind === 'guest' ? 1.1 : 1) * (a.kind === 'kid' ? 1.05 : 1.16) * (a.anim === 'swing' || onSeat(a) ? .75 : 1);
