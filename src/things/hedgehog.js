// A hedgehog carries an apple round its leaves. When children come, it is a ball and nobody is at home.
export default {
  name: 'Ёжик', cost: 30,
  place: 'yard', size: [1, 1],
  model: k => {
    const { C } = k, R = k.random(12);
    return [k.cyl(.05, .25, .19, -.2, .095, -.22, '#a5622c', { seg: 9 }), Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 22) * .29; return k.slab(.17, .015, .1, -.2 + Math.sin(a) * r, .225 - r * .7, -.22 + Math.cos(a) * r, [C.orange, C.flagYellow, C.flagYellow, C.orange][Math.floor(R() * 4)], { ry: a, rx: .7 + R() * .4, rz: (R() - .5) * .6 }); }),
      [[.32, -.3, 1], [.42, -.2, .65]].map(([x, z, q]) => [k.cyl(.03 * q, .045 * q, .16 * q, x, .08 * q, z, '#fff', { seg: 7 }), k.ball(.11 * q, x, .15 * q, z, C.red, { seg: 9, s: [1, .7, 1] }), [[.05, .06], [-.06, .04], [0, -.05]].map(([a, b]) => k.ball(.02 * q, x + a * q, .21 * q, z + b * q, '#fff', { rough: 1 }))])];
  },
  parts: k => {
    const { C } = k, B = '#6b4a32', L = '#e3bd8c', spikes = (n, all) => Array.from({ length: n }, (_, i) => { const y = 1 - (i + .5) / n * (all ? 1.9 : 1), r = Math.sqrt(1 - y * y), a = i * 2.4, x = Math.sin(a) * r, z = Math.cos(a) * r; return z > .55 && !all && y < .6 ? [] : k.bar([x * .1, y * .1 + .11, z * .12 - .02], [x * .185, y * .175 + .11, z * .2 - .03], .013, i % 3 ? B : L, { seg: 3 }); });
    return {
      hog: { at: [0, 0, 0], model: [k.ball(.135, 0, .11, -.02, B, { seg: 9, s: [1, .85, 1.15] }), spikes(34), k.ball(.085, 0, .09, .13, L, { seg: 8 }), k.cyl(.015, .05, .1, 0, .085, .22, L, { rx: Math.PI / 2, seg: 7 }), k.ball(.024, 0, .09, .275, C.dark, { seg: 6 }), [-1, 1].map(s => [k.ball(.014, s * .042, .125, .2, C.dark, { rough: 1 }), k.ball(.025, s * .07, .15, .13, B, { rough: 1 }), k.slab(.04, .03, .05, s * .06, .015, .08, L), k.slab(.04, .03, .05, s * .06, .015, -.08, L)]), k.ball(.06, .02, .29, -.04, C.red, { seg: 8 }), k.slab(.012, .04, .012, .02, .355, -.04, C.woodDark)] },
      ball: { at: [.1, 0, .18], model: [k.ball(.13, 0, .13, 0, B, { seg: 8 }), spikes(40, true)] },
    };
  },
  move: (t, busy) => { if (busy) return { hog: { s: .001 }, ball: { s: 1.25, x: Math.sin(t * 1.6) * .07, rz: Math.sin(t * 26) * .05 } }; const a = -t * .45; return { hog: { s: 1.25, x: -.05 + Math.cos(a) * .3, z: .1 + Math.sin(a) * .22, ry: Math.atan2(Math.sin(a) * .3, -Math.cos(a) * .22), y: Math.abs(Math.sin(t * 9)) * .012, rz: Math.sin(t * 9) * .05 }, ball: { s: .001 } }; },
  use: { spots: [{ x: -.2, z: .95, rot: Math.PI, anim: 'point' }, { x: .85, z: .4, rot: -1.9, anim: 'idle' }], seconds: 6, icon: '🦔', say: ['Тс-с-с!', 'Он нас видит?'] },
};
