// A garden gnome. It moves when nobody looks. When children look, it is of course only a garden gnome.
export default {
  name: 'Гном', cost: 35,
  place: 'yard', size: [1, 1],
  model: k => { const { C } = k; return [k.cyl(.44, .47, .04, 0, .02, 0, C.leafLight, { seg: 12 }), [[-.33, -.22], [.33, -.2], [.05, -.38]].map(([x, z], i) => [k.cyl(.03, .04, .12, x, .09, z, '#fff', { seg: 6 }), k.ball(.09, x, .15, z, [C.red, C.orange, C.red][i], { seg: 8, s: [1, .65, 1] }), k.ball(.018, x + .03, .2, z + .03, '#fff', { rough: 1 })])]; },
  parts: k => {
    const { C } = k;
    return { gnome: { at: [0, .04, .05], model: [[-1, 1].map(s => k.box(.12, .09, .18, s * .075, .045, .03, C.woodDark, { r: .025 })), k.cyl(.12, .19, .3, 0, .22, 0, C.blue, { seg: 10 }), k.cyl(.183, .188, .05, 0, .17, 0, C.dark, { seg: 10 }), k.slab(.06, .05, .03, 0, .17, .185, C.flagYellow), k.ball(.13, 0, .43, 0, '#f6c39a', { seg: 9 }), k.ball(.13, 0, .36, .06, '#fff', { seg: 8, s: [1, 1.25, .75] }), k.ball(.042, 0, .43, .14, '#ee9a80', { seg: 7 }), [-1, 1].map(s => [k.ball(.017, s * .05, .475, .115, C.dark, { rough: 1 }), k.bar([s * .13, .32, 0], [s * .2, .2, .08], .045, C.blue), k.ball(.045, s * .2, .19, .09, '#f6c39a', { rough: 1 })]), k.cyl(.02, .15, .26, 0, .62, -.02, C.red, { seg: 9 }), k.cyl(0, .045, .16, .035, .79, -.03, C.red, { seg: 7, rz: -.6 })] } };
  },
  move: (t, busy) => busy ? { gnome: { rz: Math.sin(t * 19) * (t % 3 < .5 ? .03 : 0) } } : { gnome: { x: Math.sin(t * .9) * .17, ry: t % 7 > 5 ? t * 7 : Math.cos(t * .9) * .9, y: Math.abs(Math.sin(t * 6)) * .07, rz: Math.sin(t * 6) * .12 } },
  use: { spots: [{ x: -.35, z: .9, rot: 2.8, anim: 'point' }, { x: .4, z: .9, rot: -2.75, anim: 'idle' }], seconds: 6, icon: '🍄', say: ['Он моргнул!', 'Тебе показалось'] },
};
