// Fish that come to the glass when somebody looks, and a treasure chest that breathes.
export default {
  name: 'Аквариум', cost: 90,
  place: 'floor', size: [2, 1], back: true, solid: true,
  model: k => {
    const { C } = k, B = '#62c3ea', x1 = .84, z0 = -.46, z1 = .02, y0 = .5, y1 = 1.14;
    return [
      k.box(1.8, .46, .54, 0, .23, -.2, C.wood), [-1, 1].map(s => [k.slab(.8, .36, .02, s * .43, .24, .08, C.woodLight), k.ball(.025, s * .1, .28, .1, C.dark, { rough: 1 })]),
      k.slab(x1 * 2, y1 - y0 - .06, .02, 0, (y0 + y1) / 2 - .03, z0, B), [-1, 1].map(s => k.slab(.02, y1 - y0 - .06, z1 - z0, s * x1, (y0 + y1) / 2 - .03, (z0 + z1) / 2, '#7dd0f0')), k.slab(x1 * 2, .06, z1 - z0, 0, y0, (z0 + z1) / 2, C.sand),
      [[y0], [y1]].map(([y]) => [k.slab(x1 * 2 + .06, .035, .035, 0, y, z1, C.dark), k.slab(x1 * 2 + .06, .035, .035, 0, y, z0, C.dark), [-1, 1].map(s => k.slab(.035, .035, z1 - z0, s * x1, y, (z0 + z1) / 2, C.dark))]), [-1, 1].map(s => k.slab(.035, y1 - y0, .035, s * x1, (y0 + y1) / 2, z1, C.dark)),
      // castle, weeds, stones, chest
      k.cyl(.08, .09, .3, -.55, .68, -.3, C.orange, { seg: 7 }), k.cyl(0, .11, .12, -.55, .89, -.3, C.red, { seg: 7 }), k.cyl(.06, .07, .2, -.4, .63, -.28, C.orange, { seg: 7 }), k.cyl(0, .085, .1, -.4, .78, -.28, C.red, { seg: 7 }), k.disc(.035, -.55, .62, -.205, C.dark),
      [[.05, .3], [.13, .42], [.21, .26], [.74, .36], [-.74, .3]].map(([x, h], i) => k.bar([x, .52, -.36], [x + (i % 2 ? .05 : -.05), .52 + h, -.34], .022, i % 2 ? C.leaf : C.leafLight, { seg: 4 })), [[-.2, .06], [.7, .07], [.3, .05]].map(([x, r]) => k.ball(r, x, .54, -.12, C.rock, { rough: 1 })),
      k.slab(.2, .1, .14, .48, .58, -.26, C.woodDark), k.slab(.17, .03, .11, .48, .635, -.26, C.flagYellow),
    ];
  },
  parts: k => {
    const { C } = k, fish = (c, d, r) => [k.ball(r, 0, 0, 0, c, { seg: 8, s: [1.35, 1, .6] }), k.cyl(0, r * .9, r * 1.1, -r * 1.55, 0, 0, d, { seg: 4, rz: -Math.PI / 2, s: [1, 1, .35] }), k.slab(r * .3, r * 1.75, r * 1.18, r * .2, 0, 0, d), [-1, 1].map(s => k.ball(r * .2, r * .85, r * .25, s * r * .42, C.dark, { rough: 1 }))];
    return { one: { at: [0, .98, -.12], model: fish(C.orange, '#fff', .075) }, two: { at: [0, .82, -.2], model: fish(C.flagYellow, C.blue, .06) }, big: { at: [.1, .72, -.06], model: fish(C.red, C.flagYellow, .09) }, lid: { at: [.48, .635, -.33], model: [k.slab(.2, .05, .14, 0, .02, .07, C.wood)] }, bubble: { at: [.48, .68, -.2], model: [k.ball(.025, 0, 0, 0, '#fff', { rough: 1 }), k.ball(.016, .04, .06, 0, '#fff', { rough: 1 })] } };
  },
  move: (t, busy) => {
    const swim = (v, w, p, y) => { const a = t * v + p; return { x: Math.sin(a) * w, y: Math.sin(a * 2.3) * y, ry: (1 - Math.tanh(Math.cos(a) * 6)) * Math.PI / 2 }; }, look = (x, i) => ({ x, y: Math.sin(t * 3 + i) * .02, ry: -Math.PI / 2 + Math.sin(t * 9 + i) * .15 });
    const u = t % 4, open = u < 1 ? Math.sin(u * Math.PI) : 0;
    return { one: busy ? look(-.25, 0) : swim(.9, .62, 0, .03), two: busy ? look(.02, 1) : swim(1.3, .6, 2, .05), big: busy ? look(.18, 2) : swim(.6, .5, 4, .02), lid: { rx: -open * .9 }, bubble: { y: Math.max(0, u - .3) * .16, x: Math.sin(t * 6) * .015, s: u > .3 && u < 2.8 ? 1 : .001 } };
  },
  use: { spots: [{ x: -.35, z: .72, rot: Math.PI, anim: 'point' }, { x: .35, z: .72, rot: Math.PI, anim: 'wave' }], seconds: 7, icon: '🐠', say: ['Она смотрит!', 'Буль!'] },
};
