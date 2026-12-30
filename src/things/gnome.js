import { face } from './lib/face.js';
// A garden gnome. It moves when nobody looks. When children look, it is of course only a garden gnome.
export default {
  name: 'Гном', cost: 35,
  place: 'yard', size: [1, 1],
  model: k => { const { C } = k; return [k.pillow(.96, .13, .92, 0, .015, 0, C.leafLight, { p: 2.6, sx: 16, sy: 5 }), [[-.32, -.2, 1, C.red], [.33, -.22, .85, C.orange], [.36, .22, .55, C.red]].map(([x, z, q, c]) => [k.cyl(.05 * q, .075 * q, .16 * q, x, .06 + .07 * q, z, C.white, { seg: 9 }), k.pillow(.28 * q, .19 * q, .28 * q, x, .07 + .2 * q, z, c, { p: 2.2, sx: 10, sy: 6 }), [[0, .09], [-.08, .01], [.08, -.02]].map(([a, b]) => k.pillow(.06 * q, .03 * q, .06 * q, x + a * q, .07 + .27 * q, z + b * q, C.white, { p: 2, sx: 6, sy: 3 }))])]; },
  parts: k => {
    const { C } = k, o = { p: 2.4, sx: 10, sy: 6 };
    return { gnome: { at: [0, .05, .05], model: [[-1, 1].map(s => k.pillow(.17, .13, .23, s * .09, .055, .04, C.woodDark, { p: 2.7, sx: 8, sy: 5 })), k.pillow(.42, .38, .36, 0, .25, 0, C.blue, { ...o, p: 2.7 }), k.box(.42, .06, .37, 0, .2, 0, C.dark, { r: .02, R: .16, n: 1, nR: 3 }), k.box(.09, .08, .04, 0, .2, .185, C.flagYellow, { r: .015, n: 1, nR: 1 }), k.pillow(.36, .3, .32, 0, .5, 0, C.woodLight, o),
      k.pillow(.36, .36, .2, 0, .36, .11, C.white, { p: 2.1, sx: 10, sy: 7 }), [-1, 1].map(s => k.pillow(.16, .08, .08, s * .065, .455, .185, C.white, { p: 2.1, sx: 7, sy: 4, rz: -s * .3 })), k.pillow(.11, .1, .1, 0, .505, .2, C.brick, { p: 2, sx: 8, sy: 5 }), face(k, 0, .55, .165, .28, { nose: false, mouth: false }), [-1, 1].map(s => [k.bar([s * .18, .34, 0], [s * .26, .2, .08], .07, C.blue, { own: 1, seg: 8 }), k.ball(.065, s * .265, .17, .09, C.red, { seg: 7 })]),
      k.cyl(.12, .21, .2, 0, .69, -.03, C.red, { seg: 14, r: .04 }), k.bar([0, .76, -.03], [.03, .92, -.05], .1, C.red, { own: 1, t2: .06, seg: 9 }), k.bar([.03, .92, -.05], [.14, .97, -.04], .06, C.red, { own: 1, t2: .035, seg: 8 }), k.ball(.05, .17, .97, -.04, C.white, { seg: 7 })] } };
  },
  move: (t, busy) => busy ? { gnome: { rz: Math.sin(t * 19) * (t % 3 < .5 ? .03 : 0) } } : { gnome: { x: Math.sin(t * .9) * .17, ry: t % 7 > 5 ? t * 7 : Math.cos(t * .9) * .9, y: Math.abs(Math.sin(t * 6)) * .07, rz: Math.sin(t * 6) * .12 } },
  use: { spots: [{ x: -.35, z: .9, rot: 2.8, anim: 'point' }, { x: .4, z: .9, rot: -2.75, anim: 'idle' }], seconds: 6, icon: '🍄', say: ['Он моргнул!', 'Тебе показалось'] },
};
