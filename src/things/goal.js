// A football goal with a keeper who jumps the wrong way.
export default {
  name: 'Ворота', cost: 60,
  place: 'yard', size: [3, 2],
  model: k => {
    const { C } = k, w = 1.25, h = 1.05, z0 = -.45, z1 = -.92, N = '#e9eff2', o = { square: true };
    return [
      [-1, 1].map(s => [k.bar([s * w, 0, z0], [s * w, h, z0], .04, '#fff'), k.bar([s * w, h, z0], [s * w, .03, z1], .022, C.metal), k.bar([s * w, .03, z0], [s * w, .03, z1], .022, C.metal)]), k.bar([-w - .04, h, z0], [w + .04, h, z0], .04, '#fff'), k.bar([-w, .03, z1], [w, .03, z1], .022, C.metal),
      Array.from({ length: 11 }, (_, i) => { const x = -w + (i + 1) * w * 2 / 12; return k.bar([x, h, z0], [x, .03, z1], .007, N, o); }), [.2, .4, .6, .8].map(f => k.bar([-w, h - f * h, z0 + (z1 - z0) * f], [w, h - f * h, z0 + (z1 - z0) * f], .007, N, o)), [-1, 1].map(s => [.33, .66].map(f => k.bar([s * w, h * f, z0], [s * w, h * f, z0 + (z1 - z0) * (1 - f)], .007, N, o))),
      k.slab(2.6, .008, .05, 0, .006, z0, '#fff'), k.slab(2.9, .008, .05, 0, .006, .55, '#fff'), [-1, 1].map(s => k.slab(.05, .008, 1, s * 1.42, .006, .05, '#fff')),
      // the gloves of the last keeper
      [-1, 1].map(s => k.box(.09, .05, .12, 1 + s * .08, .03, -.2 + s * .03, C.orange, { r: .02, ry: s * .4 })),
    ];
  },
  parts: k => ({ ball: { at: [0, .13, .75], model: [k.ball(.13, 0, 0, 0, '#ffffff', { seg: 11 }), [[0, 1, 0], [.9, -.2, .3], [-.9, -.2, .3], [0, -.2, 1], [.4, -.3, -.9], [-.4, -.4, -.8]].map(([x, y, z]) => k.ball(.05, x * .092, y * .092, z * .092, k.C.dark, { rough: 1 }))] } }),
  // 3 seconds: a shot into a corner on second 0, it lies in the net, then rolls back
  move: (t, busy) => { if (!busy) return { ball: {} }; const u = t % 3, side = Math.floor(t / 3) % 2 ? 1 : -1, f = Math.min(1, u / .45), back = Math.max(0, Math.min(1, (u - 1.5) / 1.1)), go = f - back; return { ball: { x: side * .85 * go, z: -1.42 * go, y: u < .45 ? f * .5 : Math.max(0, .5 - (u - .45) * 1.6), rx: -go * 12 } }; },
  use: { spots: [{ x: 0, z: 1.05, rot: Math.PI, anim: 'kick', every: 3, at: 0 }, { x: .1, z: -.3, rot: 0, anim: 'jump' }], seconds: 9, icon: '🥅', say: ['Го-о-ол!', 'Мимо!'] },
};
