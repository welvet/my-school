// A snow lantern: a heap of snowballs with a candle inside. A penguin came to warm its feet.
export default {
  name: 'Снежный фонарь', cost: 20,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, S = ['#ffffff', '#e9f2f8'], ring = (n, r, y, q, skip) => Array.from({ length: n }, (_, i) => i === skip ? [] : k.ball(q, -.08 + Math.sin(i * 6.283 / n) * r, y, -.06 + Math.cos(i * 6.283 / n) * r, S[i % 2], { seg: 7 }));
    return [k.cyl(.5, .54, .05, 0, .025, 0, '#f4f9fc', { seg: 13 }), ring(7, .29, .15, .125, 0), ring(6, .22, .34, .115, 0), ring(5, .14, .52, .1), ring(1, 0, .67, .1), k.cyl(.06, .06, .12, -.08, .11, .03, '#fff', { seg: 8 }), k.cyl(.2, .2, .01, -.08, .055, .02, '#ffd46a', { seg: 11 })];
  },
  parts: k => {
    const { C } = k;
    return { flame: { at: [-.08, .17, .03], model: [k.ball(.055, 0, .08, 0, C.orange, { seg: 7, s: [1, 1.8, 1] }), k.ball(.034, 0, .06, .03, C.flagYellow, { seg: 6, s: [1, 1.7, 1] })] },
      penguin: { at: [.34, .05, .28], model: [k.ball(.1, 0, .12, 0, C.dark, { seg: 9, s: [1, 1.25, .95] }), k.ball(.08, 0, .11, .035, '#fff', { seg: 8, s: [1, 1.2, .95] }), k.ball(.075, 0, .28, 0, C.dark, { seg: 8 }), k.cyl(0, .022, .06, 0, .27, .09, C.orange, { rx: Math.PI / 2, seg: 5 }), k.ring(.065, .02, 0, .22, 0, C.red, { rx: Math.PI / 2, seg: 5, n: 9 }), [-1, 1].map(s => [k.ball(.013, s * .03, .3, .067, '#fff', { rough: 1 }), k.slab(.02, .14, .06, s * .105, .13, .02, C.dark, { rz: s * .4 }), k.slab(.055, .02, .08, s * .04, .01, .05, C.orange)])] } };
  },
  move: (t, busy) => ({ flame: { rz: Math.sin(t * 7) * .14, rx: Math.sin(t * 5.3) * .1, s: 1 + Math.sin(t * 11) * .12 }, penguin: busy ? { rz: Math.sin(t * 9) * .25, y: Math.abs(Math.sin(t * 9)) * .06, ry: -.6 } : { rz: Math.sin(t * 3) * .1, ry: -2.2 + Math.sin(t * .5) * .3 } }),
  use: { spots: [{ x: -.4, z: .9, rot: Math.PI - .3, anim: 'cheer' }, { x: .55, z: .95, rot: Math.PI + .4, anim: 'wave' }], seconds: 5, icon: '⛄', say: ['Тепло!', 'Откуда пингвин?'] },
};
