import { face } from './lib/face.js'; import { flower } from './lib/bits.js';
// The frog everybody sings about at Midsummer. No ears, no tail, and a very long tongue.
export default {
  name: 'Большая лягушка', cost: 40,
  place: 'yard', size: [2, 2], solid: true,
  model: k => {
    const { C } = k, o = { p: 2.5, sx: 10, sy: 6 }, toe = (x, z, s, a) => k.at(x, .07, z, a, () => { for (const q of [-1, 0, 1]) k.pillow(.16 * s, .12, .34 * s, q * .12 * s, 0, .12 * s, C.leafLight, { p: 2.2, sx: 6, sy: 3, ry: q * .45 }); });
    return [
      k.pad(1.98, .08, 1.94, 0, .04, 0, C.leaf, { R: .8, r: .03, n: 1, nR: 5 }), k.pillow(1.28, .74, 1.2, 0, .46, -.16, C.green, { ...o, sx: 13, sy: 7 }),
      [-1, 1].map(s => [k.pillow(.46, .5, .8, s * .62, .33, -.18, C.green, { ...o, ry: -s * .25 }), toe(s * .68, .28, 1.05, s * .45), k.bar([s * .42, .5, .32], [s * .44, .12, .5], .11, C.green, { own: 1, seg: 8 }), toe(s * .42, .52, .8, s * .2)]),
      k.pillow(.86, .44, .3, 0, .36, .36, C.leafLight, { ...o, sx: 12 }), [[-.3, .76, -.5, .2], [.25, .79, -.42, .24], [.0, .76, -.62, .17], [-.5, .63, -.2, .16]].map(([x, y, z, r]) => k.pillow(r, .08, r, x, y, z, C.leaf, { p: 2, sx: 8, sy: 3, rx: -.25 })),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.4, sx: 12, sy: 7 }, eye = s => [k.pillow(.4, .42, .36, s * .3, .44, .08, C.green, { ...o, sx: 9, sy: 6 }), k.pillow(.27, .29, .12, s * .3, .47, .22, C.white, { p: 2, sx: 9, sy: 5, rx: -.45 }), k.pillow(.13, .2, .08, s * .29, .485, .275, C.dark, { p: 2, sx: 8, sy: 5, rx: -.45 }), k.disc(.028, s * .29 + .03, .55, .293, C.white, { seg: 6, rx: -.45 })];
    return {
      head: { at: [0, .72, .18], model: [k.pillow(1.16, .6, .92, 0, .16, 0, C.green, { ...o, sx: 13, sy: 7 }), eye(1), eye(-1), k.ring(.34, .03, 0, .17, .42, C.dark, { arc: 2.5, rz: Math.PI + .32, rx: -.2, seg: 6, n: 11, s: [1.05, .55, 1] }), [-1, 1].map(s => k.pillow(.17, .11, .07, s * .43, .2, .385, C.red, { p: 2, sx: 7, sy: 4, ry: s * .5 })), [-1, 1].map(s => k.ball(.02, s * .06, .26, .455, C.dark, { seg: 5 })),
        // a midsummer wreath
        k.ring(.27, .055, 0, .47, -.12, C.leaf, { rx: 1.75, seg: 6, n: 10 }), [C.white, C.flagYellow, C.red, C.white, C.blue].map((c, i) => { const a = i * 1.2566; return flower(k, Math.sin(a) * .28, .52 - Math.cos(a) * .05, -.12 + Math.cos(a) * .27, .22, c, { rx: -1, heart: c === C.flagYellow ? C.orange : C.flagYellow}); })] },
      tongue: { on: 'head', at: [0, .0, .46], model: [k.bar([0, 0, 0], [0, .05, .3], .06, C.red, { own: 1, seg: 7 }), k.pillow(.18, .13, .17, 0, .08, .36, C.red, { p: 2.1, sx: 7, sy: 4 })] },
      fly: { at: [.5, 1.35, .72], model: [k.pillow(.11, .1, .14, 0, 0, 0, C.dark, { p: 2, sx: 7, sy: 4 }), [-1, 1].map(s => [k.pillow(.14, .03, .09, s * .08, .06, -.02, C.glass, { p: 2, sx: 6, sy: 3, rz: s * .4 }), k.ball(.03, s * .035, .03, .065, C.white, { seg: 5 })])] },
    };
  },
  // it looks after the fly, puts out its tongue, and misses. Every time.
  move: (t, busy) => { const u = t % 4, l = u > 3 && u < 3.5 ? Math.sin((u - 3) * 6.2832) : 0, a = t * 1.6; return { head: busy ? { y: Math.abs(Math.sin(t * 4)) * .09, rz: Math.sin(t * 4) * .07 } : { ry: Math.sin(a) * .16, y: Math.sin(t * 2) * .015 }, tongue: { s: l > .05 || busy && Math.sin(t * 4) > .6 ? .5 + .5 * Math.max(l, busy ? 1 : 0) : 0, z: 0 }, fly: { x: -.5 + Math.sin(a) * .55, y: Math.sin(t * 5) * .08 + l * .25, z: Math.cos(a) * .12, ry: Math.cos(a) * 1.4, rz: Math.sin(t * 25) * .2 } }; },
  use: { spots: [{ x: -.7, z: 1.4, rot: 2.7, anim: 'jump' }, { x: .1, z: 1.5, rot: Math.PI, anim: 'jump' }, { x: .8, z: 1.35, rot: -2.6, anim: 'jump' }, { x: -1.4, z: .2, rot: 1.57, anim: 'cheer' }], seconds: 8, icon: '🐸', say: ['Ква-ква-ква!', 'Опять мимо!', 'Прыгай, как она!'] },
};
