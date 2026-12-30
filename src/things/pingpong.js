// Table tennis. The ball never gets tired.
export default {
  name: 'Теннисный стол', cost: 80,
  place: 'floor', size: [2, 1], solid: true,
  model: k => {
    const { C } = k;
    return [
      k.pad(1.88, .12, 1.04, 0, .47, 0, C.teal, { R: .17, r: .05 }), [-1, 1].map(s => [k.slab(1.62, .008, .035, 0, .533, s * .44, C.white), k.slab(.035, .008, .91, s * .82, .533, 0, C.white)]), k.slab(1.62, .008, .02, 0, .533, 0, C.white),
      k.box(.05, .15, .96, 0, .6, 0, C.white, { r: .02, n: 1, nR: 1 }), [-1, 1].map(s => [k.bar([0, .5, s * .5], [0, .7, s * .5], .045, C.red, { own: 1, seg: 8 })]), k.bar([0, .69, -.5], [0, .69, .5], .03, C.red, { own: 1, seg: 7 }),
      [-1, 1].map(a => [-1, 1].map(b => k.leg(a * .68, b * .36, a * .58, .44, b * .28, .065, C.metalDark, C.red))),
      // one bat was left on the table
      k.cyl(.14, .14, .045, -.42, .56, .2, C.red, { seg: 16, r: .018 }), k.bar([-.31, .56, .26], [-.19, .56, .33], .035, C.wood, { own: 1, seg: 7 }),
    ];
  },
  parts: k => ({ ball: { at: [.5, .575, -.2], model: [k.ball(.055, 0, 0, 0, k.C.orange, { seg: 10 })] } }),
  move: (t, busy) => { if (!busy) return { ball: {} }; const u = t / 1.5 % 1 * 2, a = u < 1 ? u : 2 - u, v = u % 1; return { ball: { x: -.5 - .95 + a * 1.9, y: v < .7 ? .12 + Math.sin(v / .7 * Math.PI) * .22 - v / .7 * .12 : Math.sin((v - .7) / .3 * Math.PI / 2) * .12, z: .2 + Math.sin(t * .8) * .25 } }; },
  use: { spots: [{ x: -1.2, z: 0, rot: Math.PI / 2, anim: 'tennis', every: 1.5, at: 0 }, { x: 1.2, z: 0, rot: -Math.PI / 2, anim: 'tennis', every: 1.5, at: .75 }], seconds: 10, icon: '🏓', say: ['Моя подача!', 'Аут!'] },
};
