// A basket of balls and one loose ball. Two children kick it to each other.
export default {
  name: 'Мячи', cost: 40,
  place: 'yard', size: [3, 2],
  model: k => {
    const { C } = k, R = k.random(6);
    return [
      [-1, 1].map(a => [-1, 1].map(b => k.bar([a * .3, 0, -.7 + b * .2], [a * .34, .5, -.7 + b * .23], .02, C.metalDark))), [.12, .3, .48].map(y => [[-1, 1].map(s => k.bar([-.33, y, -.7 + s * .22], [.33, y, -.7 + s * .22], .014, C.metal)), [-1, 1].map(s => k.bar([s * .33, y, -.92], [s * .33, y, -.48], .014, C.metal))]),
      [C.red, '#ffffff', C.flagYellow, C.blue, C.orange, C.green, '#ffffff'].map((c, i) => k.ball(.13, -.2 + (i % 3) * .2, .16 + Math.floor(i / 3) * .2, -.7 + (R() - .5) * .14, c, { seg: 9 })),
    ];
  },
  parts: k => ({ ball: { at: [0, .13, .35], model: [k.ball(.13, 0, 0, 0, '#ffffff', { seg: 12 }), [[0, 1, 0], [.9, -.2, .3], [-.9, -.2, .3], [0, -.2, 1], [.4, -.3, -.9], [-.4, -.4, -.8]].map(([x, y, z]) => k.ball(.05, x * .092, y * .092, z * .092, k.C.dark, { rough: 1 }))] } }),
  // there and back again in 2 seconds, low bounces
  move: (t, busy) => { if (!busy) return { ball: {} }; const u = t % 2, a = u < 1 ? u : 2 - u; return { ball: { x: -.85 + a * 1.7, y: Math.abs(Math.sin(u * Math.PI)) * .32, rz: -a * 9 } }; },
  use: { spots: [{ x: -1.15, z: .35, rot: Math.PI / 2, anim: 'kick', every: 2, at: 0 }, { x: 1.15, z: .35, rot: -Math.PI / 2, anim: 'kick', every: 2, at: 1 }], seconds: 8, icon: '⚽', say: ['Лови!', 'Мне!'] },
};
