import { face } from './lib/face.js';
// The flag, and a gull that thinks the pole was built for it.
const W = [.28, .14, .18, .18, .18], X = W.map((_, i) => W.slice(0, i).reduce((a, b) => a + b, 0));
export default {
  name: 'Флаг', cost: 50,
  place: 'yard', size: [1, 1], solid: true,
  model: k => { const { C } = k; return [k.cyl(.15, .2, .18, -.42, .09, 0, C.rock, { seg: 14, r: .05 }), k.bar([-.42, .1, 0], [-.42, 3.1, 0], .055, C.white, { own: 1, seg: 10 }), k.ball(.1, -.42, 3.12, 0, C.flagYellow, { seg: 11 }), k.box(.08, .16, .08, -.35, .62, .03, C.red, { r: .03, n: 1, nR: 1 }), [[-.46, .3, C.red], [-.15, .22, C.flagYellow]].map(([x, z, c]) => [k.pillow(.2, .12, .18, x, .05, z, C.leaf, { p: 2.3, sx: 7, sy: 4 }), k.pillow(.13, .09, .13, x, .14, z, c, { p: 2, sx: 7, sy: 4 })])]; },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 9, sy: 6 }, B = (w, h, x, y, c) => k.box(w + .02, h, .05, x, y, 0, c, { r: 0 });
    return {
      ...Object.fromEntries(W.map((w, i) => ['f' + i, { at: [-.37 + X[i], 2.68, 0], model: i === 1 ? [B(w, .7, w / 2, 0, C.flagYellow)] : [B(w, .28, w / 2, .21, C.flagBlue), B(w, .14, w / 2, 0, C.flagYellow), B(w, .28, w / 2, -.21, C.flagBlue)] }])),
      gull: { at: [-.42, 3.2, 0], model: [k.pillow(.23, .2, .34, 0, .13, -.02, C.white, o), k.pillow(.21, .19, .2, 0, .29, .09, C.white, o), k.pillow(.07, .06, .13, 0, .265, .22, C.orange, { p: 2, sx: 7, sy: 4 }), [-1, 1].map(s => [k.pillow(.07, .13, .28, s * .115, .15, -.05, C.metal, { p: 2.3, sx: 7, sy: 4 }), k.slab(.03, .06, .03, s * .045, .02, 0, C.orange)]), k.pillow(.11, .05, .13, 0, .15, -.2, C.dark, { p: 2.4, sx: 7, sy: 4 }), face(k, 0, .32, .17, .22, { nose: false, mouth: false, cheeks: false })] },
    };
  },
  move: (t, busy) => {
    const v = busy ? 9 : 4, h = x => Math.sin(x * 5.5 - t * v) * .1 * Math.min(1, x * 2.2), m = {}; W.forEach((w, i) => { m['f' + i] = { z: h(X[i]), ry: -Math.atan2(h(X[i] + w) - h(X[i]), w), y: -X[i] * .05 }; });
    m.gull = busy ? { x: Math.sin(t * 2) * .7, z: Math.cos(t * 2) * .7 - .7, y: .15 + Math.abs(Math.sin(t * 7)) * .08, ry: t * 2 + Math.PI / 2 } : { ry: Math.round(Math.sin(t * .7) * 1.4) * .9, rx: t % 5 < .6 ? .3 : 0 }; return m;
  },
  use: { spots: [{ x: -.5, z: 1, rot: Math.PI, anim: 'straight' }, { x: .35, z: 1, rot: Math.PI, anim: 'cheer' }], seconds: 5, icon: '🚩', say: ['Ура!', 'Чайка, слезай!'] },
};
