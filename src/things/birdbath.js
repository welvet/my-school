export default {
  name: 'Птичья ванна', cost: 60,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k;
    return [k.cyl(.24, .3, .1, 0, .05, 0, C.rock, { seg: 10 }), k.cyl(.08, .15, .45, 0, .3, 0, '#b4b6b3', { seg: 10 }), k.cyl(.4, .14, .14, 0, .57, 0, C.rock, { seg: 16 }), k.ring(.38, .035, 0, .64, 0, '#b4b6b3', { rx: Math.PI / 2, seg: 6, n: 18 }), k.cyl(.37, .37, .01, 0, .65, 0, C.water, { seg: 16 }), [[.3, .25], [-.32, .18], [.1, -.36]].map(([x, z]) => k.ball(.09, x, .05, z, C.leaf, { rough: 1, s: [1, .8, 1] }))];
  },
  parts: k => {
    const { C } = k, bird = (c, belly) => [k.ball(.075, 0, .08, 0, c, { seg: 9, s: [.85, .85, 1.25] }), k.ball(.055, 0, .06, .035, belly, { seg: 7 }), k.ball(.052, 0, .16, .06, c, { seg: 8 }), k.cyl(0, .014, .045, 0, .155, .125, C.orange, { rx: Math.PI / 2, seg: 5 }), k.slab(.05, .012, .1, 0, .1, -.12, C.dark, { rx: -.35 }), [-1, 1].map(s => [k.ball(.009, s * .035, .175, .095, C.dark, { seg: 5 }), k.bar([s * .025, 0, 0], [s * .025, .04, 0], .006, C.orange, { seg: 4 })])];
    return { tit: { at: [-.2, .64, .14], model: bird(C.blue, C.flagYellow) }, robin: { at: [.34, .67, 0], model: bird('#8a6038', C.red) } };
  },
  // one bathes and shakes, the other hops on the rim; when children come close both fly up and circle
  move: (t, busy) => busy ? { tit: { x: .2 + Math.sin(t * 2.5) * .7, y: .75 + Math.sin(t * 5) * .12, z: -.14 + Math.cos(t * 2.5) * .7, ry: t * 2.5 + Math.PI / 2 }, robin: { x: -.34 + Math.sin(t * 2.2 + 2.5) * .6, y: 1 + Math.sin(t * 4) * .1, z: Math.cos(t * 2.2 + 2.5) * .6, ry: t * 2.2 + 2.5 + Math.PI / 2 } }
    : { tit: { ry: .8 + (t % 3 < .8 ? Math.sin(t * 40) * .3 : 0), y: t % 3 < .8 ? Math.abs(Math.sin(t * 14)) * .03 : 0 }, robin: { ry: -1.6 + Math.floor(t / 2.3) % 3 * .5, y: Math.max(0, Math.sin(t * 2.7) - .8) * .4, rx: Math.max(0, Math.sin(t * 1.4)) * .3 } },
  use: { spots: [{ x: -.15, z: .85, rot: Math.PI, anim: 'idle' }, { x: .85, z: .1, rot: -Math.PI / 2, anim: 'wave' }], seconds: 5, icon: '🐦', say: ['Тише!', 'Синица!'] },
};
