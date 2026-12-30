// Hooks with the hats nobody admits to: a viking, a king, a propeller, a pirate and a wizard.
export default {
  name: 'Смешные шапки', cost: 40,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, X = [-.76, -.38, 0, .38, .76];
    return [
      k.box(1.94, .34, .04, 0, 1.17, .022, C.teal), k.box(1.94, .05, .06, 0, 1.0, .03, C.white), X.map((x, i) => [k.bar([x, 1.12, .03], [x, 1.15, .18], .018, C.woodDark), k.ball(.03, x, 1.12, .05, [C.red, C.blue, C.flagYellow, C.green, C.orange][i], { rough: 1 })]),
      // viking
      k.ball(.13, X[0], 1.24, .17, C.metal, { seg: 9, s: [1, .95, 1] }), k.cyl(.137, .137, .04, X[0], 1.2, .17, C.flagYellow, { seg: 10 }), [-1, 1].map(s => [k.cyl(.028, .04, .1, X[0] + s * .15, 1.28, .17, C.birch, { rz: -s * 1, seg: 6 }), k.cyl(0, .03, .12, X[0] + s * .195, 1.37, .17, C.birch, { rz: s * .05, seg: 6 })]),
      // crown
      k.cyl(.13, .115, .09, X[1], 1.23, .17, C.flagYellow, { seg: 10 }), [0, 1, 2, 3, 4].map(i => { const a = i * 1.257; return [k.cyl(0, .045, .11, X[1] + Math.sin(a) * .1, 1.32, .17 + Math.cos(a) * .1, C.flagYellow, { seg: 4 }), k.ball(.022, X[1] + Math.sin(a) * .1, 1.385, .17 + Math.cos(a) * .1, i % 2 ? C.blue : C.red, { rough: 1 })]; }),
      // cap for the propeller
      k.ball(.13, X[2], 1.2, .17, C.red, { seg: 10, s: [1, .8, 1] }), k.ball(.132, X[2], 1.2, .17, C.flagYellow, { seg: 10, s: [.45, .82, 1.01] }), k.slab(.16, .02, .12, X[2], 1.18, .32, C.blue, { rx: .15 }), k.bar([X[2], 1.28, .17], [X[2], 1.37, .17], .01, C.dark),
      // pirate
      k.ball(.12, X[3], 1.21, .15, C.dark, { seg: 8 }), k.disc(.18, X[3], 1.23, .27, C.dark, { seg: 12, s: [1, .75, 1] }), k.disc(.18, X[3], 1.23, .272, C.dark, { seg: 12, s: [1, .75, 1] }), k.ball(.04, X[3], 1.27, .275, '#fff', { seg: 7, s: [1, 1, .4] }), [-1, 1].map(s => [k.slab(.15, .022, .01, X[3], 1.19, .28, '#fff', { rz: s * .4 }), k.slab(.014, .016, .01, X[3] + s * .015, 1.27, .293, C.dark)]),
      k.cyl(.19, .19, .018, X[4], 1.18, .17, '#4b3f9a', { seg: 12 }),
    ];
  },
  parts: k => {
    const { C } = k;
    return { prop: { at: [0, 1.375, .17], model: [k.slab(.26, .012, .05, 0, 0, 0, C.green), k.ball(.02, 0, .01, 0, C.flagYellow, { rough: 1 })] }, wizard: { at: [.76, 1.18, .17], model: [k.cyl(.07, .13, .18, 0, .09, 0, '#4b3f9a', { seg: 9 }), k.cyl(0, .07, .2, .03, .26, 0, '#4b3f9a', { seg: 9, rz: -.3 }), k.cyl(.127, .134, .035, 0, .025, 0, C.flagYellow, { seg: 9 }), [[-.03, .12, .11], [.05, .17, .08], [.01, .25, .05]].map(([x, y, z]) => k.slab(.03, .03, .012, x, y, z, C.flagYellow, { rz: .8 }))] } };
  },
  move: (t, busy) => ({ prop: { ry: t * (busy ? 22 : 3), y: busy ? Math.max(0, Math.sin(t * 3)) * .14 : 0 }, wizard: { rz: Math.sin(t * (busy ? 6 : 1.4)) * .1, ry: Math.sin(t * .8) * .4 } }),
  use: { spots: [{ x: -.6, z: .5, rot: Math.PI, anim: 'raise' }, { x: .5, z: .5, rot: 0, anim: 'cheer' }], seconds: 5, icon: '👑', say: ['Я викинг!', 'Я король!'] },
};
