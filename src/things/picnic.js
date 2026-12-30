// A picnic table with buns and juice. The ants have a plan.
export default {
  name: 'Пикник', cost: 60,
  place: 'yard', size: [2, 2], solid: true,
  model: k => {
    const { C } = k, bun = (x, y, z) => [k.pillow(.17, .12, .17, x, y, z, C.orange, { p: 2.3, sx: 8, sy: 5 }), k.ring(.042, .016, x, y + .048, z, C.woodDark, { rx: Math.PI / 2, seg: 5, n: 7 })], cup = (x, z, c) => [k.cyl(.06, .05, .11, x, .575, z, c, { seg: 10 }), k.disc(.046, x, .632, z, C.cream, { rx: -Math.PI / 2, seg: 10 })];
    return [
      [-.25, 0, .25].map(z => k.box(1.84, .1, .235, 0, .47, z, C.wood, { r: .045, R: .08, n: 1 })), [-1, 1].map(s => k.box(1.84, .1, .32, 0, .21, s * .66, C.wood, { r: .045, R: .1, n: 1 })),
      [-.6, .6].map(x => [k.box(.12, .1, 1.4, x, .15, 0, C.woodDark, { r: 0 }), [-1, 1].map(s => k.bar([x, .44, s * .2], [x, .05, s * .5], .06, C.woodDark, { own: 1, seg: 7 }))]),
      // the cloth hangs over the front edge
      k.box(.74, .02, .76, 0, .528, 0, C.red, { r: 0 }), [-1, 1].map(i => k.slab(.09, .012, .76, i * .2, .538, 0, C.white)), [-1, 1].map(i => k.slab(.74, .012, .09, 0, .539, i * .2, C.white)), [-1, 1].map(s => [k.slab(.74, .15, .025, 0, .465, s * .385, C.red), [-1, 1].map(i => k.slab(.09, .15, .03, i * .2, .465, s * .386, C.white))]),
      k.cyl(.22, .16, .05, 0, .565, -.03, C.blue, { seg: 16 }), bun(-.09, .64, .03), bun(.09, .64, .03), bun(0, .72, -.05),
      k.cyl(.1, .085, .22, .52, .64, -.06, C.red, { seg: 12, r: .03 }), k.ring(.075, .025, .64, .65, -.06, C.red, { seg: 6, n: 10 }), k.disc(.075, .52, .752, -.06, C.falu, { rx: -Math.PI / 2, seg: 12 }), cup(-.6, .13, C.flagYellow), cup(-.55, -.2, C.green), cup(.76, .13, C.teal),
    ];
  },
  parts: k => {
    const D = k.C.dark, ant = [k.ball(.035, -.075, .05, 0, D, { rough: 1 }), k.ball(.028, -.02, .042, 0, D, { rough: 1 }), k.ball(.045, .045, .06, 0, D, { seg: 6 }), [-1, 1].map(s => [k.disc(.014, .06 + s * .001, .075, s * .043, k.C.white, { ry: s > 0 ? 0 : Math.PI, seg: 6 }), [-.06, 0].map(x => k.slab(.014, .04, .014, x, .015, s * .035, D))])];
    return { ant1: { at: [0, .54, .3], model: [ant, k.pillow(.16, .11, .16, -.05, .14, 0, k.C.orange, { p: 2.3, sx: 8, sy: 5 })] }, ant2: { at: [0, .54, .3], model: ant }, ant3: { at: [0, .54, .3], model: ant } };
  },
  // they march along the front edge of the table with a stolen bun
  move: (t, busy) => { const go = p => { const u = ((t * (busy ? .22 : .1) - p) % 1 + 1) % 1; return { x: -.82 + u * 1.64, y: Math.abs(Math.sin(t * 14 + p * 20)) * .008, s: u < .03 || u > .97 ? .001 : 1 }; }; return { ant1: go(0), ant2: go(.11), ant3: go(.2) }; },
  use: { spots: [{ x: -.4, z: .66, rot: Math.PI, seat: true, anim: 'eat' }, { x: .4, z: -.66, rot: 0, seat: true, anim: 'eat' }, { x: .4, z: .66, rot: Math.PI, seat: true, anim: 'eat' }, { x: -.4, z: -.66, rot: 0, seat: true, anim: 'raise' }], seconds: 10, icon: '🧺', say: ['Где моя булочка?', 'Муравьи!'] },
};
