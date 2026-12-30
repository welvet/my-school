// The big fountain with a duck that will not leave. Children nearby make it shoot higher.
export default {
  name: 'Фонтан', cost: 400, unlock: 'fountain',
  place: 'yard', size: [3, 3], solid: true,
  model: k => {
    const { C } = k, S = '#c3c5c0';
    return [
      k.cyl(1.42, 1.46, .14, 0, .07, 0, C.rock, { seg: 24 }), k.ring(1.26, .14, 0, .32, 0, S, { rx: Math.PI / 2, seg: 6, n: 24, s: [1, 1, 1.5] }), k.cyl(1.22, 1.22, .02, 0, .36, 0, C.water, { seg: 24 }), k.cyl(.14, .25, .72, 0, .6, 0, S, { seg: 10 }), k.cyl(.52, .14, .2, 0, 1, 0, S, { seg: 16 }), k.cyl(.46, .46, .012, 0, 1.105, 0, C.water, { seg: 16 }), k.cyl(.06, .1, .22, 0, 1.2, 0, C.flagYellow, { seg: 8 }),
      [[.6, .75], [-.8, .3], [.15, -.9], [-.3, .9]].map(([x, z], i) => k.cyl(.055, .055, .014, x, .375, z, i % 2 ? C.flagYellow : C.metal, { seg: 7 })),
    ];
  },
  parts: k => {
    const { C } = k, Y = C.flagYellow, ring = n => ({ at: [0, 1.32, 0], model: Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + n * .26; return k.ball(.085, Math.sin(a) * .9, 0, Math.cos(a) * .9, i % 3 ? '#c9ecfa' : '#ffffff', { rough: 1, s: [1, 1.5, 1] }); }) });
    return {
      r0: ring(0), r1: ring(1), r2: ring(2),
      duck: { at: [0, .37, 0], model: [k.ball(.14, 0, .085, 0, Y, { seg: 8, s: [.9, .8, 1.35] }), k.ball(.1, 0, .25, .11, Y, { seg: 8 }), k.box(.085, .03, .1, 0, .24, .225, C.orange, { r: .01 }), k.cyl(0, .055, .14, 0, .15, -.2, Y, { seg: 5, rx: -.9 }), [-1, 1].map(s => [k.ball(.018, s * .05, .285, .195, C.dark, { rough: 1 }), k.ball(.07, s * .11, .11, -.015, '#f0b818', { rough: 1, s: [.5, .8, 1.4] })])] },
    };
  },
  // each ring of drops grows out of the jet, flies over the bowl and falls into the pool
  move: (t, busy) => { const m = { duck: { x: Math.sin(t * .5) * .85, z: Math.cos(t * .5) * .85, y: Math.sin(t * 3) * .015, ry: t * .5 + Math.PI / 2, rz: Math.sin(t * 2.4) * .08 } }, up = busy ? 3.4 : 1.9; for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; m['r' + i] = { s: .08 + u * .98, y: u * up - u * u * (up + .92) }; } return m; },
  use: { spots: [{ x: -1.1, z: 1.65, rot: 2.55, anim: 'cheer' }, { x: .9, z: 1.7, rot: -2.65, anim: 'wave' }, { x: 1.8, z: .1, rot: -Math.PI / 2, anim: 'point' }], seconds: 7, icon: '⛲', say: ['Брызги!', 'Привет, утка!'] },
};
