import { face } from './lib/face.js'; import { egg } from './lib/bits.js';
// Påskris: birch twigs with feathers. A hen came to ask for hers back.
const TW = [[-.42, 1.28, -.1], [-.2, 1.5, .06], [.05, 1.42, -.16], [.26, 1.54, .04], [.44, 1.22, .08], [-.02, 1.2, .24]];
export default {
  name: 'Пасхальные ветки', cost: 30,
  place: 'floor', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, col = [C.red, C.flagYellow, C.green, C.orange, C.blue], feather = (x, y, z, c, a) => [k.pillow(.17, .32, .1, x, y + .08, z, c, { p: 2, sx: 6, sy: 4, rz: a }), k.pillow(.15, .22, .13, x + Math.sin(-a) * -.05, y + .03, z + .04, c, { p: 2, sx: 6, sy: 3, rz: a * 1.6 + .5 })];
    return [
      k.lathe([[.0, 0], [.26, .01], [.33, .16], [.31, .34], [.2, .46], [.24, .54], [.17, .5]], -.08, 0, -.08, C.white, { seg: 16 }), k.disc(.21, -.08, .5, -.08, C.leaf, { rx: -1.5708, seg: 14 }), k.ring(.325, .03, -.08, .2, -.08, C.blue, { rx: 1.5708, seg: 6, n: 16 }), Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566; return k.pillow(.09, .09, .05, -.08 + Math.sin(a) * .31, .32, -.08 + Math.cos(a) * .31, C.red, { p: 2, sx: 6, sy: 3, ry: a }); }),
      TW.map(([x, y, z], i) => { const m = [-.08 + (x + .08) * .5, .5 + (y - .5) * .5, -.08 + (z + .08) * .45]; return [k.bar([-.08, .48, -.08], m, .036, C.woodDark, { own: 1, t2: .03, seg: 5, open: 1 }), k.bar(m, [x, y, z], .03, C.woodDark, { own: 1, t2: .016, seg: 5 }), feather(x, y, z, col[i % 5], -x * 1.1), feather(m[0] + (i % 2 ? .07 : -.07), m[1] + .12, m[2] + .05, col[(i + 2) % 5], i % 2 ? -.7 : .7)]; }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 9, sy: 6 }, e = (a, b) => [k.bar([0, 0, 0], [0, -.12, 0], .012, C.white, { own: 1, seg: 4, open: 1 }), egg(k, 0, -.32, 0, .085, .21, [[a, 0, .4], [b, .4, .62], [a, .62, 1]], { seg: 8, n: 2 })];
    return {
      e1: { at: [-.34, 1.16, .0], model: e(C.red, C.white) }, e2: { at: [.35, 1.14, .1], model: e(C.blue, C.flagYellow) },
      hen: { at: [.28, 0, .27], model: [k.pillow(.34, .3, .38, 0, .18, 0, C.white, o), k.pillow(.14, .22, .12, 0, .28, -.2, C.white, { ...o, sx: 7, sy: 4, rx: -.5 }), k.pillow(.24, .26, .22, 0, .38, .09, C.white, { ...o, sx: 8, sy: 5 }), [-.05, 0, .05].map(z => k.ball(.04, 0, .515, .09 + z, C.red, { seg: 6 })), k.bar([0, .38, .18], [0, .365, .26], .035, C.orange, { own: 1, t2: .012, seg: 6 }), k.ball(.03, 0, .31, .2, C.red, { seg: 6 }), face(k, 0, .42, .18, .22, { nose: false, mouth: false, cheeks: false })] },
    };
  },
  move: (t, busy) => ({ e1: { rz: Math.sin(t * 1.8) * (busy ? .4 : .14) }, e2: { rz: Math.sin(t * 2.1 + 1) * (busy ? .4 : .14) }, hen: busy ? { y: Math.abs(Math.sin(t * 7)) * .12, rz: Math.sin(t * 7) * .12 } : { rx: t % 4 < 1.2 ? Math.abs(Math.sin(t % 4 * 5.2)) * .45 : -.05, ry: t % 4 < 1.2 ? 0 : Math.sin(t * 1.1) * .7 } }),
  use: { spots: [{ x: -.35, z: .88, rot: 2.8, anim: 'raise' }, { x: .88, z: -.15, rot: -1.57, anim: 'point' }], seconds: 6, icon: '🪶', say: ['Моё перо красное!', 'Курица, не ешь!'] },
};
