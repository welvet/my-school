// The Lucia crown with burning candles, saffron buns and one gingerbread man who has had enough.
const P = Array.from({ length: 5 }, (_, i) => [Math.sin(i * 1.257) * .13, 1.03, -.26 + Math.cos(i * 1.257) * .11]);
export default {
  name: 'Венок Люсии', cost: 50,
  place: 'floor', size: [1, 1], back: true, solid: true,
  model: k => {
    const { C } = k, z = -.12, bun = (x, q, r) => k.at(x, .69, q, r, () => { for (const s of [-1, 1]) { k.pillow(.11, .07, .1, s * .042, 0, s * .014, C.flagYellow, { p: 2, sx: 8, sy: 5 }); k.disc(.014, s * .042, .037, s * .014, C.dark, { rx: -Math.PI / 2, seg: 6 }); } });
    return [
      k.box(.94, .6, .56, 0, .31, z, C.white, { r: .07, R: .14, top: [.97, .97] }), k.box(.24, .605, .575, 0, .315, z, C.red, { r: .05, R: .03, top: [.97, .97], n: 1 }), [-1, 1].map(s => k.slab(.03, .5, .01, s * .15, .33, z + .284, C.flagYellow, { rx: -.02 })),
      k.pillow(.52, .16, .44, 0, .68, z - .04, C.red, { p: 3, sx: 12, sy: 7 }), [-1, 1].map(a => k.ball(.045, a * .25, .69, z + .15, C.flagYellow, { seg: 7 })),
      k.ring(.17, .062, 0, .79, -.17, C.leaf, { rx: Math.PI / 2, seg: 7, n: 16 }), Array.from({ length: 5 }, (_, i) => { const a = i * 1.257 + .63; return k.ball(.032, Math.sin(a) * .21, .82, -.17 + Math.cos(a) * .21, C.red, { seg: 6 }); }),
      P.map(([x, , q]) => k.bar([x, .8, q], [x, .98, q], .035, C.white, { own: 1, seg: 7 })),
      k.cyl(.17, .13, .035, -.3, .635, .04, C.blue, { seg: 14 }), bun(-.33, 0, .3), bun(-.28, .09, -.4),
    ];
  },
  parts: k => {
    const { C } = k, D = C.woodDark;
    return {
      ...Object.fromEntries(P.map(([x, y, z], i) => ['f' + i, { at: [x, y - .02, z], model: [k.bar([0, .03, 0], [0, .075, 0], .042, C.orange, { own: 1, t2: .015, seg: 7 }), k.ball(.024, 0, .03, .026, C.flagYellow, { seg: 6 })] }])),
      man: { at: [.31, .62, .06], model: [k.box(.15, .17, .06, 0, .13, 0, D, { r: .025, R: .06, n: 1, rx: -.2 }), k.pillow(.2, .18, .08, 0, .29, -.03, D, { p: 2.4, sx: 9, sy: 6, rx: -.2 }), [-1, 1].map(s => [k.bar([s * .06, .17, 0], [s * .14, .22, 0], .032, D, { own: 1, seg: 6 }), k.bar([s * .04, .08, 0], [s * .06, .03, .01], .035, D, { own: 1, seg: 6 }), k.disc(.018, s * .042, .3, .018, C.white, { seg: 7, rx: -.2 })]), k.ring(.036, .009, 0, .272, .016, C.white, { arc: Math.PI, rz: Math.PI, n: 6, thin: 1, rx: -.2 }), k.disc(.014, 0, .15, .033, C.red, { seg: 6, rx: -.2 })] },
    };
  },
  move: (t, busy) => ({ ...Object.fromEntries(P.map((_, i) => ['f' + i, { s: 1 + Math.sin(t * 9 + i * 2) * .15, rz: Math.sin(t * 5 + i * 3) * .2, ry: t + i }])), man: busy ? { x: Math.sin(t * 4) * .06, y: Math.abs(Math.sin(t * 8)) * .05, rz: Math.sin(t * 8) * .3 } : { rz: Math.sin(t * 1.5) * .06 } }),
  use: { spots: [{ x: -.35, z: .8, rot: 0, anim: 'sway' }, { x: .35, z: .8, rot: 0, anim: 'sway' }], seconds: 8, icon: '🕯️', say: ['Санта Лючия!', 'Дай булочку!'] },
};
