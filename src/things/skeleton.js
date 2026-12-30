// The biology skeleton. It has passed its exams (white student cap) and dances when children come near.
export default {
  name: 'Скелет', cost: 70,
  place: 'floor', size: [1, 1], back: true, solid: true,
  model: k => {
    const { C } = k, B = '#f6eed8', z = -.2;
    return [
      k.cyl(.24, .28, .06, 0, .03, z, C.dark, { seg: 10 }), k.bar([0, .05, z - .09], [0, 1.2, z - .09], .018, C.metalDark),
      [-1, 1].map(s => [k.bar([s * .08, .66, z], [s * .1, .38, z], .027, B, { seg: 5 }), k.ball(.036, s * .1, .37, z, B, { rough: 1 }), k.bar([s * .1, .36, z], [s * .1, .1, z], .023, B, { seg: 5 }), k.slab(.07, .04, .15, s * .1, .085, z + .04, B)]),
      k.box(.24, .09, .1, 0, .7, z, B, { r: .03 }), k.bar([0, .7, z], [0, 1.2, z], .026, B, { seg: 5 }), [0, 1, 2].map(i => k.ring(.115 + i * .012, .017, 0, .87 + i * .08, z + .02, B, { rx: Math.PI / 2, seg: 4, n: 10, s: [1, .7, 1] })), k.slab(.32, .035, .05, 0, 1.13, z, B),
      k.slab(.05, .13, .02, 0, .95, z + .115, C.red), k.slab(.13, .06, .03, 0, 1.05, z + .11, C.red),
    ];
  },
  parts: k => {
    const { C } = k, B = '#f6eed8', arm = s => ({ at: [s * .17, 1.13, -.2], model: [k.bar([0, 0, 0], [s * .02, -.21, 0], .023, B, { seg: 5 }), k.ball(.03, s * .02, -.22, 0, B, { rough: 1 }), k.bar([s * .02, -.22, 0], [s * .02, -.41, .03], .019, B, { seg: 5 }), [-1, 0, 1].map(f => k.slab(.014, .08, .014, s * .02 + f * .025, -.46, .035, B, { rz: f * .2 }))] });
    return {
      left: arm(-1), right: arm(1),
      head: { at: [0, 1.22, -.2], model: [k.ball(.135, 0, .15, 0, B, { seg: 11 }), [-1, 1].map(s => k.ball(.04, s * .055, .15, .105, C.dark, { seg: 8 })), k.slab(.02, .03, .02, 0, .095, .13, C.dark), k.cyl(.14, .125, .06, -.02, .29, -.04, '#fff', { seg: 12, rx: -.25, rz: .12 }), k.cyl(.127, .127, .03, -.015, .255, -.03, C.dark, { seg: 12, rx: -.25, rz: .12 }), k.slab(.13, .012, .05, -.005, .255, .105, C.dark, { rz: .12 })] },
      jaw: { at: [0, 1.27, -.18], model: [k.box(.13, .045, .1, 0, -.02, .05, B, { r: .012 }), [-1.5, -.5, .5, 1.5].map(i => k.slab(.018, .025, .01, i * .026, .012, .1, '#fff'))] },
    };
  },
  move: (t, busy) => busy ? { left: { rz: -1.9 + Math.sin(t * 7) * .6 }, right: { rz: 1.9 + Math.sin(t * 7) * .6 }, head: { rz: Math.sin(t * 7) * .22, y: Math.abs(Math.sin(t * 7)) * .04 }, jaw: { y: -Math.abs(Math.sin(t * 9)) * .035 } }
    : { left: { rz: -.1 }, right: t % 8 < 2 ? { rz: 2.4 + Math.sin(t * 9) * .3 } : { rz: .1 }, head: { ry: Math.sin(t * .6) * .4 }, jaw: { ry: Math.sin(t * .6) * .4 } },
  use: { spots: [{ x: -.3, z: .75, rot: Math.PI, anim: 'jump' }, { x: .5, z: .7, rot: Math.PI, anim: 'cheer' }], seconds: 6, icon: '💀', say: ['Он живой!', 'Танцуй!'] },
};
