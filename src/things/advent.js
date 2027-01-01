import { face } from './lib/face.js'; import { star } from './lib/bits.js';
// The paper star that hangs in every Swedish window in December. It is a little sleepy: it shines all night.
export default {
  name: 'Звезда', cost: 25,
  place: 'wall', size: [1],
  model: k => { const { C } = k; return [k.ball(.05, 0, 1.64, .07, C.red, { seg: 8 }), k.bar([0, 1.62, .1], [0, 1.4, .17], .018, C.white, { own: 1, seg: 5, open: 1 })]; },
  parts: k => {
    const { C } = k, rays = (q, R) => Array.from({ length: 7 }, (_, i) => { const a = (i + q) * 6.2832 / 7; return k.bar([Math.sin(a) * .4, Math.cos(a) * .4, 0], [Math.sin(a) * R, Math.cos(a) * R, 0], .034, q ? C.flagYellow : C.cream, { own: 1, t2: .014, seg: 6 }); });
    return {
      glow: { at: [0, 1.05, .05], model: [k.cyl(.4, .4, .03, 0, 0, 0, C.flagYellow, { rx: 1.5708, seg: 24 }), rays(.5, .54)] },
      star: { at: [0, 1.05, .2], model: [k.cookie(star(7, .5, .25, .03), .11, 0, 0, 0, C.red, { r: .045, n: 1, nR: 1 }), k.cookie(star(7, .37, .19, .02), .05, 0, 0, .055, C.flagYellow, { r: .02, n: 1, nR: 1 }), face(k, 0, .03, .085, .3, { nose: false, rx: -.2 })] },
    };
  },
  move: (t, busy) => { const b = Math.sin(t * (busy ? 5 : 1.7)); return { glow: { s: .98 + b * .1, rz: Math.sin(t * .4) * .2 }, star: { rz: Math.sin(t * (busy ? 3 : .9)) * (busy ? .22 : .07), ry: Math.sin(t * .7) * .12, rx: -.22, s: 1 + b * .02 } }; },
  use: { spots: [{ x: 0, z: .75, rot: Math.PI, anim: 'raise' }], seconds: 4, icon: '⭐', say: ['Она светится!', 'Не спи!'] },
};
