// The flag, and a gull that thinks the pole was built for it.
const W = [.29, .14, .19, .19, .19], X = W.map((_, i) => W.slice(0, i).reduce((a, b) => a + b, 0));
export default {
  name: 'Флаг', cost: 50,
  place: 'yard', size: [1, 1], solid: true,
  model: k => [k.cyl(.15, .2, .12, -.42, .06, 0, k.C.rock, { seg: 9 }), k.bar([-.42, .1, 0], [-.42, 3.1, 0], .032, '#fff', { seg: 8 }), k.ball(.065, -.42, 3.14, 0, k.C.flagYellow, { seg: 8 }), k.bar([-.38, .5, .035], [-.38, 3, .035], .007, k.C.metal, { seg: 3 }), k.slab(.05, .1, .04, -.4, .62, .05, k.C.metalDark)],
  parts: k => {
    const { C } = k;
    return {
      ...Object.fromEntries(W.map((w, i) => ['f' + i, { at: [-.39 + X[i], 2.7, 0], model: i === 1 ? [k.slab(w + .012, .66, .02, w / 2, 0, 0, C.flagYellow)] : [k.slab(w + .012, .265, .02, w / 2, .1975, 0, C.flagBlue), k.slab(w + .012, .13, .02, w / 2, 0, 0, C.flagYellow), k.slab(w + .012, .265, .02, w / 2, -.1975, 0, C.flagBlue)] }])),
      gull: { at: [-.42, 3.2, 0], model: [k.ball(.09, 0, .1, 0, '#fff', { seg: 8, s: [.85, .8, 1.35] }), k.ball(.055, 0, .2, .09, '#fff', { seg: 7 }), k.cyl(0, .02, .08, 0, .19, .17, C.orange, { rx: Math.PI / 2, seg: 5 }), [-1, 1].map(s => [k.slab(.025, .07, .2, s * .075, .12, -.03, C.metal), k.ball(.01, s * .035, .215, .13, C.dark, { rough: 1 }), k.bar([s * .03, 0, 0], [s * .03, .05, 0], .008, C.orange, { seg: 4 })])] },
    };
  },
  move: (t, busy) => {
    const v = busy ? 9 : 4, h = x => Math.sin(x * 5.5 - t * v) * .1 * Math.min(1, x * 2.2), m = {}; W.forEach((w, i) => { m['f' + i] = { z: h(X[i]), ry: -Math.atan2(h(X[i] + w) - h(X[i]), w), y: -X[i] * .05 }; });
    m.gull = busy ? { x: Math.sin(t * 2) * .7, z: Math.cos(t * 2) * .7 - .7, y: .15 + Math.abs(Math.sin(t * 7)) * .08, ry: t * 2 + Math.PI / 2 } : { ry: Math.round(Math.sin(t * .7) * 1.4) * .9, rx: t % 5 < .6 ? .3 : 0 }; return m;
  },
  use: { spots: [{ x: -.5, z: 1, rot: Math.PI, anim: 'straight' }, { x: .35, z: 1, rot: Math.PI, anim: 'cheer' }], seconds: 5, icon: '🚩', say: ['Ура!', 'Чайка, слезай!'] },
};
