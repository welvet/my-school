// A robot the older children built from a bucket and a kitchen sieve. It thinks it is a teacher.
export default {
  name: 'Робот', cost: 120,
  place: 'floor', size: [1, 1], solid: true,
  model: k => [k.cyl(.42, .42, .012, 0, .008, 0, k.C.flagYellow, { seg: 18 }), k.cyl(.37, .37, .012, 0, .012, 0, k.C.dark, { seg: 18 })],
  parts: k => {
    const { C } = k, arm = s => ({ at: [s * .25, .62, 0], model: [k.ball(.055, 0, 0, 0, C.dark, { seg: 7 }), k.bar([0, 0, 0], [s * .07, -.2, .06], .028, C.metal), k.bar([s * .07, -.2, .06], [s * .04, -.27, .16], .028, C.metal), [-1, 1].map(q => k.slab(.02, .09, .04, s * .04 + q * .035, -.27, .21, C.red, { rx: 1.2 }))] });
    return {
      body: { at: [0, 0, 0], model: [[-1, 1].map(s => [k.box(.1, .18, .4, s * .17, .11, 0, C.rubber, { r: .05 }), [-.1, .1].map(z => k.cyl(.05, .05, .02, s * .225, .11, z, C.metal, { rz: Math.PI / 2, seg: 7 }))]), k.box(.42, .46, .32, 0, .47, 0, C.teal, { r: .04 }), k.slab(.3, .2, .02, 0, .54, .165, C.dark), [-.09, 0, .09].map((x, i) => k.slab(.05, [.06, .12, .09][i], .012, x, .47 + [.06, .12, .09][i] / 2, .178, [C.red, C.flagYellow, C.leafLight][i])), [-1, 0, 1].map(i => k.ball(.025, i * .09, .35, .165, [C.red, C.flagYellow, C.blue][i + 1], { rough: 1 })), k.cyl(.05, .05, .08, 0, .73, 0, C.metalDark, { seg: 8 })] },
      head: { at: [0, .77, 0], model: [k.box(.36, .26, .28, 0, .13, 0, C.metal, { r: .04 }), [-1, 1].map(s => [k.cyl(.065, .065, .04, s * .085, .16, .145, '#fff', { rx: Math.PI / 2, seg: 10 }), k.ball(.03, s * .085 + .01, .16, .165, C.dark, { seg: 6 }), k.cyl(.045, .045, .05, s * .195, .13, 0, C.red, { rz: Math.PI / 2, seg: 8 })]), k.slab(.17, .035, .02, 0, .055, .145, C.dark), [-1, 0, 1].map(i => k.slab(.035, .022, .01, i * .05, .055, .156, '#fff')), k.bar([0, .26, 0], [0, .38, 0], .01, C.dark), k.ball(.04, 0, .4, 0, C.red, { seg: 7 })] },
      left: arm(-1), right: arm(1),
    };
  },
  move: (t, busy) => {
    if (busy) { const y = Math.abs(Math.sin(t * 6)) * .05, x = Math.sin(t * 3) * .06; return { body: { x, y }, head: { x, y: y + .02, ry: t * 5 }, left: { x, y, rx: -1.6 + Math.sin(t * 6) * .9 }, right: { x, y, rx: -1.6 - Math.sin(t * 6) * .9 } }; }
    const x = Math.sin(t * .8) * .09, look = Math.round(Math.sin(t * .9 + 1)) * .6; return { body: { x }, head: { x, ry: look, rz: t % 5 < .5 ? .2 : 0 }, left: { x, rx: Math.sin(t * 1.5) * .15 }, right: { x, rx: t % 6 < 1.5 ? -2.4 + Math.sin(t * 9) * .3 : 0 } };
  },
  use: { spots: [{ x: -.45, z: .85, rot: Math.PI, anim: 'cheer' }, { x: .45, z: .85, rot: Math.PI, anim: 'straight' }], seconds: 7, icon: '🤖', say: ['Бип-буп!', 'Сделай уроки!'] },
};
