// Hooks with the hats nobody admits to: a viking, a king, a propeller, a pirate and a wizard.
export default {
  name: 'Смешные шапки', cost: 40,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, X = [-.77, -.385, 0, .385, .77], o = { p: 2.3, sx: 9, sy: 5 }, y = 1.17, z = .22;
    return [
      k.box(1.95, .4, .08, 0, 1.12, .04, C.teal, { R: .15 }), X.map((x, i) => i === 1 ? [] : k.slab(.06, .06, .12, x, y, .11, C.white)),
      // viking
      k.pillow(.33, .32, .3, X[0], y + .1, z, C.metal, o), k.ring(.15, .035, X[0], y + .03, z, C.flagYellow, { rx: Math.PI / 2, n: 14 }), [-1, 1].map(s => [k.bar([X[0] + s * .14, y + .1, z], [X[0] + s * .22, y + .17, z], .05, C.white, { own: 1, seg: 8 }), k.bar([X[0] + s * .22, y + .17, z], [X[0] + s * .21, y + .31, z], .045, C.white, { own: 1, t2: .018, seg: 6 })]),
      // crown
      k.cyl(.17, .14, .15, X[1], y + .06, z, C.flagYellow, { seg: 14 }), [0, 1, 2, 3, 4].map(i => { const a = i * 1.257, x = X[1] + Math.sin(a) * .13, q = z + Math.cos(a) * .13; return [k.cyl(.02, .05, .15, x, y + .17, q, C.flagYellow, { seg: 6 }), k.ball(.036, x, y + .25, q, i % 2 ? C.blue : C.red, { seg: 6 })]; }), k.disc(.13, X[1], y + .137, z, C.falu, { rx: -Math.PI / 2, seg: 12 }),
      // cap for the propeller
      k.pillow(.33, .26, .3, X[2], y + .06, z, C.red, o), k.pillow(.13, .275, .315, X[2], y + .06, z, C.flagYellow, o), k.pad(.24, .05, .2, X[2], y + .0, z + .17, C.blue, { R: .09, rx: .15, n: 1, nR: 2 }), k.bar([X[2], y + .16, z], [X[2], y + .24, z], .022, C.dark, { own: 1, seg: 6 }),
      // pirate
      k.pillow(.27, .27, .22, X[3], y + .06, z - .03, C.dark, o), k.cookie([[-.23, -.06, .06], [.23, -.06, .06], [.13, .1, .1], [0, .2, .1], [-.13, .1, .1]], .08, X[3], y + .05, z + .1, C.dark, { r: .03, rx: -.2, n: 1, nR: 2 }), k.pillow(.13, .12, .06, X[3], y + .11, z + .145, C.white, { ...o, sx: 9, sy: 5 }), [-1, 1].map(s => [k.bar([X[3] - .08, y + .02 - s * .025, z + .15], [X[3] + .08, y + .02 + s * .025, z + .15], .014, C.white, { own: 1, seg: 5 }), k.disc(.017, X[3] + s * .025, y + .115, z + .178, C.dark, { seg: 7 })]),
      k.pad(.4, .055, .36, X[4], y - .01, z, C.flagBlue, { R: .18, n: 1 }),
    ];
  },
  parts: k => {
    const { C } = k;
    return { prop: { at: [0, 1.43, .22], model: [[-1, 1].map(s => k.pillow(.19, .035, .09, s * .1, 0, 0, C.green, { p: 2.4, sx: 8, sy: 4, rx: s * .3 })), k.ball(.04, 0, .01, 0, C.flagYellow, { seg: 8 })] }, wizard: { at: [.77, 1.16, .22], model: [k.cyl(.09, .15, .2, 0, .12, 0, C.flagBlue, { seg: 12 }), k.bar([0, .2, 0], [.05, .36, 0], .088, C.flagBlue, { own: 1, t2: .045, seg: 9 }), k.bar([.05, .36, 0], [.13, .38, 0], .045, C.flagBlue, { own: 1, t2: .022, seg: 7 }), k.cyl(.145, .152, .055, 0, .05, 0, C.flagYellow, { seg: 14 }), [[.0, .16, .135, .065]].map(([x, y, z, r]) => k.cookie(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * .5 : r; return [Math.sin(a) * q, Math.cos(a) * q]; }), .02, x, y, z, C.flagYellow, { r: .004, R: .005, n: 1, nR: 1, rx: -.3 }))] } };
  },
  move: (t, busy) => ({ prop: { ry: t * (busy ? 22 : 3), y: busy ? Math.max(0, Math.sin(t * 3)) * .14 : 0 }, wizard: { rz: Math.sin(t * (busy ? 6 : 1.4)) * .1, ry: Math.sin(t * .8) * .4 } }),
  use: { spots: [{ x: -.6, z: .5, rot: Math.PI, anim: 'raise' }, { x: .5, z: .5, rot: 0, anim: 'cheer' }], seconds: 5, icon: '👑', say: ['Я викинг!', 'Я король!'] },
};
