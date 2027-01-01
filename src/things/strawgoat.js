import { face } from './lib/face.js'; import { tube } from './lib/bits.js';
// The julbock: straw, red ribbons, big horns. This one has found somebody's mitten and is not giving it back.
export default {
  name: 'Соломенный козёл', cost: 40,
  place: 'yard', size: [2, 1], solid: true,
  model: k => {
    const { C } = k, S = C.sand, b = (a, d, t, t2 = t) => k.bar(a, d, t, S, { own: 1, t2, seg: 8 }), band = (x, y, z, r, o) => k.ring(r, .034, x, y, z, C.red, { seg: 6, n: 8, ...o });
    return [
      k.pillow(2.0, .12, 1.02, 0, .015, 0, C.white, { p: 2.8, sx: 18, sy: 4 }),
      // legs like bundles, body of straw with three ribbons
      [[-.5, 1], [-.5, -1], [.34, 1], [.34, -1]].map(([x, s]) => [b([x - .04, .1, s * .24], [x, .62, s * .17], .105, .1), band(x - .025, .24, s * .225, .1, { rx: 1.5708 })]),
      k.cyl(.26, .26, 1.1, -.08, .78, 0, S, { rz: 1.5708, seg: 14, r: .14 }), [-.42, -.08, .26].map(x => k.ring(.258, .04, x, .78, 0, C.red, { ry: 1.5708, seg: 6, n: 13 })), Array.from({ length: 6 }, (_, i) => k.slab(.24, .02, .03, -.5 + (i % 5) * .2, 1.03 - Math.abs(i % 2) * .012, -.11 + (i * 7 % 10) * .024, C.wood, { ry: .1 })),
      b([-.6, .92, 0], [-.78, 1.16, 0], .09, .05), band(-.66, 1, 0, .085, { rz: .7, ry: 1.5708 }), b([.36, .86, 0], [.56, 1.16, 0], .17, .14), band(.5, 1.07, 0, .155, { rx: 1.5708, ry: 1.5708, rz: 0 }),
      // a bow on the chest
      [-1, 1].map(s => k.pillow(.14, .2, .24, .6, .98, s * .13, C.red, { p: 2.1, sx: 8, sy: 5, rx: s * .3 })), k.ball(.075, .64, .98, 0, C.red, { seg: 6 }),
    ];
  },
  parts: k => {
    const { C } = k, S = C.sand, horn = s => tube(k, Array.from({ length: 9 }, (_, i) => { const a = i * .44; return [-.05 - (1 - Math.cos(a)) * .2, .2 + Math.sin(a) * .34, s * (.09 + i * .022)]; }), .055, C.wood, 6);
    return {
      head: { at: [.62, 1.18, 0], model: [k.pillow(.32, .32, .32, .02, .1, 0, S, { p: 2.5, sx: 10, sy: 6 }), k.pillow(.34, .22, .24, .2, .02, 0, S, { p: 2.5, sx: 9, sy: 6 }), k.at(.13, .15, 0, .7, () => face(k, 0, 0, .1, .28, { nose: false, mouth: false })), horn(1), horn(-1), [-1, 1].map(s => k.pillow(.1, .09, .22, -.03, .14, s * .24, S, { p: 2, sx: 7, sy: 4, rx: s * .4 })), k.bar([.17, -.07, 0], [.14, -.27, 0], .07, C.wood, { own: 1, t2: .025, seg: 7 }), k.ring(.075, .03, .165, -.1, 0, C.red, { rx: 1.5708, seg: 6, n: 9 })] },
      mitten: { on: 'head', at: [.34, -.03, .02], model: [k.pillow(.16, .22, .1, .02, -.12, 0, C.blue, { p: 2.5, sx: 8, sy: 5 }), k.pillow(.08, .12, .08, .11, -.08, 0, C.blue, { p: 2.2, sx: 6, sy: 4, rz: -.6 }), k.box(.16, .07, .11, .02, -.005, 0, C.white, { r: .02, n: 1, nR: 1 })] },
    };
  },
  move: (t, busy) => ({ head: { rz: Math.sin(t * (busy ? 7 : 1.1)) * (busy ? .12 : .07), ry: busy ? Math.sin(t * 2) * .3 - .25 : Math.sin(t * .5) * .35 - .3 }, mitten: { rz: Math.sin(t * (busy ? 7 : 2.2) + 1) * (busy ? .7 : .25) } }),
  use: { spots: [{ x: 1.2, z: .55, rot: -2, anim: 'raise' }, { x: .3, z: .95, rot: Math.PI, anim: 'cheer' }, { x: -.5, z: .95, rot: Math.PI, anim: 'point' }], seconds: 7, icon: '🐐', say: ['Отдай варежку!', 'Он из соломы!', 'Ме-е-е!'] },
};
