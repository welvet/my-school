import { face } from './lib/face.js'; import { star } from './lib/bits.js';
// The big tree. Count the lights, or the squirrels. (One squirrel. It moves.)
const T = [[1.3, .35, 1.3], [1.06, 1.05, 1.05], [.8, 1.72, .9], [.52, 2.3, .8]]; // radius, foot and height of each storey
const on = (j, a, u = .12) => { const [R, y, h] = T[j], r = R * (1 - u * .82); return [Math.sin(a) * r, y + .06 + u * h * .8, Math.cos(a) * r]; };
const spots = [[0, 8], [1, 6], [2, 5], [3, 3]].flatMap(([j, n]) => Array.from({ length: n }, (_, i) => [j, i * 6.2832 / n + j * .5]));
export default {
  name: 'Большая ёлка', cost: 60,
  place: 'yard', size: [3, 3], solid: true,
  model: k => {
    const { C } = k, gift = (x, z, w, h, c, r, a) => k.at(x, 0, z, a, () => { k.box(w, h, w, 0, h / 2 + .02, 0, c, { r: .035, n: 1, nR: 1 }); k.box(w * .24, h + .03, w + .03, 0, h / 2 + .02, 0, r, { r: 0 }); for (const s of [-1, 1]) k.pillow(w * .45, h * .26, w * .22, s * w * .2, h + .07, 0, r, { p: 2, sx: 5, sy: 3, rz: s * .4 }); });
    return [
      k.cyl(.17, .22, .5, 0, .25, 0, C.woodDark, { seg: 10, open: 1 }), k.pillow(2.2, .16, 2.2, 0, .03, 0, C.white, { p: 2.3, sx: 14, sy: 3 }),
      // storeys with a white edge, each with a rounded foot
      T.map(([R, y, h], j) => [k.lathe([[R * .55, y + .08], [R * .9, y - .02], [R, y + .05]], 0, 0, 0, C.pine, { seg: 14 }), k.lathe([[R, y + .05], [R * .99, y + .1], [R * .93, y + .14]], 0, 0, 0, C.white, { seg: 14 }), k.lathe([[R * .93, y + .14], [R * .5, y + h * .58], [j === 3 ? .02 : R * .2, y + h]], 0, 0, 0, j % 2 ? C.leaf : C.pine, { seg: 14 })]),
      spots.filter((_, i) => i % 3 < 2).map(([j, a], i) => { const [x, y, z] = on(j, a + .4, .38); return k.ball(.125 - j * .012, x, y, z, [C.red, C.flagYellow, C.blue][i % 3], { seg: 6 }); }),
      gift(-.95, .82, .34, .3, C.red, C.flagYellow, .3), gift(.98, .8, .4, .24, C.blue, C.white, -.4),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 8, sy: 5 }, lights = q => spots.filter((_, i) => i % 4 === q * 2 || i % 4 === 1 + q * 2 && i < 14).map(([j, a]) => { const [x, y, z] = on(j, a, .17); return k.ball(.075, x, y + .03, z, C.flagYellow, { seg: 5 }); });
    return {
      la: { model: lights(0) }, lb: { model: lights(1) },
      star: { at: [0, 3.2, 0], model: [k.cookie(star(5, .38, .2, .05), .16, 0, 0, 0, C.flagYellow, { r: .05, n: 1, nR: 1 }), face(k, 0, .03, .075, .3, { nose: false, rx: -.25 })] },
      squirrel: { at: [.5, 1.35, .5], model: [k.pillow(.24, .22, .2, 0, .02, .08, C.orange, o), k.pillow(.3, .26, .26, 0, .2, .12, C.orange, { ...o, sx: 9, sy: 6 }), k.pillow(.14, .1, .06, 0, .15, .24, C.cream, { ...o, sx: 6, sy: 4 }), [-1, 1].map(s => k.pillow(.08, .15, .06, s * .09, .35, .1, C.orange, { ...o, sx: 6, sy: 4, rz: -s * .15 })), face(k, 0, .215, .24, .25, { cheeks: false })] },
    };
  },
  // the lights take turns; the squirrel looks out on one side, then on the other
  move: (t, busy) => {
    const v = busy ? 3 : 1, n = Math.floor(t / 4), a = [.7, -.75, .1][n % 3], u = Math.max(0, Math.min(1, Math.sin(t / 4 % 1 * Math.PI) * 2.2)), r = .25 + u * .42;
    return { la: { s: Math.sin(t * v * 1.6) > -.35 ? 1 : 0 }, lb: { s: Math.sin(t * v * 1.6) < .35 ? 1 : 0 }, star: { ry: Math.sin(t * .6) * .5, rz: Math.sin(t * (busy ? 5 : 1.2)) * .1, s: 1 + Math.sin(t * 3) * .04 }, squirrel: { x: Math.sin(a) * r - .5, z: Math.cos(a) * r - .5, ry: a, rz: Math.sin(t * 7) * .06 } };
  },
  use: { spots: [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3 + .5; return { x: Math.sin(a) * 1.85, z: Math.cos(a) * 1.85, rot: a + Math.PI, anim: ['cheer', 'raise', 'point'][i % 3] }; }), seconds: 9, icon: '🎄', say: ['Она огромная!', 'Там белка!', 'Это мой шарик!'] },
};
