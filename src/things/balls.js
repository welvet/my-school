import { soccer } from './lib/soccer.js';
// A basket of balls and one loose ball. Two children kick it to each other.
export default {
  name: 'Мячи', cost: 40,
  place: 'yard', size: [3, 2],
  model: k => {
    const { C } = k, q = { own: 1, seg: 7 }, z = -.62;
    return [
      k.box(.94, .1, .62, 0, .1, z, C.blue, { r: .045, R: .16, n: 1 }), [-1, 1].map(s => k.box(.98, .2, .1, 0, .24, z + s * .28, C.blue, { r: .045, n: 1 })), [-1, 1].map(s => k.box(.1, .2, .62, s * .45, .24, z, C.blue, { r: .045, n: 1 })), [-1, 1].map(a => [-1, 1].map(b => k.ball(.065, a * .36, .06, z + b * .2, C.dark, { seg: 7 }))), k.bar([-.47, .33, z], [-.56, .66, z], .04, C.metal, q), k.bar([-.56, .66, z - .16], [-.56, .66, z + .16], .045, C.red, q), k.box(.36, .13, .03, 0, .245, z + .335, C.white, { r: .01, R: .05, n: 1, nR: 1 }), k.text('BOLL', 0, .245, z + .352, .016, C.dark),
      [[-.27, .3, -.1, C.red], [.0, .3, -.12, C.flagYellow], [.27, .3, -.1, C.green], [-.24, .32, .13, C.orange], [.05, .34, .12, C.teal], [.29, .3, .12, C.red], [-.08, .5, 0, C.white], [.2, .49, -.02, C.orange]].map(([x, y, a, c], i) => [k.ball(.15, x, y, z + a, c, { seg: 9 }), i % 3 === 0 ? k.ring(.147, .014, x, y, z + a, C.white, { rx: 1 + i * .3, ry: i, seg: 5, n: 12 }) : []]),
    ];
  },
  parts: k => ({ ball: { at: [0, .16, .35], model: soccer(k, .16) } }),
  // there and back again in 2 seconds, low bounces
  move: (t, busy) => { if (!busy) return { ball: {} }; const u = t % 2, a = u < 1 ? u : 2 - u; return { ball: { x: -.85 + a * 1.7, y: Math.abs(Math.sin(u * Math.PI)) * .32, rz: -a * 9 } }; },
  use: { spots: [{ x: -1.15, z: .35, rot: Math.PI / 2, anim: 'kick', every: 2, at: 0 }, { x: 1.15, z: .35, rot: -Math.PI / 2, anim: 'kick', every: 2, at: 1 }], seconds: 8, icon: '⚽', say: ['Лови!', 'Мне!'] },
};
