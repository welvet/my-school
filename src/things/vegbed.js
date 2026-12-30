// Carrots, cabbages, a pumpkin. A rabbit has also signed up for gardening.
export default {
  name: 'Огород', cost: 35,
  place: 'yard', size: [2, 1], solid: true,
  model: k => {
    const { C } = k, tuft = (x, y, z) => [-1, 0, 1].map(i => k.cyl(0, .022, .14, x + i * .03, y + .06, z, C.leafLight, { seg: 4, rz: -i * .4 }));
    return [
      [-1, 1].map(s => [k.box(1.9, .22, .06, 0, .11, s * .44, C.wood), k.box(.06, .22, .88, s * .93, .11, 0, C.wood), [-1, 1].map(q => k.slab(.08, .27, .08, s * .92, .135, q * .43, C.woodDark))]), k.slab(1.82, .16, .84, 0, .09, 0, C.soil), [-.22, .2].map(z => k.box(1.76, .07, .24, 0, .18, z, '#77563a', { r: .03 })),
      [-.78, -.58, -.38].map(x => [k.ball(.04, x, .215, .2, C.orange, { seg: 6 }), tuft(x, .23, .2)]),
      [-.7, -.36].map(x => [k.ball(.11, x, .28, -.22, C.leafLight, { seg: 7 }), [0, 1, 2, 3].map(i => k.ball(.09, x + Math.sin(i * 1.57) * .08, .26, -.22 + Math.cos(i * 1.57) * .08, C.leaf, { rough: 1, s: [1, .8, 1] }))]),
      [0, 1, 2, 3, 4].map(i => k.ball(.12, .62 + Math.sin(i * 1.257) * .07, .29, -.12 + Math.cos(i * 1.257) * .07, C.orange, { seg: 7 })), k.cyl(.02, .03, .1, .62, .43, -.12, C.leaf, { seg: 5, rz: .3 }), k.slab(.1, .012, .08, .5, .4, -.05, C.leaf, { ry: .5 }),
      k.slab(.03, .36, .02, .86, .36, .3, C.woodDark), k.slab(.24, .17, .02, .8, .5, .31, '#fff'), k.cyl(.035, .004, .11, .79, .49, .325, C.orange, { seg: 5, rz: .3 }), k.slab(.06, .025, .01, .77, .55, .325, C.leaf),
    ];
  },
  parts: k => {
    const { C } = k, F = '#a89278';
    return {
      rabbit: { at: [.08, .16, -.2], model: [k.ball(.1, 0, .03, 0, F, { seg: 8 }), k.ball(.095, 0, .16, .02, F, { seg: 8 }), k.ball(.04, 0, .135, .1, '#fff', { seg: 6 }), k.ball(.014, 0, .155, .137, '#e35d7b', { rough: 1 }), k.slab(.03, .03, .01, 0, .1, .135, '#fff'), [-1, 1].map(s => [k.ball(.045, s * .045, .32, 0, F, { seg: 6, s: [.7, 2.4, .5] }), k.ball(.028, s * .045, .32, .013, '#f0a9b0', { seg: 5, s: [.6, 2.4, .5] }), k.ball(.015, s * .045, .19, .095, C.dark, { rough: 1 })])] },
      carrot: { at: [.2, .2, .2], model: [k.cyl(.065, .008, .32, 0, -.1, 0, C.orange, { seg: 7 }), [-1, 0, 1].map(i => k.cyl(0, .025, .18, i * .035, .12, 0, C.leafLight, { seg: 4, rz: -i * .4 }))] },
    };
  },
  move: (t, busy) => { const up = Math.max(0, Math.min(1, Math.sin(t * .8) * 3)); return { rabbit: busy ? { y: -.36, s: .8 } : { y: (up - 1) * .36, ry: Math.sin(t * 1.7) * .6, s: up ? 1 : .8 }, carrot: busy ? { y: Math.max(0, Math.sin(t * 2.2)) * .5, ry: t * 4 } : {} }; },
  use: { spots: [{ x: .15, z: .8, rot: Math.PI, anim: 'dig' }, { x: -.6, z: .8, rot: Math.PI, anim: 'dig' }], seconds: 8, icon: '🥕', say: ['Тяни!', 'Кто съел капусту?'] },
};
