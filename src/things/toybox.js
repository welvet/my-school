import { face } from './lib/face.js';
// An open chest. The teddy counts the children: one, two, three. The giraffe did not fit in.
export default {
  name: 'Ящик игрушек', cost: 35,
  place: 'floor', size: [1, 1], solid: true, rooms: ['fklass'], unlock: 'fklass',
  model: k => {
    const { C } = k, n = { n: 1, nR: 1 }, o = { p: 2.4, sx: 8, sy: 5 }, G = C.flagYellow, x = -.25, z = -.12;
    return [
      [-1, 1].map(s => [k.box(.94, .4, .12, 0, .25, s * .27, C.blue, { r: .05, R: .06, n: 1, nR: 2 }), k.box(.12, .4, .6, s * .41, .25, 0, C.blue, { r: .05, R: .06, n: 1, nR: 2 }), k.ball(.075, s * .36, .06, .24, C.red, { seg: 8 })]), k.box(.8, .05, .5, 0, .33, 0, C.teal, { r: 0 }),
      k.box(.94, .5, .1, 0, .62, -.37, C.red, { r: .045, R: .16, rx: -.14 }), k.box(.66, .28, .03, 0, .63, -.31, C.cream, { r: .01, R: .1, n: 1, nR: 2, rx: -.14 }),
      k.box(.4, .19, .03, 0, .27, .335, C.flagYellow, { r: .012, R: .08, n: 1, nR: 2 }), [-1, 0, 1].map((s, i) => k.pillow(.09, .09, .03, s * .11, .27, .355, [C.red, C.green, C.blue][i], { p: i === 1 ? 5 : 2.2, sx: 7, sy: 3 })),
      // the giraffe, and what lies round it
      k.bar([x, .3, z], [x - .03, .88, z + .02], .075, G, { own: 1, t2: .06, seg: 8 }), k.pillow(.2, .19, .2, x - .03, .93, z + .03, G, o), k.pillow(.16, .12, .16, x - .03, .89, z + .13, C.cream, o), [-1, 1].map(s => [k.bar([x - .03 + s * .05, 1, z], [x - .03 + s * .06, 1.08, z], .022, C.woodDark, { own: 1, seg: 6 }), k.pillow(.11, .06, .06, x - .03 + s * .13, .97, z, G, { ...o, sx: 6, sy: 4 })]), face(k, x - .03, .965, z + .13, .2, { nose: false, mouth: false, cheeks: false }), [[.45, .065], [.6, -.01], [.73, .045]].map(([y, a]) => k.pillow(.07, .08, .05, x + a * .6 - .01, y, z + .06, C.woodDark, { p: 2, sx: 6, sy: 3 })),
      k.pad(.17, .17, .17, -.14, .43, .16, C.orange, { ry: .5, r: .025, R: .035, n: 1, nR: 2 }), k.pad(.15, .15, .15, .3, .42, -.13, C.green, { ry: .2, rz: .3, r: .025, R: .035, n: 1, nR: 2 }),
    ];
  },
  parts: k => {
    const { C } = k, F = C.wood, o = { p: 2.4, sx: 9, sy: 6 };
    return {
      teddy: { at: [.09, .36, .05], model: [k.pillow(.26, .26, .2, 0, .02, 0, F, { ...o, sy: 5 }), k.pillow(.35, .3, .27, 0, .24, 0, F, { ...o, sx: 11, sy: 7 }), k.pillow(.16, .12, .08, 0, .2, .125, C.cream, { ...o, sx: 8, sy: 5 }), [-1, 1].map(s => [k.pillow(.14, .14, .08, s * .14, .375, 0, F, { p: 2, sx: 8, sy: 5 }), k.pillow(.075, .075, .03, s * .14, .375, .04, C.cream, { p: 2, sx: 7, sy: 4 }), k.pillow(.1, .1, .13, s * .15, .13, .15, F, { ...o, sx: 7, sy: 4 }), k.pillow(.1, .08, .05, s * .055, .09, .11, C.red, { ...o, sx: 6, sy: 4, rz: -s * .3 })]), face(k, 0, .285, .13, .28)] },
      ball: { at: [.33, .5, .15], model: [k.ball(.1, 0, 0, 0, C.white, { seg: 9 }), k.ring(.092, .025, 0, 0, 0, C.red, { seg: 6, n: 11, rx: 1.2 })] },
    };
  },
  move: (t, busy) => busy ? { teddy: { y: .04 + Math.abs(Math.sin(t * 5)) * .09, rz: Math.sin(t * 5) * .15 }, ball: { y: Math.abs(Math.sin(t * 3.1)) * .55, rx: t * 5 } }
    : { teddy: { y: Math.max(-.15, Math.min(.04, Math.sin(t * .8) * .4 + .12)), ry: Math.sin(t * .8 + 1) * .35 }, ball: { rz: Math.sin(t * .8) * .3 } },
  use: { spots: [{ x: -.12, z: .8, rot: Math.PI, anim: 'wash' }, { x: .85, z: .12, rot: -Math.PI / 2, anim: 'raise' }], seconds: 6, icon: '🧸', say: ['Мишка, привет!', 'Чей это жираф?'] },
};
