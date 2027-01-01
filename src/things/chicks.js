import { face } from './lib/face.js'; import { egg } from './lib/bits.js';
// Four chicks and one who is late. He runs about in his egg and sees nothing.
export default {
  name: 'Цыплята', cost: 30,
  place: 'floor', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, W = C.woodLight;
    return [
      k.pad(1.02, .08, 1.02, 0, .04, 0, W, { R: .2, n: 1, nR: 3 }), k.pad(.88, .05, .88, 0, .085, 0, C.leafLight, { R: .14, n: 1, nR: 2 }),
      // a low box, a bowl of grain
      [-1, 1].map(s => [k.box(1.02, .19, .09, 0, .15, s * .465, s > 0 ? C.red : C.teal, { r: .035, R: .05, n: 1, nR: 2 }), k.box(.09, .19, .88, s * .465, .15, 0, C.teal, { r: .035, R: .05, n: 1, nR: 2 })]), k.cyl(.14, .11, .07, .25, .14, -.25, C.blue, { seg: 12, r: .02 }), k.disc(.105, .25, .178, -.25, C.sand, { rx: -1.5708, seg: 10 }),
      [[-.3, .3], [-.02, -.34], [.33, .1]].map(([x, z], i) => k.pillow(.14, .03, .05, x, .12, z, C.sand, { p: 2, sx: 6, sy: 3, ry: i })),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.2, sx: 8, sy: 5 }, legs = [-1, 1].map(s => k.pillow(.08, .035, .12, s * .055, .01, .03, C.orange, { p: 2, sx: 6, sy: 3 }));
    const chick = (x, z, q = 1) => ({ at: [x, .12, z], model: [legs, k.pillow(.29 * q, .3 * q, .28 * q, 0, .16 * q, 0, C.flagYellow, o), k.bar([0, .19 * q, .13 * q], [0, .175 * q, .2 * q], .032, C.orange, { own: 1, t2: .01, seg: 5 }), [-1, 1].map(s => [k.pillow(.05, .13, .14, s * .145 * q, .14 * q, 0, C.flagYellow, { p: 2, sx: 5, sy: 3, rz: s * .4 })]), face(k, 0, .22 * q, .125 * q, .24 * q, { nose: false, mouth: false }), k.bar([0, .3 * q, 0], [.02, .36 * q, -.01], .02, C.flagYellow, { own: 1, t2: .01, seg: 5 })] });
    return { a: chick(-.24, -.2), b: chick(.06, .0, 1.08), c: chick(-.22, .22, .95), late: { at: [.27, .12, .24], model: [[-1, 1].map(s => k.bar([s * .05, 0, 0], [s * .05, .07, 0], .02, C.orange, { own: 1, seg: 5 })), egg(k, 0, .04, 0, .15, .34, [[C.white, 0, 1]], { seg: 10, n: 6 }), k.pillow(.19, .11, .06, 0, .262, .12, C.dark, { p: 2.3, sx: 10, sy: 4, rx: -.5 }), [-1, 1].map(s => k.ball(.026, s * .042, .27, .148, C.white, { seg: 5 }))] } };
  },
  move: (t, busy) => {
    const v = busy ? 8 : 3, hop = (q, h = .05) => Math.max(0, Math.sin(t * v + q)) * h * (busy ? 2.4 : 1), peck = Math.max(0, Math.sin(t * 1.7)) ** 6;
    return { a: { y: hop(0), ry: Math.sin(t * .6) * .7, rx: busy ? 0 : peck * .7 }, b: { y: hop(2), ry: Math.sin(t * .5 + 1) * .6 }, c: { y: hop(4), ry: Math.sin(t * .7 + 2) * .7 }, late: { x: Math.sin(t * 1.5) * .07, z: Math.cos(t * 1.5) * .07, ry: Math.sin(t * 1.1) * .6, rz: Math.sin(t * 9) * .14, y: Math.abs(Math.sin(t * 9)) * .03 } };
  },
  use: { spots: [{ x: -.3, z: .88, rot: 2.85, anim: 'wash' }, { x: .35, z: .88, rot: -2.85, anim: 'point' }, { x: -.9, z: 0, rot: 1.57, anim: 'cheer' }], seconds: 7, icon: '🐥', say: ['Он ещё в яйце!', 'Пи-пи-пи!', 'Какой тёплый!'] },
};
