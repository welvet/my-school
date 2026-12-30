// The shelf every Swedish school corridor has: hats on top, jackets on hooks, boots below.
export default {
  name: 'Вешалка', cost: 30,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, coat = (x, c, s) => [k.box(.24, .4, .1, x, .86, .12, c, { r: .03, top: [.7, .8] }), [-1, 1].map(q => k.bar([x + q * .09, 1, .12], [x + q * .15, .74, .13], .035, c)), k.slab(.015, .38, .01, x, .85, .175, s), k.ball(.05, x, 1.06, .1, s, { rough: 1 })];
    const hat = (x, c, p) => [k.ball(.115, x, 1.36, .15, c, { seg: 8, s: [1, .8, 1] }), k.cyl(.12, .12, .05, x, 1.31, .15, p, { seg: 8 }), k.ball(.04, x, 1.47, .15, p, { rough: 1 })];
    return [
      k.slab(1.9, .06, .04, 0, 1.1, .02, C.wood), [0, 1, 2].map(i => k.bar([-.95, 1.27, .05 + i * .1], [.95, 1.27, .05 + i * .1], .014, C.metal)), [-.9, 0, .9].map(x => [k.slab(.03, .26, .03, x, 1.2, .02, C.metalDark), k.bar([x, 1.1, .02], [x, 1.27, .27], .012, C.metalDark)]),
      [-.75, -.45, -.15, .15, .45, .75].map(x => k.bar([x, 1.1, .04], [x, 1.07, .1], .014, C.metalDark)),
      coat(-.75, C.red, '#fff'), coat(-.45, C.blue, C.flagYellow), coat(.15, C.green, C.orange), coat(.75, C.flagYellow, C.blue),
      hat(-.7, C.teal, '#fff'), hat(-.05, C.red, C.flagYellow), hat(.35, C.flagBlue, C.red), k.cyl(.1, .13, .1, .74, 1.34, .15, C.woodDark, { seg: 10 }), k.cyl(.17, .17, .015, .74, 1.29, .15, C.woodDark, { seg: 12 }),
      k.slab(1.9, .04, .3, 0, .16, .16, C.woodLight), [-.85, .85].map(x => k.slab(.04, .16, .28, x, .08, .16, C.woodDark)),
      [[-.7, C.flagYellow], [-.3, C.red], [.2, C.teal], [.62, C.dark]].map(([x, c]) => [-1, 1].map(s => [k.cyl(.04, .04, .15, x + s * .06, .26, .12, c, { seg: 7 }), k.box(.075, .06, .15, x + s * .06, .21, .16, c, { r: .02 })])),
    ];
  },
  use: { spots: [{ x: -.45, z: .45, rot: Math.PI, anim: 'raise' }, { x: .45, z: .45, rot: Math.PI, anim: 'raise' }], seconds: 2, icon: '🧢', say: ['Где моя шапка?'] },
};
