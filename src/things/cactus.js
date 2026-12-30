// A cactus with better style than the teachers.
export default {
  name: 'Кактус', cost: 25,
  place: 'floor', size: [1, 1], solid: true,
  model: k => [k.cyl(.27, .2, .28, 0, .14, 0, k.C.brick, { seg: 11 }), k.cyl(.3, .3, .07, 0, .29, 0, k.C.brick, { seg: 11 }), k.cyl(.26, .26, .02, 0, .325, 0, k.C.soil, { seg: 11 }), [0, 1, 2, 3, 4].map(i => k.slab(.07, .07, .015, Math.sin(i * .5 - 1) * .245, .16, Math.cos(i * .5 - 1) * .245, k.C.flagYellow, { ry: i * .5 - 1, rz: Math.PI / 4 }))],
  parts: k => {
    const { C } = k, G = C.leaf, spike = Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, y = .1 + i * .05; return k.slab(.012, .012, .05, Math.sin(a) * .19, y, Math.cos(a) * .19, '#fff', { ry: a }); });
    return {
      body: { at: [0, .32, 0], model: [k.cyl(.18, .16, .68, 0, .34, 0, G, { seg: 9 }), k.ball(.18, 0, .68, 0, G, { seg: 9 }), [-1, 1].map(s => [k.bar([s * .15, .3 + (s > 0 ? .1 : 0), 0], [s * .32, .32 + (s > 0 ? .1 : 0), 0], .06, G), k.ball(.062, s * .32, .32 + (s > 0 ? .1 : 0), 0, G, { seg: 7 }), k.bar([s * .32, .32 + (s > 0 ? .1 : 0), 0], [s * .33, .56 + (s > 0 ? .1 : 0), 0], .06, G), k.ball(.062, s * .33, .56 + (s > 0 ? .1 : 0), 0, G, { seg: 7 })]), spike, [-1, 1].map(s => [k.ball(.04, s * .035, .43, .175, C.woodDark, { seg: 7, s: [1.2, .7, .7] }), k.cyl(0, .026, .1, s * .105, .45, .165, C.woodDark, { seg: 5, rz: -s * 1.1 })]), [0, 1, 2, 3, 4].map(i => k.ball(.045, .07 + Math.sin(i * 1.257) * .05, .85, Math.cos(i * 1.257) * .05, '#e8488a', { rough: 1 })), k.ball(.035, .07, .875, 0, C.flagYellow, { rough: 1 })] },
      glasses: { at: [0, .93, .19], model: [[-1, 1].map(s => k.box(.13, .095, .03, s * .08, 0, 0, C.dark, { r: .012 })), k.slab(.06, .022, .02, 0, .02, 0, C.dark), [-1, 1].map(s => k.slab(.045, .014, .006, s * .08 - .02, .02, .018, '#fff', { rz: .6 }))] },
    };
  },
  move: (t, busy) => { const r = Math.sin(t * (busy ? 7 : 1.5)) * (busy ? .1 : .035), slip = busy ? .5 + Math.sin(t * 3) * .5 : 0; return { body: { rz: r }, glasses: { x: -Math.sin(r) * .61, y: -slip * .06, rz: r, rx: slip * .3 } }; },
  use: { spots: [{ x: .1, z: .8, rot: Math.PI, anim: 'jump' }], seconds: 4, icon: '🌵', say: ['Ай!', 'Он колючий!'] },
};
