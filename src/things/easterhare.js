import { face } from './lib/face.js'; import { egg } from './lib/bits.js';
// The Easter hare paints eggs. He also paints his own nose, by mistake.
export default {
  name: 'Пасхальный заяц', cost: 40,
  place: 'yard', size: [1, 1], solid: true,
  model: k => { const { C } = k; return [k.pillow(1.1, .12, 1.04, 0, .015, 0, C.leafLight, { p: 2.6, sx: 16, sy: 4 }), [[-.38, -.28, C.red, C.white], [-.42, .3, C.blue, C.flagYellow]].map(([x, z, a, b], i) => egg(k, x, .04, z, .12, .32, [[a, 0, .35], [b, .35, .6], [a, .6, 1]], { seg: 9, n: 2 })), k.cyl(.13, .11, .17, .4, .14, .28, C.metal, { seg: 10, r: .02 }), k.disc(.1, .4, .228, .28, C.orange, { rx: -1.5708, seg: 10 })]; },
  parts: k => {
    const { C } = k, F = C.wood, o = { p: 2.4, sx: 10, sy: 6 }, arm = s => k.bar([s * .18, .5, .04], [s * .2, .4, .25], .07, F, { own: 1, seg: 7 }), ear = s => ({ on: 'hare', at: [s * .11, 1.05, -.02], model: [k.pillow(.16, .5, .1, s * .03, .22, 0, F, { p: 2.3, sx: 8, sy: 6, rz: -s * .12 }), k.pillow(.09, .36, .05, s * .03, .22, .035, C.cream, { p: 2.2, sx: 7, sy: 5, rz: -s * .12 })] });
    return {
      hare: { at: [0, .05, -.02], model: [[-1, 1].map(s => k.pillow(.2, .13, .38, s * .14, .06, .1, F, { ...o, sx: 8, sy: 5 })), k.pillow(.5, .56, .44, 0, .34, 0, F, o), k.pillow(.34, .36, .14, 0, .32, .165, C.cream, { ...o, sx: 8, sy: 5 }), k.box(.53, .14, .46, 0, .55, 0, C.teal, { r: .05, R: .18, n: 1, nR: 2 }), k.pillow(.54, .44, .44, 0, .82, .02, F, o), [-1, 1].map(s => k.pillow(.17, .14, .1, s * .07, .735, .22, C.cream, { p: 2, sx: 7, sy: 4 })), k.box(.1, .09, .04, 0, .66, .235, C.white, { r: .015, n: 1, nR: 1 }), face(k, 0, .85, .215, .42, { nose: C.blue, mouth: false }), k.ball(.1, 0, .2, -.23, C.cream, { seg: 7 }), arm(1), arm(-1)] },
      earL: ear(-1), earR: ear(1),
      egg: { on: 'hare', at: [-.1, .44, .38], model: [egg(k, 0, -.17, 0, .13, .34, [[C.flagYellow, 0, .35], [C.red, .35, .6], [C.flagYellow, .6, 1]], { seg: 10, n: 2 })] },
      brush: { on: 'hare', at: [.2, .44, .3], model: [k.bar([0, -.06, 0], [-.02, .15, .02], .026, C.woodDark, { own: 1, seg: 6 }), k.pillow(.07, .12, .07, -.03, .2, .025, C.blue, { p: 2, sx: 6, sy: 4 })] },
    };
  },
  move: (t, busy) => { const h = busy ? Math.abs(Math.sin(t * 5)) : 0, f = Math.sin(t * (busy ? 5 : 1.3)); return { hare: { y: h * .22, rz: busy ? f * .06 : 0, ry: busy ? 0 : Math.sin(t * .5) * .25 }, earL: { rz: .06 + h * .35 + (busy ? 0 : Math.max(0, f) * .2), rx: busy ? -h * .3 : 0 }, earR: { rz: -.06 - h * .35, rx: t % 5 < .5 && !busy ? .7 * Math.sin(t % 5 * 6.28) : 0 }, egg: { ry: t * 1.2 }, brush: { rz: .6 + Math.sin(t * 6) * .25 } }; },
  use: { spots: [{ x: -.4, z: .95, rot: 2.7, anim: 'jump' }, { x: .45, z: .95, rot: -2.7, anim: 'paint' }, { x: .98, z: -.1, rot: -1.57, anim: 'cheer' }], seconds: 7, icon: '🐰', say: ['У него синий нос!', 'Дай одно яйцо!', 'Прыг-скок!'] },
};
