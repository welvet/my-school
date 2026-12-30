export default {
  name: 'Плакат', cost: 10,
  place: 'wall', size: [1],
  model: k => { // the sun and its planets
    const { C } = k, R = k.random(4);
    return [
      k.slab(.78, .92, .02, 0, 1.18, .012, C.white), k.slab(.7, .84, .02, 0, 1.18, .016, '#1d2b5c'), Array.from({ length: 16 }, () => k.slab(.014, .014, .004, (R() - .5) * .64, 1.18 + (R() - .5) * .78, .03, '#fff')),
      k.disc(.17, -.2, 1.42, .031, C.flagYellow, { seg: 18 }), k.disc(.12, -.2, 1.42, .034, '#ffe88a', { seg: 18 }),
      k.disc(.035, .02, 1.3, .031, C.metal), k.disc(.055, .16, 1.4, .031, C.orange), k.disc(.07, .2, 1.18, .031, C.water), k.disc(.03, .22, 1.2, .034, C.leaf), k.disc(.05, -.02, 1.08, .031, C.red),
      k.disc(.1, -.16, .94, .031, '#e2a86a', { seg: 16 }), k.slab(.18, .025, .004, -.16, .95, .035, '#b5713c'), k.ring(.11, .012, .17, .92, .034, '#d9c79a', { rz: .3, seg: 4, s: [1, .35, .1] }), k.disc(.065, .17, .92, .036, '#ecd08c'),
      [-1, 1].map(s => k.ball(.02, s * .33, 1.58, .03, C.red, { rough: 1 })),
    ];
  },
};
