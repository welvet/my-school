// The biology skeleton. It has passed its exams (white student cap) and dances when children come near.
export default {
  name: 'Скелет', cost: 70,
  place: 'floor', size: [1, 1], back: true, solid: true,
  model: k => {
    const { C } = k, B = C.white, z = -.1, q = { own: 1, seg: 7 };
    return [
      k.cyl(.27, .32, .1, 0, .05, z, C.red, { seg: 16, r: .04 }), [-1, 1].map(s => [k.bar([s * .09, .62, z], [s * .11, .38, z], .042, B, q), k.ball(.06, s * .11, .37, z, B, { seg: 6 }), k.bar([s * .11, .36, z], [s * .11, .15, z], .038, B, q), k.pillow(.13, .09, .22, s * .115, .14, z + .05, B, { p: 2.8, sx: 8, sy: 4 })]),
      k.pillow(.32, .17, .19, 0, .66, z, B, { p: 2.6, sx: 9, sy: 5 }), k.bar([0, .66, z], [0, 1.1, z], .045, B, q), [0, 1, 2].map(i => k.ring(.12 + i * .02, .033, 0, .8 + i * .1, z + .01, B, { rx: Math.PI / 2, n: 10, seg: 6, s: [1, .75, 1] })),
      k.cookie([[-.055, 0], [.055, 0], [.075, -.2], [0, -.27], [-.075, -.2]], .05, 0, 1.03, z + .13, C.red, { r: .02, n: 1, nR: 2 }), k.pillow(.11, .09, .08, 0, 1.05, z + .14, C.red, { p: 2.5, sx: 8, sy: 5 }),
    ];
  },
  parts: k => {
    const { C } = k, B = C.white, q = { own: 1, seg: 7 }, arm = s => ({ at: [s * .17, 1.05, -.1], model: [k.ball(.06, 0, 0, 0, B, { seg: 8 }), k.bar([0, 0, 0], [s * .04, -.2, 0], .036, B, q), k.bar([s * .04, -.2, 0], [s * .05, -.36, .04], .034, B, q), k.pillow(.11, .12, .08, s * .055, -.42, .05, B, { p: 2.6, sx: 8, sy: 5 }), k.bar([s * .05, -.41, .06], [s * -.01, -.44, .1], .022, B, { own: 1, seg: 6 })] });
    return {
      left: arm(-1), right: arm(1),
      head: { at: [0, 1.17, -.1], model: [k.pillow(.42, .37, .36, 0, .16, .02, B, { p: 2.5, sx: 12, sy: 8 }), k.at(0, .16, .02, 0, () => { for (const s of [-1, 1]) { k.pillow(.115, .14, .05, s * .095, .02, .165, C.dark, { p: 2.1, sx: 9, sy: 6 }); k.disc(.018, s * .095 + .02, .055, .192, C.white, { seg: 7 }); } k.pillow(.05, .045, .03, 0, -.07, .175, C.dark, { p: 2, sx: 7, sy: 4 }); }, -.3),
        k.at(-.02, .33, -.05, 0, () => { k.pillow(.42, .13, .4, 0, .06, 0, C.white, { p: 3, sx: 12, sy: 5 }); k.cyl(.17, .17, .07, 0, 0, 0, C.dark, { seg: 14 }); k.pad(.2, .035, .13, 0, -.015, .17, C.dark, { R: .06, n: 1, nR: 2 }); k.ball(.03, 0, .01, .175, C.flagYellow, { seg: 6 }); }, -.35)] },
      jaw: { at: [0, 1.22, -.06], model: [k.box(.24, .1, .2, 0, -.02, .08, B, { r: .04, R: .06, n: 1 }), [-1, 0, 1].map(i => k.slab(.045, .035, .01, i * .058, .0, .186, C.dark))] },
    };
  },
  move: (t, busy) => busy ? { left: { rz: -1.9 + Math.sin(t * 7) * .6 }, right: { rz: 1.9 + Math.sin(t * 7) * .6 }, head: { rz: Math.sin(t * 7) * .22, y: Math.abs(Math.sin(t * 7)) * .04 }, jaw: { y: -Math.abs(Math.sin(t * 9)) * .035 } }
    : { left: { rz: -.1 }, right: t % 8 < 2 ? { rz: 2.4 + Math.sin(t * 9) * .3 } : { rz: .1 }, head: { ry: Math.sin(t * .6) * .4 }, jaw: { ry: Math.sin(t * .6) * .4 } },
  use: { spots: [{ x: -.3, z: .75, rot: Math.PI, anim: 'jump' }, { x: .5, z: .7, rot: Math.PI, anim: 'cheer' }], seconds: 6, icon: '💀', say: ['Он живой!', 'Танцуй!'] },
};
