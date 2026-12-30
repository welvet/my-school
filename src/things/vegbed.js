import { face } from './lib/face.js';
// Carrots, cabbages, a pumpkin. A rabbit has also signed up for gardening.
export default {
  name: 'Огород', cost: 35,
  place: 'yard', size: [2, 1], solid: true,
  model: k => {
    const { C } = k, o = { p: 2.3, sx: 8, sy: 5 }, leaves = (x, y, z, q = 1) => [-1, 0, 1].map(i => k.pillow(.055 * q, .19 * q, .05 * q, x + i * .045 * q, y + .08 * q, z, i ? C.leaf : C.leafLight, { p: 2, sx: 5, sy: 4, rz: -i * .5 }));
    return [
      [-1, 1].map(s => [k.box(1.92, .26, .13, 0, .13, s * .42, C.wood, { r: .05, n: 1 }), k.box(.13, .26, .8, s * .89, .13, 0, C.wood, { r: .05, n: 1 })]), [-1, 1].map(s => [-1, 1].map(b => k.cyl(.085, .09, .31, s * .87, .155, b * .4, C.woodDark, { seg: 6 }))),
      k.slab(1.74, .16, .76, 0, .1, 0, C.soil), [-.2, .2].map(z => k.pillow(1.7, .14, .3, 0, .19, z, C.soil, { p: 4, sx: 8, sy: 3 })),
      [-.72, -.46, -.2].map(x => [k.pillow(.12, .1, .12, x, .26, .2, C.orange, { p: 2, sx: 6, sy: 3 }), leaves(x, .28, .2)]),
      // cabbages, and a pumpkin that is proud of itself
      [-.66, -.28].map(x => [k.pillow(.24, .22, .24, x, .32, -.2, C.leafLight, o), [0, 1, 2, 3].map(i => k.pillow(.2, .17, .09, x + Math.sin(i * 1.57 + .4) * .115, .29, -.2 + Math.cos(i * 1.57 + .4) * .115, C.leaf, { p: 2.2, sx: 6, sy: 4, ry: i * 1.57 + .4, rx: .3 }))]),
      [0, 1, 2, 3, 4, 5].map(i => k.pillow(.23, .34, .23, .55 + Math.sin(i * 1.047) * .1, .36, -.04 + Math.cos(i * 1.047) * .09, C.orange, { p: 2.3, sx: 7, sy: 5 })), k.bar([.55, .5, -.04], [.58, .62, -.05], .04, C.leaf, { own: 1, t2: .03, seg: 6 }), face(k, .55, .4, .158, .3, { nose: false }), k.pillow(.16, .05, .12, .45, .54, -.03, C.leaf, { p: 2.2, sx: 6, sy: 4, ry: .5 }),
    ];
  },
  parts: k => {
    const { C } = k, F = C.rock, leaves = (x, y, z, q) => [-1, 0, 1].map(i => k.pillow(.055 * q, .19 * q, .05 * q, x + i * .045 * q, y + .08 * q, z, i ? C.leaf : C.leafLight, { p: 2, sx: 5, sy: 4, rz: -i * .5 })), o = { p: 2.3, sx: 8, sy: 5 };
    return {
      rabbit: { at: [.1, .16, -.2], model: [k.pillow(.24, .2, .2, 0, .04, 0, F, { ...o, sy: 5 }), k.pillow(.27, .24, .22, 0, .2, .02, F, o), k.pillow(.14, .1, .07, 0, .17, .12, C.white, { ...o, sx: 7, sy: 4 }), [-1, 1].map(s => [k.pillow(.085, .25, .06, s * .065, .39, 0, F, { ...o, sx: 7, sy: 5, rz: -s * .15 }), k.pillow(.045, .17, .03, s * .065, .385, .025, C.brick, { p: 2.2, sx: 6, sy: 4, rz: -s * .15 }), k.pillow(.08, .06, .08, s * .08, .11, .12, F, { p: 2.2, sx: 6, sy: 4 })]), face(k, 0, .235, .128, .24, { nose: C.red, mouth: false }), k.slab(.035, .04, .012, 0, .14, .155, C.porcelain)] },
      carrot: { at: [.2, .2, .2], model: [k.pillow(.17, .14, .17, 0, .03, 0, C.orange, { p: 2.2, sx: 8, sy: 4 }), k.bar([0, .02, 0], [0, -.17, 0], .075, C.orange, { own: 1, t2: .025, seg: 8 }), leaves(0, .07, 0, 1.2)] },
    };
  },
  move: (t, busy) => { const up = Math.max(0, Math.min(1, Math.sin(t * .8) * 3)); return { rabbit: busy ? { y: -.36, s: .8 } : { y: (up - 1) * .36, ry: Math.sin(t * 1.7) * .6, s: up ? 1 : .8 }, carrot: busy ? { y: Math.max(0, Math.sin(t * 2.2)) * .5, ry: t * 4 } : {} }; },
  use: { spots: [{ x: .15, z: .8, rot: Math.PI, anim: 'dig' }, { x: -.6, z: .8, rot: Math.PI, anim: 'dig' }], seconds: 8, icon: '🥕', say: ['Тяни!', 'Кто съел капусту?'] },
};
