// Small pieces that several things of a festival share, so that they look like one family.
import { sweep } from '../../art/kit.js';
// a soft tube along [[x, y, z], ...]: rope, hose, tail, ribbon
export const tube = (k, path, r, c, seg = 7) => k.add(sweep(Array.from({ length: seg }, (_, i) => [Math.sin(i / seg * 6.2832) * r, Math.cos(i / seg * 6.2832) * r]), path), c);
// points of a star for k.cookie: n tips, outer and inner radius, q = roundness of the tips
export const star = (n, R, r, q = .02, turn = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n + turn, w = i % 2 ? r : R; return [Math.sin(a) * w, Math.cos(a) * w, i % 2 ? q * .6 : q]; });
// a flower that looks to us, s = its width; rx: -1.57 lays it on its back
export const flower = (k, x, y, z, s, c, { rx = 0, ry = 0, heart = k.C.flagYellow, n = 5 } = {}) => k.at(x, y, z, ry, () => { for (let i = 0; i < n; i++) { const a = i * 6.2832 / n + .3; k.pillow(s * .41, s * .2, s * .41, Math.sin(a) * s * .29, Math.cos(a) * s * .29, 0, c, { p: 2, sx: 8, sy: 2, rx: 1.5708 }); } k.pillow(s * .32, s * .32, s * .24, 0, 0, s * .05, heart, { p: 2, sx: 6, sy: 3 }); }, rx);
// a cinnamon bun from above, s = its width: dough, the brown spiral, pearl sugar
export const bun = (k, x, y, z, s, { rx = 0, ry = 0, sugar = 4 } = {}) => k.at(x, y, z, ry, () => {
  k.pillow(s, s * .55, s, 0, 0, 0, k.C.wood, { p: 2.5, sx: 9, sy: 5 }); tube(k, Array.from({ length: 11 }, (_, i) => { const r = s * (.05 + i * .031), a = i * .95; return [Math.sin(a) * r, s * (.285 - i * .006), Math.cos(a) * r]; }), s * .045, k.C.woodDark, 4);
  for (let i = 0; i < sugar; i++) { const a = i * 2.4 + 1, r = s * (.12 + .22 * i / sugar); k.box(s * .1, s * .08, s * .1, Math.sin(a) * r, s * .29, Math.cos(a) * r, k.C.white, { r: 0, ry: i }); }
}, rx);
// two swags of rope over two wall pieces. at(x): how high the rope hangs there. It stays in front of the wall and below its round cap
export const swag = { at: x => { const u = Math.abs(x) / .95 * 2 % 2 - 1; return 1.14 + .42 * u * u; },
  rope: (k, c, knot) => [k.add(sweep([[0, .024], [.021, -.012], [-.021, -.012]], Array.from({ length: 21 }, (_, i) => { const x = -.95 + i * .095; return [x, swag.at(x), .1]; })), c), [-.95, 0, .95].map(x => [k.ball(.055, x, 1.57, .1, knot, { seg: 7 }), [-1, 1].map(s => [k.pillow(.16, .11, .07, x + s * .075, 1.59, .11, knot, { p: 2, sx: 7, sy: 4, rz: s * .5 }), k.box(.06, .2, .03, x + s * .04, 1.46, .1, knot, { r: 0, rz: s * .25 })])])] };
// painted egg lying on its point: bands of colour [[colour, from, to], ...] with heights 0..1 of the egg
export const egg = (k, x, y, z, R, H, bands, { seg = 20, n = 3 } = {}) => bands.map(([c, a, b]) => k.lathe(Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [eggAt(t) * R, t * H]; }), x, y, z, c, { seg }));
export const eggAt = t => Math.max(.0001, Math.sin(Math.acos(Math.max(-1, Math.min(1, 1 - 2 * t)))) * (1.07 - .3 * t * t));
