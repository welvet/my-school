import { face } from './lib/face.js';
// A hotel for bees. All rooms are taken.
export default {
  name: 'Отель пчёл', cost: 30,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, tube = (x, y, r, c) => [k.cyl(r, r, .09, x, y, .15, c, { rx: Math.PI / 2, seg: 9, r: 0 }), k.disc(r * .55, x, y, .197, C.dark, { seg: 7 })];
    return [
      [-1, 1].map(s => k.leg(s * .33, 0, s * .27, .42, 0, .055, C.woodDark, C.red)), k.box(.94, .84, .3, 0, .82, 0, C.wood, { r: .07, R: .1, n: 1 }), k.box(.74, .62, .03, 0, .79, .145, C.woodDark, { r: 0 }),
      k.at(0, 1.27, .03, 0, () => [-1, 1].forEach(s => k.box(1.08, .12, .36, 0, .02, s * .13, C.teal, { r: .05, R: .1, rx: s * .71, n: 1 }))),
      [[-.27, .57, .075], [-.09, .56, .06], [.07, .58, .07], [.25, .57, .085], [-.28, .76, .06], [-.12, .75, .08], [-.27, .94, .08], [-.08, .95, .055], [.05, .98, .05]].map(([x, y, r], i) => tube(x, y, r, [C.woodLight, C.flagYellow, C.orange, C.woodLight][i % 4])), k.cyl(.15, .15, .06, .2, .84, .16, C.flagYellow, { rx: Math.PI / 2, open: 1 }), k.disc(.11, .2, .84, .194, C.dark, { seg: 14 }),
      k.box(.8, .24, .06, 0, 1.345, .215, C.flagYellow, { r: .025, R: .07, rx: -.86, n: 1, nR: 2 }), k.text('HOTELL', 0, 1.367, .24, .027, C.dark, { rx: -.86 }),
      [[-.42, C.red], [.42, C.blue]].map(([x, c]) => [k.bar([x, 0, .22], [x, .2, .22], .025, C.leaf, { own: 1, seg: 5 }), k.pillow(.2, .15, .16, x, .24, .22, c, { p: 2, sx: 7, sy: 3 }), k.ball(.04, x, .29, .28, C.flagYellow, { seg: 6 })]),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 8, sy: 5 }, bee = [k.pillow(.19, .17, .25, 0, 0, 0, C.flagYellow, o), [-.07, .02].map(z => k.pillow(.2, .18, .05, 0, 0, z, C.dark, { p: 2.6, sx: 8, sy: 3 })), [-1, 1].map(s => k.pillow(.16, .03, .11, s * .1, .1, -.02, C.white, { p: 2.2, sx: 6, sy: 3, rz: s * .5 })), face(k, 0, .02, .105, .17, { nose: false, mouth: false, rx: -.35 })];
    return { a: { at: [0, 1, .4], model: bee }, b: { at: [0, .9, .4], model: bee }, c: { at: [.2, .84, .14], model: bee } };
  },
  move: (t, busy) => { const fly = (v, r, p, h) => ({ x: Math.sin(t * v + p) * r, z: Math.cos(t * v + p) * r - .35, y: h + Math.sin(t * 5 + p) * .08, ry: t * v + p + Math.PI / 2, rz: Math.sin(t * 40) * .1 }); return busy ? { a: fly(3, .8, 0, .15), b: fly(3.4, .9, 2, .05), c: fly(2.7, .75, 4, .5) } : { a: fly(1.6, .55, 0, .1), b: fly(1.2, .65, 3, -.1), c: { z: Math.sin(t * .7) * .1 } }; },
  use: { spots: [{ x: -.35, z: 1.2, rot: Math.PI, anim: 'point' }, { x: .45, z: 1.15, rot: Math.PI, anim: 'wave' }], seconds: 6, icon: '🐝', say: ['Мест нет!', 'Ж-ж-ж!'] },
};
