// Midsummer pole. Children jump round it like little frogs; every Swede does, nobody knows why.
export default {
  name: 'Майский шест', cost: 90,
  place: 'yard', size: [3, 3],
  model: k => {
    const { C } = k, F = [C.red, C.flagYellow, C.white, C.blue, C.orange], fl = (x, y, z, c, q = 1, o = {}) => k.pillow(.13 * q, .1 * q, .13 * q, x, y, z, c, { p: 2, sx: 6, sy: 3, ...o });
    return [
      k.cyl(.36, .42, .14, 0, .07, 0, C.rock, { seg: 18, r: .05 }), k.bar([0, .1, 0], [0, 2.7, 0], .1, C.leaf, { own: 1, seg: 10 }), k.bar([-.88, 2.15, 0], [.88, 2.15, 0], .085, C.leaf, { own: 1, seg: 9 }), [-1, 1].map(s => k.bar([0, 2.62, 0], [s * .8, 2.17, 0], .055, C.leafLight, { own: 1, seg: 7 })),
      // a ribbon winds up the pole, flowers sit between
      Array.from({ length: 5 }, (_, i) => k.ring(.105, .038, 0, .4 + i * .36, 0, i % 2 ? C.flagYellow : C.white, { rx: Math.PI / 2 + .35, seg: 6, n: 10 })), Array.from({ length: 5 }, (_, i) => fl(Math.sin(i * 1.3) * .08, .58 + i * .36, .1, F[i], 1.15)), [-.62, -.32, .32, .62].map((x, i) => fl(x, 2.19, .075, F[i], 1.3)),
      k.box(.24, .32, .06, -.12, 2.95, 0, C.flagBlue, { rz: .5, r: .025, n: 1, nR: 1 }), k.box(.24, .32, .06, .12, 2.95, 0, C.flagYellow, { rz: -.5, r: .025, n: 1, nR: 1 }), k.ball(.12, 0, 2.78, 0, C.red, { seg: 9 }),
      Array.from({ length: 7 }, (_, i) => { const a = i * .9 + .2, r = .58 + (i % 3) * .11; return [k.pillow(.17, .06, .17, Math.sin(a) * r, .02, Math.cos(a) * r, C.leaf, { p: 2, sx: 6, sy: 3 }), fl(Math.sin(a) * r, .07, Math.cos(a) * r, F[i % 5])]; }),
    ];
  },
  parts: k => {
    const { C } = k, F = [C.red, C.flagYellow, C.white, C.blue], wreath = s => ({ at: [s * .72, 2.12, 0], model: [k.ring(.21, .075, 0, -.34, 0, C.leaf, { seg: 7, n: 14 }), Array.from({ length: 6 }, (_, i) => k.pillow(.12, .12, .09, Math.sin(i * 1.05) * .21, -.34 + Math.cos(i * 1.05) * .21, .06, F[i % 4], { p: 2, sx: 6, sy: 3 })), [-1, 1].map(a => k.pillow(.14, .11, .07, a * .065, -.66, .03, C.red, { p: 2, sx: 6, sy: 4, rz: a * .5 })), k.box(.065, .28, .04, -.055, -.81, 0, C.flagBlue, { r: 0, rz: -.12 }), k.box(.065, .24, .04, .055, -.79, 0, C.flagYellow, { r: 0, rz: .12 })] });
    return { left: wreath(-1), right: wreath(1) };
  },
  move: (t, busy) => ({ left: { rz: Math.sin(t * (busy ? 4 : 1.3)) * (busy ? .3 : .1), ry: Math.sin(t * .8) * .4 }, right: { rz: Math.sin(t * (busy ? 4 : 1.3) + .8) * (busy ? .3 : .1), ry: Math.sin(t * .8 + 1) * .4 } }),
  use: { spots: [0, 1, 2, 3, 4, 5].map(i => ({ x: Math.sin(i * 1.047) * 1.15, z: Math.cos(i * 1.047) * 1.15, rot: i * 1.047 + Math.PI, anim: i % 2 ? 'cheer' : 'jump' })), seconds: 9, icon: '🌼', say: ['Ква-ква!', 'Мы лягушки!'] },
};
