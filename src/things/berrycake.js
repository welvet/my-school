import { face } from './lib/face.js'; import { flower } from './lib/bits.js';
// Midsummer cake. Somebody has already been at it, and somebody is hiding behind the cream.
export default {
  name: 'Клубничный торт', cost: 30,
  place: 'floor', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, berry = (x, y, z, s = 1, a = 0) => [k.pillow(.15 * s, .17 * s, .15 * s, x, y, z, C.red, { p: 2.1, sx: 7, sy: 4, rz: a }), k.pillow(.11 * s, .04, .11 * s, x - a * .08, y + .085 * s, z, C.leaf, { p: 2, sx: 5, sy: 3 })];
    return [
      // a small round table with a cloth
      [0, 1, 2].map(i => { const a = i * 2.0944; return k.leg(Math.sin(a) * .34, Math.cos(a) * .34, Math.sin(a) * .22, .36, Math.cos(a) * .22, .055, C.wood, C.red); }), k.cyl(.49, .49, .08, 0, .38, 0, C.white, { seg: 20, r: .03 }), Array.from({ length: 12 }, (_, i) => { const a = i * .5236; return k.pillow(.25, .17, .06, Math.sin(a) * .47, .345, Math.cos(a) * .47, i % 2 ? C.white : C.blue, { p: 3, sx: 6, sy: 4, ry: a }); }),
      k.cyl(.42, .36, .04, 0, .44, 0, C.blue, { seg: 18, r: .015 }),
      // sponge, jam, sponge, cream
      k.cyl(.34, .34, .1, 0, .51, 0, C.wood, { seg: 18, open: 1 }), k.cyl(.35, .35, .045, 0, .58, 0, C.red, { seg: 18, open: 1 }), k.cyl(.34, .34, .1, 0, .65, 0, C.wood, { seg: 18, open: 1 }), k.cyl(.38, .38, .12, 0, .75, 0, C.white, { seg: 20, r: .05 }),
      Array.from({ length: 8 }, (_, i) => { const a = i * .7854; return k.pillow(.13, .18 + (i % 3) * .05, .09, Math.sin(a) * .355, .67 - (i % 3) * .02, Math.cos(a) * .355, C.white, { p: 2.2, sx: 6, sy: 4, ry: a }); }),
      Array.from({ length: 7 }, (_, i) => { const a = i * .8976 + .45; return berry(Math.sin(a) * .28, .86, Math.cos(a) * .28, 1, (i % 2 ? .3 : -.3)); }), flower(k, .36, .46, .3, .15, C.flagYellow, { rx: -1.2, heart: C.orange }),
    ];
  },
  parts: k => {
    const { C } = k;
    return {
      berry: { at: [0, .8, .0], model: [k.pillow(.3, .33, .28, 0, .15, 0, C.red, { p: 2.1, sx: 10, sy: 7 }), Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566; return k.pillow(.07, .035, .17, Math.sin(a) * .07, .315, Math.cos(a) * .07, C.leaf, { p: 2, sx: 5, sy: 3, ry: a }); }), k.bar([0, .31, 0], [.03, .4, 0], .022, C.leaf, { own: 1, seg: 5 }), face(k, 0, .18, .13, .25, { nose: false, cheeks: C.orange }), [-1, 1].map(s => k.bar([s * .13, .14, .03], [s * .2, .2, .06], .025, C.red, { own: 1, seg: 5 }))] },
      wasp: { at: [0, 1.28, 0], model: [k.pillow(.1, .09, .16, 0, 0, 0, C.flagYellow, { p: 2, sx: 7, sy: 4 }), k.ring(.045, .016, 0, 0, 0, C.dark, { seg: 6, n: 7 }), [-1, 1].map(s => k.pillow(.12, .02, .07, s * .07, .05, 0, C.glass, { p: 2, sx: 5, sy: 3, rz: s * .4 }))] },
    };
  },
  move: (t, busy) => { const a = t * 1.5, d = busy ? 1 : Math.max(0, Math.min(1, Math.cos(a - .0) * 3)); return { berry: busy ? { y: Math.abs(Math.sin(t * 6)) * .12, rz: Math.sin(t * 6) * .2 } : { y: -.16 * d, ry: Math.sin(a) * .7 }, wasp: { x: Math.sin(a) * .36, z: Math.cos(a) * .36, y: Math.sin(t * 4) * .05 + (busy ? .15 : 0), ry: a + 1.57, rz: Math.sin(t * 25) * .15 } }; },
  use: { spots: [{ x: -.35, z: .88, rot: 2.8, anim: 'eat' }, { x: .35, z: .88, rot: -2.8, anim: 'eat' }, { x: -.9, z: -.1, rot: 1.57, anim: 'cheer' }], seconds: 6, icon: '🍓', say: ['Мне с ягодой!', 'Ягода спряталась!', 'Ещё кусочек?'] },
};
