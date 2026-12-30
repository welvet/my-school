import { face } from './lib/face.js';
// A snow lantern: a heap of snowballs with a candle inside. A penguin came to warm its feet.
export default {
  name: 'Снежный фонарь', cost: 20,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, ring = (n, r, y, q, skip) => Array.from({ length: n }, (_, i) => i === skip ? [] : k.pillow(q * 2, q * 1.85, q * 2, -.08 + Math.sin(i * 6.283 / n) * r, y, -.06 + Math.cos(i * 6.283 / n) * r, i % 2 ? C.white : C.porcelain, { p: 2.4, sx: 8, sy: 5, ry: i }));
    return [k.pillow(1.04, .12, 1, 0, .03, 0, C.white, { p: 2.6, sx: 18, sy: 5 }), ring(6, .28, .2, .165, 0), ring(5, .2, .43, .15, 0), ring(4, .1, .63, .13), k.cyl(.075, .075, .14, -.08, .14, .03, C.cream, { seg: 9 }), k.disc(.2, -.08, .096, .03, C.flagYellow, { rx: -Math.PI / 2, seg: 12 })];
  },
  parts: k => {
    const { C } = k, o = { p: 2.4, sx: 9, sy: 6 };
    return { flame: { at: [-.08, .2, .03], model: [k.pillow(.13, .21, .13, 0, .09, 0, C.orange, { p: 1.9, sx: 7, sy: 5 }), k.pillow(.07, .12, .06, 0, .07, .045, C.flagYellow, { p: 1.9, sx: 6, sy: 4 })] },
      penguin: { at: [.34, .05, .28], model: [k.pillow(.27, .27, .24, 0, .14, 0, C.dark, o), k.pillow(.2, .21, .1, 0, .13, .085, C.white, { ...o, sx: 8, sy: 5 }), k.pillow(.28, .25, .24, 0, .36, 0, C.dark, o), k.pillow(.22, .17, .08, 0, .345, .1, C.white, { ...o, sx: 8, sy: 5 }), k.pillow(.09, .055, .1, 0, .325, .15, C.orange, { p: 1.9, sx: 6, sy: 4 }), k.ring(.105, .038, 0, .25, 0, C.red, { rx: Math.PI / 2, seg: 6, n: 11 }), k.box(.065, .13, .04, .07, .18, .125, C.red, { r: .015, n: 1, nR: 1, rz: .15 }), [-1, 1].map(s => [k.pillow(.05, .17, .1, s * .14, .15, .02, C.dark, { p: 2.2, sx: 6, sy: 4, rz: s * .5 }), k.pillow(.1, .04, .14, s * .065, .015, .07, C.orange, { p: 2.4, sx: 6, sy: 4 })]), face(k, 0, .385, .13, .25, { nose: false, mouth: false, rx: -.3 })] } };
  },
  move: (t, busy) => ({ flame: { rz: Math.sin(t * 7) * .14, rx: Math.sin(t * 5.3) * .1, s: 1 + Math.sin(t * 11) * .12 }, penguin: busy ? { rz: Math.sin(t * 9) * .25, y: Math.abs(Math.sin(t * 9)) * .06, ry: -.6 } : { rz: Math.sin(t * 3) * .1, ry: -2.2 + Math.sin(t * .5) * .3 } }),
  use: { spots: [{ x: -.4, z: .9, rot: Math.PI - .3, anim: 'cheer' }, { x: .55, z: .95, rot: Math.PI + .4, anim: 'wave' }], seconds: 5, icon: '⛄', say: ['Тепло!', 'Откуда пингвин?'] },
};
