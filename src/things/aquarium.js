// Fish that come to the glass when somebody looks, and a treasure chest that breathes.
export default {
  name: 'Аквариум', cost: 90,
  place: 'floor', size: [2, 1], back: true, solid: true,
  model: k => {
    const { C } = k, x1 = .84, z0 = -.36, z1 = .1, y0 = .52, y1 = 1.13, q = { own: 1, seg: 6 }, m = (z0 + z1) / 2, weed = (x, h, c, a) => k.bar([x, .56, z0 + .08], [x + a, .56 + h, z0 + .16], .06, c, { ...q, t2: .03 });
    return [
      k.box(1.84, .42, .6, 0, .25, -.1, C.wood, { r: .07, R: .16 }), [-1, 1].map(s => [k.box(.76, .3, .04, s * .43, .25, .2, C.woodLight, { r: .015, R: .08, n: 1, nR: 2 }), k.ball(.045, s * .13, .27, .235, C.red, { seg: 7 })]),
      k.slab(x1 * 2, y1 - y0, .02, 0, (y0 + y1) / 2, z0, C.water), [-1, 1].map(s => k.slab(.02, y1 - y0, z1 - z0, s * x1, (y0 + y1) / 2, m, C.glass)), k.pad(x1 * 2 + .12, .11, z1 - z0 + .12, 0, y0, m, C.white, { R: .08 }), k.pillow(x1 * 2 - .02, .12, z1 - z0, 0, y0 + .055, m, C.sand, { p: 6, sx: 12, sy: 4 }),
      [z0, z1].map(z => k.bar([-x1, y1, z], [x1, y1, z], .042, C.white, { ...q, seg: 7 })), [-1, 1].map(s => [k.bar([s * x1, y1, z0], [s * x1, y1, z1], .042, C.white, q), k.bar([s * x1, y0, z1], [s * x1, y1, z1], .035, C.white, q)]),
      // a sandcastle, weeds, a chest
      k.cyl(.1, .13, .26, -.56, .7, -.2, C.orange, { seg: 12 }), k.cyl(.02, .16, .19, -.56, .9, -.2, C.red, { seg: 12 }), k.pillow(.1, .14, .05, -.56, .66, -.075, C.dark, { p: 2.4, sx: 8, sy: 5 }), weed(-.27, .3, C.leaf, .07), weed(-.18, .44, C.leafLight, -.06), weed(.1, .38, C.leaf, .06), weed(.77, .4, C.leafLight, -.07),
      k.box(.28, .15, .2, .5, .64, -.18, C.woodDark, { r: .03, n: 1 }), k.pillow(.23, .08, .16, .5, .71, -.18, C.flagYellow, { p: 3, sx: 8, sy: 4 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 8, sy: 5 }, w = { p: 2.2, sx: 5, sy: 3 }, fish = (c, d, r) => [k.pillow(r * 2.7, r * 2, r * 1.5, 0, 0, 0, c, o), k.pillow(r * .6, r * 2.06, r * 1.55, -r * .1, 0, 0, d, { ...o, sy: 5 }), [-1, 1].map(s => [k.pillow(r * 1.2, r * .75, r * .35, -r * 1.6, s * r * .4, 0, d, { ...w, rz: -s * .7 }), k.ball(r * .42, r * .72, r * .4, s * r * .55, C.white, { seg: 6 }), k.disc(r * .24, r * .84, r * .46, s * r * .985, C.dark, { ry: s > 0 ? 0 : Math.PI, seg: 7 })])];
    return { one: { at: [0, .98, -.12], model: fish(C.orange, C.white, .09) }, two: { at: [0, .82, -.12], model: fish(C.flagYellow, C.blue, .07) }, big: { at: [.1, .74, -.06], model: fish(C.red, C.flagYellow, .11) }, lid: { at: [.5, .72, -.27], model: [k.box(.3, .1, .21, 0, .03, .1, C.wood, { r: .045, n: 1 })] }, bubble: { at: [.5, .78, -.1], model: [k.ball(.04, 0, 0, 0, C.white, { seg: 7 }), k.ball(.026, .06, .08, 0, C.white, { seg: 6 })] } };
  },
  move: (t, busy) => {
    const swim = (v, w, p, y) => { const a = t * v + p; return { x: Math.sin(a) * w, y: Math.sin(a * 2.3) * y, ry: (1 - Math.tanh(Math.cos(a) * 6)) * Math.PI / 2 }; }, look = (x, i) => ({ x, y: Math.sin(t * 3 + i) * .02, ry: -Math.PI / 2 + Math.sin(t * 9 + i) * .15 });
    const u = t % 4, open = u < 1 ? Math.sin(u * Math.PI) : 0;
    return { one: busy ? look(-.25, 0) : swim(.9, .62, 0, .03), two: busy ? look(.02, 1) : swim(1.3, .6, 2, .05), big: busy ? look(.18, 2) : swim(.6, .5, 4, .02), lid: { rx: -open * .9 }, bubble: { y: Math.max(0, u - .3) * .16, x: Math.sin(t * 6) * .015, s: u > .3 && u < 2.8 ? 1 : .001 } };
  },
  use: { spots: [{ x: -.35, z: .72, rot: Math.PI, anim: 'point' }, { x: .35, z: .72, rot: Math.PI, anim: 'wave' }], seconds: 7, icon: '🐠', say: ['Она смотрит!', 'Буль!'] },
};
