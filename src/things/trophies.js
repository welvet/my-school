// The trophy case. The best prize is the golden boot: throwing boots is a real sport in Sweden.
export default {
  name: 'Кубки', cost: 100,
  place: 'floor', size: [2, 1], back: true, solid: true,
  model: k => {
    const { C } = k, G = '#f6c026', S = '#cdd6df', B = '#c98146', z = -.27;
    const cup = (x, y, z, c, q = 1) => [k.cyl(.06 * q, .07 * q, .05 * q, x, y + .025 * q, z, C.dark, { seg: 6 }), k.cyl(.018 * q, .03 * q, .08 * q, x, y + .09 * q, z, c, { seg: 7 }), k.cyl(.09 * q, .035 * q, .13 * q, x, y + .19 * q, z, c, { seg: 10 }), [-1, 1].map(s => k.ring(.04 * q, .011 * q, x + s * .085 * q, y + .2 * q, z, c, { seg: 3, n: 6 }))];
    return [ // three steps like a stand in an arena, so that every prize is seen from above
      k.box(1.88, .3, .84, 0, .15, -.05, C.woodDark), k.box(1.84, .26, .54, 0, .43, -.2, C.wood), k.box(1.8, .26, .28, 0, .69, -.33, C.woodLight),
      k.slab(1.7, .012, .22, 0, .305, .24, C.red), k.slab(1.7, .012, .18, 0, .565, -.05, C.red), k.slab(1.66, .012, .2, 0, .825, -.33, C.red),
      cup(-.7, .3, .22, B, .9), cup(-.42, .3, .22, S, .8), cup(.42, .3, .22, B, .8), cup(.7, .3, .22, S, .9), cup(-.6, .56, -.06, S), cup(-.25, .56, -.06, G), cup(.25, .56, -.06, S), cup(.6, .56, -.06, G), cup(-.6, .82, -.33, G, 1.15), cup(.6, .82, -.33, G, 1.15),
      k.slab(.42, .2, .012, 0, .16, .375, C.flagBlue), k.slab(.42, .045, .014, 0, .16, .376, C.flagYellow), k.slab(.05, .2, .014, -.07, .16, .376, C.flagYellow), [-.12, .12].map((x, i) => [k.cyl(.055, .055, .015, x, .32, .24, i ? S : G, { seg: 10 }), k.slab(.04, .008, .1, x, .315, .17, i ? C.blue : C.green)]),
      k.cyl(.17, .19, .1, 0, .87, -.31, C.dark, { seg: 12 }),
    ];
  },
  parts: k => {
    const G = '#f6c026';
    return { boot: { at: [0, .92, -.31], model: [k.cyl(.075, .07, .24, -.03, .17, 0, G, { seg: 9 }), k.cyl(.083, .083, .03, -.03, .29, 0, '#fff3b0', { seg: 9 }), k.box(.24, .1, .13, .03, .06, 0, G, { r: .035 }), k.slab(.25, .025, .135, .03, .012, 0, '#c98a12'), k.disc(.055, -.03, .305, 0, k.C.dark, { rx: -Math.PI / 2, seg: 9 })] }, star: { at: [.3, 1.2, -.2], model: [k.slab(.09, .09, .012, 0, 0, 0, '#fff'), k.slab(.09, .09, .012, 0, 0, 0, '#fff', { rz: Math.PI / 4 })] } };
  },
  move: (t, busy) => { const u = t * (busy ? 1.5 : .5) % 1; return { boot: { ry: t * (busy ? 3 : .6), y: busy ? Math.abs(Math.sin(t * 5)) * .06 : 0 }, star: { x: Math.floor(t * (busy ? 1.5 : .5)) % 2 * -.6, rz: u * 2, s: Math.sin(u * Math.PI) ** 6 + .001 } }; },
  use: { spots: [{ x: -.35, z: .72, rot: Math.PI, anim: 'point' }, { x: .35, z: .72, rot: 0, anim: 'cheer' }], seconds: 5, icon: '🏆', say: ['Золотой сапог!', 'Мы первые!'] },
};
