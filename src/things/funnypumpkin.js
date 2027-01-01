import { face } from './lib/face.js'; import { tube } from './lib/bits.js';
// A pumpkin with one tooth. It laughs so much that its lid comes off, and then you see who tickles it.
export default {
  name: 'Смешная тыква', cost: 20,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, rib = Array.from({ length: 9 }, (_, i) => { const a = i * 6.2832 / 9; return k.pillow(.44, .74, .5, Math.sin(a) * .25, .41, Math.cos(a) * .25, i % 2 ? C.orange : C.orange, { p: 2.3, sx: 9, sy: 6, ry: a }); });
    return [
      rib, k.cyl(.17, .17, .02, 0, .745, 0, C.woodDark, { seg: 12 }),
      // crooked eyes, a mouth from ear to ear with one tooth and a tongue
      [[-.17, .56, .2, .27], [.17, .53, .16, .2]].map(([x, y, w, h], i) => [k.pillow(w, h, .1, x, y, .455, C.white, { p: 2, sx: 10, sy: 6, rx: -.25 }), k.pillow(w * .5, h * .55, .06, x + (i ? -.02 : .03), y - .01, .5, C.dark, { p: 2, sx: 8, sy: 5, rx: -.25 })]),
      k.cookie([[-.27, .07, .03], [0, .03, .1], [.27, .07, .03], [.16, -.12, .08], [-.16, -.12, .08]], .06, 0, .31, .475, C.dark, { r: .02, n: 1, nR: 2 }), k.box(.1, .09, .05, .06, .32, .51, C.white, { r: .02, n: 1, nR: 1 }), k.pillow(.17, .08, .06, -.05, .235, .505, C.red, { p: 2, sx: 8, sy: 4 }),
      [[-.38, .4, .9], [.4, .38, -.5]].map(([x, z, a]) => k.pillow(.3, .04, .17, x, .03, z, C.leaf, { p: 2, sx: 8, sy: 3, ry: a })), tube(k, [[.2, .78, -.1], [.33, .74, -.16], [.42, .62, -.14], [.46, .5, -.06], [.44, .42, .04], [.47, .36, .1]], .024, C.leaf, 5),
    ];
  },
  parts: k => {
    const { C } = k;
    return { lid: { at: [0, .76, -.1], model: [k.pillow(.44, .14, .44, 0, .03, .1, C.orange, { p: 2.4, sx: 12, sy: 4 }), k.bar([0, .06, .1], [.03, .2, .08], .07, C.leaf, { own: 1, t2: .05, seg: 7 }), k.bar([.03, .2, .08], [.13, .25, .08], .05, C.leaf, { own: 1, t2: .035, seg: 7 }), k.pillow(.26, .05, .15, -.15, .11, .14, C.leafLight, { p: 2, sx: 8, sy: 3, rz: .35 })] },
      worm: { at: [0, .62, .05], model: [[0, 1].map(i => k.pillow(.17, .15, .17, 0, i * .1, 0, i ? C.leafLight : C.leaf, { p: 2.2, sx: 8, sy: 4 })), k.pillow(.23, .2, .2, 0, .25, .01, C.leafLight, { p: 2.2, sx: 9, sy: 6 }), face(k, 0, .265, .1, .21, { nose: false })] } };
  },
  move: (t, busy) => { const u = busy ? .75 + Math.sin(t * 9) * .25 : Math.max(0, Math.min(1, Math.sin(t * .9) * 3 - 1.2)); return { lid: { rx: -u * .75, y: u * .16, z: -u * .06 }, worm: { y: -.24 + u * .34, ry: Math.sin(t * 2) * .6, rz: busy ? Math.sin(t * 9) * .2 : 0 } }; },
  use: { spots: [{ x: -.35, z: .95, rot: 2.8, anim: 'cheer' }, { x: .4, z: .95, rot: -2.75, anim: 'point' }], seconds: 5, icon: '🎃', say: ['Один зуб!', 'Ей щекотно!'] },
};
