// The Lucia crown with burning candles, saffron buns and one gingerbread man who has had enough.
const P = Array.from({ length: 5 }, (_, i) => [Math.sin(i * 1.257) * .13, 1.03, -.26 + Math.cos(i * 1.257) * .11]);
export default {
  name: 'Венок Люсии', cost: 50,
  place: 'floor', size: [1, 1], back: true, solid: true,
  model: k => {
    const { C } = k, bun = (x, z, r) => k.at(x, .63, z, r, () => { for (const s of [-1, 1]) { k.ring(.035, .02, s * .035, 0, s * .012, '#efb21f', { rx: Math.PI / 2, seg: 5, n: 8 }); k.ball(.012, s * .035, .015, s * .012, C.dark, { rough: 1 }); } });
    return [
      k.box(.92, .56, .56, 0, .3, -.21, '#ffffff', { r: .03, top: [.97, .97] }), k.slab(.18, .57, .575, 0, .305, -.21, C.red), k.box(.94, .035, .58, 0, .59, -.21, '#ffffff'), k.slab(.2, .04, .585, 0, .592, -.21, C.red),
      k.box(.42, .1, .36, 0, .66, -.26, C.red, { r: .045 }), [-1, 1].map(a => [-1, 1].map(b => k.ball(.025, a * .2, .64, -.26 + b * .17, C.flagYellow, { rough: 1 }))),
      k.ring(.16, .042, 0, .75, -.26, C.leaf, { rx: Math.PI / 2, seg: 6, n: 14 }), Array.from({ length: 8 }, (_, i) => k.ball(.02, Math.sin(i * .785 + .3) * .19, .77, -.26 + Math.cos(i * .785 + .3) * .19, C.red, { rough: 1 })),
      P.map(([x, , z]) => [k.cyl(.034, .034, .02, x, .79, z, C.flagYellow, { seg: 7 }), k.cyl(.02, .02, .2, x, .89, z, '#fff', { seg: 6 })]),
      k.cyl(.13, .1, .015, -.31, .615, -.04, C.blue, { seg: 12 }), bun(-.35, -.05, .3), bun(-.27, -.03, -.4),
    ];
  },
  parts: k => ({
    ...Object.fromEntries(P.map(([x, y, z], i) => ['f' + i, { at: [x, y - .04, z], model: [k.ball(.027, 0, .04, 0, k.C.orange, { seg: 6, s: [1, 1.7, 1] }), k.ball(.015, 0, .035, .015, k.C.flagYellow, { rough: 1, s: [1, 1.6, 1] })] }])),
    man: { at: [.32, .61, -.02], model: [k.box(.09, .1, .025, 0, .09, 0, '#a5622c', { r: .01 }), k.cyl(.045, .045, .025, 0, .18, 0, '#a5622c', { rx: Math.PI / 2, seg: 10 }), [-1, 1].map(s => [k.slab(.07, .03, .025, s * .065, .115, 0, '#a5622c', { rz: s * .4 }), k.slab(.035, .06, .025, s * .028, .03, 0, '#a5622c'), k.slab(.01, .01, .006, s * .016, .19, .015, '#fff')]), k.slab(.035, .008, .006, 0, .163, .015, '#fff'), k.slab(.01, .01, .006, 0, .1, .015, k.C.red)] },
  }),
  move: (t, busy) => ({ ...Object.fromEntries(P.map((_, i) => ['f' + i, { s: 1 + Math.sin(t * 9 + i * 2) * .15, rz: Math.sin(t * 5 + i * 3) * .2, ry: t + i }])), man: busy ? { x: Math.sin(t * 4) * .06, y: Math.abs(Math.sin(t * 8)) * .05, rz: Math.sin(t * 8) * .3 } : { rz: Math.sin(t * 1.5) * .06 } }),
  use: { spots: [{ x: -.35, z: .8, rot: 0, anim: 'sway' }, { x: .35, z: .8, rot: 0, anim: 'sway' }], seconds: 8, icon: '🕯️', say: ['Санта Лючия!', 'Дай булочку!'] },
};
