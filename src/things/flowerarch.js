import { face } from './lib/face.js'; import { flower, tube } from './lib/bits.js';
// Everybody who walks through gets a little prettier, says the bee.
const P = t => [-1.28 * Math.cos(t), t <= 0 || t >= Math.PI ? .1 : .95 + Math.sin(t) * 1.25, 0], L = Array.from({ length: 13 }, (_, i) => P(i / 12 * Math.PI));
export default {
  name: 'Цветочная арка', cost: 50,
  place: 'yard', size: [3, 1],
  model: k => {
    const { C } = k, F = [C.white, C.red, C.flagYellow, C.blue, C.white, C.orange], path = [[-1.28, .05, 0], [-1.28, .55, 0], ...L.slice(0).map(([x, y], i) => [x, i === 0 || i === 12 ? .98 : y, 0]), [1.28, .55, 0], [1.28, .05, 0]], rnd = k.random(5);
    return [
      tube(k, L.slice(1, -1), .14, C.leaf, 7), [-1, 1].map(s => k.bar([s * 1.28, .05, 0], [-L[1][0] * s, L[1][1] + .02, 0], .14, C.leaf, { own: 1, seg: 8 })), [-1, 1].map(s => [k.pillow(.52, .34, .7, s * 1.28, .1, 0, C.leaf, { p: 2.4, sx: 9, sy: 4 }), k.pillow(.34, .28, .4, s * 1.12, .12, .2, C.leafLight, { p: 2.3, sx: 8, sy: 4 }), flower(k, s * 1.2, .3, .32, .3, s < 0 ? C.red : C.flagYellow, { rx: -.7, heart: C.white })]),
      // flowers all along, big ones and small ones, and leaves between
      path.slice(1, -1).map(([x, y], i) => { if (i === 1 || i === 13) return []; const up = Math.max(0, (y - .9) / 1.4); return flower(k, x * (1 + .03 * up), y + .07 * up, .12, i % 2 ? .28 : .4, F[i % 6], { rx: -.55 * up - .1, heart: F[i % 6] === C.flagYellow ? C.orange : C.flagYellow }); }),
      path.slice(1, -2).map(([x, y], i) => { if (i % 4 !== 2) return []; const [a, b] = path[i + 2], m = (x + a) / 2, n = (y + b) / 2; return k.pillow(.2, .12, .09, m * 1.07, n * 1.03, .09 - rnd() * .05, C.leafLight, { p: 2, sx: 6, sy: 2, rz: i }); }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.1, sx: 8, sy: 5 }, bee = at => ({ at, model: [k.pillow(.2, .18, .28, 0, 0, 0, C.flagYellow, o), k.ring(.09, .025, 0, 0, -.03, C.dark, { seg: 5, n: 7 }), k.pillow(.2, .18, .16, 0, .02, .13, C.flagYellow, { ...o, sx: 7, sy: 4 }), [-1, 1].map(s => k.pillow(.2, .03, .13, s * .12, .12, -.02, C.glass, { p: 2, sx: 6, sy: 3, rz: s * .5 })), face(k, 0, .045, .2, .17, { nose: false, cheeks: false })] });
    return { b1: bee([-.5, 1.75, .25]), b2: bee([.55, 1.6, .2]) };
  },
  move: (t, busy) => { const v = busy ? 2 : 1; return { b1: { x: Math.sin(t * v) * .35, y: Math.sin(t * v * 2.3) * .12, z: Math.cos(t * v) * .15, ry: Math.cos(t * v) * 1.2, rz: Math.sin(t * 22) * .08 }, b2: { x: Math.sin(t * v * .8 + 2) * .3, y: Math.sin(t * v * 1.9) * .14, z: Math.cos(t * v * .8 + 2) * .15, ry: Math.cos(t * v * .8 + 2) * 1.2, rz: Math.sin(t * 22) * .08 } }; },
  use: { spots: [{ x: -.45, z: .9, rot: 2.9, anim: 'point' }, { x: .45, z: .9, rot: -2.9, anim: 'cheer' }, { x: 0, z: .1, rot: 0, anim: 'bow' }], seconds: 5, icon: '🌸', say: ['Пчела, привет!', 'Проходите, король!'] },
};
