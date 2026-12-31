// Furniture, the yard, vehicles. Origin: middle of the footprint on the ground, front faces south (+z). Fat and round: sizes are in wiki/style/passport.md.
// What stands at a wall keeps its back in front of z -.4, because the wall takes .1 of the cell. Places people use are in src/spots.js.
import * as THREE from 'three';
import { Kit, FAR, thingKit, assemble, mix, dim, soften, soft, scales, sweep, lathe, arch } from './kit.js';
import { THINGS } from '../things/index.js';
import { TOWN, TOWN_PARTS, TOWN_MOVE } from './town.js';
import { C } from './palette.js';
import { HIDDEN } from './hidden.js';
export const MAT = soften(new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide })); // both sides: models have no undersides, see cut()
export const BOARD = { w: 1.8, h: .88, y: 1.22, z: -.285 }; // where chalk goes: just in front of the green
const PI = Math.PI, TAU = PI * 2, SS = [-1, 1];
// The same "random" every time
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const PINK = mix(C.red, C.white, .55), PAGE = mix(C.white, C.cream, .35), TOYS = [C.red, C.blue, C.yellow, C.green, C.orange, C.teal];

/* ---------- small things that come back everywhere. y is always the surface they stand on ---------- */
const plate = (k, w, t, d, x, y, z, c, R = .14, o = {}) => k.pad(w, t, d, x, y - t / 2, z, c, { R, r: t * .45, ...o }); // y: its upper side
const legs = (k, w, d, h, z, t, c, foot, out = .05) => { for (const a of SS) for (const b of SS) k.leg(a * (w + out), z + b * (d + out * .7), a * w, h, z + b * d, t, c, foot); };
const paper = (k, x, y, z, ry = 0, s = 1, marks = C.blue) => k.at(x, y, z, ry, () => { k.slab(.2 * s, .014, .25 * s, 0, .007, 0, C.white); if (marks) for (const q of [-.06, 0, .06]) k.slab(.13 * s, .004, .018, q ? 0 : -.015, .016, q * s, marks); });
const book = (k, x, y, z, c, ry = 0, w = .2, h = .065, d = .25) => k.at(x, y, z, ry, () => { k.box(w, h, d, 0, h / 2, 0, c, { r: h * .3, R: .025, n: 1, nR: 1 }); k.slab(w * .9, h * .5, .02, .012, h / 2, d / 2 - .004, PAGE); });
const openBook = (k, x, y, z, ry = 0, c = C.red) => k.at(x, y, z, ry, () => { k.slab(.36, .016, .25, 0, .008, 0, c); for (const s of SS) k.box(.165, .035, .22, s * .083, .028, 0, C.white, { r: .015, R: .02, n: 1, nR: 1, rz: s * .1 }); for (const s of SS) for (const q of [-.05, .01, .07]) k.slab(.1, .004, .014, s * .085, .05, q, C.metal, { rz: s * .1 }); });
const pencil = (k, a, b, c) => { k.bar(a, b, .02, c, { own: 1, seg: 6 }); };
const apple = (k, x, y, z, r = .07) => { k.pillow(r * 2, r * 1.8, r * 2, x, y + r * .85, z, C.red, { p: 2.3, sx: 10, sy: 7 }); k.bar([x, y + r * 1.6, z], [x + .015, y + r * 2.2, z], .012, C.woodDark, { own: 1, seg: 5 }); k.pillow(.07, .02, .04, x + .035, y + r * 2.05, z, C.leafLight, { p: 2, sx: 6, sy: 4, rz: .3 }); };
const cup = (k, x, y, z, c, r = .05, h = .11) => k.lathe([[r * .75, 0], [r, h * .3], [r * 1.05, h], [r * .8, h, 1], [r * .7, h * .75]], x, y, z, c, { seg: 10 });
// Flower heads and splats: a flat thing with n round lobes
const pane = (k, s, x, y, z, w, h, c, o = {}) => k.at(s * x, y, z, s * PI / 2, () => k.relief([w, h], .05, 0, 0, -.02, c, { r: .02, R: .13, ...o }), o.tip); // a window on the side s of a car
const lobes = (n, r, deep, t, k = 4) => { const P = []; for (let i = 0; i < n * k; i++) { const a = -i / (n * k) * TAU, q = r * (1 - deep * (1 - Math.abs(Math.cos(a * n / 2)) ** .7)); P.push([Math.cos(a) * q, Math.sin(a) * q]); } return soft(P.map(([x, z], i) => { const [a, b] = P[(i + 1) % P.length], [c, d] = P[(i + P.length - 1) % P.length], l = Math.hypot(a - c, b - d); return [x, z, -(d - b) / l, (c - a) / l]; }), t, { path: 1, r: t * .45, rb: 0, open: 1 }); };
const flower = (k, x, y, z, s, c, rx = .35, ry = 0) => k.at(x, y, z, ry, () => { k.add(lobes(5, s, .4, s * .42), c, 0, 0, 0); k.pillow(s * .75, s * .5, s * .75, 0, s * .2, 0, c === C.yellow ? C.orange : C.yellow, { p: 2, sx: 8, sy: 5 }); }, rx);
const leaf = (k, x, y, z, l, ry, rx, c) => k.pillow(l * .62, l * .2, l, x, y, z, c, { p: 2.2, sx: 8, sy: 6, ry, rx });
const potOf = (k, r, h, c, x = 0, z = 0, lip = dim(c, .92)) => { k.lathe([[0, 0], [r * .66, 0], [r * .74, h * .06], [r * .98, h * .72]], x, 0, z, c, { seg: 16 }); k.lathe([[r * .98, h * .7], [r * 1.14, h * .74], [r * 1.16, h * .94], [r * 1.05, h], [r * .86, h * .97], [r * .84, h * .86], [0, h * .86]], x, 0, z, lip, { seg: 16 }); };
const soil = (k, r, y, x = 0, z = 0) => k.lathe([[r, 0], [r * .5, .03], [0, .045]], x, y, z, C.soil, { seg: 14 });
const crown = (k, y, r, c = C.leaf, light = C.leafLight, seed = 1, o = {}) => { const R = seeded(seed * 131 + 7), a0 = R() * TAU, B = [[0, 0, 0, r * .9]]; for (let i = 0; i < 5; i++) { const a = a0 + i * TAU / 5 + (R() - .5) * .4; B.push([Math.sin(a) * r * .62, (R() - .72) * r * .42, Math.cos(a) * r * .62, r * (.5 + R() * .1)]); } B.push([(R() - .5) * r * .5, r * .5, (R() - .5) * r * .4, r * .56]); k.blob(B, o.x || 0, y, o.z || 0, c, { light, melt: 32, detail: o.detail ?? 6, flat: -r * .66 }); };
const trunk = (k, h, r, c = C.woodDark, x = 0, z = 0) => k.lathe([[r * 1.55, 0], [r * 1.15, h * .1], [r * .86, h * .4], [r * .8, h]], x, 0, z, c, { seg: 10 });
const patch = (k, w, d, c = C.sand, R = .5, y = .035) => k.pad(w, y, d, 0, y / 2, 0, c, { R, r: y * .8, rb: 0, open: 1, n: 1 });
const signPost = (k, x, z, h, c) => { k.lathe([[.1, 0], [.1, .05], [.05, .09]], x, 0, z, C.metalDark, { seg: 10 }); k.bar([x, 0, z], [x, h, z], .045, c, { own: 1, seg: 9 }); };

// A basketball lying at x, y, z
const ball = (k, x, y, z, r) => { k.ball(r, x, y, z, C.orange, { seg: 12 }); for (const o of [{}, { ry: PI / 2 }, { rx: PI / 2 }]) k.ring(r * 1.0, .011, x, y, z, C.dark, { ...o, seg: 3, n: 14, thin: 1 }); };
const net = (k, a, b, c, d, n, m, col = C.white) => { const P = (u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v); for (let i = 0; i <= n; i++) k.bar(P(i / n, 0), P(i / n, 1), .0085, col, { seg: 3, open: 1 }); for (let j = 1; j <= m; j++) k.bar(P(0, j / m), P(1, j / m), .0085, col, { seg: 3, open: 1 }); };
function chairAt(k, z, dir, c, x = 0) { // dir 1: the back rest is towards +z. The seat is at .26
  plate(k, .42, .09, .38, x, .262, z, c, .14); k.at(x, .51, z + dir * .175, 0, () => k.add(soft([.42, .27], .085, { R: .13, r: .038 }).rotateX(PI / 2), c), dir * .12);
  for (const s of SS) { k.leg(x + s * .165, z - dir * .15, x + s * .12, .2, z - dir * .1, .036, C.metalDark, C.dark); k.leg(x + s * .165, z + dir * .17, x + s * .12, .2, z + dir * .12, .036, C.metalDark, C.dark); k.bar([x + s * .12, .2, z + dir * .15], [x + s * .12, .48, z + dir * .185], .036, C.metalDark, { own: 1, open: 1 }); }
}

// Every piece gets (k, colour, v): v is its number among the same things, for small differences (see VARIANTS)
const M = {
  /* ---- classroom ---- */
  desk(k, _, v = 0) {
    plate(k, .9, .1, .45, 0, .5, -.165, C.woodLight, .15); k.pad(.7, .08, .32, 0, .37, -.165, C.metal, { R: .08, r: .03, n: 1 }); legs(k, .32, .12, .4, -.165, .046, C.metalDark, C.red);
    if (v === 1) { openBook(k, -.08, .5, -.17, .05, C.green); apple(k, .3, .5, -.22, .065); }
    else if (v === 2) { paper(k, -.02, .5, -.16, -.12, 1, null); k.pillow(.1, .02, .1, -.01, .518, -.19, C.yellow, { p: 2, sx: 8, sy: 4 }); k.slab(.12, .008, .03, -.02, .518, -.09, C.green, { ry: -.12 }); [C.red, C.blue, C.orange].forEach((c, i) => pencil(k, [.2 + i * .055, .52, -.24], [.22 + i * .06, .52, -.08], c)); k.pillow(.13, .06, .1, -.32, .53, -.22, PINK, { p: 4, sx: 8, sy: 6 }); }
    else if (v === 3) { book(k, .26, .5, -.17, C.blue, .1); book(k, .25, .565, -.17, C.yellow, -.15, .18, .06, .22); paper(k, -.06, .5, -.16, .1); cup(k, -.32, .5, -.25, C.orange, .055, .12); for (const [a, c] of [[-.03, C.red], [.02, C.green]]) pencil(k, [-.32 + a, .52, -.25], [-.32 + a * 2.2, .7, -.27 + a], c); }
    else { paper(k, -.06, .5, -.16, .12); book(k, .27, .5, -.17, C.red, -.12); pencil(k, [-.37, .52, -.08], [-.25, .52, -.25], C.yellow); }
    chairAt(k, .24, 1, C.blue);
  },
  tdesk(k) {
    plate(k, .98, .11, .5, 0, .56, .21, C.wood, .15); for (const s of SS) { k.box(.32, .44, .4, s * .3, .23, .21, C.woodDark, { r: .05, R: .07, n: 1 }); for (const y of [.14, .33]) { k.relief([.24, .15], .04, s * .3, y, .405, C.wood, { R: .05 }); k.ball(.03, s * .3, y, .455, C.yellow, { seg: 7 }); } } k.box(.36, .3, .06, 0, .32, .35, C.woodDark, { r: .02, n: 1 });
    apple(k, -.36, .56, .1, .085); book(k, .32, .56, .2, C.blue, .1, .24, .075, .28); book(k, .31, .635, .2, C.yellow, -.14, .22, .07, .26); paper(k, .0, .56, .18, -.1, 1.05, C.red); cup(k, -.17, .56, .33, C.white, .055, .1); k.ring(.035, .013, -.235, .61, .33, C.white, { n: 8 }); k.lathe([[.045, 0], [0, .005]], -.17, .645, .33, C.woodDark, { seg: 8 });
    chairAt(k, -.24, -1, C.teal);
  },
  board(k) { // only the frame and the green: what is written on it is in world/chalk.js
    k.add(soft([1.98, 1.08], .1, { R: .15, r: .045, rb: 0, open: 1 }).rotateX(PI / 2), C.wood, 0, BOARD.y, -.345); k.relief([1.81, .9], .012, 0, BOARD.y, -.345 + .042, C.board, { R: .08, r: .004 }); k.pad(1.7, .06, .16, 0, .7, -.27, C.woodLight, { R: .06 });
    k.box(.2, .09, .1, .42, .775, -.27, C.blue, { r: .03, n: 1 }); k.slab(.19, .03, .1, .42, .742, -.268, C.cream); for (const [x, c, a] of [[-.3, C.white, .2], [-.16, C.yellow, -.3], [-.02, C.white, .05]]) k.bar([x - .045, .752, -.27 + a * .05], [x + .045, .752, -.27 - a * .05], .022, c, { own: 1, seg: 6 });
  },
  shelf(k, _, v = 0) {
    const T = .1, z = -.21, R = seeded(11 + v * 37), cols = [...TOYS, C.white]; k.box(.88, 1.22, .06, 0, .62, -.355, C.woodDark, { r: .01, n: 1, top: [.93, 1] });
    for (const s of SS) k.box(T, 1.24, .34, s * .405, .62, z, C.wood, { r: .04, R: .05, rz: s * .03, n: 1 }); plate(k, 1, .13, .39, 0, 1.33, -.2, C.wood, .13); for (const y of [.08, .46, .85]) k.box(.76, .085, .32, 0, y, z, C.wood, { r: .035, R: .02, n: 1, nR: 1 });
    for (const [y, to] of [[.503, .33], [.893, v % 2 ? .0 : .1]]) { let x = -.345; while (x < to - .06) { const w = .085 + R() * .035, h = .2 + R() * .08, lean = R() < .2 ? -.14 : 0, c = cols[Math.floor(R() * 7)]; k.box(w, h, .22, x + w / 2 - lean * .1, y + h / 2, z + .03, c, { r: w * .32, R: .03, n: 1, nR: 1, rz: lean }); x += w + .005; } }
    k.box(.31, .23, .25, -.185, .235, z + .02, C.teal, { r: .05, R: .07, n: 1 }); k.box(.29, .2, .25, .18, .22, z + .02, C.yellow, { r: .05, R: .07, n: 1 }); for (const [x, c] of [[-.185, C.white], [.18, C.white]]) k.relief([.13, .07], .016, x, .25, z + .143, c, { R: .025 });
    const y = 1.33; if (v === 1) { k.at(.22, y, z, 0, () => { potOf(k, .11, .17, C.red); for (let i = 0; i < 6; i++) { const a = i * 1.05; leaf(k, Math.sin(a) * .1, .24 + (i % 2) * .07, Math.cos(a) * .1, .22, a, -.5, i % 2 ? C.leaf : C.leafLight); } }); k.pillow(.22, .2, .2, .22, 1.0, z + .02, C.orange, { p: 3, sx: 10, sy: 7 }); }
    else if (v === 2) { book(k, .2, y, z, C.green, .15, .26, .08, .3); book(k, .21, y + .08, z, C.orange, -.1, .24, .08, .27); k.pillow(.2, .22, .2, .23, 1.02, z + .02, C.blue, { p: 3, sx: 10, sy: 7 }); k.pillow(.19, .17, .16, -.24, y + .08, z, C.yellow, { p: 2.4, sx: 9, sy: 7 }); }
    else { k.lathe([[.12, 0], [.13, .03], [.05, .07], [.04, .1]], .2, y, z, C.woodDark, { seg: 12 }); k.ball(.175, .2, y + .25, z, C.water, { seg: 12 }); for (const [a, b, d, r] of [[.06, .06, .12, .17], [.1, -.05, .1, .12]]) k.pillow(r, r, .12, .2 + a, y + .25 + b, z + d, C.green, { p: 2, sx: 8, sy: 5 }); k.pillow(.09, .1, .06, .12, y + .22, z + .14, C.leafLight, { p: 2, sx: 7, sy: 5 }); k.box(.24, .2, .22, .22, .995, z + .02, C.orange, { r: .05, R: .06, n: 1 }); }
  },
  chair(k) { // a chair in the music room, with its stand
    chairAt(k, .24, 1, C.red); for (const a of [.5, 2.6, 4.7]) k.bar([0, .1, -.25], [Math.sin(a) * .16, .025, -.25 + Math.cos(a) * .13], .025, C.dark, { own: 1, seg: 6 }); k.bar([0, .06, -.25], [0, .56, -.26], .03, C.dark, { own: 1, open: 1 });
    k.at(0, .63, -.24, 0, () => { k.add(soft([.42, .28], .05, { R: .06, r: .022, n: 1 }).rotateX(PI / 2), C.dark); for (const s of SS) k.slab(.16, .2, .012, s * .087, .015, .03, C.white); for (let i = 0; i < 4; i++) k.pillow(.03, .026, .012, -.13 + i * .085, -.01 + (i * 5 % 3) * .03, .04, C.dark, { p: 2, sx: 6, sy: 4 }); k.pad(.4, .035, .07, 0, -.12, .04, C.dark, { R: .03, n: 1 }); }, -.4);
  },
  bench(k, _, v = 0) {
    plate(k, .96, .13, .48, 0, .5, -.15, C.wood, .1); for (const a of SS) for (const b of SS) k.box(.13, .4, .13, a * .36, .2, -.15 + b * .14, C.woodDark, { r: .035, n: 1, R: .045 }); k.pad(.72, .07, .34, 0, .15, -.15, C.woodDark, { R: .05, n: 1 }); k.box(.24, .16, .2, .18, .26, -.15, C.red, { r: .04, n: 1 });
    k.box(.2, .15, .13, -.35, .56, -.03, C.blue, { r: .045, n: 1 }); k.box(.2, .15, .07, -.35, .56, .105, C.blue, { r: .03, n: 1 }); k.bar([-.46, .55, .165], [-.24, .55, .165], .022, C.metal, { own: 1, seg: 6 });
    if (v) { k.pad(.34, .1, .2, .14, .55, -.15, C.woodLight, { R: .03 }); k.pad(.18, .07, .16, .16, .635, -.15, C.red, { R: .03 }); for (const s of SS) for (const x of [.04, .25]) k.cyl(.05, .05, .04, x, .52, -.15 + s * .11, C.dark, { rx: PI / 2, seg: 10 }); }
    else { k.box(.36, .08, .15, .12, .54, -.27, C.woodLight, { ry: .15, r: .025, n: 1 }); k.box(.14, .12, .13, .34, .56, -.09, C.woodLight, { ry: .5, r: .03, n: 1 }); k.relief([[-.02, -.05, .02], [.24, -.01, .01], [.24, .03, .01], [-.02, .05, .02]], .02, 0, 0, 0, C.metal, { rx: -PI / 2, r: .006 }); k.list.at(-1).translate(-.12, .52, -.09); k.pad(.11, .05, .1, -.17, .53, -.09, C.orange, { R: .035, n: 1 }); }
    plate(k, .36, .08, .36, 0, .262, .24, C.woodLight, .17); for (const a of [.8, 2.37, 3.94, 5.5]) k.leg(Math.sin(a) * .16, .24 + Math.cos(a) * .16, Math.sin(a) * .1, .2, .24 + Math.cos(a) * .1, .034, C.metalDark, C.dark);
  },
  plant(k, _, v = 0) {
    potOf(k, .2, .3, [C.white, C.orange, C.teal][v]); soil(k, .17, .25);
    if (v === 1) { trunk(k, .75, .035, C.woodDark); crown(k, .86, .27, C.leaf, C.leafLight, 4, { detail: 5 }); }
    else if (v === 2) for (let i = 0; i < 8; i++) { const a = i * 2.4, r = i ? .05 + (i % 3) * .025 : 0, h = .72 - (i % 4) * .11; k.lathe([[.045, 0], [.062, h * .4], [.04, h * .82], [0, h]], Math.sin(a) * r, .26, Math.cos(a) * r, i % 3 ? C.leaf : C.leafLight, { seg: 7, rx: Math.cos(a) * r * 2.4, rz: -Math.sin(a) * r * 2.4, s: [1.15, 1, .7] }); }
    else for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .08 + i * .021, y = .84 - i * .04, x = Math.sin(a), z = Math.cos(a); k.bar([0, .26, 0], [x * r, y, z * r], .017, C.green, { seg: 4, own: 1, open: 1 }); leaf(k, x * (r + .11), y, z * (r + .11), .37, a, .4 + (i % 3) * .14, i % 3 ? C.leaf : C.leafLight); }
  },
  bin(k) { k.lathe([[0, 0], [.13, 0], [.155, .03], [.19, .34], [.2, .36]], 0, 0, 0, C.teal, { seg: 16 }); k.lathe([[.2, .33], [.225, .35], [.225, .4], [.2, .425], [.165, .41], [.16, .34], [0, .33]], 0, 0, 0, C.dark, { seg: 16 }); k.pillow(.14, .13, .14, .05, .41, .03, C.white, { p: 3, sx: 7, sy: 5, ry: .4, rz: .3 }); k.pillow(.12, .11, .12, -.07, .4, -.03, C.yellow, { p: 3, sx: 7, sy: 5, ry: 1 }); k.pillow(.1, .08, .1, .02, .4, -.09, PINK, { p: 3, sx: 6, sy: 5 }); },
  /* ---- wet rooms ---- */
  toilet(k) {
    k.box(.5, .36, .2, 0, .53, -.285, C.porcelain, { r: .06, R: .09 }); plate(k, .56, .08, .25, 0, .75, -.265, C.porcelain, .08); k.lathe([[.05, 0], [.045, .025], [0, .03]], 0, .75, -.265, C.metal, { seg: 10 });
    k.lathe([[.17, 0], [.175, .04], [.13, .1], [.2, .22], [.225, .28], [.2, .3], [.15, .29], [.13, .24], [0, .23]], 0, 0, -.01, C.porcelain, { seg: 18, s: [1, 1, 1.18] }); k.lathe([[.135, 0], [0, .004]], 0, .245, -.01, C.water, { seg: 14, s: [1, 1, 1.18] }); k.ring(.175, .036, 0, .305, -.01, C.blue, { rx: PI / 2, s: [1, 1.18, .7], n: 18 }); k.box(.4, .4, .07, 0, .52, -.14, C.blue, { rx: -.1, r: .03, R: .16 });
    k.cyl(.075, .075, .13, .37, .5, -.3, C.white, { rz: PI / 2, seg: 10 }); k.bar([.27, .5, -.3], [.46, .5, -.3], .025, C.metal, { own: 1, seg: 6 }); k.lathe([[0, 0], [.075, 0], [.085, .1], [.06, .13]], -.37, 0, -.28, C.teal, { seg: 10 }); k.bar([-.37, .1, -.28], [-.35, .38, -.29], .024, C.white, { own: 1, seg: 6 });
  },
  sink(k) {
    k.box(.84, .42, .4, 0, .21, -.18, C.teal, { r: .05, n: 1 }); for (const s of SS) { k.relief([.34, .3], .035, s * .19, .21, .02, mix(C.teal, C.white, .2), { R: .07 }); k.ball(.03, s * .07, .26, .065, C.yellow, { seg: 7 }); }
    k.pad(.94, .15, .52, 0, .485, -.13, C.porcelain, { R: .15, r: .06 }); k.lathe([[.2, .012], [.15, .008], [.0, .004]], 0, .556, -.08, C.water, { seg: 16, s: [1.35, 1, .8] }); k.ring(.2, .02, 0, .557, -.08, C.porcelain, { rx: PI / 2, s: [1.35, .8, .8], n: 18 });
    k.add(sweep([[-.035, -.025], [.035, -.025], [.035, .025], [-.035, .025]], [[0, .54, -.3], [0, .68, -.3], [0, .74, -.27], [0, .74, -.2], [0, .69, -.16]]), C.metal); for (const s of SS) k.pillow(.09, .06, .09, s * .13, .58, -.29, s > 0 ? C.blue : C.red, { p: 3, sx: 8, sy: 5 });
    k.box(.74, .66, .06, 0, 1.18, -.36, C.white, { r: .028, R: .2 }); k.relief([.6, .52], .016, 0, 1.18, -.332, C.glass, { R: .14, r: .006 }); for (const [x, w] of [[-.13, .06], [-.03, .03]]) k.slab(w, .34, .004, x, 1.2, -.314, C.white, { rz: -.4 }); k.lathe([[.045, 0], [.05, .09], [.02, .11], [.018, .15]], .34, .56, -.26, C.orange, { seg: 9 });
  },
  /* ---- food ---- */
  table(k, _, v = 0) {
    plate(k, 1.84, .11, .78, 0, .5, 0, C.woodLight, .2); k.pad(1.5, .08, .46, 0, .36, 0, C.metal, { R: .1, n: 1 }); for (const s of SS) { k.bar([s * .62, .08, 0], [s * .6, .34, 0], .08, C.metalDark, { own: 1, open: 1 }); k.bar([s * .62, .06, -.68], [s * .62, .06, .68], .055, C.metalDark, { own: 1, seg: 8 }); for (const q of SS) k.bar([s * .62, .06, q * .72], [s * .62, .2, q * .72], .055, C.metalDark, { own: 1, open: 1 }); }
    for (const s of SS) plate(k, 1.8, .09, .34, 0, .262, s * .74, C.red, .16);
    if (v) { k.lathe([[0, 0], [.09, 0], [.16, .07], [.165, .09], [.14, .08], [0, .05]], .05, .5, 0, C.blue, { seg: 14 }); for (const [x, z, c] of [[-.01, .02, C.orange], [.1, .04, C.leafLight], [.06, -.06, C.red], [.05, .01, C.yellow]]) k.pillow(.1, .1, .1, x, .6 + (c === C.yellow ? .06 : 0), z, c, { p: 2.3, sx: 8, sy: 6 }); cup(k, -.36, .5, .02, C.yellow, .05, .11); }
    else { k.lathe([[0, 0], [.08, 0], [.1, .05], [.09, .16], [.065, .2], [.078, .23], [.06, .21], [0, .2]], .02, .5, 0, C.glass, { seg: 12 }); k.ring(.05, .018, .12, .62, 0, C.glass, { n: 9 }); k.lathe([[0, 0], [.085, 0], [.13, .07], [.12, .09], [0, .05]], -.27, .5, 0, C.yellow, { seg: 12 }); apple(k, -.3, .55, .02, .045); k.pillow(.09, .09, .09, -.23, .6, -.02, C.leafLight, { p: 2.3, sx: 8, sy: 6 }); k.box(.16, .12, .09, .28, .56, 0, C.white, { r: .03, n: 1 }); k.slab(.12, .05, .04, .28, .625, 0, C.teal); }
  },
  counter(k) {
    k.box(.94, .44, .58, 0, .22, -.09, C.white, { r: .06, R: .1, n: 1 }); plate(k, 1, .09, .64, 0, .5, -.07, C.metal, .1); for (const s of SS) { k.relief([.38, .3], .035, s * .21, .21, .195, C.cream, { R: .07 }); k.box(.16, .04, .05, s * .21, .3, .24, C.metalDark, { r: .015, n: 1 }); }
    for (const [x, c, d] of [[-.31, mix(C.woodDark, C.red, .15), 1], [0, C.cream, .9], [.31, C.green, 1]]) { k.pad(.28, .08, .42, x, .52, -.12, C.metalDark, { R: .06, n: 1 }); k.pad(.23, .06, .36, x, .545, -.12, dim(c, d), { R: .05, n: 1 }); for (let i = 0; i < 5; i++) k.pillow(.1, .07, .1, x + (i % 2 ? .05 : -.05), .58, -.24 + i * .06, c, { p: 2.4, sx: 7, sy: 5, ry: i }); }
    for (const s of SS) k.bar([s * .45, .5, -.32], [s * .45, .94, -.28], .03, C.metal, { own: 1, seg: 7 }); k.pad(1, .055, .34, 0, .96, -.19, C.glass, { rx: .25, R: .1 });
  },
  stove(k) {
    k.box(.94, .5, .6, 0, .25, -.09, C.metal, { r: .06, R: .1, n: 1 }); plate(k, .98, .07, .63, 0, .54, -.075, C.dark, .1); k.relief([.72, .28], .04, 0, .19, .2, C.dark, { R: .09 }); k.relief([.5, .15], .012, 0, .18, .236, C.orange, { R: .05, r: .004 }); k.bar([-.3, .36, .26], [.3, .36, .26], .03, C.white, { own: 1, seg: 7 }); for (let i = 0; i < 4; i++) k.lathe([[.045, 0], [.04, .03], [0, .04]], -.3 + i * .2, .44, .21, C.red, { rx: PI / 2, seg: 9 });
    for (const x of [-.23, .23]) for (const z of [-.23, .06]) if (!(x > 0 && z < 0)) k.ring(.1, .022, x, .545, z, x < 0 && z > 0 ? C.orange : C.metalDark, { rx: PI / 2, n: 14, s: [1, 1, .5], thin: 1, seg: 4 });
    k.lathe([[0, 0], [.13, 0], [.165, .04], [.165, .2], [.18, .22], [.165, .24], [.14, .22], [.13, .18], [0, .175]], .23, .545, -.23, C.red, { seg: 16 }); k.lathe([[.14, 0], [0, .02]], .23, .73, -.23, C.orange, { seg: 12 }); for (const s of SS) k.pillow(.07, .05, .1, .23 + s * .19, .73, -.23, C.red, { p: 3, sx: 7, sy: 5 }); k.bar([.27, .73, -.23], [.36, .95, -.25], .022, C.woodLight, { own: 1, seg: 6 });
    k.lathe([[0, 0], [.12, 0], [.17, .06], [.15, .065], [0, .03]], -.23, .55, .06, C.dark, { seg: 14 }); k.bar([-.23, .59, .2], [-.23, .61, .4], .03, C.woodDark, { own: 1, seg: 7 }); k.pillow(.17, .03, .15, -.24, .6, .06, C.white, { p: 2.4, sx: 9, sy: 4 }); k.pillow(.07, .05, .07, -.23, .62, .05, C.yellow, { p: 2, sx: 7, sy: 5 });
    k.box(.94, 1, .04, 0, 1.04, -.375, mix(C.metal, C.white, .6), { r: .01, n: 1 }); k.box(.96, .3, .5, 0, 1.54, -.14, C.metal, { top: [.5, .55], r: .06, R: .1, n: 1 }); k.box(.4, .34, .26, 0, 1.82, -.24, C.metal, { r: .05, n: 1 }); k.pad(1, .07, .53, 0, 1.4, -.13, C.white, { R: .1, n: 1 });
  },
  fridge(k) {
    k.box(.88, 1.46, .56, 0, .76, -.11, mix(C.teal, C.white, .55), { r: .1, R: .16, belly: .015 }); k.relief([.76, .4], .05, 0, 1.22, .165, mix(C.teal, C.white, .72), { R: .13 }); k.relief([.76, .82], .05, 0, .57, .165, mix(C.teal, C.white, .72), { R: .13 }); for (const [y, h] of [[1.14, .1], [.76, .13]]) k.bar([-.28, y - h, .245], [-.28, y + h, .245], .032, C.metalDark, { own: 1, seg: 7 });
    k.slab(.2, .24, .012, .1, .72, .222, C.white, { rz: .08 }); k.pillow(.09, .09, .02, .08, .73, .232, C.yellow, { p: 2, sx: 8, sy: 5 }); k.slab(.12, .02, .006, .1, .65, .231, C.green, { rz: .08 }); for (const [x, y, c] of [[.12, .82, C.red], [.23, 1.27, C.red], [.03, 1.31, C.blue], [.14, 1.15, C.yellow]]) k.pillow(.075, .075, .04, x, y, .232, c, { p: 3, sx: 7, sy: 5 });
    k.lathe([[0, 0], [.12, 0], [.18, .1], [.17, .12], [0, .07]], .14, 1.49, -.1, C.orange, { seg: 12 }); for (const [x, z] of [[.1, -.1], [.2, -.06], [.16, -.17]]) k.pillow(.11, .11, .11, x, 1.6, z, C.leafLight, { p: 2.2, sx: 8, sy: 6 }); for (const s of SS) k.pad(.14, .06, .4, s * .3, .03, -.11, C.dark, { R: .05, n: 1 });
  },
  /* ---- staff, gym, music ---- */
  sofa(k) {
    const A = C.teal, B = mix(C.teal, C.white, .2); k.box(1.7, .2, .66, 0, .15, .0, A, { r: .07, R: .12, n: 1 }); k.box(1.72, .54, .24, 0, .36, -.265, A, { r: .11, R: .18, rx: -.06 });
    for (const s of SS) { k.pillow(.76, .2, .62, s * .38, .215, .07, B, { p: 4.5, sx: 16, sy: 8 }); k.pillow(.74, .4, .2, s * .38, .46, -.16, B, { p: 4, sx: 14, sy: 8, rx: -.16 }); k.box(.24, .4, .72, s * .85, .26, .02, A, { r: .11, R: .11 }); for (const z of [-.25, .28]) k.leg(s * .76, z, s * .74, .1, z, .045, C.woodDark); }
    k.pillow(.32, .3, .15, -.58, .44, -.02, C.yellow, { p: 3.4, sx: 12, sy: 8, rx: -.3, rz: .2 }); k.pillow(.27, .25, .14, .6, .42, -.02, C.red, { p: 3.4, sx: 12, sy: 8, rx: -.3, rz: -.25 });
  },
  hoop(k) {
    for (const s of SS) { k.bar([s * .32, 0, -.33], [s * .3, 1.4, -.33], .055, C.metalDark, { own: 1, seg: 8 }); k.box(.17, .7, .15, s * .32, .38, -.31, C.blue, { r: .065, n: 2 }); } k.box(1, .72, .09, 0, 1.56, -.29, C.white, { r: .04, R: .16 });
    for (const [w, h, x, y] of [[.44, .05, 0, 1.7], [.44, .05, 0, 1.42], [.05, .3, -.2, 1.56], [.05, .3, .2, 1.56]]) k.slab(w, h, .02, x, y, -.243, C.red); k.box(.14, .1, .1, 0, 1.36, -.23, C.orange, { r: .03, n: 1 }); k.ring(.18, .034, 0, 1.36, -.04, C.orange, { rx: PI / 2, seg: 8, n: 18 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, b = a + .4; for (const [p, q] of [[a, b], [b, a]]) k.bar([Math.sin(p) * .17, 1.35, -.04 + Math.cos(p) * .17], [Math.sin(q) * .1, 1.08, -.04 + Math.cos(q) * .1], .0085, C.white, { seg: 3 }); }
    ball(k, .33, .15, .02, .15);
  },
  mat(k) { k.pad(.97, .1, .97, 0, .05, 0, C.blue, { R: .15, r: .045 }); for (const q of [-.16, .16]) k.slab(.9, .004, .02, 0, .101, q, dim(C.blue, .8)); for (const s of SS) k.pad(.08, .04, .24, s * .49, .055, 0, C.white, { R: .035, n: 1 }); k.add(lobes(5, .13, .35, .02), C.yellow, 0, .1, 0); },
  piano(k) {
    const A = dim(C.woodDark, .72), B = dim(C.woodDark, .9); k.box(1.76, 1, .32, 0, .54, -.225, A, { r: .06, R: .1, n: 1 }); plate(k, 1.88, .11, .42, 0, 1.11, -.18, B, .13); k.box(1.72, .13, .32, 0, .45, .03, B, { r: .05, R: .08, n: 1 });
    for (let i = 0; i < 14; i++) k.pad(.106, .05, .22, -.74 + i * .1138, .53, .06, C.white, { r: .016, rb: 0, open: 1, R: .018, n: 1, nR: 1 }); for (let i = 0; i < 13; i++) if (![2, 6].includes(i % 7)) k.pad(.055, .055, .12, -.683 + i * .1138, .56, .01, C.dark, { r: .018, rb: 0, open: 1, R: .02, n: 1, nR: 1 });
    for (const s of SS) { k.lathe([[.05, 0], [.06, .05], [.045, .2], [.075, .38], [.07, .42]], s * .8, 0, .12, A, { seg: 9 }); k.box(.14, .2, .36, s * .86, .55, .03, B, { r: .055, R: .06, n: 1 }); }
    k.box(.62, .34, .05, 0, .84, -.03, B, { rx: -.18, r: .02, R: .08, n: 1 }); for (const s of SS) k.slab(.24, .27, .012, s * .125, .85, .008, C.white, { rx: -.18 }); for (let i = 0; i < 6; i++) k.pillow(.045, .036, .014, -.2 + i * .08, .8 + (i * 5 % 3) * .045, .018 - (i * 5 % 3) * .008, C.dark, { p: 2, sx: 6, sy: 4 });
    k.at(.62, 1.11, -.19, 0, () => { potOf(k, .085, .14, C.red); crown(k, .23, .12, C.leaf, C.leafLight, 3, { detail: 3 }); for (const [x, y, z] of [[.05, .28, .08], [-.07, .25, .07], [0, .34, .02]]) k.pillow(.06, .05, .06, x, y, z, C.yellow, { p: 2, sx: 6, sy: 4 }); }); k.box(.12, .22, .1, -.6, 1.21, -.19, C.woodLight, { top: [.5, .6], r: .025, n: 1 }); k.bar([-.6, 1.16, -.13], [-.57, 1.3, -.135], .012, C.dark, { own: 1, seg: 5 });
    plate(k, .7, .11, .34, 0, .262, .45, C.red, .13); for (const s of SS) k.box(.09, .17, .26, s * .24, .085, .45, A, { r: .03, n: 1 });
  },
  /* ---- outside ---- */
  sandbox(k) {
    patch(k, 2.75, 2.75, C.sand, .3, .11); for (const s of SS) { k.bar([-1.25, .13, s * 1.33], [1.25, .13, s * 1.33], .14, C.wood, { own: 1, seg: 10 }); k.bar([s * 1.33, .13, -1.25], [s * 1.33, .13, 1.25], .14, C.wood, { own: 1, seg: 10 }); } for (const a of SS) for (const b of SS) k.lathe([[0, 0], [.2, 0], [.235, .04], [.245, .12], [.245, .2], [.225, .275], [.18, .33], [.1, .365], [0, .378]], a * 1.27, 0, b * 1.27, a * b > 0 ? C.red : C.yellow, { seg: 24 });
    const S = C.sand, D = mix(C.sand, C.wood, .3); k.lathe([[.85, 0], [.62, .06], [.4, .1], [0, .12]], 0, .1, -.15, D, { seg: 30 }); const tower = (x, z, r, h, roof) => { k.lathe([[r * 1.15, 0], [r, h * .5], [r, h], [r * 1.18, h + .02], [r * 1.18, h + .08], [r, h + .09], [0, h + .09]], x, .16, z, S, { seg: roof ? 16 : 24 }); if (roof) k.lathe([[r * 1.25, 0], [r * 1.1, r * .4], [r * .8, r * 1], [r * .45, r * 1.6], [r * .2, r * 1.95], [0, r * 2.05]], x, .16 + h + .07, z, D, { seg: 16 }); };
    tower(0, -.15, .24, .3); for (const [x, z] of [[-.36, -.42], [.36, -.42], [-.36, .14], [.36, .14]]) tower(x, z, .13, .2, 1); k.box(.7, .2, .13, 0, .26, .14, S, { r: .04, n: 1 }); k.relief(arch(.14, .1), .012, 0, .2, .205, C.woodDark, { r: .004 }); k.bar([0, .5, -.15], [0, .88, -.15], .022, C.woodDark, { own: 1, seg: 6 }); k.add(soft([.24, .15], .035, { R: .04, r: .015, n: 1 }).rotateX(PI / 2), C.red, .13, .79, -.15);
    k.lathe([[0, 0], [.11, 0], [.15, .22], [.17, .24], [.16, .26], [.13, .25], [.12, .2], [0, .2]], .95, .1, .1, C.blue, { seg: 22 }); k.ring(.14, .018, .95, .34, .1, C.yellow, { arc: PI, n: 10, ry: .4 }); k.pillow(.2, .05, .24, -.95, .14, .3, C.red, { p: 3, sx: 16, sy: 6, ry: .5 }); k.bar([-.9, .15, .38], [-.75, .17, .64], .028, C.yellow, { own: 1, seg: 7 });
    k.at(.2, .1, .92, .4, () => { k.box(.24, .16, .22, -.09, .17, 0, C.yellow, { r: .05, n: 1, top: [1.1, 1.1] }); k.box(.16, .22, .2, .13, .2, 0, C.red, { r: .05, n: 1 }); k.pad(.08, .02, .15, .215, .24, 0, C.glass, { rz: -PI / 2, R: .02, n: 1 }); for (const x of [-.1, .12]) for (const s of SS) k.cyl(.075, .075, .07, x, .075, s * .11, C.dark, { rx: PI / 2, seg: 10, n: 1 }); });
  },
  swing(k) {
    patch(k, 3.3, 1.7, C.sand, .75); for (const s of SS) { for (const b of SS) { k.bar([s * 1.36, .03, b * .62], [s * 1.2, 1.74, 0], .078, C.red, { own: 1, seg: 9 }); k.lathe([[.13, 0], [.135, .07], [.1, .13]], s * 1.36, 0, b * .62, C.dark, { seg: 10 }); } k.bar([s * 1.31, .55, -.42], [s * 1.31, .55, .42], .055, C.red, { own: 1, seg: 8, open: 1 }); k.ball(.15, s * 1.2, 1.75, 0, C.yellow, { seg: 12 }); }
    k.bar([-1.25, 1.75, 0], [1.25, 1.75, 0], .085, C.yellow, { own: 1, seg: 10 }); for (const a of SS) for (const s of SS) k.ring(.085, .03, a * .7 + s * .17, 1.75, 0, C.dark, { ry: PI / 2, n: 10 });
  },
  slide(k) {
    patch(k, 3.8, 1.6, C.sand, .7); const z = -.2; for (const x of [-1.34, -.7]) for (const s of SS) { k.bar([x, .05, z + s * .36], [x, 2.05, z + s * .36], .075, C.blue, { own: 1, seg: 9 }); k.lathe([[.12, 0], [.12, .06], [.08, .11]], x, 0, z + s * .36, C.dark, { seg: 10 }); } plate(k, .82, .13, .86, -1.02, 1.3, z, C.woodLight, .13);
    for (const s of SS) k.box(.6, .4, .07, -1.02, 1.55, z + s * .36, C.yellow, { r: .03, R: .13, n: 1 }); k.pillow(.2, .2, .04, -1.02, 1.55, z + .4, C.red, { p: 2, sx: 10, sy: 6 });
    k.at(-1.02, 2.02, z, 0, () => { for (const s of SS) for (let i = 0; i < 2; i++) k.add(scales(1.14 - i * .02, .42, 4, .1), i ? C.red : dim(C.red, .9), 0, .43 - i * .245 - .045, s * (i * .28 + .02), { rx: .72, ry: s > 0 ? 0 : PI }); k.bar([-.55, .47, 0], [.55, .47, 0], .085, C.red, { own: 1, seg: 9 }); k.cookie([[-.45, 0, .05], [.45, 0, .05], [0, .42, .08]], .86, 0, -.03, 0, C.yellow, { ry: PI / 2, r: .03, n: 1 }); k.ball(.09, .6, .47, 0, C.yellow, { seg: 9 }); k.ball(.09, -.6, .47, 0, C.yellow, { seg: 9 }); });
    for (const s of SS) k.bar([-1.76, .05, z + s * .27], [-1.36, 1.42, z + s * .27], .055, C.blue, { own: 1, seg: 8 }); for (let i = 0; i < 5; i++) { const t = (i + .75) / 5.4; k.bar([-1.76 + .4 * t, 1.37 * t, z - .27], [-1.76 + .4 * t, 1.37 * t, z + .27], .048, C.yellow, { own: 1, seg: 7, open: 1 }); }
    // the chute: one smooth trough, its bottom on the path of spots.js
    const pts = new THREE.CatmullRomCurve3([[-.85, 1.27], [-.55, 1.24], [-.2, 1.07], [.3, .7], [.75, .37], [1.15, .19], [1.5, .145], [1.8, .15]].map(([x, y]) => new THREE.Vector3(x, y, z))).getPoints(15).map(v => v.toArray()); k.add(sweep([[-.27, -.07], [-.35, .02], [-.37, .14], [-.33, .2], [-.27, .17], [-.24, .06], [-.17, .005], [0, 0], [.17, .005], [.24, .06], [.27, .17], [.33, .2], [.37, .14], [.35, .02], [.27, -.07], [0, -.09]], pts), C.yellow);
    for (const s of SS) { k.bar([.35, 0, z + s * .22], [.35, .62, z + s * .22], .055, C.blue, { own: 1, open: 1 }); k.bar([1.35, 0, z + s * .2], [1.35, .1, z + s * .2], .055, C.blue, { own: 1, open: 1 }); }
  },
  carousel(k) { k.lathe([[1.49, 0], [1.475, .02], [1.44, .033], [0, .035]], 0, 0, 0, C.sand, { seg: 52 }); k.lathe([[.5, 0], [.46, .1], [.4, .14]], 0, .02, 0, C.metalDark, { seg: 18 }); },
  stadium(k) { // pitch: half length 5.9, half width 3.3, half goal 1.1 (see spots.js)
    k.pad(13.4, .06, 8.4, 0, .03, .0, mix(C.brick, C.red, .35), { R: 1.5, r: .05, rb: 0, open: 1 }); k.pad(12.6, .02, 7.45, 0, .058, 0, C.line, { R: 1.1, r: .012, n: 1, open: 1, rb: 0 }); k.pad(12.45, .024, 7.3, 0, .058, 0, mix(C.brick, C.red, .35), { R: 1.05, r: .012, n: 1, open: 1, rb: 0 }); for (let i = 0; i < 10; i++) k.slab(1.22, .02, 6.9, -5.49 + i * 1.22, .064, 0, i % 2 ? mix(C.grass, C.leafLight, .35) : C.grass);
    const y = .078, L = 5.9, W = 3.3; for (const s of SS) { k.slab(L * 2, .006, .09, 0, y, s * W, C.line); k.slab(.09, .006, W * 2, s * L, y, 0, C.line); k.slab(.07, .006, 3.2, s * 4.6, y, 0, C.line); for (const q of SS) k.slab(1.3, .006, .07, s * 5.25, y, q * 1.6, C.line); }
    k.slab(.07, .006, W * 2, 0, y, 0, C.line); k.lathe([[1.05, 0], [1.05, .006], [.96, .006], [.96, 0]], 0, y, 0, C.line, { seg: 32 }); k.cyl(.1, .1, .008, 0, y, 0, C.line);
    for (const s of SS) { const x = s * L, q = x + s * .5, G = 1.1, H = 1.1, w = { own: 1, seg: 9 }; k.bar([x, 0, -G], [x, H, -G], .075, C.white, w); k.bar([x, 0, G], [x, H, G], .075, C.white, w); k.bar([x, H, -G], [x, H, G], .075, C.white, w); for (const z of [-G, G]) { k.bar([x, H, z], [q, .5, z], .035, C.white, w); k.bar([q, .5, z], [q, .04, z], .035, C.white, w); } k.bar([q, .5, -G], [q, .5, G], .035, C.white, w);
      net(k, [x, H, -G], [x, H, G], [q, .5, G], [q, .5, -G], 11, 3); net(k, [q, .5, -G], [q, .5, G], [q, .04, G], [q, .04, -G], 11, 2); }
    for (const x of [-3.7, 3.7]) { for (const q of [-1.2, 0, 1.2]) k.box(.16, .24, .24, x + q, .12, -3.86, C.metalDark, { r: .04, n: 1 }); plate(k, 3.1, .1, .34, x, .31, -3.84, C.blue, .13); k.box(3.1, .22, .1, x, .54, -4, C.yellow, { r: .045, R: .1, n: 1 }); }
    for (const x of [-.9, .9]) k.bar([x, 0, -3.9], [x, 1.4, -3.9], .085, C.metalDark, { own: 1 }); k.box(2.6, 1.05, .24, 0, 1.68, -3.9, C.dark, { r: .09, R: .2 }); k.relief([2.34, .8], .02, 0, 1.68, -3.78, dim(C.dark, .7), { R: .12, r: .008 }); k.text('2:1', 0, 1.68, -3.75, .115, C.flagYellow); k.at(0, 2.3, -3.9, 0, () => ball(k, 0, 0, 0, .17));
    for (const a of SS) for (const b of SS) { k.bar([a * L, 0, b * W], [a * L, .72, b * W], .035, C.white, { own: 1, seg: 7 }); k.add(soft([.28, .19], .04, { R: .05, r: .018, n: 1 }).rotateX(PI / 2), C.orange, a * (L - .15), .6, b * W); }
  },
  busstop(k) {
    k.pad(4, .1, 2, 0, .05, 0, C.pavement, { R: .3, r: .04, rb: 0, open: 1 }); k.slab(3.5, .01, .16, 0, .101, .8, C.yellow);
    for (const x of [-1.4, 1.1]) for (const z of [-.68, .12]) k.bar([x, .08, z], [x, 1.62, z], .06, C.metalDark, { own: 1, seg: 8 }); k.box(2.95, .2, 1.3, -.15, 1.72, -.27, C.blue, { rx: .07, r: .085, R: .22 }); k.box(2.3, 1, .06, -.15, .95, -.69, C.glass, { r: .02, R: .1, n: 1 }); k.box(.06, 1, .6, -1.4, .95, -.28, C.glass, { r: .02, R: .1, n: 1 }); k.box(.56, .74, .06, .66, .98, -.65, C.yellow, { r: .025, R: .09, n: 1 }); k.relief([.42, .34], .02, .66, 1.08, -.62, C.white, { R: .06 }); for (const x of [.56, .66, .76]) k.slab(.05, .05, .01, x, .8, -.61, C.red);
    plate(k, 1.6, .1, .36, -.5, .38, -.42, C.wood, .14); for (const x of [-1.02, .02]) k.box(.12, .22, .26, x, .19, -.42, C.metalDark, { r: .035, n: 1 });
    k.at(1.62, .08, .5, 0, () => { signPost(k, 0, 0, 1.6, C.metalDark); k.box(.76, .76, .12, 0, 1.92, 0, C.flagBlue, { r: .05, R: .18 }); k.box(.46, .27, .03, 0, 2.03, .065, C.white, { r: .012, R: .08, n: 1 }); k.slab(.34, .09, .02, 0, 2.06, .085, C.glassDark); for (const s of SS) k.cyl(.05, .05, .03, s * .13, 1.9, .07, C.white, { rx: PI / 2, seg: 9 }); k.text('BUSS', 0, 1.72, .07, .037, C.white); });
    k.lathe([[0, 0], [.13, 0], [.17, .36], [.19, .38], [.18, .42], [.14, .41], [.13, .34], [0, .33]], 1.55, .09, -.6, C.green, { seg: 14 });
  },
  truck(k) {
    k.pad(4, .08, 4, 0, .04, 0, C.asphalt, { R: .4, r: .035, rb: 0, open: 1 }); for (const s of SS) k.pad(.12, .008, 3.3, s * 1.25, .083, .1, C.line, { R: .05, r: .003, n: 1 }); k.pad(2.6, .008, .12, 0, .083, -1.5, C.line, { R: .05, r: .003, n: 1 });
    k.bar([-1.05, .2, -1.7], [1.05, .2, -1.7], .13, C.yellow, { own: 1, seg: 10 }); for (let i = 0; i < 4; i++) k.cyl(.134, .134, .22, -.78 + i * .52, .2, -1.7, C.dark, { rz: PI / 2, seg: 10, open: 1 }); k.at(1.68, .07, -1.66, 0, () => { signPost(k, 0, 0, 1.2, C.metalDark); k.box(.74, .74, .12, 0, 1.5, 0, C.flagBlue, { r: .05, R: .18 }); k.box(.32, .25, .04, -.09, 1.53, .07, C.white, { r: .015, R: .05, n: 1 }); k.box(.15, .18, .04, .17, 1.495, .07, C.white, { r: .015, R: .05, n: 1 }); for (const x of [-.14, .15]) k.cyl(.05, .05, .04, x, 1.38, .07, C.white, { rx: PI / 2, seg: 9 }); });
    k.box(.56, .42, .5, -1.62, .28, -1.58, C.green, { r: .07, n: 1, top: [1.06, 1.06] }); k.box(.64, .14, .58, -1.62, .54, -1.58, C.leaf, { r: .06, R: .12, n: 1 });
  },
  cars(k) {
    k.pad(8, .08, 4, 0, .04, 0, C.asphalt, { R: .4, r: .035, rb: 0, open: 1 }); for (let i = 0; i <= 4; i++) k.pad(.11, .008, 2.9, -3.86 + i * 1.93, .083, -.2, C.line, { R: .05, r: .003, n: 1 }); for (let i = 0; i < 4; i++) k.bar([-3.38 + i * 2, .13, -1.55], [-2.62 + i * 2, .13, -1.55], .085, C.yellow, { own: 1, seg: 9 });
    k.at(3.68, .07, -1.75, 0, () => { signPost(k, 0, 0, 1.25, C.metalDark); k.box(.66, .66, .12, 0, 1.52, 0, C.flagBlue, { r: .05, R: .17 }); k.text('P', 0, 1.52, .075, .085, C.white); });
  },
  tree(k, _, v = 0) {
    const h = [.8, .95, .72][v]; trunk(k, h + .3, .12); k.bar([0, h * .62, .04], [.3, h + .15, .16], .06, C.woodDark, { own: 1, seg: 6, open: 1 });
    if (v === 1) { crown(k, 1.62, .54, C.leaf, C.leafLight, 2, { detail: 6 }); k.bend(k.list.length - 1, p => { p.y = 1.62 + (p.y - 1.62) * 1.35; }); } else crown(k, 1.36, v ? .6 : .64, v ? mix(C.leaf, C.leafLight, .35) : C.leaf, C.leafLight, v + 1);
  },
  flowers(k, _, v = 0) {
    k.lathe([[.4, 0], [.46, .03], [.49, .12], [.46, .19], [.4, .2], [.36, .15]], 0, 0, 0, C.rock, { seg: 18 }); soil(k, .4, .13); const col = [C.red, C.yellow, C.white, C.orange, PINK]; k.pillow(.74, .3, .74, 0, .2, 0, C.leaf, { p: 2.4, sx: 14, sy: 6, light: C.leafLight });
    for (let i = 0; i < 10; i++) { const a = i * 2.4 + v + .5, r = i ? .2 + (i % 3) * .065 : 0; flower(k, Math.sin(a) * r, .39 - r * r * 1.3 + (i % 2) * .03, Math.cos(a) * r, .1, col[(i + v * 2) % 5], .3 + Math.cos(a) * r, 0); }
  },
  seat(k) {
    for (const z of [-.03, .17]) k.box(1.78, .085, .18, 0, .22, z, C.wood, { r: .035, R: .07, n: 1 }); for (const y of [.41, .59]) k.box(1.78, .15, .085, 0, y, -.18 - (y - .4) * .2, C.wood, { rx: -.16, r: .035, R: .06, n: 1 });
    for (const s of SS) { k.leg(s * .66, .2, s * .64, .2, .16, .05, C.pine, C.pine); k.leg(s * .66, -.2, s * .64, .2, -.12, .05, C.pine, C.pine); k.bar([s * .64, .18, -.2], [s * .64, .62, -.28], .045, C.pine, { own: 1 }); k.bar([s * .84, .24, .2], [s * .84, .42, .2], .045, C.pine, { own: 1, open: 1 }); k.bar([s * .84, .43, .22], [s * .84, .45, -.2], .05, C.pine, { own: 1, seg: 8 }); }
  },
  obin(k) { k.box(.46, .56, .46, 0, .33, 0, C.green, { r: .06, R: .13, top: [1.06, 1.06] }); k.box(.56, .17, .56, 0, .69, 0, C.pine, { r: .08, R: .17 }); k.relief([.3, .12], .03, 0, .53, .235, dim(C.dark, .6), { R: .055 }); k.pad(.34, .08, .34, 0, .035, 0, C.metalDark, { R: .08, n: 1 }); k.add(lobes(3, .11, .3, .03), C.white, 0, .29, .235, { rx: PI / 2 }); k.pillow(.05, .05, .03, 0, .29, .27, C.green, { p: 2, sx: 6, sy: 4 }); },
  rink(k) { // skating line: ellipse 3.2 x 1.7; the gate is in the south
    const N = 48, pt = (i, g = 0) => { const a = (i / N + .25) * TAU, c = Math.cos(a), s = Math.sin(a), q = 1 / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** .2; return [c * q * (3.8 + g), s * q * (2.3 + g)]; }, ring = g => Array.from({ length: N }, (_, i) => { const [x, z] = pt(i, g); return [x, z]; });
    k.pad(8, .03, 5, 0, .012, 0, C.pavement, { R: 1, r: .02, rb: 0, open: 1 }); k.add(new THREE.ShapeGeometry(new THREE.Shape(ring(0).map(([x, z]) => new THREE.Vector2(x, z)))), mix(C.white, C.glass, .4), 0, .03, 0, { rx: -PI / 2 });
    k.slab(.09, .006, 4.45, 0, .034, 0, C.red); for (const s of SS) { k.slab(.09, .006, 4.45, s * 1.35, .034, 0, C.blue); k.slab(.05, .006, 3.9, s * 3, .034, 0, C.red); } k.lathe([[.63, 0], [.63, .005], [.55, .005], [.55, 0]], 0, .031, 0, C.blue, { seg: 28 });
    for (const [x, z, a, l] of [[-2.2, .9, .4, .9], [1.9, -.8, .7, 1.1], [.7, 1.2, -.3, .8], [-.8, -1.1, -.5, 1], [2.6, 1, .9, .7]]) k.slab(l, .004, .03, x, .034, z, C.glass, { ry: a }); // scratches
    const line = []; for (let i = 0; i < N; i++) { const [x, z] = pt(i, .06); if (!(z > 2 && Math.abs(x) < .72)) line.push([x, z]); } const at = y => line.map(([x, z]) => [x, y, z]), W = [[-.06, 0], [-.06, .34], [.06, .34], [.06, 0]]; k.add(sweep(W, at(.03)), C.white); k.add(sweep([[-.09, 0], [-.11, .05], [-.06, .11], [0, .13], [.06, .11], [.11, .05], [.09, 0]], at(.35)), C.blue); k.add(sweep([[-.085, 0], [-.085, .09], [.085, .09], [.085, 0]], at(.03)), C.yellow);
    for (const s of SS) k.bar([s * .74, .02, 2.36], [s * .74, .6, 2.36], .09, C.red, { own: 1, seg: 10 });
    for (const s of SS) { const x = s * 2.45, q = x + s * .32, w = { own: 1, seg: 8 }; for (const z of [-.42, .42]) { k.bar([x, 0, z], [x, .5, z], .05, C.red, w); k.bar([x, .5, z], [q, .05, z], .028, C.red, w); } k.bar([x, .5, -.42], [x, .5, .42], .05, C.red, w); net(k, [x, .5, -.42], [x, .5, .42], [q, .04, .42], [q, .04, -.42], 6, 3); }
    for (const a of SS) { k.lathe([[.12, 0], [.12, .06], [.07, .12]], a * 3.86, 0, -2.42, C.metalDark, { seg: 10 }); k.bar([a * 3.86, .05, -2.42], [a * 3.8, 2.15, -2.42], .055, C.metalDark, { own: 1 }); k.lathe([[.0, 0], [.13, .01], [.2, .05], [.12, .17], [0, .2]], a * 3.72, 2.12, -2.36, C.dark, { seg: 12 }); k.lathe([[0, 0], [.1, .02], [.13, .06]], a * 3.72, 2.06, -2.36, C.cream, { seg: 10 }); } // lamps and little flags between them
    const cord = []; for (let i = 0; i <= 14; i++) { const u = i / 14; cord.push([-3.7 + u * 7.4, 1.98 - Math.sin(u * PI) * .36, -2.42]); } k.add(sweep([[-.014, -.01], [.014, -.01], [0, .015]], cord), C.dark); for (let i = 0; i < 14; i++) { const [x, y] = cord[i], X = (x + cord[i + 1][0]) / 2, Y = (y + cord[i + 1][1]) / 2; k.cookie([[-.13, 0, .03], [.13, 0, .03], [0, -.25, .04]], .035, X, Y, -2.42, [C.flagBlue, C.flagYellow, C.red][i % 3], { r: .014, n: 1, nR: 1 }); }
  },
  climb(k) { // the wall looks south, its face is at z -0.62
    const R = seeded(17), F = -.62, H = [2.1, 2.42, 2.25, 2.42], col = [C.cream, C.white, mix(C.cream, C.sand, .5)]; k.pad(3.95, .14, 1.55, 0, .07, .16, C.blue, { R: .3, r: .06 }); for (const x of [-.65, .65]) k.slab(.03, .004, 1.45, x, .141, .16, dim(C.blue));
    for (let i = 0; i < 4; i++) { const x = -1.44 + i * .96; k.box(.95, H[i], .2, x, H[i] / 2, F - .1, col[i % 3], { r: .04, R: .05, n: 1 }); k.box(1.02, .17, .34, x, H[i], F - .1, [C.red, C.yellow][i % 2], { r: .075, R: .1 }); k.bar([x, H[i] * .8, F - .15], [x, 0, F - .34], .055, C.metalDark, { own: 1 }); }
    k.add(lobes(5, .44, .3, .02), C.orange, -.96, .95, F, { rx: PI / 2 }); k.add(lobes(3, .46, .25, .02), C.teal, .48, 1.55, F, { rx: PI / 2 }); k.add(lobes(6, .36, .2, .02), C.yellow, 1.35, .6, F, { rx: PI / 2 });
    const hold = [C.red, C.blue, C.green, C.flagYellow, C.orange, PINK]; for (let r = 0; r < 8; r++) for (let i = 0; i < 8; i++) { const x = -1.68 + i * .47 + (r % 2) * .14 - .03, y = .3 + r * .24; if (R() < .16 || Math.abs(x) > 1.82 || y > 2) continue; const q = .13 + R() * .07; k.pillow(q * 1.3, q, .14, x, y, F + .03, hold[(i * 2 + r) % 6], { p: 2.4, sx: 6, sy: 4, rz: R() * 3 }); }
    for (const x of [-1.4, -.5, .5, 1.4]) { k.bar([x, 2.25, F + .05], [x + .1, .35, F + .12], .02, C.white, { own: 1, seg: 5 }); k.ring(.06, .022, x, 2.22, F + .06, C.metal, { n: 10 }); }
  },
  pond(k) {
    const N = 30, R = seeded(31), pt = (i, g) => { const a = i / N * TAU, w = 1 + Math.sin(a * 3 + .6) * .05 + Math.sin(a * 2) * .04; return [Math.cos(a) * (1.64 + g) * w, Math.sin(a) * (1.14 + g) * w]; }, flat = (g, y, c) => k.add(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: N }, (_, i) => { const [x, z] = pt(i, g); return new THREE.Vector2(x, -z); }))), c, 0, y, 0, { rx: -PI / 2 });
    flat(.22, .02, C.soil); flat(0, .05, dim(C.water, .85)); flat(-.25, .055, C.water); flat(-.62, .06, mix(C.water, C.white, .2)); for (let i = 0, a = 0; a < N - .8; i++) { const [x, z] = pt(a, .1), s = .3 + R() * .16; a += s * 3.5; if (i === 4) continue; k.pillow(s * 1.15, s * .72, s * .95, x, .07, z, mix(C.rock, C.white, (i * 7 % 4) * .1), { p: 3, sx: 7, sy: 5, ry: -a / N * TAU + R() }); }
    for (const [x, z, n] of [[-1.25, -.65, 5], [1.3, -.5, 5], [-1.45, .35, 3]]) for (let i = 0; i < n; i++) { const X = x + (R() - .5) * .4, Z = z + (R() - .5) * .28, h = .55 + R() * .35, d = (R() - .5) * .16; if (i % 2) { k.bar([X, 0, Z], [X + d, h, Z], .022, C.green, { seg: 5, own: 1, open: 1 }); k.bar([X + d, h, Z], [X + d * 1.2, h + .2, Z], .055, C.woodDark, { seg: 8, own: 1 }); } else k.pillow(.13, h, .07, X, h * .45, Z, i % 4 ? C.leafLight : C.leaf, { p: 2, sx: 6, sy: 6, rz: -d * 2 }); }
    for (const [x, z, s] of [[.75, -.45, .21], [1.0, -.12, .15], [-.7, .5, .19], [-.25, -.68, .16]]) { const P = [[0, 0, .01]]; for (let i = 0; i <= 8; i++) { const a = .35 + i / 8 * (TAU - .7); P.push([Math.cos(a) * s, Math.sin(a) * s, .06]); } k.add(soft(P, .035, { r: .014, rb: 0, open: 1, n: 1, nR: 1 }), C.leaf, x, .078, z, { ry: x * 3 }); if (s > .18) flower(k, x, .13, z, .085, PINK, .2); }
    for (const z of [.95, 1.13, 1.31]) k.box(.6, .07, .16, .1, .15, z, C.wood, { r: .03, n: 1, R: .04 }); for (const a of SS) for (const z of [.95, 1.32]) k.bar([.1 + a * .3, 0, z], [.1 + a * .3, .26, z], .05, C.woodDark, { own: 1, seg: 7 }); // little pier
  },
  moose(k) { // a statue: chin up, one hoof on a football, the school's scarf round the neck
    const A = mix(C.wood, C.flagYellow, .25); k.blob([[0, 0, 0, .8], [.5, -.1, .4, .45], [-.55, -.1, .35, .42], [-.4, -.05, -.45, .42], [.45, -.05, -.4, .42]], 0, .1, 0, C.rock, { light: mix(C.rock, C.white, .3), detail: 6, flat: -.1, s: [1.05, .62, 1] }); k.box(.78, .32, .12, 0, .24, .93, C.flagYellow, { rx: -.35, r: .05, R: .1 }); k.at(0, .25, 1.0, 0, () => k.text('TÄBY', 0, 0, 0, .038, C.dark), -.35);
    k.at(0, .56, -.05, .55, () => { elk(k, .72, { body: A, dark: dim(A, .86), leg: dim(A, .86), horn: mix(A, C.white, .3), nose: mix(A, C.white, .18), eye: C.dark }, true); });
  },
  elk(k) { elk(k, 1, { body: C.woodDark, dark: dim(C.woodDark, .78), leg: mix(C.rock, C.cream, .5), horn: C.woodLight, nose: mix(C.woodDark, C.cream, .3), eye: C.dark }); },
  snowman(k) {
    const W = C.white; k.pillow(1.15, .12, 1.1, 0, .03, 0, W, { p: 2.4, sx: 14, sy: 5 }); k.pillow(.8, .7, .78, 0, .34, 0, W, { p: 2.3 }); k.pillow(.58, .52, .56, 0, .82, 0, W, { p: 2.3 }); k.pillow(.48, .44, .46, 0, 1.2, 0, W, { p: 2.3 }); k.lathe([[.055, 0], [.05, .1], [.02, .25], [0, .27]], 0, 1.19, .2, C.orange, { rx: PI / 2 - .15, seg: 9 });
    for (const s of SS) { k.pillow(.055, .08, .04, s * .09, 1.27, .205, C.dark, { p: 2, sx: 8, sy: 5 }); k.bar([s * .24, .86, 0], [s * .56, 1.08 + s * .08, .08], .032, C.woodDark, { own: 1, seg: 6 }); k.bar([s * .46, 1.0 + s * .05, .05], [s * .47, 1.18 + s * .05, .12], .024, C.woodDark, { own: 1, seg: 5 }); k.pillow(.09, .05, .03, s * .15, 1.17, .19, PINK, { p: 2, sx: 7, sy: 4 }); } for (let i = 0; i < 5; i++) { const a = -.7 + i * .35; k.ball(.018, Math.sin(a) * .1, 1.11 - Math.cos(a) * .03 + .01, .215, C.dark, { seg: 5 }); } for (const y of [.74, .88]) k.ball(.035, 0, y, .275, C.dark, { seg: 7 });
    k.ring(.2, .065, 0, 1.0, 0, C.flagBlue, { rx: PI / 2, n: 16, seg: 8 }); k.box(.14, .34, .08, .13, .85, .26, C.flagYellow, { rz: .15, rx: -.15, r: .03, n: 1 }); k.at(0, 1.38, -.03, 0, () => { k.lathe([[0, 0], [.27, 0], [.29, .025], [.26, .05], [.17, .055]], 0, 0, 0, C.dark, { seg: 16 }); k.lathe([[.165, 0], [.18, .1]], 0, .04, 0, C.red, { seg: 16 }); k.lathe([[.175, 0], [.19, .13], [.16, .17], [0, .18]], 0, .13, 0, C.dark, { seg: 16 }); }, -.14);
  },
  /* ---- vehicles: front towards south, length along z ---- */
  'v:bus'(k) {
    k.add(soft([1.62, 5.4], 1.55, { r: .3, rb: .14, R: .36, n: 3, nb: 1, nR: 4 }), C.red, 0, 1.07, 0); k.pad(1.3, .16, 4.6, 0, 1.88, 0, C.white, { R: .3, n: 1, r: .07 }); k.box(.9, .22, 1.3, 0, 1.98, -1.3, C.metal, { r: .08, R: .15, n: 1 });
    for (const s of SS) { for (const [z, l] of [[-2.05, .8], [-1.13, .8], [.55, .8], [2.05, .62]]) pane(k, s, .8, 1.35, z, l, .62, C.glassDark); if (s > 0) for (const z of [-.3, 1.4]) pane(k, 1, .8, 1.35, z, .72, .62, C.glassDark); k.bar([s * .82, .8, -2.4], [s * .82, .8, 2.4], .055, C.white, { own: 1, seg: 6 }); k.pillow(.12, .34, .18, s * .93, 1.35, 2.6, C.dark, { p: 3, sx: 8, sy: 6 }); k.bar([s * .8, 1.6, 2.5], [s * .92, 1.55, 2.6], .03, C.dark, { own: 1, seg: 5 }); k.pillow(.3, .24, .14, s * .52, .6, 2.68, C.cream, { p: 2.2, sx: 10, sy: 6 }); k.pillow(.16, .3, .1, s * .6, .7, -2.69, C.orange, { p: 3, sx: 8, sy: 6 }); }
    for (const z of [1.42, -.3]) for (const q of SS) pane(k, -1, .8, 1.05, z + q * .2, .38, 1.2, C.glass, { R: .1 });
    k.relief([1.32, .74], .05, 0, 1.24, 2.685, C.glassDark, { R: .2 }); k.relief([.9, .22], .06, 0, 1.68, 2.63, C.dark, { R: .08 }); k.text('601', 0, 1.68, 2.7, .034, C.flagYellow); k.at(0, 0, 0, PI, () => k.relief([1.24, .52], .05, 0, 1.36, 2.685, C.glassDark, { R: .16 })); for (const s of SS) k.bar([-.62, .36, s * 2.7], [.62, .36, s * 2.7], .09, C.metalDark, { own: 1, seg: 9 }); k.bar([-.2, .62, 2.71], [.2, .62, 2.71], .035, C.white, { own: 1, seg: 6 });
    wheels(k, .76, [1.75, -1.65], .34, C.red);
  },
  'v:truck'(k) {
    k.box(1.3, .2, 3.6, 0, .42, 0, C.dark, { r: .06, n: 1 }); k.add(soft([1.56, 2.55], 1.4, { r: .16, R: .2, n: 2 }), C.white, 0, 1.2, -.62); k.pad(1.6, .2, 2.5, 0, .64, -.62, C.green, { r: .08, R: .18, n: 1 });
    for (const s of SS) k.at(s * .78, 1.24, -.62, s * PI / 2, () => { k.pillow(.62, .56, .12, -.12, -.02, 0, C.red, { p: 2.3, sx: 14, sy: 8 }); k.bar([-.12, .24, .02], [-.04, .42, .02], .035, C.woodDark, { own: 1, seg: 6 }); k.pillow(.28, .13, .08, .07, .37, .02, C.leafLight, { p: 2, sx: 8, sy: 5, rz: .3 }); k.pillow(.46, .46, .11, .48, -.09, 0, C.orange, { p: 2.1, sx: 12, sy: 7 }); k.pillow(.24, .62, .1, -.72, -.02, 0, C.yellow, { p: 2.4, sx: 9, sy: 8, rz: -.25 }); });
    k.add(soft([1.42, 1.1], 1.06, { r: .2, R: .26, n: 3, top: [.92, .78] }), C.green, 0, .97, 1.22); k.relief([1.12, .44], .05, 0, 1.2, 1.685, C.glassDark, { R: .14, rx: -.115 }); for (const s of SS) { pane(k, s, .68, 1.2, 1.2, .46, .4, C.glassDark, { R: .11, tip: -.05 }); k.pillow(.27, .22, .14, s * .48, .68, 1.77, C.cream, { p: 2.2, sx: 10, sy: 6 }); k.pillow(.12, .28, .15, s * .84, 1.15, 1.6, C.dark, { p: 3, sx: 8, sy: 6 }); k.pillow(.2, .15, .08, s * .56, .62, -1.88, C.orange, { p: 3, sx: 8, sy: 5 }); }
    k.bar([-.22, .7, 1.77], [.22, .7, 1.77], .045, C.dark, { own: 1, seg: 7 }); k.bar([-.56, .42, 1.74], [.56, .42, 1.74], .1, C.metal, { own: 1, seg: 9 }); k.slab(.05, 1.15, .03, 0, 1.24, -1.895, C.metal); for (const s of SS) k.box(.07, .2, .05, s * .1, 1.1, -1.9, C.metalDark, { r: .02, n: 1 });
    wheels(k, .68, [1.2, -1.15], .33, C.green);
  },
  'v:car'(k, color = C.blue) { // one loaf with a round cabin that grows out of it, big eyes and a smile of a bumper
    const G = C.glassDark, H = mix(color, C.white, .12); k.add(soft([1.2, 2.36], .5, { r: .19, rb: .1, R: .42, n: 2, nb: 1, nR: 4, belly: .02 }), color, 0, .47, 0); k.add(soft([1.06, 1.42], .52, { r: .17, rb: 0, R: .34, n: 2, nR: 4, top: [.84, .72], open: 1 }), H, 0, .9, -.16);
    k.relief([.8, .33], .035, 0, .885, .475, G, { R: .12, r: .015, rx: -.33 }); k.at(0, 0, 0, PI, () => k.relief([.74, .29], .035, 0, .89, .795, G, { R: .11, r: .015, rx: -.33 }));
    for (const s of SS) { for (const [z, l] of [[.13, .42], [-.4, .38]]) pane(k, s, .492, .885, z, l, .3, G, { R: .1, tip: -.155 }); k.pillow(.31, .29, .16, s * .37, .55, 1.12, C.cream, { p: 2.1, sx: 11, sy: 7, ry: s * .2 }); k.ring(.148, .026, s * .372, .55, 1.125, C.metal, { ry: s * .2, n: 12, thin: 1, seg: 3 }); k.pillow(.2, .16, .1, s * .42, .55, -1.14, C.red, { p: 2.6, sx: 9, sy: 6 }); k.pillow(.17, .15, .13, s * .66, .76, .42, color, { p: 2.6, sx: 9, sy: 6 }); k.bar([s * .605, .57, -.14], [s * .605, .57, -.3], .022, C.metal, { own: 1, seg: 5 }); }
    k.add(sweep([[-.05, -.06], [-.07, 0], [-.05, .06], [.05, .06], [.07, 0], [.05, -.06]], [[-.54, .34, 1.02], [-.4, .32, 1.17], [0, .31, 1.22], [.4, .32, 1.17], [.54, .34, 1.02]]), C.metal); k.add(sweep([[-.05, -.06], [-.07, 0], [-.05, .06], [.05, .06], [.07, 0], [.05, -.06]], [[.54, .34, -1.02], [.4, .32, -1.17], [0, .31, -1.22], [-.4, .32, -1.17], [-.54, .34, -1.02]]), C.metal);
    for (const s of SS) k.slab(.36, .12, .04, 0, .35, s * 1.29, C.white); wheels(k, .53, [.7, -.7], .27, color);
  },
  train(k) {
    const A = mix(C.flagBlue, C.glass, .2); for (let i = -1; i <= 1; i++) { const z = i * 7.1; k.add(soft([1.74, 6.9], 1.66, { r: .32, rb: .14, R: i ? .42 : .2, n: 2, nb: 1, nR: 3 }), A, 0, 1.22, z); k.box(1.8, .26, 6.6, 0, .74, z, C.white, { r: .1, R: .25, n: 1 }); k.pad(1.3, .16, 6, 0, 2.1, z, C.metal, { R: .3, n: 1 }); k.box(1.2, .3, 6, 0, .3, z, C.dark, { r: .06, n: 1 });
      for (const s of SS) { for (const j of [-2.65, -.72, .0, .72, 2.65]) pane(k, s, .87, 1.46, z + j, .6, .56, C.cream); for (const q of [-1.68, 1.68]) pane(k, s, .87, 1.16, z + q, .66, 1.24, C.orange); } }
    for (const s of SS) k.at(0, 0, 0, s > 0 ? 0 : PI, () => { k.relief([1.32, .66], .05, 0, 1.46, 10.54, C.glassDark, { R: .2 }); for (const x of SS) k.pillow(.28, .22, .14, x * .52, .92, 10.55, s > 0 ? C.cream : C.red, { p: 2.2, sx: 10, sy: 6 }); k.bar([-.5, .5, 10.5], [.5, .5, 10.5], .11, C.metalDark, { own: 1, seg: 8 }); });
    k.bar([0, 2.15, 0], [0, 2.45, .5], .05, C.dark, { own: 1 }); k.bar([0, 2.45, .5], [0, 2.78, 0], .05, C.dark, { own: 1 }); k.bar([-.6, 2.78, 0], [.6, 2.78, 0], .05, C.dark, { own: 1 });
  },
  /* ---- litter: seen from afar, so it is a little too big ---- */
  'litter:paper'(k) { k.blob([[0, 0, 0, .08], [.05, .02, .02, .05], [-.05, 0, .03, .05], [0, .04, -.04, .05], [.01, -.02, .06, .04]], -.05, .075, -.02, C.white, { detail: 2, melt: 60 }); k.at(.11, .012, .08, .5, () => { k.box(.2, .02, .15, 0, .006, 0, C.white, { r: .009, R: .03, n: 1, rz: .1 }); for (let i = 0; i < 3; i++) k.slab(.14, .004, .015, 0, .019, -.04 + i * .04, i ? C.blue : C.red, { rz: .1 }); }); },
  'litter:peel'(k) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; k.bar([0, .11, 0], [Math.sin(a) * .11, .08, Math.cos(a) * .11], .035, C.flagYellow, { seg: 6, own: 1 }); k.bar([Math.sin(a) * .11, .08, Math.cos(a) * .11], [Math.sin(a) * .2, .025, Math.cos(a) * .2], .026, C.flagYellow, { t2: .034, seg: 6, own: 1 }); } k.bar([0, .1, 0], [.03, .18, 0], .024, C.woodDark, { seg: 6, own: 1 }); },
  'litter:can'(k) { k.at(0, .075, 0, -.95, () => { k.lathe([[0, 0], [.05, 0], [.074, .025], [.074, .185], [.05, .21], [.045, .2], [0, .2]], -.1, 0, 0, C.red, { rz: -PI / 2, seg: 12 }); k.cyl(.0755, .0755, .05, 0, 0, 0, C.white, { rz: -PI / 2, seg: 12, open: 1 }); k.cyl(.047, .047, .01, .102, 0, 0, C.metal, { rz: -PI / 2, seg: 10 }); k.pillow(.09, .014, .07, .17, -.065, .03, C.woodDark, { p: 2, sx: 8, sy: 4 }); }); },
  /* ---- the way in: stands on a cell edge ---- */
  entrance(k) {
    k.relief(arch(1.06, 1.24, .5), .28, 0, 0, -.14, C.white, { r: .08, n: 2 }); k.relief(arch(.8, 1.18, .39), .012, 0, 0, .14, dim(C.dark, .8), { r: .004 }); for (const s of SS) k.at(s * .42, 0, .12, s > 0 ? -1.15 : 1.15, () => { k.cookie([[0, .03, .04], [-s * .42, .03, .04], [-s * .42, 1.5, s > 0 ? .06 : .06], [0, 1.2, .16]], .09, 0, 0, 0, C.teal, { r: .035, n: 1 }); k.pillow(.2, .44, .11, -s * .21, .88, 0, C.glass, { p: 2.6, sx: 10, sy: 7 }); for (const q of SS) k.ball(.05, -s * .33, .6, q * .07, C.yellow, { seg: 8 }); });
    for (const s of SS) k.bar([s * .84, .05, .9], [s * .82, 1.72, .9], .075, C.white, { own: 1, seg: 9 }); k.box(2.1, .2, 1.2, 0, 1.84, .5, C.roofRed, { rx: .09, r: .085, R: .22 }); k.box(1.6, .46, .14, 0, 2.08, 1, C.flagBlue, { r: .055, R: .15 }); k.text('SKOLA', 0, 2.08, 1.085, .058, C.flagYellow); k.pad(.9, .05, .56, 0, .025, .5, C.red, { R: .1, n: 1 });
    for (const s of SS) k.at(s * .8, 0, 1.12, 0, () => { potOf(k, .17, .26, C.orange); crown(k, .38, .19, C.leaf, C.leafLight, 2 + s, { detail: 4 }); });
  },
  /* ---- Täby around the school ---- */
  birch(k, _, v = 0) {
    trunk(k, 2.5, .125, C.birch); const R = seeded(9 + v); for (let i = 0; i < 9; i++) { const y = .28 + i * .22, a = R() * TAU, r = .135 - y * .014; k.pillow(.13, .05 + R() * .03, .05, Math.sin(a) * r, y, Math.cos(a) * r, C.dark, { ry: a, p: 2.4, sx: 6, sy: 4 }); } for (const [x, z, y] of [[.36, .16, 2.2], [-.34, .2, 2.35]]) k.bar([0, y - .7, 0], [x, y, z], .055, C.birch, { own: 1, open: 1 });
    const c = mix(C.leaf, C.leafLight, .6), l = mix(C.leafLight, C.white, .15); k.blob([[0, 0, 0, .56], [.4, -.35, .15, .4], [-.42, -.2, .12, .4], [.05, -.25, -.4, .4], [.12, -.5, .32, .32], [.05, .55, 0, .38]], 0, 2.85, 0, c, { light: l, detail: 5, melt: 30, s: [1, 1.12, 1], ry: v * 2 });
  },
  pine(k) { trunk(k, 1.1, .16, mix(C.brick, C.woodDark, .5)); const c = C.pine, l = mix(C.pine, C.leafLight, .35); for (let i = 0; i < 4; i++) { const r = 1.04 - i * .21, h = 1.05 - i * .06; k.lathe([[0, .1], [r * .8, .02], [r * .98, .02], [r, .1], [r * .9, .22], [r * .5, h * .62], [r * .14, h], [0, h + .02]], (i % 2) * .03, .78 + i * .62, 0, c, { seg: 13, ry: i, light: l, rz: (i % 2 ? 1 : -1) * .035 }); } },
  rock(k) { k.blob([[0, 0, 0, .5], [.3, -.06, .1, .38], [-.3, -.05, .05, .36], [.0, .1, -.15, .36]], 0, .14, 0, C.rock, { light: mix(C.rock, C.white, .35), detail: 4, melt: 18, flat: -.16 }); k.pillow(.52, .4, .46, .62, .12, .3, mix(C.rock, C.white, .18), { p: 2.8, sx: 10, sy: 7, ry: .6 }); k.pillow(.34, .26, .32, -.62, .08, .34, dim(C.rock, .92), { p: 2.8, sx: 9, sy: 6 }); k.pillow(.56, .16, .4, -.1, .6, .0, C.leaf, { p: 2.2, sx: 10, sy: 5, rz: .1 }); },
  flag(k) {
    k.lathe([[.42, 0], [.42, .1], [.34, .18], [.12, .24], [0, .25]], 0, 0, 0, C.rock, { seg: 16 }); k.bar([0, .1, 0], [0, 5.5, 0], .09, C.white, { own: 1, t2: .06, seg: 9 }); k.ball(.15, 0, 5.62, 0, C.flagYellow, { seg: 12 });
    const wave = x => Math.sin(x * 3.6) * .15 * Math.min(1, x * 1.4), n = 14, w = 1.85, y = 4.8, line = (a, b) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [.08 + x, 0, wave(x)]; }), band = (c, y0, y1, a, b, t) => k.add(sweep([[-t, y0], [-t, y1], [t, y1], [t, y0]].map(([s, u]) => [s, u + y]), line(a, b)), c);
    band(C.flagBlue, -.54, .54, 0, w, .035); band(C.flagYellow, -.115, .115, 0, w + .005, .045); band(C.flagYellow, -.545, .545, .5, .75, .046);
  },
  lamp(k) { k.lathe([[.17, 0], [.17, .08], [.1, .22], [.075, .3]], 0, 0, 0, C.pine, { seg: 12 }); k.bar([0, .2, 0], [0, 2.45, 0], .065, C.pine, { own: 1, t2: .05, seg: 9, open: 1 }); const c = new THREE.CatmullRomCurve3([[0, 2.42, 0], [0, 2.66, .06], [0, 2.76, .24], [0, 2.68, .42]].map(p => new THREE.Vector3(...p))).getPoints(6).map(v => v.toArray()); k.add(sweep([[-.05, 0], [-.03, .045], [.03, .045], [.05, 0], [.03, -.045], [-.03, -.045]], c), C.pine); k.lathe([[0, 0], [.13, .02], [.23, .12], [.25, .22], [.2, .34], [.12, .39]], 0, 2.24, .42, mix(C.cream, C.flagYellow, .25), { seg: 14 }); k.lathe([[.18, 0], [.17, .05], [.06, .1], [0, .105]], 0, 2.58, .42, C.pine, { seg: 12 }); },
};
export const VARIANTS = { desk: 4, shelf: 3, plant: 3, table: 2, bench: 2, tree: 3, flowers: 3, birch: 2 }; // model(key, colour, v): v from 0
// A moose, front to the south, about 2.2 high at scale 1. proud: the statue's pose
const HORN = [[0, -.07, .03], [.3, -.1, .06], [.62, .0, .08], [.84, .3, .07], [.72, .4, .05], [.66, .33, .03], [.64, .58, .07], [.5, .58, .06], [.47, .42, .03], [.4, .68, .07], [.26, .66, .06], [.26, .44, .03], [.13, .52, .06], [.03, .46, .05], [.04, .1, .06]];
function elk(k, S, c, proud) {
  const P = (w, h, d, x, y, z, col, o = {}) => k.pillow(w * S, h * S, d * S, x * S, y * S, z * S, col, { p: 3, sx: 12, sy: 8, ...o }), bar = (p, q, t, col, t2 = t) => k.bar(p.map(v => v * S), q.map(v => v * S), t * S, col, { own: 1, t2: t2 * S, seg: 9 });
  P(.72, .72, 1.4, 0, 1.2, -.12, c.body, { sx: 14, sy: 9 }); P(.66, .62, .7, 0, 1.4, .22, c.body, { p: 2.5 }); P(.6, .56, .4, 0, 1.18, -.62, c.dark, { p: 2.6 }); P(.14, .24, .14, 0, 1.3, -.88, c.dark, { p: 2, sx: 7, sy: 6 });
  const hoof = (x, y, z) => P(.24, .17, .29, x, y, z + .03, C.dark, { p: 3, sx: 9, sy: 6 }), leg = (x, z, up) => { if (up) { bar([x, 1.05, z], [x, .8, z + .34], .13, c.body); bar([x, .8, z + .34], [x, .44, z + .28], .1, c.leg); hoof(x, .4, z + .3); k.ball(.22 * S, x * S, .17 * S, (z + .32) * S, C.white, { seg: 12 }); for (const [a, b] of [[0, .1], [.12, -.02], [-.12, -.02]]) P(.1, .1, .05, x + a, .17 + b, z + .51, C.dark, { p: 2, sx: 6, sy: 4 }); return; } bar([x, 1.1, z], [x, .56, z], .115, c.body, .15); bar([x, .58, z], [x, .1, z], .1, c.leg); hoof(x, .085, z); };
  leg(-.21, .34); leg(.21, .34, proud); leg(-.21, -.56); leg(.21, -.56);
  k.at(0, 1.45 * S, .42 * S, proud ? .25 : -.05, () => { // neck and head hang on one joint
    bar([0, -.05, -.05], [0, .26, .3], .21, c.body, .19); if (proud) { k.ring(.23 * S, .085 * S, 0, .12 * S, .17 * S, C.flagBlue, { rx: .95, n: 16, seg: 8 }); k.box(.2 * S, .46 * S, .1 * S, .15 * S, -.12 * S, .42 * S, C.flagYellow, { r: .035, rz: .12, rx: -.15, n: 1 }); }
    k.at(0, .32 * S, .36 * S, 0, () => { P(.42, .44, .5, 0, .03, .06, c.body); P(.36, .36, .5, 0, -.07, .32, c.nose); P(.46, .4, .36, 0, -.11, .56, c.nose, { p: 2.6 }); for (const s of SS) { P(.055, .075, .04, s * .1, -.04, .725, C.dark, { p: 2, sx: 7, sy: 5 }); P(.15, .19, .12, s * .17, .13, .22, C.white, { p: 2, sx: 9, sy: 6, ry: s * .5 }); P(.08, .11, .06, s * .185, .13, .275, c.eye, { p: 2, sx: 8, sy: 5, ry: s * .5 }); P(.3, .14, .1, s * .3, .13, -.06, c.dark, { p: 2, sx: 8, sy: 6, rz: s * .5 });
      bar([s * .1, .18, -.02], [s * .3, .3, -.05], .06, c.horn); k.cookie(HORN.map(([x, y, r]) => [x * s * S, y * S, r * S]), .11 * S, s * .24 * S, .27 * S, -.05 * S, c.horn, { rx: -.7, ry: s * .1, r: .045 * S, n: 1, nR: 2 }); }
      k.ring(.09 * S, .018 * S, 0, -.17 * S, .735 * S, C.dark, { arc: PI * .7, rz: PI * 1.15, n: 7 }); P(.12, .28, .12, 0, -.33, .12, c.dark, { p: 2, sx: 7, sy: 6 }); if (!proud) { bar([-.06, -.24, .66], [.24, -.27, .8], .02, C.green); P(.15, .06, .11, .28, -.26, .82, C.leafLight, { p: 2, sx: 7, sy: 4 }); } }, proud ? -.5 : -.42); });
}
function wheels(k, x, zs, r, c) { for (const z of zs) for (const s of SS) { k.lathe([[r * .9, .02], [r, .07], [r, .17], [r * .86, .23], [r * .54, .2]], s * (x - .1), r, z, C.rubber, { rz: -s * PI / 2, seg: 14 }); k.lathe([[r * .58, 0], [r * .4, .04], [0, .05]], s * (x + .095), r, z, C.white, { rz: -s * PI / 2, seg: 10 }); k.pillow(.2, r, r * 2.75, s * (x + .02), r * 1.55, z, c, { p: 2.4, sx: 8, sy: 5 }); } }
const piece = fn => { const k = new Kit(); fn(k); return k.build(0); };
const PARTS = {
  swing: () => { const g = piece(k => { for (const s of SS) k.bar([s * .17, -.05, 0], [s * .19, -1.36, 0], .026, C.metalDark, { seg: 6, own: 1, open: 1 }); k.pad(.52, .09, .27, 0, -1.4, 0, C.blue, { R: .1 }); }); return [{ name: 'seat0', geometry: g, x: -.7, y: 1.7, z: 0 }, { name: 'seat1', geometry: g, x: .7, y: 1.7, z: 0 }]; },
  carousel: () => [{ name: 'top', x: 0, y: 0, z: 0, geometry: piece(k => { // six coloured wedges, six little seats
    k.lathe([[0, 0], [1.24, 0], [1.34, .03], [1.37, .08], [1.34, .13], [1.26, .15], [0, .15]], 0, .06, 0, C.dark, { seg: 52 }); for (let i = 0; i < 6; i++) k.add(new THREE.CylinderGeometry(1.24, 1.24, .02, 9, 1, false, i / 6 * TAU, TAU / 6), [C.red, C.white, C.yellow][i % 3], 0, .208, 0);
    k.lathe([[.16, .2], [.1, .3], [.08, .68], [.12, .74], [.38, .77], [.42, .82], [.38, .87], [.1, .9], [.08, 1]], 0, 0, 0, C.blue, { seg: 26 }); k.ball(.2, 0, 1.14, 0, C.yellow, { seg: 20 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.sin(a), z = Math.cos(a); plate(k, .4, .09, .36, x * .95, .46, z * .95, C.blue, .14, { ry: a }); k.lathe([[.11, 0], [.08, .08], [.09, .18]], x * .95, .21, z * .95, C.metalDark, { seg: 9 }); const b = a + TAU / 12, X = Math.sin(b), Z = Math.cos(b); k.bar([X * .34, .82, Z * .34], [X * 1.2, .76, Z * 1.2], .042, C.metal, { own: 1, seg: 7 }); k.bar([X * 1.2, .76, Z * 1.2], [X * 1.2, .18, Z * 1.2], .042, C.metal, { own: 1, seg: 7, open: 1 }); } }) }],
  pond: () => [[-.55, -.15, .7, 0], [.25, .2, 2.4, 1], [.55, .4, 1.9, 2]].map(([x, z, ry, i]) => ({ name: 'duck' + i, x, y: .06, z, rot: ry, geometry: piece(k => { const s = i === 2 ? .8 : 1.15, m = i === 0, body = i === 2 ? C.yellow : m ? C.metal : C.wood, head = i === 2 ? C.yellow : m ? C.green : C.woodDark, p = (w, h, d, x, y, z, c, o = {}) => k.pillow(w * s, h * s, d * s, x * s, y * s, z * s, c, { p: 2.3, sx: 9, sy: 6, ...o }); p(.27, .23, .4, 0, .06, 0, body); p(.11, .1, .16, 0, .15, -.2, body, { rx: .7 }); p(.19, .19, .19, 0, .25, .14, head); if (m) p(.14, .05, .14, 0, .155, .11, C.white); p(.1, .04, .13, 0, .225, .25, C.orange); for (const q of SS) { p(.032, .045, .03, q * .065, .28, .215, C.dark, { p: 2, sx: 6, sy: 4 }); p(.07, .13, .25, q * .125, .1, -.02, i === 2 ? mix(C.yellow, C.orange, .3) : m ? C.metalDark : C.woodDark, { p: 2 }); } }) })),
  stadium: () => [{ name: 'ball', x: 0, y: .16, z: 0, geometry: piece(k => { k.ball(.15, 0, 0, 0, C.white, { seg: 14 }); for (const [x, y, z] of [[0, 1, 0], [0, -1, 0], [.89, .45, 0], [-.89, .45, 0], [.28, .45, .85], [.28, .45, -.85], [-.72, -.45, .53], [.72, -.45, .53], [-.72, -.45, -.53]]) k.ball(.055, x * .11, y * .11, z * .11, C.dark, { rough: 1 }); }) }],
};
const cache = new Map(), pcache = new Map(), FLAT = { stadium: 0, truck: 0, cars: 0, busstop: 0, mat: 0, rink: 0, pond: 0, snowman: .08, carousel: .1, slide: .1, swing: .1, climb: .1 };
// Leaves out what can never be seen: undersides, backs in a shelf, the ends of legs. tools/hide.mjs finds it out; a model that has changed since then stays whole.
// outside: what the town is drawn with must throw shadows with both sides first (outMat in src/world/mesh.js: shadowSide: THREE.DoubleSide)
const OUTSIDE = /^(birch|pine|rock|flag|lamp|v:)/;
export const CUT = { on: true, outside: true }, sign = g => Math.round(g.attributes.position.array.reduce((s, x, i) => s + x * (i % 7 + 1), 0));
function cut(id, g) {
  const [n, sum, bits] = HIDDEN[id] || []; if (n !== g.index.count / 3 || Math.abs(sum - sign(g)) > 1) return g; g.computeBoundingBox(); g.computeBoundingSphere();
  const s = atob(bits), I = g.index.array, at = new Int32Array(g.attributes.position.count).fill(-1), from = [], idx = []; for (let i = 0; i < I.length; i++) if (s.charCodeAt(i / 24 | 0) >> ((i / 3 | 0) & 7) & 1) { const v = I[i]; if (at[v] < 0) { at[v] = from.length; from.push(v); } idx.push(at[v]); }
  for (const k in g.attributes) { const q = g.attributes[k].array, a = new Float32Array(from.length * 3); from.forEach((v, i) => { a[i * 3] = q[v * 3]; a[i * 3 + 1] = q[v * 3 + 1]; a[i * 3 + 2] = q[v * 3 + 2]; }); g.setAttribute(k, new THREE.BufferAttribute(a, 3)); } g.setIndex(idx); return g;
}
// Things live in src/things, one file each, and win over an older model with the same name (door)
// 'town:trampoline' is the neighbours' trampoline, 'trampoline' the thing
const thingOf = key => THINGS[key], townOf = (T, key) => T[key.replace('town:', '')];
export function model(key, color, v = 0) { // v: one of VARIANTS[key], or any number
  v = VARIANTS[key] && !thingOf(key) ? Math.abs(Math.round(v)) % VARIANTS[key] : 0; const id = key + (color || '') + (v || ''); if (cache.has(id)) return cache.get(id);
  const thing = thingOf(key), fn = M[key] || townOf(TOWN, key) || M['v:' + key]; let g;
  if (thing) { const k = thingKit(); g = assemble([thing.model(k)], thing.place === 'wall' ? 0 : .2); }
  else { const k = new Kit(); if (fn) { FAR.on = !M[key] && !!townOf(TOWN, key); fn(k, color, v); FAR.on = false; } else { console.warn('no model', key); k.box(.8, .8, .8, 0, .4, 0, '#c0c'); } g = k.build(FLAT[key] ?? (TOWN[key] ? .1 : .2)); }
  if (CUT.on && (CUT.outside || !(TOWN[key] || OUTSIDE.test(key)))) g = cut(key + (v || ''), g); cache.set(id, g); return g;
}
export function parts(key) {
  if (pcache.has(key)) return pcache.get(key); const thing = thingOf(key), town = townOf(TOWN_PARTS, key); let list = [];
  if (thing?.parts) {
    list = Object.entries(thing.parts(thingKit())).map(([name, p]) => { if (Array.isArray(p)) p = { model: p }; return { name, on: p.on, at: p.at || [0, 0, 0], geometry: assemble([p.model], 0) }; });
    for (const p of list) { [p.x, p.y, p.z] = p.at; for (let q = p, n = 0; q.on && n < 9; n++) { q = list.find(o => o.name === q.on); p.x += q.at[0]; p.y += q.at[1]; p.z += q.at[2]; } } // where it is while nothing moves
  } else if (PARTS[key]) list = PARTS[key](); else if (town) list = Object.entries(town).map(([name, p]) => ({ name, geometry: piece(p.model), x: p.at[0], y: p.at[1], z: p.at[2] }));
  pcache.set(key, list); return list;
}
// Where the moving parts are at time t (seconds): { name: { x y z (added to the place), rx ry rz, s } } or null.
// A part that hangs on another one gets a matrix instead, pose() knows both.
export function motion(key, t, busy = false) {
  const thing = thingOf(key), f = thing ? thing.move : townOf(TOWN_MOVE, key); if (!f) return null; const m = f(t, busy); if (!thing || !parts(key).some(p => p.on)) return m;
  const all = parts(key), done = {}, full = p => done[p.name] ??= (() => { const q = m[p.name] || {}, k = Math.max(.001, q.s ?? 1), own = new THREE.Matrix4().compose(new THREE.Vector3(p.at[0] + (q.x || 0), p.at[1] + (q.y || 0), p.at[2] + (q.z || 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(q.rx || 0, q.ry || 0, q.rz || 0, 'YXZ')), new THREE.Vector3(k, k, k)); return p.on ? own.premultiply(full(all.find(o => o.name === p.on))) : own; })();
  const out = { ...m }; for (const p of all) if (p.on) out[p.name] = { matrix: full(p) }; return out;
}
export function pose(object, part, m = {}) { if (m.matrix) { m.matrix.decompose(object.position, object.quaternion, object.scale); return; } object.position.set(part.x + (m.x || 0), part.y + (m.y || 0), part.z + (m.z || 0)); object.rotation.set(m.rx || 0, (part.rot || 0) + (m.ry || 0), m.rz || 0, 'YXZ'); object.scale.setScalar(Math.max(.001, m.s ?? 1)); }
export const KEYS = Object.keys(M);
