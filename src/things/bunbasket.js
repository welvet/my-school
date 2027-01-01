import { face } from './lib/face.js'; import { bun, tube } from './lib/bits.js';
// Nine buns for nine friends. The top one would rather stay.
export default {
  name: 'Корзина булочек', cost: 30,
  place: 'floor', size: [1, 1], solid: true,
  model: k => {
    const { C } = k;
    return [
      k.cyl(.42, .32, .34, 0, .18, 0, C.woodLight, { seg: 18, r: .05 }), [.1, .2, .3].map((y, j) => Array.from({ length: 11 }, (_, i) => { const a = (i + j % 2 * .5) * .5712, r = .325 + y * .27; return k.box(.13, .07, .05, Math.sin(a) * r, y, Math.cos(a) * r, C.wood, { r: 0, ry: a }); })), k.ring(.41, .05, 0, .36, 0, C.wood, { rx: 1.5708, seg: 7, n: 22 }),
      // a red checked cloth looks out on two sides
      [[.2, .42], [3.5, .42], [1.9, .42]].map(([a, r]) => k.at(Math.sin(a) * r, .33, Math.cos(a) * r, a, () => { k.cookie([[-.17, .09, .03], [.17, .09, .03], [0, -.2, .05]], .045, 0, 0, .05, C.red, { r: 0, n: 1, nR: 2, rx: .12 }); k.pillow(.09, .09, .03, 0, .0, .1, C.white, { p: 2, sx: 6, sy: 2 }); })),
      tube(k, Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [-Math.cos(a) * .41, .36 + Math.sin(a) * .56, -.12 - Math.sin(a) * .08]; }), .045, C.wood, 7),
      [[-.2, .18], [.2, .17], [.01, .25], [-.22, -.13], [.22, -.15]].map(([x, z], i) => bun(k, x, .41, z, .29, { ry: i, rx: z > 0 ? .25 : -.1, sugar: 3 })),
    ];
  },
  parts: k => { const { C } = k; return { top: { at: [0, .5, .02], model: [bun(k, 0, .08, -.02, .38, { sugar: 5 }), face(k, 0, .09, .15, .3, { nose: false }), [-1, 1].map(s => k.bar([s * .17, .06, .02], [s * .25, .12, .07], .032, C.wood, { own: 1, seg: 6 }))] } }; },
  move: (t, busy) => ({ top: busy ? { y: Math.abs(Math.sin(t * 6)) * .16, rz: Math.sin(t * 6) * .2, ry: Math.sin(t * 2) * .5 } : { rz: Math.sin(t * 1.6) * .07, ry: Math.sin(t * .7) * .4, y: Math.abs(Math.sin(t * 1.6)) * .015 } }),
  use: { spots: [{ x: -.3, z: .85, rot: 2.8, anim: 'eat' }, { x: .35, z: .85, rot: -2.75, anim: 'eat' }, { x: .88, z: 0, rot: -1.57, anim: 'raise' }], seconds: 6, icon: '🧺', say: ['Ещё тёплая!', 'Эта смотрит!'] },
};
