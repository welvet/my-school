import { face } from './lib/face.js'; import { egg, swag } from './lib/bits.js';
// Painted eggs on a string. One of them was not empty.
export default {
  name: 'Гирлянда яиц', cost: 25,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, hang = (x, a, b, q = 1) => { const y = swag.at(x); return [k.bar([x, y, .1], [x, y - .1, .12], .016, C.white, { own: 1, seg: 4, open: 1 }), k.pillow(.13, .06, .06, x, y - .05, .13, b, { p: 2, sx: 6, sy: 3 }), egg(k, x, y - .07 - .32 * q, .14, .115 * q, .33 * q, [[a, 0, .36], [b, .36, .5], [a, .5, .62], [b, .62, .74], [a, .74, 1]], { seg: 10, n: 1 })]; };
    return [swag.rope(k, C.white, C.flagYellow), hang(-.77, C.red, C.white), hang(-.22, C.teal, C.flagYellow), hang(.22, C.orange, C.white), hang(.77, C.blue, C.flagYellow)];
  },
  parts: k => {
    const { C } = k, cut = [[-.14, .02, .01], [-.09, .08, .01], [-.04, .01, .01], [0, .08, .01], [.05, .01, .01], [.1, .08, .01], [.14, .02, .01], [.1, -.1, .07], [-.1, -.1, .07]];
    return {
      big: { at: [-.475, 1.14, .13], model: [k.bar([0, 0, 0], [0, -.1, .02], .018, C.white, { own: 1, seg: 4, open: 1 }), egg(k, 0, -.47, .03, .15, .42, [[C.flagYellow, 0, .34], [C.red, .34, .48], [C.white, .48, .58], [C.red, .58, .7], [C.flagYellow, .7, 1]], { seg: 12, n: 2 })] },
      chick: { at: [.475, 1.14, .13], model: [[-1, 1].map(s => k.bar([0, 0, 0], [s * .11, -.3, .03], .015, C.white, { own: 1, seg: 4, open: 1 })), egg(k, 0, -.5, .04, .17, .46, [[C.teal, 0, .42]], { seg: 12, n: 2 }), k.cookie(cut, .05, 0, -.33, .17, C.teal, { r: .01, n: 1, nR: 1 })] },
      head: { on: 'chick', at: [0, -.27, .05], model: [k.pillow(.27, .26, .22, 0, 0, 0, C.flagYellow, { p: 2.2, sx: 9, sy: 6 }), face(k, 0, .03, .1, .22, { nose: false, mouth: false, rx: -.3 }), k.bar([0, -.005, .1], [0, -.02, .165], .03, C.orange, { own: 1, t2: .01, seg: 5 }), k.bar([0, .11, 0], [.02, .18, 0], .022, C.flagYellow, { own: 1, t2: .01, seg: 5 })] },
    };
  },
  move: (t, busy) => ({ big: { rz: Math.sin(t * 1.4) * .12, ry: Math.sin(t * .8) * .5 }, chick: { rz: Math.sin(t * (busy ? 4 : 1.7) + 1) * (busy ? .4 : .14) }, head: { y: busy ? .03 + Math.abs(Math.sin(t * 8)) * .04 : Math.max(-.12, Math.min(.02, Math.sin(t * .9) * .25)), ry: Math.sin(t * 1.3) * .4 } }),
  use: { spots: [{ x: -.45, z: .7, rot: Math.PI, anim: 'point' }, { x: .5, z: .7, rot: Math.PI, anim: 'wave' }], seconds: 4, icon: '🐣', say: ['Оно живое!', 'Я это красил!'] },
};
