// All things of the world. Origin: middle of the footprint on the ground, front faces south (+z).
import * as THREE from 'three';
import { Kit } from './kit.js';
import { C } from './palette.js';
export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const PI = Math.PI, TAU = PI * 2;
// The same "random" every time
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

function chairAt(k, z, dir, color, x = 0) { // dir 1: the back rest is towards +z
  k.box(.36, .04, .34, x, .24, z, color); k.box(.36, .2, .035, x, .5, z + dir * .17, color, { rx: dir * .08 });
  for (const s of [-1, 1]) { k.bar([x + s * .15, 0, z + dir * .17], [x + s * .14, .56, z + dir * .175], .014, C.metalDark); k.bar([x + s * .15, 0, z - dir * .15], [x + s * .14, .23, z - dir * .12], .014, C.metalDark); }
}
const tableLegs = (k, w, d, h, z = 0, color = C.metalDark) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.04, h, .04, a * w / 2, h / 2, z + b * d / 2, color, { r: .008 }); };
function crown(k, r, x, y, z, color, seed = 5, n = 6, light = C.leafLight) { const R = seeded(seed); k.ball(r, x, y, z, color, { rough: 3 }); for (let i = 0; i < n; i++) { const a = i / n * TAU + R(), q = r * (.5 + R() * .2); k.ball(q, x + Math.cos(a) * r * .68, y + (R() - .4) * r * .9, z + Math.sin(a) * r * .68, i % 3 ? color : light, { rough: 2, ry: a }); } }
const window_ = (k, x, y, z, w, h, frame = C.white, o = {}) => k.at(x, y, z, o.ry || 0, () => { k.box(w + .16, h + .16, .06, 0, 0, 0, frame); k.slab(w, h, .05, 0, 0, .02, C.glassDark); k.slab(.05, h, .06, 0, 0, .025, frame); k.slab(w, .05, .06, 0, h * .15, .025, frame); if (o.box) k.box(w + .2, .1, .14, 0, -h / 2 - .1, .09, C.woodDark); });

const M = {
  /* ---- classroom ---- */
  desk(k) {
    k.box(.86, .05, .42, 0, .475, -.2, C.woodLight); k.box(.74, .07, .34, 0, .415, -.21, C.metal);
    for (const s of [-1, 1]) { k.box(.04, .42, .05, s * .36, .21, -.2, C.metalDark); k.box(.045, .035, .4, s * .36, .02, -.2, C.metalDark); }
    k.slab(.2, .012, .24, -.05, .506, -.18, '#ffffff', { ry: .12 }); k.box(.17, .035, .22, .29, .518, -.22, C.red, { ry: -.1, r: .006 }); k.slab(.018, .018, .16, -.3, .51, -.2, C.yellow, { ry: .5 });
    chairAt(k, .24, 1, C.blue);
  },
  tdesk(k) {
    k.box(.94, .06, .46, 0, .53, .2, C.wood); for (const s of [-1, 1]) k.box(.26, .5, .4, s * .31, .25, .2, C.woodDark); k.box(.4, .3, .04, 0, .34, .37, C.woodDark);
    for (const s of [-1, 1]) for (const y of [.14, .32]) k.box(.2, .14, .02, s * .31, y, .405, C.wood, { r: .006 });
    k.ball(.05, -.34, .61, .12, C.red); k.slab(.012, .04, .012, -.34, .67, .12, C.woodDark); k.box(.2, .06, .16, .32, .59, .2, C.blue, { ry: .1, r: .008 }); k.box(.18, .04, .15, .31, .64, .2, C.yellow, { ry: -.12, r: .008 });
    k.slab(.24, .012, .18, 0, .566, .17, '#fff', { ry: -.1 }); k.cyl(.035, .03, .08, -.17, .6, .28, C.white, { seg: 9 });
    chairAt(k, -.24, -1, C.dark);
  },
  board(k) {
    k.box(1.92, 1, .06, 0, 1.22, -.45, C.wood); k.slab(1.8, .88, .03, 0, 1.22, -.42, C.board); k.box(1.7, .035, .1, 0, .72, -.4, C.woodLight);
    k.text('2+3=5', -.3, 1.4, -.4, .045, '#f4f7ee'); k.slab(.7, .022, .012, -.4, 1.18, -.4, '#f2d25c'); k.slab(.5, .02, .012, -.5, 1.08, -.4, '#e8efe6'); k.slab(.6, .02, .012, -.45, .98, -.4, '#e8efe6');
    k.ring(.13, .014, .6, 1.32, -.4, '#f2d25c', { seg: 4, n: 14 }); for (let i = 0; i < 8; i++) k.slab(.016, .06, .012, .6 + Math.sin(i / 8 * TAU) * .2, 1.32 + Math.cos(i / 8 * TAU) * .2, -.4, '#f2d25c', { rz: -i / 8 * TAU });
    k.slab(.14, .04, .05, .3, .76, -.38, C.dark); k.slab(.06, .02, .02, -.1, .75, -.37, '#fff'); k.slab(.06, .02, .02, 0, .75, -.37, C.red);
  },
  shelf(k) {
    k.box(.92, 1.3, .06, 0, .66, -.45, C.woodDark); for (const s of [-1, 1]) k.box(.05, 1.3, .36, s * .44, .66, -.28, C.wood); for (const y of [.04, .44, .84, 1.29]) k.box(.92, .05, .36, 0, y, -.28, C.wood);
    const R = seeded(11), col = [C.red, C.blue, C.yellow, C.green, C.orange, C.teal, C.white]; for (const y of [.465, .865]) { let x = -.4; while (x < (y > .5 ? .1 : .34)) { const w = .05 + R() * .035, h = .22 + R() * .09; k.box(w, h, .22, x + w / 2, y + h / 2, -.27, col[Math.floor(R() * 7)], { r: .006 }); x += w + .006; } }
    k.box(.3, .22, .24, -.22, .18, -.26, C.teal); k.box(.3, .22, .24, .2, .18, -.26, C.yellow); k.ball(.13, .22, 1.47, -.28, C.water, { seg: 14 }); k.ball(.1, .25, 1.5, -.23, C.green, { rough: 1 }); k.cyl(.07, .08, .03, .22, 1.33, -.28, C.dark); k.box(.22, .2, .2, .26, .97, -.27, C.orange, { r: .03 });
  },
  chair(k) { chairAt(k, .24, 1, C.red); k.bar([0, 0, -.25], [0, .52, -.25], .012, C.dark); k.box(.3, .2, .02, 0, .6, -.24, C.dark, { rx: -.35, r: .006 }); k.slab(.24, .16, .01, 0, .61, -.226, '#fff', { rx: -.35 }); for (const a of [0, 2.1, 4.2]) k.bar([0, .06, -.25], [Math.sin(a) * .14, 0, -.25 + Math.cos(a) * .14], .01, C.dark); },
  bench(k) {
    k.box(.9, .08, .44, 0, .46, -.2, C.wood); for (const s of [-1, 1]) for (const b of [-.36, -.05]) k.box(.08, .42, .08, s * .36, .21, b, C.woodDark); k.box(.7, .04, .3, 0, .14, -.2, C.woodDark);
    k.box(.16, .12, .12, -.36, .55, -.08, C.blue); k.box(.16, .12, .03, -.36, .55, .02, C.metal); k.bar([-.42, .55, .06], [-.3, .55, .06], .012, C.metal);
    k.box(.34, .05, .13, .12, .525, -.26, C.woodLight, { ry: .15 }); k.box(.12, .09, .12, .32, .545, -.12, C.woodLight, { ry: .5 }); k.slab(.24, .008, .07, -.12, .51, -.12, C.metal, { ry: .4 }); k.box(.09, .035, .05, -.23, .52, -.17, C.orange, { ry: .4 });
    k.cyl(.17, .17, .04, 0, .24, .24, C.woodLight, { seg: 14 }); for (const a of [.8, 2.4, 4, 5.5]) k.bar([Math.sin(a) * .1, .23, .24 + Math.cos(a) * .1], [Math.sin(a) * .16, 0, .24 + Math.cos(a) * .16], .016, C.metalDark);
  },
  plant(k) {
    k.cyl(.2, .15, .3, 0, .15, 0, C.white, { seg: 14 }); k.cyl(.17, .17, .02, 0, .3, 0, C.soil, { seg: 14 }); const R = seeded(3);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .1 + i * .017, y = .85 - i * .032, px = Math.sin(a), pz = Math.cos(a); k.bar([0, .3, 0], [px * r, y, pz * r], .011, C.green, { seg: 4 }); k.ball(.13, px * (r + .09), y, pz * (r + .09), i % 3 ? C.leaf : C.leafLight, { seg: 8, s: [.72, .22, 1.35], ry: a, rx: .45 + R() * .3 }); }
  },
  bin(k) { k.cyl(.17, .14, .38, 0, .2, 0, C.teal, { seg: 14 }); k.cyl(.185, .185, .04, 0, .39, 0, C.dark, { seg: 14 }); k.cyl(.13, .13, .01, 0, .415, 0, '#1c2028', { seg: 12 }); k.ball(.06, .05, .42, .02, '#fff', { rough: 1 }); k.ball(.045, -.06, .42, -.03, C.yellow, { rough: 1 }); },
  /* ---- wet rooms ---- */
  toilet(k) {
    k.box(.44, .34, .18, 0, .5, -.36, C.porcelain, { r: .04 }); k.box(.47, .05, .2, 0, .69, -.36, C.porcelain); k.cyl(.035, .035, .02, 0, .725, -.36, C.metal, { seg: 10 });
    k.cyl(.19, .13, .24, 0, .14, -.08, C.porcelain, { s: [1, 1, 1.25], seg: 16 }); k.ring(.16, .035, 0, .27, -.08, C.porcelain, { rx: PI / 2, s: [1, 1.25, 1], seg: 6 }); k.cyl(.14, .14, .01, 0, .262, -.08, C.water, { s: [1, 1, 1.25], seg: 14 }); k.box(.36, .4, .035, 0, .5, -.24, C.blue, { rx: -.14, r: .015 });
    k.cyl(.05, .05, .09, .36, .5, -.4, '#fff', { rz: PI / 2 }); k.box(.12, .02, .06, .36, .57, -.43, C.metal); k.bar([-.36, 0, -.35], [-.36, .3, -.35], .02, C.teal); k.cyl(.055, .045, .1, -.36, .05, -.35, C.teal);
  },
  sink(k) {
    k.box(.8, .42, .42, 0, .21, -.27, C.teal); k.box(.36, .32, .02, -.19, .21, -.055, '#2aa6b2', { r: .008 }); k.box(.36, .32, .02, .19, .21, -.055, '#2aa6b2', { r: .008 }); k.box(.88, .1, .5, 0, .47, -.25, C.porcelain, { r: .03 }); k.box(.6, .02, .3, 0, .522, -.22, '#c4dbe3', { r: .008 }); k.cyl(.03, .03, .01, 0, .535, -.22, C.metalDark, { seg: 8 });
    k.bar([0, .5, -.42], [0, .72, -.42], .022, C.metal); k.bar([0, .72, -.42], [0, .7, -.26], .02, C.metal); for (const s of [-1, 1]) k.ball(.03, s * .1, .55, -.42, s > 0 ? C.blue : C.red, { seg: 8 });
    k.box(.8, .36, .03, 0, .68, -.475, '#7fd0d8'); k.box(.66, .56, .03, 0, 1.12, -.47, C.white); k.slab(.58, .48, .02, 0, 1.12, -.45, C.glass); k.slab(.07, .5, .006, -.12, 1.12, -.438, '#d8f0f7', { rz: -.4, s: [1, .8, 1] }); k.box(.07, .13, .07, .32, .59, -.38, C.orange, { r: .02 });
  },
  /* ---- food ---- */
  table(k) {
    k.box(1.8, .06, .82, 0, .49, 0, C.woodLight); k.box(1.6, .06, .5, 0, .43, 0, C.metal); for (const s of [-1, 1]) { k.box(.07, .42, .07, s * .7, .21, 0, C.metalDark); k.box(.07, .04, 1.6, s * .7, .03, 0, C.metalDark); }
    for (const s of [-1, 1]) { k.box(1.76, .05, .3, 0, .235, s * .72, C.red); for (const x of [-.7, .7]) k.box(.06, .21, .06, x, .105, s * .72, C.metalDark); }
    k.cyl(.06, .075, .2, 0, .62, 0, C.glass, { seg: 10 }); k.cyl(.09, .08, .1, -.24, .57, 0, C.yellow, { seg: 10 }); k.ball(.045, -.26, .63, .02, C.red, { seg: 8 }); k.ball(.045, -.2, .63, -.02, C.leafLight, { seg: 8 }); k.box(.12, .1, .06, .22, .57, 0, '#fff', { r: .01 });
  },
  counter(k) {
    k.box(.96, .46, .6, 0, .23, -.18, C.white); k.box(1, .05, .66, 0, .485, -.18, C.metal); k.box(.42, .36, .02, -.23, .23, .13, C.cream, { r: .008 }); k.box(.42, .36, .02, .23, .23, .13, C.cream, { r: .008 }); k.slab(.12, .02, .02, -.23, .36, .15, C.metalDark); k.slab(.12, .02, .02, .23, .36, .15, C.metalDark);
    for (const [x, c] of [[-.31, '#8a4a26'], [0, '#f3d98c'], [.31, '#5da83c']]) { k.box(.27, .05, .4, x, .525, -.2, C.metalDark); k.slab(.22, .03, .34, x, .55, -.2, c); for (let i = 0; i < 6; i++) k.ball(.045, x - .06 + (i % 2) * .12, .57, -.31 + Math.floor(i / 2) * .11, c, { rough: 1, ry: i }); }
    for (const s of [-1, 1]) k.bar([s * .45, .5, -.42], [s * .45, .95, -.36], .014, C.metal); k.box(.96, .03, .3, 0, .96, -.26, C.glass, { rx: .25, r: .008 });
  },
  stove(k) {
    k.box(.92, .5, .64, 0, .25, -.17, C.metal); k.box(.7, .3, .02, 0, .2, .155, C.dark, { r: .01 }); k.slab(.52, .16, .01, 0, .2, .168, '#e9a23c'); k.bar([-.3, .39, .18], [.3, .39, .18], .015, C.white); for (let i = 0; i < 4; i++) k.cyl(.03, .03, .03, -.27 + i * .18, .455, .16, C.red, { rx: PI / 2, seg: 8 });
    k.box(.94, .04, .66, 0, .515, -.17, C.dark); for (const x of [-.22, .22]) for (const z of [-.33, -.03]) k.ring(.1, .015, x, .54, z, x < 0 && z > -.1 ? C.orange : C.metalDark, { rx: PI / 2, seg: 4, n: 12 });
    k.cyl(.14, .13, .2, .22, .65, -.33, C.red, { seg: 14 }); k.cyl(.12, .12, .01, .22, .752, -.33, '#e8913a', { seg: 12 }); k.cyl(.15, .11, .06, -.22, .57, -.03, C.dark, { seg: 14 }); k.bar([-.22, .59, .08], [-.22, .6, .3], .018, C.woodDark); k.cyl(.07, .07, .01, -.22, .605, -.03, '#fff', { seg: 10 }); k.ball(.03, -.22, .61, -.03, C.yellow, { seg: 7 });
    k.box(.9, 1.1, .03, 0, 1, -.475, '#c3ccd4'); k.box(.9, .22, .4, 0, 1.55, -.28, C.metal, { top: [.45, .6] }); k.box(.34, .4, .22, 0, 1.8, -.32, C.metal);
  },
  fridge(k) { k.box(.8, 1.4, .62, 0, .72, -.17, '#e9eef0', { r: .04 }); k.box(.76, .42, .04, 0, 1.18, .15, C.porcelain, { r: .015 }); k.box(.76, .84, .04, 0, .52, .15, C.porcelain, { r: .015 }); k.box(.035, .2, .05, -.3, 1.12, .2, C.metalDark); k.box(.035, .34, .05, -.3, .7, .2, C.metalDark); k.box(.14, .18, .012, .1, .72, .176, C.yellow, { rz: .1, r: .003 }); k.slab(.05, .05, .02, .22, 1.2, .18, C.red); k.slab(.05, .05, .02, .02, 1.26, .18, C.blue, { rz: .4 }); k.slab(.05, .05, .02, .14, 1.05, .18, C.green, { rz: -.3 }); k.box(.4, .16, .3, .1, 1.5, -.2, C.woodLight); },
  /* ---- staff, gym, music ---- */
  sofa(k) { k.box(1.76, .16, .66, 0, .14, -.1, C.teal, { r: .04 }); for (const s of [-1, 1]) { k.box(.74, .1, .52, s * .385, .235, -.04, '#2fa9b3', { r: .035 }); k.box(.74, .36, .18, s * .385, .46, -.34, '#2fa9b3', { r: .05, rx: -.1 }); k.box(.18, .4, .68, s * .86, .24, -.09, C.teal, { r: .05 }); } k.box(1.76, .5, .12, 0, .3, -.42, C.teal, { r: .04 }); k.box(.26, .24, .1, -.6, .42, -.2, C.yellow, { r: .04, rx: -.25, rz: .15 }); },
  hoop(k) {
    for (const s of [-1, 1]) { k.box(.07, 1.75, .07, s * .3, .87, -.44, C.metalDark); k.box(.12, .7, .1, s * .3, .36, -.43, C.blue, { r: .02 }); } k.box(.94, .64, .05, 0, 1.6, -.36, C.white); for (const [w, h, x, y] of [[.36, .03, 0, 1.68], [.36, .03, 0, 1.44], [.03, .26, -.17, 1.56], [.03, .26, .17, 1.56]]) k.slab(w, h, .01, x, y, -.33, C.red); k.ring(.17, .02, 0, 1.38, -.13, C.orange, { rx: PI / 2 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = a + .35; k.bar([Math.sin(a) * .17, 1.38, -.13 + Math.cos(a) * .17], [Math.sin(b) * .1, 1.13, -.13 + Math.cos(b) * .1], .007, '#fff', { seg: 3 }); k.bar([Math.sin(b) * .17, 1.38, -.13 + Math.cos(b) * .17], [Math.sin(a) * .1, 1.13, -.13 + Math.cos(a) * .1], .007, '#fff', { seg: 3 }); }
    k.ball(.13, .3, .13, -.25, C.orange, { seg: 14 }); k.ring(.131, .007, .3, .13, -.25, C.dark, { seg: 3, n: 16 }); k.ring(.131, .007, .3, .13, -.25, C.dark, { ry: PI / 2, seg: 3, n: 16 });
  },
  mat(k) { k.box(.96, .07, .96, 0, .035, 0, C.blue, { r: .02 }); k.slab(.9, .004, .02, 0, .072, 0, '#1f5a9e'); for (const s of [-1, 1]) { k.box(.05, .02, .16, s * .47, .05, .2, C.white); k.box(.05, .02, .16, s * .47, .05, -.2, C.white); } },
  piano(k) {
    k.box(1.7, 1, .34, 0, .55, -.3, '#5c3524', { r: .02 }); k.box(1.78, .06, .4, 0, 1.07, -.29, '#6d4230'); k.box(1.7, .1, .26, 0, .46, -.04, '#6d4230'); k.slab(1.5, .03, .18, 0, .52, -.02, '#fffdf5'); for (let i = 1; i < 21; i++) k.slab(.006, .032, .18, -.75 + i * .0714, .521, -.02, '#8d8a80'); for (let i = 0; i < 21; i++) if (![2, 6].includes(i % 7)) k.slab(.036, .035, .1, -.675 + i * .0714, .54, -.055, '#15171c');
    for (const s of [-1, 1]) { k.box(.08, .46, .08, s * .78, .23, .04, '#5c3524'); k.box(.08, .1, .3, s * .81, .55, -.02, '#6d4230'); } k.box(.5, .3, .02, 0, .8, -.11, '#6d4230', { rx: -.15 }); k.slab(.2, .24, .01, -.11, .81, -.09, '#fff', { rx: -.15 }); k.slab(.2, .24, .01, .11, .81, -.09, '#fff', { rx: -.15 }); for (let i = 0; i < 6; i++) k.slab(.03, .03, .012, -.18 + i * .07, .78 + (i * 5 % 3) * .04, -.08, C.dark); k.box(.1, .14, .1, .62, 1.17, -.3, C.red, { r: .02 }); k.ball(.08, .62, 1.3, -.3, C.leaf, { rough: 2 }); k.ball(.05, .58, 1.36, -.28, C.yellow, { rough: 1 });
    k.box(.56, .06, .3, 0, .23, .42, C.dark, { r: .02 }); for (const s of [-1, 1]) k.box(.04, .2, .24, s * .23, .1, .42, '#5c3524');
  },
  /* ---- outside ---- */
  sandbox(k) {
    k.slab(2.7, .1, 2.7, 0, .05, 0, C.sand); for (const s of [-1, 1]) { k.box(2.9, .22, .16, 0, .11, s * 1.37, C.woodDark); k.box(.16, .22, 2.6, s * 1.37, .11, 0, C.woodDark); } for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.42, .05, .42, a * 1.27, .24, b * 1.27, C.woodLight, { r: .015 });
    k.cyl(.5, .8, .1, 0, .13, -.15, '#e4c47c', { seg: 9 }); k.cyl(.2, .22, .3, 0, .3, -.15, C.sand, { seg: 10 }); for (const [x, z] of [[-.28, -.35], [.28, -.35], [-.28, .1], [.28, .1]]) { k.cyl(.1, .12, .26, x, .25, z, C.sand, { seg: 9 }); k.cyl(0, .11, .12, x, .43, z, '#dcb868', { seg: 9 }); } k.bar([0, .45, -.15], [0, .75, -.15], .012, C.woodDark); k.slab(.18, .11, .012, .09, .69, -.15, C.red);
    k.cyl(.13, .1, .2, .95, .2, .1, C.blue, { seg: 12 }); k.ring(.12, .012, .95, .3, .1, C.yellow, { arc: PI, n: 10 }); k.box(.12, .02, .16, -.95, .12, .25, C.red, { ry: .5 }); k.bar([-.92, .13, .3], [-.78, .15, .55], .016, C.yellow); k.box(.34, .14, .18, .2, .18, .95, C.yellow, { ry: .4 }); for (const s of [-1, 1]) k.cyl(.07, .07, .24, .2 + s * .1, .14, .95 - s * .045, C.dark, { rx: PI / 2, ry: .4, seg: 10 });
  },
  swing(k) { k.slab(2.8, .03, 1.8, 0, .015, 0, '#c9a56b'); for (const s of [-1, 1]) { k.bar([s * 1.32, 0, -.62], [s * 1.2, 1.72, 0], .05, C.red); k.bar([s * 1.32, 0, .62], [s * 1.2, 1.72, 0], .05, C.red); k.bar([s * 1.29, .55, -.42], [s * 1.29, .55, .42], .03, C.red); k.ball(.08, s * 1.2, 1.72, 0, C.yellow); } k.bar([-1.25, 1.72, 0], [1.25, 1.72, 0], .055, C.yellow, { seg: 10 }); },
  slide(k) {
    k.slab(3.8, .03, 1.7, 0, .015, 0, '#c9a56b'); const z = -.2; for (const x of [-1.32, -.72]) for (const s of [-1, 1]) k.box(.08, x < -1 ? 2.1 : 2.1, .08, x, 1.05, z + s * .34, C.blue); k.box(.7, .07, .74, -1.02, 1.265, z, C.woodLight); k.prism(.98, .42, 1.02, -1.02, 2.08, z, C.red); k.box(.06, .3, .62, -1.32, 1.5, z, C.yellow, { s: [1, 1, .02] });
    for (const s of [-1, 1]) { k.box(.6, .06, .04, -1.02, 1.65, z + s * .34, C.yellow); k.box(.6, .3, .03, -1.02, 1.45, z + s * .34, C.yellow, { r: .01 }); }
    for (const s of [-1, 1]) k.bar([-1.72, 0, z + s * .24], [-1.34, 1.3, z + s * .24], .035, C.blue); for (let i = 0; i < 6; i++) { const t = (i + .6) / 6.2; k.bar([-1.72 + .38 * t, 1.3 * t, z - .24], [-1.72 + .38 * t, 1.3 * t, z + .24], .028, C.yellow); }
    const pt = [[-.72, 1.25], [-.5, 1.1], [1.4, .24], [1.78, .16]]; for (let i = 0; i < 3; i++) { const [a, b] = [pt[i], pt[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) + .02, r = Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - .02; k.box(L, .05, .5, x, y, z, C.yellow, { rz: r, r: .008 }); for (const s of [-1, 1]) k.box(L, .16, .05, x, y + .06, z + s * .27, C.orange, { rz: r, r: .015 }); }
    for (const s of [-1, 1]) { k.bar([.3, 0, z + s * .22], [.3, .7, z + s * .22], .035, C.blue); k.bar([1.35, 0, z + s * .22], [1.35, .15, z + s * .22], .03, C.blue); }
  },
  carousel(k) { k.cyl(1.42, 1.42, .03, 0, .015, 0, '#c9a56b', { seg: 36 }); k.cyl(.3, .36, .14, 0, .08, 0, C.metalDark, { seg: 16 }); },
  stadium(k) { // pitch: half length 5.9, half width 3.3, half goal 1.1 (see spots.js)
    k.box(13, .05, 8, 0, .025, 0, '#c0533a', { r: .01 }); for (let i = 0; i < 10; i++) k.slab(1.22, .02, 6.9, -5.49 + i * 1.22, .055, 0, i % 2 ? '#69b347' : '#57a03a');
    const y = .072, L = 5.9, W = 3.3; for (const s of [-1, 1]) { k.slab(L * 2, .006, .06, 0, y, s * W, C.line); k.slab(.06, .006, W * 2, s * L, y, 0, C.line); k.slab(.05, .006, 3.2, s * 4.6, y, 0, C.line); for (const q of [-1, 1]) k.slab(1.3, .006, .05, s * 5.25, y, q * 1.6, C.line); }
    k.slab(.05, .006, W * 2, 0, y, 0, C.line); k.ring(1, .03, 0, y - .012, 0, C.line, { rx: PI / 2, seg: 4, n: 32, s: [1, 1, .4] }); k.cyl(.07, .07, .008, 0, y, 0, C.line);
    for (const s of [-1, 1]) { const x = s * L, q = x + s * .5, G = 1.1, H = 1.1; for (const z of [-G, G]) { k.bar([x, 0, z], [x, H, z], .045, '#fff'); k.bar([x, H, z], [q, .5, z], .018, '#fff'); k.bar([q, .5, z], [q, 0, z], .018, '#fff'); } k.bar([x, H, -G - .04], [x, H, G + .04], .045, '#fff'); k.bar([q, .5, -G], [q, .5, G], .018, '#fff');
      for (let i = 1; i < 11; i++) { const z = -G + i * G / 5.5; k.bar([x, H, z], [q, .5, z], .007, '#eef0f0', { seg: 3 }); k.bar([q, .5, z], [q, 0, z], .007, '#eef0f0', { seg: 3 }); } for (let i = 1; i < 4; i++) { const t = i / 4, X = x + (q - x) * t, Y = H + (.5 - H) * t; k.bar([q, .5 * t, -G], [q, .5 * t, G], .007, '#eef0f0', { seg: 3 }); k.bar([X, Y, -G], [X, Y, G], .007, '#eef0f0', { seg: 3 }); } }
    for (const x of [-3.6, 3.6]) { k.box(3, .24, .26, x, .12, -3.8, C.metal); k.box(3, .05, .24, x, .26, -3.8, C.blue); k.box(3, .16, .05, x, .46, -3.93, C.yellow); }
    for (const x of [-.9, .9]) k.bar([x, 0, -3.85], [x, 1.5, -3.85], .06, C.metalDark); k.box(2.4, .95, .14, 0, 1.65, -3.85, C.dark); k.text('2:1', 0, 1.62, -3.76, .11, '#ffcf3f'); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.bar([a * L, 0, b * W], [a * L, .65, b * W], .018, '#fff'); k.slab(.22, .14, .012, a * (L - .11), .57, b * W, C.orange); }
  },
  busstop(k) {
    k.box(4, .06, 2, 0, .03, 0, C.pavement, { r: .01 }); k.slab(4, .01, .14, 0, .062, .85, C.yellow);
    for (const x of [-1.35, 1.05]) { k.box(.07, 1.6, .07, x, .85, -.7, C.metalDark); k.box(.07, 1.5, .07, x, .8, .15, C.metalDark); } k.box(2.75, .08, 1.25, -.15, 1.66, -.28, C.blue, { rx: .06 }); k.box(2.3, 1.05, .035, -.15, .92, -.72, C.glass, { r: .01 }); k.box(2.3, .05, .05, -.15, .4, -.72, C.metalDark); k.box(.035, 1.05, .7, -1.36, .92, -.28, C.glass, { r: .01 }); k.box(.5, .7, .02, .65, .95, -.69, C.yellow, { r: .008 }); k.box(.4, .3, .02, .65, 1.05, -.675, C.white, { r: .008 });
    k.box(1.5, .05, .3, -.5, .31, -.45, C.wood); for (const x of [-1.05, .05]) k.box(.05, .26, .24, x, .17, -.45, C.metalDark); k.bar([1.6, 0, .5], [1.6, 1.9, .5], .035, C.metalDark); k.box(.62, .62, .05, 1.6, 1.9, .5, C.flagBlue, { r: .02 }); k.text('BUSS', 1.6, 1.76, .535, .034, '#fff'); k.box(.36, .2, .02, 1.6, 2.02, .53, '#fff', { r: .008 }); k.slab(.28, .07, .02, 1.6, 2.05, .54, C.flagBlue); for (const s of [-1, 1]) k.cyl(.03, .03, .02, 1.6 + s * .1, 1.92, .54, '#fff', { rx: PI / 2, seg: 8 });
    k.cyl(.14, .11, .4, 1.5, .26, -.6, C.green, { seg: 10 });
  },
  truck(k) { k.box(4, .05, 4, 0, .025, 0, C.asphalt, { r: .01 }); for (const s of [-1, 1]) k.slab(.09, .008, 3.4, s * 1.25, .054, .1, C.line); k.slab(2.6, .008, .09, 0, .054, -1.6, C.line); for (let i = 0; i < 5; i++) k.slab(.08, .008, .62, -1.72 + (i % 1), .054, -1.4 + i * .7, C.yellow, { ry: .8 }); k.box(2.2, .14, .16, 0, .1, -1.72, C.yellow); for (let i = 0; i < 4; i++) k.slab(.2, .145, .165, -.8 + i * .54, .1, -1.72, C.dark); k.bar([1.75, 0, -1.7], [1.75, 1.5, -1.7], .035, C.metalDark); k.box(.6, .6, .05, 1.75, 1.45, -1.67, C.flagBlue); k.box(.26, .2, .02, 1.68, 1.46, -1.64, '#fff', { r: .005 }); k.box(.12, .14, .02, 1.89, 1.43, -1.64, '#fff', { r: .005 }); for (const x of [1.62, 1.88]) k.cyl(.035, .035, .02, x, 1.34, -1.64, '#fff', { rx: PI / 2, seg: 8 }); k.box(.5, .36, .44, -1.7, .23, -1.65, C.green); k.box(.52, .06, .46, -1.7, .43, -1.65, C.leaf); },
  cars(k) { k.box(8, .05, 4, 0, .025, 0, C.asphalt, { r: .01 }); for (let i = 0; i <= 4; i++) k.slab(.08, .008, 2.9, -3.92 + i * 1.96, .054, -.3, C.line); k.slab(7.92, .008, .08, 0, .054, -1.75, C.line); for (let i = 0; i < 4; i++) k.box(1, .09, .14, -3 + i * 2, .09, -1.6, C.pavement); k.bar([3.85, 0, -1.85], [3.85, 1.55, -1.85], .035, C.metalDark); k.box(.55, .55, .05, 3.72, 1.5, -1.82, C.flagBlue); k.text('P', 3.72, 1.5, -1.78, .08, '#fff'); },
  tree(k) { k.cyl(.07, .12, .8, 0, .4, 0, C.woodDark, { seg: 8 }); k.bar([0, .6, 0], [.26, 1, .08], .035, C.woodDark); k.bar([0, .55, 0], [-.22, 1, -.06], .03, C.woodDark); crown(k, .46, 0, 1.32, 0, C.leaf, 8, 7); },
  flowers(k) { k.cyl(.44, .47, .14, 0, .07, 0, C.rock, { seg: 12 }); k.cyl(.38, .38, .03, 0, .14, 0, C.soil, { seg: 12 }); const R = seeded(21), col = [C.red, C.yellow, '#ffffff', C.orange, '#e35d9b']; for (let i = 0; i < 17; i++) { const a = i * 2.4, r = .34 * Math.sqrt(i / 17), x = Math.sin(a) * r, z = Math.cos(a) * r, h = .3 + R() * .1; k.bar([x, .14, z], [x, h, z], .01, C.leaf, { seg: 4 }); k.ball(.055, x, h, z, col[i % 5], { seg: 7, s: [1, .6, 1] }); k.ball(.022, x, h + .03, z, C.yellow, { rough: 1 }); if (i % 2) k.ball(.08, x + .04, .18, z, C.leaf, { rough: 1, s: [1, .6, 1] }); } },
  seat(k) { for (const z of [-.02, .14, .29]) k.box(1.7, .045, .13, 0, .24, z - .05, C.wood); for (const y of [.4, .55]) k.box(1.7, .12, .045, 0, y, -.21, C.wood, { rx: -.15 }); for (const s of [-1, 1]) { k.box(.07, .24, .46, s * .64, .12, .06, C.dark); k.box(.06, .5, .05, s * .64, .38, -.25, C.dark, { rx: -.15 }); k.box(.06, .04, .4, s * .82, .42, .03, C.dark); k.box(.05, .2, .05, s * .82, .32, .2, C.dark); } },
  obin(k) { k.box(.4, .56, .4, 0, .32, 0, C.green, { r: .03 }); k.box(.46, .09, .46, 0, .66, 0, C.dark, { r: .03 }); k.box(.24, .11, .02, 0, .5, .2, '#16202a', { r: .004 }); k.box(.3, .06, .3, 0, .03, 0, C.metalDark); k.slab(.14, .14, .012, 0, .3, .205, '#fff'); },
  fountain(k) {
    k.cyl(1.36, 1.4, .3, 0, .15, 0, C.rock, { seg: 28 }); k.cyl(1.42, 1.42, .07, 0, .32, 0, '#b8b9b6', { seg: 28 }); k.cyl(1.2, 1.2, .02, 0, .355, 0, C.water, { seg: 28 }); for (const r of [.55, .9]) k.ring(r, .02, 0, .365, 0, '#a7dcf0', { rx: PI / 2, seg: 4, n: 28 }); k.cyl(.16, .24, .6, 0, .6, 0, '#b8b9b6', { seg: 10 }); k.cyl(.55, .2, .2, 0, .95, 0, C.rock, { seg: 18 }); k.cyl(.48, .48, .02, 0, 1.05, 0, C.water, { seg: 18 }); k.cyl(.05, .08, .4, 0, 1.2, 0, '#b8b9b6', { seg: 8 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; let p = null; for (let j = 0; j <= 5; j++) { const t = j / 5, r = .52 + t * .36, q = [Math.sin(a) * r, 1.04 - t * t * .66, Math.cos(a) * r]; if (p) k.bar(p, q, .028, '#c6eaf6', { seg: 5 }); p = q; } } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; let p = null; for (let j = 0; j <= 5; j++) { const t = j / 5, q = [Math.sin(a) * t * .32, 1.4 + Math.sin(t * 2.6) * .26 - t * .3, Math.cos(a) * t * .32]; if (p) k.bar(p, q, .022, '#dff4fb', { seg: 4 }); p = q; } }
  },
  /* ---- vehicles: front towards south, length along z ---- */
  'v:bus'(k) {
    k.box(1.6, 1.5, 5.4, 0, 1.03, 0, C.red, { r: .1 }); k.box(1.5, .2, 5.2, 0, .3, 0, C.dark); k.box(1.4, .1, 4.6, 0, 1.82, 0, '#efefec'); k.box(.8, .16, 1.3, 0, 1.9, -1.4, '#dfe3e3');
    for (const s of [-1, 1]) { k.box(.03, .62, 4.9, s * .8, 1.32, 0, C.glassDark, { r: .012 }); for (let i = 0; i < 6; i++) k.slab(.04, .62, .07, s * .805, 1.32, -2 + i * .8, C.red); k.box(.02, .1, 5.1, s * .81, .74, 0, C.white, { r: .004 }); } for (const z of [1.72, -.5]) for (const x of [-.24, .24]) k.box(.04, 1.16, .42, -.815, .98, z + x, C.glass, { r: .015 });
    k.box(1.36, .78, .04, 0, 1.2, 2.7, C.glassDark, { r: .016 }); k.box(1.1, .2, .05, 0, 1.68, 2.7, C.dark, { r: .01 }); k.text('601', 0, 1.68, 2.73, .032, '#ffb52e'); k.box(1.3, .5, .03, 0, 1.36, -2.7, C.glassDark, { r: .01 }); for (const s of [-1, 1]) { k.box(.24, .14, .04, s * .56, .55, 2.71, '#fff3c4', { r: .012 }); k.box(.12, .28, .04, s * .66, .6, -2.71, '#ff6a4a', { r: .012 }); k.box(.08, .3, .16, s * .92, 1.35, 2.62, C.dark); } k.box(1.5, .14, .1, 0, .34, 2.7, C.dark);
    wheels(k, .78, [1.75, -1.65], .29);
  },
  'v:truck'(k) {
    k.box(1.4, .14, 3.7, 0, .42, 0, C.dark); k.box(1.5, 1.35, 2.5, 0, 1.14, -.62, C.white, { r: .05 }); k.box(1.52, .16, 2.4, 0, .62, -.62, C.green, { r: .01 });
    for (const s of [-1, 1]) k.at(s * .765, 1.2, -.62, s * PI / 2, () => { k.ball(.3, -.05, .02, 0, C.red, { seg: 12, s: [1, .92, .1] }); k.bar([-.05, .25, 0], [.03, .42, 0], .03, C.woodDark); k.ball(.12, .12, .37, 0, C.leaf, { seg: 8, s: [1.3, .5, .2] }); k.cyl(.23, .23, .04, .5, -.1, 0, C.orange, { rx: PI / 2, seg: 14 }); k.bar([-.72, -.28, 0], [-.55, .3, 0], .06, '#f0b04a'); });
    k.box(1.36, 1.05, 1, 0, .94, 1.25, C.green, { r: .09, top: [.94, .8] }); k.box(1.14, .46, .04, 0, 1.17, 1.72, C.glassDark, { rx: -.17, r: .015 }); for (const s of [-1, 1]) { k.box(.03, .4, .5, s * .665, 1.18, 1.27, C.glassDark, { r: .01 }); k.box(.22, .14, .04, s * .48, .64, 1.76, '#fff3c4', { r: .012 }); k.box(.08, .24, .12, s * .8, 1.15, 1.6, C.dark); k.box(.16, .12, .03, s * .6, .56, -1.88, '#ff6a4a', { r: .01 }); } k.box(.6, .1, .03, 0, .66, 1.76, C.dark, { r: .008 }); k.box(1.36, .14, .1, 0, .42, 1.76, C.metalDark); k.slab(.03, 1.2, .02, 0, 1.14, -1.875, C.metal);
    wheels(k, .68, [1.2, -1.15], .28);
  },
  'v:car'(k, color = C.blue) {
    k.box(1.16, .36, 2.4, 0, .42, 0, color, { r: .09 }); k.box(1.02, .36, 1.3, 0, .74, -.12, C.glassDark, { r: .05, top: [.82, .72] }); k.box(.86, .05, .96, 0, .93, -.12, color, { r: .02 }); for (const s of [-1, 1]) { k.bar([s * .47, .6, .5], [s * .41, .92, .32], .03, color, { square: 1 }); k.bar([s * .47, .6, -.74], [s * .41, .92, -.56], .035, color, { square: 1 }); k.bar([s * .49, .6, -.1], [s * .43, .92, -.1], .025, color, { square: 1 }); k.box(.22, .11, .04, s * .4, .47, 1.19, '#fff3c4', { r: .012 }); k.box(.2, .1, .04, s * .42, .5, -1.19, '#ff5a40', { r: .012 }); k.box(.1, .09, .07, s * .6, .68, .42, color); }
    k.box(1.1, .1, 2.44, 0, .25, 0, C.dark, { r: .03 }); k.slab(.34, .09, .02, 0, .36, 1.205, '#fff'); k.slab(.34, .09, .02, 0, .36, -1.205, '#fff'); wheels(k, .55, [.76, -.76], .21);
  },
  train(k) { for (let i = -1; i <= 1; i++) { const z = i * 7.1; k.box(1.7, 1.55, 6.8, 0, 1.2, z, '#2f6fae', { r: .12 }); k.box(1.72, .3, 6.7, 0, .72, z, '#eceeeb', { r: .02 }); k.box(1.4, .12, 6.3, 0, 2.02, z, C.metal); k.box(1.3, .3, 6, 0, .33, z, C.dark); for (const s of [-1, 1]) { for (let j = 0; j < 6; j++) k.box(.03, .55, .72, s * .855, 1.45, z - 2.6 + j * 1.04, '#ffe9a8', { r: .012 }); for (const q of [-1.55, 1.55]) k.box(.04, 1.25, .5, s * .86, 1.15, z + q, C.orange, { r: .012 }); } } for (const s of [-1, 1]) { k.box(1.3, .6, .05, 0, 1.5, s * 10.5, C.glassDark, { r: .015 }); for (const x of [-.55, .55]) k.box(.2, .14, .05, x, .85, s * 10.5, s > 0 ? '#fff3c4' : '#ff5a40', { r: .015 }); } k.bar([0, 2.05, 0], [0, 2.4, .5], .03, C.dark); k.bar([0, 2.4, .5], [0, 2.75, 0], .03, C.dark); k.bar([-.6, 2.75, 0], [.6, 2.75, 0], .03, C.dark); },
  /* ---- litter ---- */
  'litter:paper'(k) { k.ball(.095, 0, .08, 0, '#ffffff', { rough: 1 }); k.slab(.18, .01, .13, .1, .02, .07, '#f5f5ef', { ry: .6, rz: .15 }); },
  'litter:peel'(k) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; k.bar([0, .1, 0], [Math.sin(a) * .1, .07, Math.cos(a) * .1], .026, C.flagYellow, { seg: 5 }); k.bar([Math.sin(a) * .1, .07, Math.cos(a) * .1], [Math.sin(a) * .18, .012, Math.cos(a) * .18], .024, C.flagYellow, { seg: 5 }); } k.bar([0, .09, 0], [.02, .16, 0], .018, '#8b6a2c', { seg: 5 }); },
  'litter:can'(k) { k.cyl(.06, .06, .18, 0, .065, 0, C.red, { rz: PI / 2, ry: .5, seg: 10 }); k.cyl(.05, .05, .19, 0, .065, 0, '#d9dee2', { rz: PI / 2, ry: .5, seg: 10 }); k.cyl(.062, .062, .04, 0, .065, 0, '#fff', { rz: PI / 2, ry: .5, seg: 10 }); },
  /* ---- doors: stand on a cell edge ---- */
  door(k) { for (const s of [-1, 1]) k.box(.08, 1.56, .2, s * .46, .78, 0, C.white); k.box(1, .1, .2, 0, 1.58, 0, C.white); k.slab(.84, .015, .2, 0, .008, 0, C.woodDark); k.at(-.42, 0, -.08, 1.35, () => { k.box(.82, 1.5, .05, .41, .76, 0, C.woodLight, { r: .012 }); k.box(.2, .62, .06, .58, 1.02, 0, C.glass, { r: .012 }); for (const s of [-1, 1]) k.box(.12, .03, .03, .72, .7, s * .045, C.metalDark); }); },
  entrance(k) {
    for (const s of [-1, 1]) { k.box(.1, 1.75, .24, s * .47, .875, 0, C.white); k.at(s * .42, 0, .02, 0, () => k.at(0, 0, 0, s > 0 ? -1.2 : 1.2, () => { k.box(.42, 1.62, .05, -s * .21, .83, 0, C.blue, { r: .012 }); k.box(.26, .9, .06, -s * .21, 1.05, 0, C.glass, { r: .012 }); k.box(.03, .3, .1, -s * .36, .8, 0, C.yellow); })); k.box(.09, 1.7, .09, s * .78, .85, .85, C.white); }
    k.box(1.04, .1, .26, 0, 1.72, 0, C.white); k.box(1.9, .1, 1.1, 0, 1.78, .48, C.roofRed, { rx: .07 }); k.box(1.4, .36, .06, 0, 1.98, .98, C.flagBlue); k.text('SKOLA', 0, 1.98, 1.015, .052, C.flagYellow); k.box(.86, .025, .6, 0, .014, .45, C.dark, { r: .006 }); for (const s of [-1, 1]) { k.cyl(.15, .12, .24, s * .78, .12, .62, C.woodDark, { seg: 10 }); k.ball(.17, s * .78, .34, .62, C.leaf, { rough: 2 }); for (let i = 0; i < 4; i++) k.ball(.045, s * .78 + Math.sin(i * 1.7) * .13, .42, .62 + Math.cos(i * 1.7) * .13, [C.red, C.yellow][i % 2], { rough: 1 }); }
  },
  /* ---- Täby around the school ---- */
  house1(k) { house(k, 5, 4, 2.3, 1.7, C.falu, C.roof); },
  house2(k) { house(k, 6, 4.4, 2.6, 1.8, '#edc15a', C.roofRed); k.box(2, 1.9, .5, 0, 3.4, 2, '#edc15a'); k.at(0, 4.3, 1.4, PI / 2, () => k.prism(2, .8, 2.3, 0, 0, 0, C.roofRed)); window_(k, 0, 3.6, 2.28, .7, .9); },
  house3(k) { const W = 9, D = 5, H = 6.6; k.box(W, H, D, 0, H / 2, 0, C.brick); k.box(W + .3, .24, D + .3, 0, H + .05, 0, C.white); k.box(W - .1, .06, D - .1, 0, H + .18, 0, C.roof); k.box(1.6, .8, 1.4, 2, H + .5, 0, C.metal); for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) if (f || i !== 2) { const x = -3.5 + i * 1.75, y = 1.3 + f * 2.1; window_(k, x, y, D / 2 + .02, .8, .95); if (f && i % 2) { k.box(1.35, .1, .7, x, y - .72, D / 2 + .35, C.white); k.box(1.35, .5, .05, x, y - .45, D / 2 + .68, [C.teal, C.yellow][f % 2]); } } k.box(1.1, 1.8, .1, 0, .9, D / 2 + .03, C.dark); k.box(1.8, .1, .9, 0, 1.95, D / 2 + .4, C.white); },
  birch(k) { const R = seeded(9); k.cyl(.07, .13, 2.5, 0, 1.25, 0, C.birch, { seg: 9 }); for (let i = 0; i < 11; i++) { const y = .15 + i * .21, r = .131 - y * .024, a = R() * TAU; k.box(.11, .035 + R() * .03, .03, Math.sin(a) * r, y, Math.cos(a) * r, C.dark, { ry: a, r: 0 }); } for (const [x, z, y] of [[.42, .1, 2.2], [-.4, .15, 2.4], [.05, -.42, 2.5]]) k.bar([0, y - .7, 0], [x, y, z], .03, C.birch); for (const [x, y, z, r] of [[0, 3.15, 0, .52], [.42, 2.5, .15, .45], [-.42, 2.65, .12, .43], [.05, 2.7, -.4, .45], [.12, 2.15, .38, .32], [.1, 3.65, 0, .32]]) k.ball(r, x, y, z, y > 3 || x < 0 ? '#93bf47' : '#78ad3e', { rough: 2, s: [1, 1.2, 1], ry: x * 5 }); },
  pine(k) { k.cyl(.1, .17, 1.3, 0, .65, 0, '#a5623c', { seg: 8 }); for (let i = 0; i < 5; i++) k.cyl(.05, 1.02 - i * .17, .95, 0, 1.25 + i * .58, 0, i % 2 ? '#3a7d50' : C.pine, { seg: 9, ry: i * .7 }); },
  rock(k) { k.ball(.62, 0, .22, 0, C.rock, { rough: 1, s: [1.25, .75, 1], ry: .4 }); k.ball(.36, .65, .12, .28, '#aeb0ae', { rough: 1, s: [1, .8, 1.1], ry: 1 }); k.ball(.24, -.62, .08, .35, '#878a8b', { rough: 1 }); k.ball(.3, -.2, .56, -.05, '#6f9a4c', { rough: 1, s: [1.3, .3, 1] }); },
  flag(k) { k.cyl(.3, .36, .2, 0, .1, 0, C.rock, { seg: 10 }); k.cyl(.035, .06, 5.4, 0, 2.8, 0, C.white, { seg: 10 }); k.ball(.09, 0, 5.55, 0, C.flagYellow); const n = 10, w = 1.7, y = 4.85, wave = x => Math.sin(x * 4.2) * .1 * Math.min(1, x * 1.6); for (let i = 0; i < n; i++) { const a = i / n * w, b = (i + 1) / n * w, z = (wave(a) + wave(b)) / 2, ry = -Math.atan2(wave(b) - wave(a), b - a), L = w / n + .012, x = .05 + (a + b) / 2, cross = i === 3; k.slab(L, 1.05, .03, x, y, z, cross ? C.flagYellow : C.flagBlue, { ry }); if (!cross) k.slab(L, .2, .036, x, y, z, C.flagYellow, { ry }); } },
  lamp(k) { k.cyl(.1, .13, .2, 0, .1, 0, C.dark, { seg: 10 }); k.cyl(.035, .05, 2.5, 0, 1.3, 0, C.dark, { seg: 8 }); k.bar([0, 2.5, 0], [0, 2.62, .34], .03, C.dark); k.cyl(.07, .2, .16, 0, 2.58, .4, C.dark, { seg: 12 }); k.cyl(.15, .11, .06, 0, 2.48, .4, '#fff0b5', { seg: 12 }); },
};
function wheels(k, x, zs, r) { for (const z of zs) for (const s of [-1, 1]) { k.cyl(r, r, .2, s * x, r, z, C.rubber, { rz: PI / 2, seg: 16 }); k.cyl(r * .55, r * .55, .22, s * x, r, z, C.metal, { rz: PI / 2, seg: 10 }); } }
function house(k, w, d, h, rh, wall, roof) {
  k.box(w + .1, .3, d + .1, 0, .15, 0, C.rock); k.box(w, h, d, 0, h / 2 + .2, 0, wall); k.prism(w - .02, rh, d, 0, h + .18, 0, wall); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.2, h, .2, a * w / 2, h / 2 + .22, b * d / 2, C.white);
  const s = Math.hypot(d / 2 + .35, rh * (1 + .7 / d)), an = Math.atan2(rh, d / 2); for (const b of [-1, 1]) { k.box(w + .7, .13, s, 0, h + .24 + rh - Math.sin(an) * s / 2, b * Math.cos(an) * s / 2, roof, { rx: b * an, r: .02 }); for (const a of [-1, 1]) k.box(.1, .2, s, a * (w / 2 + .33), h + .2 + rh - Math.sin(an) * s / 2, b * Math.cos(an) * s / 2, C.white, { rx: b * an, r: .02 }); }
  k.box(w + .7, .1, .2, 0, h + rh + .29, 0, roof); k.box(.5, 1.1, .5, w * .24, h + rh + .15, -.4, C.brick); k.box(.6, .1, .6, w * .24, h + rh + .72, -.4, C.dark);
  for (const s of [-1, 1]) { window_(k, s * w * .31, h * .62, d / 2 + .02, .85, .95, C.white, { box: 1 }); window_(k, s * (w / 2 + .02), h * .62, 0, .85, .95, C.white, { ry: s * PI / 2 }); window_(k, s * (w / 2 + .02), h + rh * .38, 0, .5, .6, C.white, { ry: s * PI / 2 }); }
  k.box(1, 1.75, .08, 0, 1.1, d / 2 + .03, C.white); k.box(.76, 1.58, .08, 0, 1.03, d / 2 + .06, C.green); k.ball(.04, .27, 1, d / 2 + .13, C.yellow, { seg: 6 }); k.box(1.5, .2, .9, 0, .1, d / 2 + .45, C.rock); for (const s of [-1, 1]) k.box(.09, 2, .09, s * .68, 1.1, d / 2 + .82, C.white); k.box(1.75, .1, 1.05, 0, 2.12, d / 2 + .45, roof, { rx: .12 });
}
const PARTS = {
  swing: () => { const g = piece(k => { for (const s of [-1, 1]) k.bar([s * .17, 0, 0], [s * .17, -1.35, 0], .012, C.metalDark, { seg: 5 }); k.box(.42, .045, .2, 0, -1.372, 0, C.blue); }); return [{ name: 'seat0', geometry: g, x: -.7, y: 1.7, z: 0 }, { name: 'seat1', geometry: g, x: .7, y: 1.7, z: 0 }]; },
  carousel: () => [{ name: 'top', x: 0, y: 0, z: 0, geometry: piece(k => { // eight coloured wedges, six little seats
    k.cyl(1.3, 1.3, .06, 0, .17, 0, C.dark, { seg: 36 }); const wedge = 6; for (let i = 0; i < wedge; i++) { const g = new THREE.CylinderGeometry(1.26, 1.26, .03, 6, 1, false, i / wedge * TAU, TAU / wedge); k.add(g, [C.red, C.white, C.yellow][i % 3], 0, .19, 0); }
    k.cyl(.07, .09, 1, 0, .6, 0, C.metalDark, { seg: 10 }); k.cyl(.36, .36, .05, 0, .78, 0, C.blue, { seg: 18 }); k.ball(.13, 0, 1.12, 0, C.yellow); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.sin(a), z = Math.cos(a); k.box(.3, .05, .3, x * .95, .435, z * .95, C.blue, { ry: a }); k.box(.14, .22, .14, x * .95, .3, z * .95, C.metalDark, { ry: a }); const b = a + TAU / 12, X = Math.sin(b), Z = Math.cos(b); k.bar([X * .3, .78, Z * .3], [X * 1.18, .74, Z * 1.18], .025, C.metal); k.bar([X * 1.18, .74, Z * 1.18], [X * 1.18, .18, Z * 1.18], .025, C.metal); } }) }],
  stadium: () => [{ name: 'ball', x: 0, y: .13, z: 0, geometry: piece(k => { k.ball(.12, 0, 0, 0, '#fff', { rough: 3 }); for (const [x, y, z] of [[0, 1, 0], [0, -1, 0], [.89, .45, 0], [-.89, .45, 0], [.28, .45, .85], [.28, .45, -.85], [-.72, -.45, .53], [.72, -.45, .53]]) k.ball(.045, x * .088, y * .088, z * .088, C.dark, { rough: 1 }); }) }],
};
const piece = fn => { const k = new Kit(); fn(k); return k.build(0); };
const cache = new Map(), pcache = new Map(), FLAT = { stadium: 0, truck: 0, cars: 0, busstop: 0, mat: 0 };
export function model(key, color) {
  const id = color ? key + color : key; if (cache.has(id)) return cache.get(id);
  const fn = M[key] || M['v:' + key], k = new Kit(); if (fn) fn(k, color); else { console.warn('no model', key); k.box(.8, .8, .8, 0, .4, 0, '#c0c'); }
  const g = k.build(FLAT[key] ?? .2); cache.set(id, g); return g;
}
export function parts(key) { if (!PARTS[key]) return []; if (!pcache.has(key)) pcache.set(key, PARTS[key]()); return pcache.get(key); }
export const KEYS = Object.keys(M);
