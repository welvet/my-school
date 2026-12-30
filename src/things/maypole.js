// Midsummer pole. Children jump round it like little frogs; every Swede does, nobody knows why.
export default {
  name: 'Майский шест', cost: 90,
  place: 'yard', size: [3, 3],
  model: k => {
    const { C } = k, F = [C.red, C.flagYellow, '#fff', C.blue, '#e8488a'], R = k.random(5);
    return [
      k.cyl(.3, .34, .08, 0, .04, 0, C.rock, { seg: 10 }), k.bar([0, .05, 0], [0, 2.75, 0], .075, C.leaf, { seg: 8 }), k.bar([-.86, 2.15, 0], [.86, 2.15, 0], .06, C.leaf), [-1, 1].map(s => k.bar([0, 2.6, 0], [s * .82, 2.15, 0], .035, C.leafLight, { seg: 5 })), Array.from({ length: 13 }, (_, i) => k.ball(.09, (R() - .5) * .08, .35 + i * .185, (R() - .5) * .08, i % 3 ? C.leaf : C.leafLight, { rough: 1 })),
      Array.from({ length: 11 }, (_, i) => k.ball(.045, Math.sin(i * 2.2) * .1, .5 + i * .2, Math.abs(Math.cos(i * 2.2)) * .06 + .06, F[i % 5], { rough: 1 })), [-.6, -.3, .3, .6].map((x, i) => k.ball(.05, x, 2.17, .06, F[i], { rough: 1 })),
      k.slab(.16, .24, .015, -.09, 2.88, 0, C.flagBlue, { rz: .5 }), k.slab(.16, .24, .015, .09, 2.88, 0, C.flagYellow, { rz: -.5 }), k.ball(.07, 0, 2.78, 0, C.red, { seg: 7 }),
      Array.from({ length: 9 }, (_, i) => { const a = i * .7 + .2, r = .5 + R() * .25; return k.ball(.045, Math.sin(a) * r, .04, Math.cos(a) * r, F[i % 5], { rough: 1 }); }),
    ];
  },
  parts: k => {
    const { C } = k, F = [C.red, C.flagYellow, '#fff', C.blue], wreath = s => ({ at: [s * .72, 2.12, 0], model: [k.ring(.21, .05, 0, -.32, 0, C.leaf, { seg: 5, n: 12 }), Array.from({ length: 6 }, (_, i) => k.ball(.045, Math.sin(i * 1.05) * .21, -.32 + Math.cos(i * 1.05) * .21, .04, F[i % 4], { rough: 1 })), k.slab(.03, .12, .02, 0, -.06, 0, C.red), k.slab(.035, .3, .01, -.03, -.66, 0, C.flagBlue), k.slab(.035, .26, .01, .03, -.64, 0, C.flagYellow)] });
    return { left: wreath(-1), right: wreath(1) };
  },
  move: (t, busy) => ({ left: { rz: Math.sin(t * (busy ? 4 : 1.3)) * (busy ? .3 : .1), ry: Math.sin(t * .8) * .4 }, right: { rz: Math.sin(t * (busy ? 4 : 1.3) + .8) * (busy ? .3 : .1), ry: Math.sin(t * .8 + 1) * .4 } }),
  use: { spots: [0, 1, 2, 3, 4, 5].map(i => ({ x: Math.sin(i * 1.047) * 1.15, z: Math.cos(i * 1.047) * 1.15, rot: i * 1.047 + Math.PI, anim: i % 2 ? 'cheer' : 'jump' })), seconds: 9, icon: '🌼', say: ['Ква-ква!', 'Мы лягушки!'] },
};
