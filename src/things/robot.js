// A robot the older children built from a bucket and a kitchen sieve. It thinks it is a teacher.
export default {
  name: 'Робот', cost: 120,
  place: 'floor', size: [1, 1], solid: true,
  model: k => [k.cyl(.45, .47, .05, 0, .025, 0, k.C.flagYellow, { seg: 24 }), k.cyl(.36, .36, .01, 0, .055, 0, k.C.dark, { seg: 24 })],
  parts: k => {
    const { C } = k, q = { own: 1, seg: 7 }, arm = s => ({ at: [s * .28, .63, 0], model: [k.ball(.085, 0, 0, 0, C.flagYellow, { seg: 9 }), k.bar([0, 0, 0], [s * .08, -.2, .06], .045, C.metal, q), k.bar([s * .08, -.2, .06], [s * .05, -.24, .15], .045, C.metal, q), [-1, 1].map(a => k.bar([s * .05 + a * .03, -.24, .17], [s * .05 + a * .06, -.22, .27], .034, C.red, { ...q, seg: 6 }))] });
    return {
      body: { at: [0, 0, 0], model: [[-1, 1].map(s => [k.box(.16, .24, .5, s * .19, .17, 0, C.dark, { r: .06, R: .1, n: 1 }), k.cyl(.07, .07, .03, s * .275, .17, 0, C.flagYellow, { rz: Math.PI / 2, seg: 10 })]), k.box(.54, .46, .42, 0, .5, 0, C.teal, { r: .1, R: .15, top: [.9, .9], n: 2, nR: 3 }), k.box(.32, .19, .04, 0, .53, .2, C.white, { r: .015, R: .06, n: 1, nR: 2, rx: -.05 }), k.pillow(.12, .11, .05, -.07, .53, .225, C.red, { p: 2.2, sx: 8, sy: 5 }), [0, 1].map(i => k.ball(.032, .06 + i * .07, .53, .22, [C.flagYellow, C.leafLight][i], { seg: 7 }))] },
      head: { at: [0, .75, 0], model: [k.box(.54, .4, .4, 0, .2, 0, C.metal, { r: .1, R: .14, n: 2, nR: 3 }), k.at(0, .21, .17, 0, () => { k.box(.42, .26, .06, 0, 0, .02, C.dark, { r: .02, R: .1, n: 1, nR: 3 }); for (const s of [-1, 1]) { k.pillow(.095, .125, .04, s * .1, .025, .055, C.flagYellow, { p: 2, sx: 9, sy: 6 }); k.disc(.022, s * .1 + .015, .05, .077, C.white, { seg: 7 }); } k.ring(.045, .012, 0, -.05, .052, C.flagYellow, { arc: Math.PI, rz: Math.PI, n: 7 }); }, -.16), [-1, 1].map(s => k.cyl(.085, .085, .09, s * .29, .2, 0, C.red, { rz: Math.PI / 2, seg: 10, r: .03 })), k.bar([0, .38, 0], [0, .5, 0], .025, C.dark, q), k.ball(.07, 0, .54, 0, C.red, { seg: 10 })] },
      left: arm(-1), right: arm(1),
    };
  },
  move: (t, busy) => {
    if (busy) { const y = Math.abs(Math.sin(t * 6)) * .05, x = Math.sin(t * 3) * .06; return { body: { x, y }, head: { x, y: y + .02, ry: t * 5 }, left: { x, y, rx: -1.6 + Math.sin(t * 6) * .9 }, right: { x, y, rx: -1.6 - Math.sin(t * 6) * .9 } }; }
    const x = Math.sin(t * .8) * .09, look = Math.round(Math.sin(t * .9 + 1)) * .6; return { body: { x }, head: { x, ry: look, rz: t % 5 < .5 ? .2 : 0 }, left: { x, rx: Math.sin(t * 1.5) * .15 }, right: { x, rx: t % 6 < 1.5 ? -2.4 + Math.sin(t * 9) * .3 : 0 } };
  },
  use: { spots: [{ x: -.45, z: .85, rot: Math.PI, anim: 'cheer' }, { x: .45, z: .85, rot: Math.PI, anim: 'straight' }], seconds: 7, icon: '🤖', say: ['Бип-буп!', 'Сделай уроки!'] },
};
