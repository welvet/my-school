// A cactus with better style than the teachers.
export default {
  name: 'Кактус', cost: 25,
  place: 'floor', size: [1, 1], solid: true,
  model: k => {
    const { C } = k;
    return [k.cyl(.32, .23, .3, 0, .16, 0, C.brick, { seg: 18, r: .05 }), k.ring(.3, .055, 0, .31, 0, C.orange, { rx: Math.PI / 2, seg: 8, n: 20 }), k.cyl(.28, .28, .02, 0, .32, 0, C.soil, { seg: 16 }), [-1, 0, 1].map(i => k.pillow(.11, .11, .05, Math.sin(i * .55) * .28, .15, Math.cos(i * .55) * .28, C.flagYellow, { p: 1.8, sx: 7, sy: 5, ry: i * .55 }))];
  },
  parts: k => {
    const { C } = k, G = C.leaf, q = { own: 1, seg: 10 }, arm = (s, y) => [k.bar([s * .16, y, 0], [s * .33, y + .02, 0], .082, G, q), k.bar([s * .34, y + .02, 0], [s * .35, y + .2, 0], .085, G, q)], cross = (x, y, z) => [-1, 1].map(s => k.slab(.055, .013, .012, x, y, z, C.white, { rz: s * .8 }));
    return {
      body: { at: [0, .32, 0], model: [k.pillow(.5, .92, .44, 0, .4, 0, G, { p: 2.7, sx: 16, sy: 11 }), arm(-1, .3), arm(1, .42), cross(-.13, .3, .215), cross(.1, .22, .215), cross(.02, .7, .185), cross(-.17, .72, .13), cross(.15, .33, .2),
        k.ring(.062, .015, 0, .42, .2, C.dark, { arc: Math.PI, rz: Math.PI, n: 9, rx: -.1 }), [-1, 1].map(s => k.pillow(.09, .055, .03, s * .13, .43, .195, C.red, { p: 2, sx: 7, sy: 4, ry: s * .4 })),
        [0, 1, 2, 3, 4].map(i => k.pillow(.13, .07, .13, .06 + Math.sin(i * 1.257) * .08, .88, Math.cos(i * 1.257) * .08, C.red, { p: 2, sx: 7, sy: 4 })), k.ball(.05, .06, .91, 0, C.flagYellow, { seg: 8 })] },
      glasses: { at: [0, .93, .2], model: [[-1, 1].map(s => [k.box(.19, .15, .055, s * .105, 0, 0, C.dark, { r: .02, R: .055, n: 1 }), k.slab(.07, .02, .006, s * .105 - .03, .03, .03, C.white, { rz: .6 })]), k.slab(.08, .035, .03, 0, .03, 0, C.dark)] },
    };
  },
  move: (t, busy) => { const r = Math.sin(t * (busy ? 7 : 1.5)) * (busy ? .1 : .035), slip = busy ? .5 + Math.sin(t * 3) * .5 : 0; return { body: { rz: r }, glasses: { x: -Math.sin(r) * .61, y: -slip * .06, rz: r, rx: slip * .3 } }; },
  use: { spots: [{ x: .1, z: .8, rot: Math.PI, anim: 'jump' }], seconds: 4, icon: '🌵', say: ['Ай!', 'Он колючий!'] },
};
