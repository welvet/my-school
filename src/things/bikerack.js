// A rack with three bicycles. Every now and then they fall over like dominoes, all by themselves.
const X = [-.85, -.3, .25];
export default {
  name: 'Велосипеды', cost: 40,
  place: 'yard', size: [3, 1], solid: true,
  model: k => { const { C } = k; return [k.pad(2.7, .07, .62, 0, .035, -.14, C.pavement, { R: .16, n: 1, nR: 2 }), [...X, .8].map(x => k.ring(.19, .038, x + .1, .07, -.15, C.red, { ry: Math.PI / 2, arc: Math.PI, seg: 6, n: 7 })),
    // the helmet somebody forgot
    k.pillow(.32, .24, .36, 1.12, .13, .2, C.blue, { p: 2.5, sx: 11, sy: 6 }), k.pillow(.09, .25, .37, 1.12, .135, .2, C.white, { p: 2.5, sx: 7, sy: 6 }), k.ring(.14, .03, 1.12, .07, .2, C.dark, { rx: Math.PI / 2, seg: 6, n: 12, s: [1, 1.15, 1] })]; },
  parts: k => {
    const { C } = k, q = { own: 1, seg: 5, open: 1 }, bike = (c, d) => [
      [-.235, .235].map(z => [k.ring(.145, .043, 0, .19, z, C.rubber, { ry: Math.PI / 2, seg: 6, n: 11 }), k.cyl(.115, .115, .035, 0, .19, z, C.white, { rz: Math.PI / 2, seg: 11, r: 0 }), k.slab(.055, .05, .05, 0, .19, z, c)]),
      k.bar([0, .24, .2], [0, .46, .11], .042, c, q), k.bar([0, .24, .02], [0, .46, .11], .042, c, q), k.bar([0, .24, .02], [0, .46, -.15], .045, c, q), k.bar([0, .2, -.235], [0, .59, -.13], .042, c, q),
      k.pillow(.15, .09, .21, 0, .51, .13, C.dark, { p: 2.5, sx: 7, sy: 4 }), k.bar([-.15, .6, -.11], [.15, .6, -.11], .03, C.metal, q), [-1, 1].map(s => k.ball(.045, s * .16, .6, -.1, d, { seg: 7 })), k.box(.2, .15, .15, 0, .5, -.27, d, { r: .035, n: 1, nR: 1 })];
    return { b0: { at: [X[0], .04, 0], model: bike(C.red, C.flagYellow) }, b1: { at: [X[1], .04, 0], model: bike(C.blue, C.orange) }, b2: { at: [X[2], .04, 0], model: bike(C.green, C.white) } };
  },
  move: (t, busy) => { const T = busy ? 4 : 14, u = t % T, m = {}; for (let i = 0; i < 3; i++) { const v = u - i * .22 - .3, down = v < 0 ? 0 : v < .3 ? (v / .3) ** 2 : v < 1.6 ? 1 : v < 2.3 ? 1 - (v - 1.6) / .7 : 0; m['b' + i] = { rz: -down * (i === 2 ? 1.2 : .78) + .05 }; } return m; },
  use: { spots: [{ x: -.9, z: 1, rot: Math.PI, anim: 'cheer' }, { x: .7, z: 1, rot: Math.PI, anim: 'raise' }], seconds: 6, icon: '🚲', say: ['Ой!', 'Это не я!'] },
};
