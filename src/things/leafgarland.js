import { face } from './lib/face.js'; import { swag } from './lib/bits.js';
// Autumn leaves on a string, and an acorn that always wanted to swing.
const L = [[0, .5, .02], [.13, .3, .015], [.3, .34, .02], [.22, .14, .015], [.36, .02, .02], [.13, -.1, .02], [.05, -.14, .01], [-.05, -.14, .01], [-.13, -.1, .02], [-.36, .02, .02], [-.22, .14, .015], [-.3, .34, .02], [-.13, .3, .015]];
export default {
  name: 'Гирлянда листьев', cost: 25,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, col = [C.red, C.flagYellow, C.red, C.leafLight];
    return [swag.rope(k, C.woodDark, C.orange), [-.78, -.2, .2, .78].map((x, i) => k.cookie(L.map(([a, b, r]) => [a * .74, -b * .74, r * .7]), .05, x, swag.at(x) - .05, .13, col[i % 4], { r: .015, n: 1, nR: 1, rz: (i % 2 ? .25 : -.25) })), [-.62, -.33, .33, .62].map(x => k.pillow(.11, .11, .11, x, swag.at(x) - .01, .12, C.red, { p: 2, sx: 7, sy: 4 }))];
  },
  parts: k => {
    const { C } = k, leaf = c => [k.cookie(L.map(([a, b, r]) => [a * .8, -b * .8, r * .8]), .06, 0, -.08, 0, c, { r: .02, n: 1, nR: 1 }), k.bar([0, 0, 0], [0, -.1, 0], .016, C.woodDark, { own: 1, seg: 5, open: 1 })];
    return { a: { at: [-.475, 1.13, .14], model: leaf(C.orange) }, nut: { at: [.475, 1.13, .14], model: [k.bar([0, 0, 0], [0, -.12, 0], .018, C.woodDark, { own: 1, seg: 5, open: 1 }), k.pillow(.27, .3, .22, 0, -.29, 0, C.wood, { p: 2.2, sx: 10, sy: 6 }), k.pillow(.31, .15, .26, 0, -.16, 0, C.woodDark, { p: 2.5, sx: 10, sy: 4 }), face(k, 0, -.28, .1, .24, { nose: false, rx: -.3 })] } };
  },
  move: (t, busy) => ({ a: { rz: Math.sin(t * 1.3) * .14, ry: Math.sin(t * .9) * .3 }, nut: { rz: Math.sin(t * (busy ? 4 : 1.7)) * (busy ? .55 : .2) } }),
  use: { spots: [{ x: -.45, z: .7, rot: Math.PI, anim: 'raise' }, { x: .5, z: .7, rot: Math.PI, anim: 'sway' }], seconds: 4, icon: '🍁', say: ['Жёлудь качается!', 'Я нашёл красный!'] },
};
