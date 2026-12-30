// A picnic table with buns and juice. The ants have a plan.
export default {
  name: 'Пикник', cost: 60,
  place: 'yard', size: [2, 2], solid: true,
  model: k => {
    const { C } = k, bun = (x, y, z) => [k.ball(.07, x, y, z, '#c07a35', { seg: 8, s: [1, .6, 1] }), k.ring(.035, .012, x, y + .035, z, '#8a5022', { rx: Math.PI / 2, seg: 4, n: 7 }), k.slab(.018, .015, .018, x + .02, y + .05, z + .01, '#fff')];
    return [
      [-.27, -.09, .09, .27].map(z => k.box(1.76, .05, .165, 0, .5, z, C.wood, { r: .012 })), [-1, 1].map(s => [k.box(1.76, .05, .28, 0, .235, s * .66, C.wood, { r: .012 })]),
      [-.6, .6].map(x => [k.slab(.07, .06, 1.5, x, .2, 0, C.woodDark), [-1, 1].map(s => k.bar([x, .48, s * .22], [x, 0, s * .5], .035, C.woodDark, { square: true }))]),
      k.slab(.62, .012, .72, 0, .53, 0, C.red), [-1, 0, 1].map(i => k.slab(.62, .013, .1, 0, .531, i * .24, '#fff')), [-1, 1].map(i => k.slab(.09, .014, .72, i * .16, .531, 0, '#f0a8a0')),
      k.cyl(.17, .13, .03, 0, .55, 0, C.blue, { seg: 12 }), bun(-.06, .59, .04), bun(.07, .59, .03), bun(0, .59, -.08), bun(.01, .66, 0),
      k.cyl(.07, .06, .19, .42, .62, -.05, C.glass, { seg: 9 }), k.cyl(.071, .063, .12, .42, .59, -.05, C.red, { seg: 9 }), [[-.55, .16, C.flagYellow], [-.5, -.17, C.green], [.62, .17, C.orange], [.62, -.18, C.teal]].map(([x, z, c]) => k.cyl(.04, .032, .08, x, .565, z, c, { seg: 7 })),
    ];
  },
  parts: k => {
    const ant = [0, -.06, -.115].map((x, i) => [k.ball([.026, .02, .03][i], x, .03, 0, k.C.dark, { rough: 1 }), [-1, 1].map(s => k.slab(.008, .03, .008, x, .012, s * .028, k.C.dark))]);
    return { ant1: { at: [0, .525, .3], model: [ant, k.ball(.05, -.05, .085, 0, '#c07a35', { seg: 7, s: [1, .6, 1] })] }, ant2: { at: [0, .525, .3], model: ant }, ant3: { at: [0, .525, .3], model: ant } };
  },
  // they march along the front edge of the table with a stolen bun
  move: (t, busy) => { const go = p => { const u = ((t * (busy ? .22 : .1) - p) % 1 + 1) % 1; return { x: -.82 + u * 1.64, y: Math.abs(Math.sin(t * 14 + p * 20)) * .008, s: u < .03 || u > .97 ? .001 : 1 }; }; return { ant1: go(0), ant2: go(.11), ant3: go(.2) }; },
  use: { spots: [{ x: -.4, z: .66, rot: Math.PI, seat: true, anim: 'eat' }, { x: .4, z: -.66, rot: 0, seat: true, anim: 'eat' }, { x: .4, z: .66, rot: Math.PI, seat: true, anim: 'eat' }, { x: -.4, z: -.66, rot: 0, seat: true, anim: 'raise' }], seconds: 10, icon: '🧺', say: ['Где моя булочка?', 'Муравьи!'] },
};
