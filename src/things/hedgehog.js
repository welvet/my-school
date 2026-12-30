import { face } from './lib/face.js';
// A hedgehog carries an apple round its leaves. When children come, it is a ball and nobody is at home.
export default {
  name: 'Ёжик', cost: 30,
  place: 'yard', size: [1, 1],
  model: k => {
    const { C } = k, R = k.random(12);
    return [k.pillow(.46, .32, .42, -.22, .15, -.25, C.brick, { p: 2.2, sx: 9, sy: 5 }), Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 13) * .29; return k.pillow(.26, .06, .17, -.22 + Math.sin(a) * r * .85, .33 - r * r * 2.9, -.25 + Math.cos(a) * r * .85, [C.orange, C.flagYellow, C.orange, C.flagYellow, C.red][Math.floor(R() * 5)], { p: 1.7, sx: 6, sy: 3, ry: a, rx: .5 + R() * .3 }); }),
      [[.31, -.33, 1], [.45, -.17, .6]].map(([x, z, q]) => [k.cyl(.05 * q, .075 * q, .18 * q, x, .09 * q, z, C.white, { seg: 9, r: 0 }), k.pillow(.3 * q, .2 * q, .3 * q, x, .23 * q, z, C.red, { p: 2.2, sx: 9, sy: 5 }), [[.02, .1], [-.09, .02], [.07, -.03]].map(([a, b]) => k.pillow(.065 * q, .03 * q, .065 * q, x + a * q, .315 * q, z + b * q, C.white, { p: 2, sx: 6, sy: 3 }))])];
  },
  parts: k => {
    const { C } = k, B = C.woodDark, L = C.woodLight, o = { p: 2.3, sx: 10, sy: 6 }, spikes = (n, all) => Array.from({ length: n }, (_, i) => { const y = 1 - (i + .5) / n * (all ? 1.55 : 1.1), r = Math.sqrt(1 - y * y), a = i * 2.4, x = Math.sin(a) * r, z = Math.cos(a) * r; return z > .45 && !all && y < .75 ? [] : k.bar([x * .12, y * .11 + .13, z * .13 - .03], [x * .2, y * .185 + .13, z * .21 - .04], .042, i % 3 ? B : C.brick, { own: 1, t2: .012, seg: 6, open: 1 }); });
    return {
      hog: { at: [0, 0, 0], model: [k.pillow(.3, .25, .32, 0, .13, -.03, B, o), spikes(34), k.pillow(.24, .2, .18, 0, .12, .13, L, o), k.pillow(.11, .09, .13, 0, .105, .22, L, { ...o, sx: 8, sy: 5 }), k.pillow(.06, .055, .05, 0, .12, .285, C.dark, { p: 2, sx: 7, sy: 4 }), [-1, 1].map(s => [k.pillow(.08, .08, .05, s * .1, .21, .09, B, { p: 2, sx: 7, sy: 4 }), [.12, -.1].map(z => k.pillow(.08, .06, .1, s * .08, .025, z, L, { p: 2.3, sx: 6, sy: 3 }))]), face(k, 0, .155, .2, .22, { nose: false, mouth: false }), k.pillow(.17, .15, .17, .02, .37, -.05, C.red, { p: 2.2, sx: 8, sy: 5 }), k.bar([.02, .43, -.05], [.04, .48, -.05], .016, B, { own: 1, seg: 5 })] },
      ball: { at: [.1, 0, .18], model: [k.pillow(.31, .29, .31, 0, .14, 0, B, o), spikes(40, true)] },
    };
  },
  move: (t, busy) => { if (busy) return { hog: { s: .001 }, ball: { s: 1.25, x: Math.sin(t * 1.6) * .07, rz: Math.sin(t * 26) * .05 } }; const a = -t * .45; return { hog: { s: 1.25, x: -.05 + Math.cos(a) * .3, z: .1 + Math.sin(a) * .22, ry: Math.atan2(Math.sin(a) * .3, -Math.cos(a) * .22), y: Math.abs(Math.sin(t * 9)) * .012, rz: Math.sin(t * 9) * .05 }, ball: { s: .001 } }; },
  use: { spots: [{ x: -.2, z: .95, rot: Math.PI, anim: 'point' }, { x: .85, z: .4, rot: -1.9, anim: 'idle' }], seconds: 6, icon: '🦔', say: ['Тс-с-с!', 'Он нас видит?'] },
};
