// The trophy case. The best prize is the golden boot: throwing boots is a real sport in Sweden.
export default {
  name: 'Кубки', cost: 100,
  place: 'floor', size: [2, 1], back: true, solid: true,
  model: k => {
    const { C } = k, G = C.flagYellow, S = C.metal, B = C.brick, n = { n: 1 };
    const cup = (x, y, z, c, q = 1) => [k.cyl(.075 * q, .1 * q, .07 * q, x, y + .035 * q, z, C.dark, { seg: 10, r: 0 }), k.cyl(.035 * q, .045 * q, .1 * q, x, y + .11 * q, z, c, { seg: 6 }), k.cyl(.135 * q, .06 * q, .2 * q, x, y + .24 * q, z, c, { seg: 14, r: 0 }), k.disc(.105 * q, x, y + .342 * q, z, C.orange, { rx: -Math.PI / 2, seg: 12 }), [-1, 1].map(s => k.ring(.055 * q, .024 * q, x + s * .125 * q, y + .25 * q, z, c, { seg: 5, n: 7 }))];
    return [ // three steps like a stand in an arena, so that every prize is seen from above
      k.box(1.9, .3, .8, 0, .15, 0, C.blue, { r: .06, R: .14 }), k.box(1.66, .27, .52, 0, .42, -.13, C.white, { r: .06, R: .13, ...n }), k.box(.66, .3, .3, 0, .68, -.24, C.blue, { r: .06, R: .1, ...n }), k.box(.5, .03, .2, 0, .835, -.23, C.red, { r: 0 }),
      cup(-.55, .55, -.2, G, 1.05), cup(.55, .55, -.2, S, 1.05), cup(-.62, .3, .23, B, .85), cup(.62, .3, .23, G, .85),
      // a medal with a ribbon, and a rosette
      [-.28, .28].map((x, i) => [k.box(.05, .02, .16, x - .03, .565, 0, i ? C.blue : C.red, { r: 0, ry: .3 }), k.box(.05, .02, .16, x + .03, .565, 0, i ? C.blue : C.red, { r: 0, ry: -.3 }), k.cyl(.07, .07, .035, x, .575, .07, i ? S : G, { seg: 12 })]),
      k.cookie(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? .055 : .11; return [Math.sin(a) * r, Math.cos(a) * r]; }), .05, 0, .16, .41, G, { r: .012, R: .001, n: 1 }),
    ];
  },
  parts: k => {
    const { C } = k, G = C.flagYellow, w = [0, 1].map(i => k.pillow(.13, .035, .03, 0, 0, 0, C.white, { p: 1.6, sx: 6, sy: 4, rz: i * Math.PI / 2 }));
    return { boot: { at: [0, .85, -.24], model: [k.box(.21, .32, .2, -.05, .24, 0, G, { r: .06, R: .09, n: 1 }), k.pillow(.36, .19, .21, .04, .1, 0, G, { p: 3, sx: 10, sy: 6 }), k.box(.37, .05, .22, .035, .025, 0, C.orange, { r: .02, R: .1, n: 1 }), k.ring(.09, .032, -.05, .41, 0, C.white, { rx: Math.PI / 2, n: 10, seg: 6 }), k.disc(.085, -.05, .413, 0, C.dark, { rx: -Math.PI / 2, seg: 10 })] }, star: { at: [.3, 1.2, -.05], model: w } };
  },
  move: (t, busy) => { const u = t * (busy ? 1.5 : .5) % 1; return { boot: { ry: t * (busy ? 3 : .6), y: busy ? Math.abs(Math.sin(t * 5)) * .06 : 0 }, star: { x: Math.floor(t * (busy ? 1.5 : .5)) % 2 * -.6, rz: u * 2, s: Math.sin(u * Math.PI) ** 6 + .001 } }; },
  use: { spots: [{ x: -.35, z: .72, rot: Math.PI, anim: 'point' }, { x: .35, z: .72, rot: 0, anim: 'cheer' }], seconds: 5, icon: '🏆', say: ['Золотой сапог!', 'Мы первые!'] },
};
