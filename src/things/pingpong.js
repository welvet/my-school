// Table tennis. The ball never gets tired.
export default {
  name: 'Теннисный стол', cost: 80,
  place: 'floor', size: [2, 1], solid: true,
  model: k => {
    const { C } = k;
    return [k.box(1.8, .05, .98, 0, .5, 0, k.C.blue), [-1, 1].map(s => [k.slab(1.8, .006, .025, 0, .528, s * .475, '#fff'), k.slab(.025, .006, .98, s * .885, .528, 0, '#fff')]), k.slab(1.8, .006, .012, 0, .528, 0, '#fff'), k.slab(.02, .13, 1.08, 0, .59, 0, C.dark), k.slab(.026, .025, 1.08, 0, .655, 0, '#fff'),
      [-1, 1].map(a => [k.bar([a * .3, .48, .38], [a * .62, 0, .38], .025, C.metal, { square: true }), k.bar([a * .3, .48, -.38], [a * .62, 0, -.38], .025, C.metal, { square: true }), k.slab(.04, .04, .76, a * .48, .22, 0, C.metalDark)]),
      // one bat was left on the table
      k.cyl(.075, .075, .02, -.3, .54, .32, C.red, { seg: 10 }), k.slab(.09, .022, .03, -.2, .54, .36, C.wood, { ry: -.4 })];
  },
  parts: k => ({ ball: { at: [.5, .56, -.2], model: [k.ball(.035, 0, 0, 0, k.C.orange, { seg: 7 })] } }),
  move: (t, busy) => { if (!busy) return { ball: {} }; const u = t / 1.5 % 1 * 2, a = u < 1 ? u : 2 - u, v = u % 1; return { ball: { x: -.5 - .95 + a * 1.9, y: v < .7 ? .12 + Math.sin(v / .7 * Math.PI) * .22 - v / .7 * .12 : Math.sin((v - .7) / .3 * Math.PI / 2) * .12, z: .2 + Math.sin(t * .8) * .25 } }; },
  use: { spots: [{ x: -1.2, z: 0, rot: Math.PI / 2, anim: 'tennis', every: 1.5, at: 0 }, { x: 1.2, z: 0, rot: -Math.PI / 2, anim: 'tennis', every: 1.5, at: .75 }], seconds: 10, icon: '🏓', say: ['Моя подача!', 'Аут!'] },
};
