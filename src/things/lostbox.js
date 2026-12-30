// The lost-property box. A forgotten teddy looks out: is anybody coming for me?
export default {
  name: 'Потеряшки', cost: 20,
  place: 'floor', size: [1, 1], solid: true,
  model: k => {
    const { C } = k;
    return [
      k.slab(.8, .04, .56, 0, .03, 0, C.wood), [.1, .24, .38].map(y => [[-1, 1].map(s => k.slab(.84, .11, .03, 0, y, s * .29, s > 0 ? C.woodLight : C.wood)), [-1, 1].map(s => k.slab(.03, .11, .56, s * .4, y, 0, C.woodLight))]), [-1, 1].map(a => [-1, 1].map(b => k.slab(.05, .46, .05, a * .4, .23, b * .28, C.woodDark))),
      k.slab(.26, .26, .012, -.16, .25, .312, '#fff'), k.ring(.05, .016, -.16, .28, .322, C.red, { arc: Math.PI * 1.35, rz: -.75, seg: 4, n: 9 }), k.slab(.03, .06, .014, -.16, .22, .322, C.red), k.slab(.03, .03, .014, -.16, .16, .322, C.red),
      k.slab(.74, .1, .5, 0, .34, 0, C.blue), k.ball(.14, -.25, .4, -.1, C.orange, { rough: 2, s: [1.3, .7, 1] }), k.ball(.13, .1, .4, .14, C.green, { rough: 2, s: [1.4, .7, 1] }),
      // boot, umbrella, mitten on the edge, long scarf over the side
      k.cyl(.065, .06, .22, .27, .55, -.12, C.red, { seg: 8, rz: -.25 }), k.box(.18, .09, .11, .32, .43, -.12, C.red, { r: .03 }), k.bar([-.3, .35, -.18], [-.42, .92, -.22], .014, C.woodDark), k.cyl(.02, .07, .36, -.365, .67, -.2, C.teal, { seg: 7, rz: .2 }), k.ring(.04, .013, -.46, .92, -.22, C.woodDark, { arc: Math.PI, seg: 4, n: 7 }),
      [0, 1, 2, 3, 4].map(i => k.slab(.13, .075, .025, .2, .44 - i * .075, .325, i % 2 ? '#fff' : C.red)), k.slab(.13, .025, .16, .2, .47, .24, '#fff'),
      k.box(.1, .13, .05, -.31, .5, .27, C.flagYellow, { r: .03 }), k.box(.04, .07, .045, -.24, .49, .27, C.flagYellow, { r: .015 }), k.slab(.09, .03, .055, -.31, .43, .27, C.blue),
    ];
  },
  parts: k => {
    const { C } = k, F = '#c58a4c';
    return { teddy: { at: [-.02, .3, -.02], model: [k.ball(.12, 0, .02, 0, F, { seg: 8 }), k.ball(.115, 0, .19, 0, F, { seg: 9 }), k.ball(.05, 0, .17, .095, C.woodLight, { seg: 7 }), k.ball(.018, 0, .185, .14, C.dark, { rough: 1 }), [-1, 1].map(s => [k.ball(.045, s * .09, .285, 0, F, { seg: 6 }), k.ball(.018, s * .045, .22, .1, C.dark, { rough: 1 }), k.bar([s * .09, .08, .03], [s * .16, .2, .08], .035, F, { seg: 6 })]), k.slab(.05, .05, .02, .06, .25, .085, C.red, { rz: .3, rx: -.4 })] } };
  },
  move: (t, busy) => busy ? { teddy: { y: .16 + Math.abs(Math.sin(t * 6)) * .1, rz: Math.sin(t * 6) * .2 } } : { teddy: { y: Math.max(-.1, Math.min(.16, Math.sin(t * .9) * .4)), ry: Math.sin(t * .9 + 1) * .7 } },
  use: { spots: [{ x: -.2, z: .8, rot: Math.PI, anim: 'wash' }, { x: .85, z: .1, rot: -Math.PI / 2, anim: 'raise' }], seconds: 5, icon: '🧤', say: ['Моя варежка!', 'Чей сапог?'] },
};
