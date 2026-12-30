import { soccer } from './lib/soccer.js';
// A football goal with a keeper who jumps the wrong way.
export default {
  name: 'Ворота', cost: 60,
  place: 'yard', size: [3, 2],
  model: k => {
    const { C } = k, w = 1.25, h = 1.05, z0 = -.45, z1 = -.9, q = { own: 1, seg: 10 }, n = { own: 1, seg: 4 };
    return [
      [-1, 1].map(s => [k.bar([s * w, .04, z0], [s * w, h, z0], .075, C.white, q), k.pillow(.22, .13, .22, s * w, .05, z0, C.red, { p: 2.4, sx: 8, sy: 4 }), k.bar([s * w, h, z0], [s * w, .06, z1], .045, C.metal, { own: 1, seg: 7 }), k.bar([s * w, .06, z0], [s * w, .06, z1], .045, C.metal, { own: 1, seg: 7 })]), k.bar([-w, h, z0], [w, h, z0], .075, C.white, q), k.bar([-w, .06, z1], [w, .06, z1], .045, C.metal, { own: 1, seg: 7 }),
      Array.from({ length: 9 }, (_, i) => { const x = -w + (i + 1) * w * 2 / 10; return k.bar([x, h, z0], [x, .06, z1], .013, C.line, n); }), [.25, .5, .75].map(f => k.bar([-w, h - f * h, z0 + (z1 - z0) * f], [w, h - f * h, z0 + (z1 - z0) * f], .013, C.line, n)), [-1, 1].map(s => [.33, .66].map(f => k.bar([s * w, h * f, z0], [s * w, h * f, z0 + (z1 - z0) * (1 - f)], .013, C.line, n))),
      k.slab(2.6, .01, .09, 0, .007, z0, C.white), k.slab(2.9, .01, .09, 0, .007, .55, C.white), [-1, 1].map(s => k.slab(.09, .01, 1, s * 1.41, .007, .05, C.white)),
      // the gloves of the last keeper
      [-1, 1].map(s => k.at(1 + s * .13, .05, -.18 + s * .04, s * .35, () => { k.pillow(.17, .09, .19, 0, 0, 0, C.orange, { p: 2.6, sx: 8, sy: 4 }); k.pillow(.07, .07, .1, -s * .1, 0, .03, C.orange, { p: 2.2, sx: 6, sy: 4 }); k.box(.15, .08, .06, 0, 0, .11, C.blue, { r: .025, n: 1, nR: 1 }); })),
    ];
  },
  parts: k => ({ ball: { at: [0, .16, .75], model: soccer(k, .16) } }),
  // 3 seconds: a shot into a corner on second 0, it lies in the net, then rolls back
  move: (t, busy) => { if (!busy) return { ball: {} }; const u = t % 3, side = Math.floor(t / 3) % 2 ? 1 : -1, f = Math.min(1, u / .45), back = Math.max(0, Math.min(1, (u - 1.5) / 1.1)), go = f - back; return { ball: { x: side * .85 * go, z: -1.42 * go, y: u < .45 ? f * .5 : Math.max(0, .5 - (u - .45) * 1.6), rx: -go * 12 } }; },
  use: { spots: [{ x: 0, z: 1.05, rot: Math.PI, anim: 'kick', every: 3, at: 0 }, { x: .1, z: -.3, rot: 0, anim: 'jump' }], seconds: 9, icon: '🥅', say: ['Го-о-ол!', 'Мимо!'] },
};
