import { face } from './lib/face.js';
// The lost-property box. A forgotten teddy looks out: is anybody coming for me?
export default {
  name: 'Потеряшки', cost: 20,
  place: 'floor', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, n = { n: 1, nR: 1 };
    return [
      [.13, .33].map((y, i) => [[-1, 1].map(s => k.box(.88, .18, .09, 0, y, s * .29, i ? C.woodLight : C.wood, { r: .035, ...n })), [-1, 1].map(s => k.box(.09, .18, .56, s * .41, y, 0, i ? C.woodLight : C.wood, { r: .035, ...n }))]), [-1, 1].map(a => [-1, 1].map(b => k.bar([a * .41, .05, b * .29], [a * .41, .45, b * .29], .062, C.woodDark, { own: 1, seg: 7 }))),
      k.box(.3, .32, .03, -.17, .25, .345, C.white, { r: .01, R: .05, n: 1, nR: 2 }), k.text('?', -.17, .25, .368, .046, C.red),
      k.slab(.76, .06, .5, 0, .3, 0, C.blue), k.pillow(.4, .24, .32, -.22, .38, .06, C.orange, { p: 2.5, sx: 9, sy: 6 }), k.pillow(.4, .22, .3, .16, .38, .13, C.green, { p: 2.5, sx: 9, sy: 6 }),
      // boot, umbrella, mitten on the edge, scarf over the side
      k.box(.15, .27, .15, .28, .56, -.12, C.red, { r: .05, R: .07, rz: -.25, n: 1 }), k.pillow(.27, .14, .16, .33, .43, -.1, C.red, { p: 3, sx: 8, sy: 5 }), k.bar([-.29, .4, -.16], [-.38, .8, -.2], .085, C.teal, { own: 1, t2: .035, seg: 8 }), k.bar([-.38, .8, -.2], [-.41, .93, -.21], .022, C.woodDark, { own: 1, seg: 6 }), k.ring(.05, .022, -.46, .94, -.21, C.woodDark, { arc: Math.PI, n: 7 }),
      [0, 1, 2].map(i => k.box(.19, .11, .05, .2, .42 - i * .1, .36, i % 2 ? C.white : C.red, { r: .02, ...n })), k.box(.19, .06, .2, .2, .455, .28, C.white, { r: .025, ...n }), k.pillow(.15, .2, .1, -.32, .53, .28, C.flagYellow, { p: 2.6, sx: 8, sy: 5 }), k.pillow(.07, .11, .08, -.22, .5, .28, C.flagYellow, { p: 2.4, sx: 6, sy: 4, rz: -.5 }),
    ];
  },
  parts: k => {
    const { C } = k, F = C.woodDark, o = { p: 2.4, sx: 9, sy: 6 };
    return { teddy: { at: [-.02, .3, -.04], model: [k.pillow(.25, .24, .2, 0, .02, 0, F, { ...o, sy: 5 }), k.pillow(.32, .28, .26, 0, .22, 0, F, { ...o, sx: 11, sy: 7 }), k.pillow(.15, .11, .08, 0, .19, .12, C.woodLight, { ...o, sx: 8, sy: 5 }), [-1, 1].map(s => [k.pillow(.13, .13, .07, s * .13, .35, 0, F, { p: 2, sx: 7, sy: 5 }), k.bar([s * .11, .06, .04], [s * .2, .2, .1], .05, F, { own: 1, seg: 7 })]), face(k, 0, .265, .125, .26, { cheeks: false })] } };
  },
  move: (t, busy) => busy ? { teddy: { y: .16 + Math.abs(Math.sin(t * 6)) * .1, rz: Math.sin(t * 6) * .2 } } : { teddy: { y: Math.max(-.1, Math.min(.16, Math.sin(t * .9) * .4)), ry: Math.sin(t * .9 + 1) * .7 } },
  use: { spots: [{ x: -.2, z: .8, rot: Math.PI, anim: 'wash' }, { x: .85, z: .1, rot: -Math.PI / 2, anim: 'raise' }], seconds: 5, icon: '🧤', say: ['Моя варежка!', 'Чей сапог?'] },
};
