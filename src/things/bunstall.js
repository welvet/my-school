import { face } from './lib/face.js'; import { bun } from './lib/bits.js';
// Fresh buns. The gull pays nothing.
export default {
  name: 'Прилавок булочек', cost: 50,
  place: 'yard', size: [2, 1], solid: true,
  model: k => {
    const { C } = k, n = { n: 1, nR: 2 };
    return [
      k.box(1.8, .5, .56, 0, .27, .1, C.red, { r: .05, R: .1, n: 1 }), k.pad(1.98, .1, .8, 0, .56, .1, C.woodLight, { R: .14, nR: 3 }), k.at(0, .27, .45, 0, () => { k.box(1.1, .36, .05, 0, 0, 0, C.cream, { r: .015, R: .1, ...n }); k.text('FIKA', 0, 0, .025, .044, C.woodDark); }, -.45),
      // posts at the back and a striped awning, short enough to show the buns
      [-1, 1].map(s => k.bar([s * .86, .05, -.36], [s * .86, 1.5, -.36], .055, C.wood, { own: 1, seg: 7 })),
      Array.from({ length: 6 }, (_, i) => [k.box(.325, .07, .56, -.8 + i * .32, 1.5, -.2, i % 2 ? C.white : C.red, { r: .025, rx: .5, n: 1, nR: 1 }), k.disc(.16, -.8 + i * .32, 1.36, .055, i % 2 ? C.white : C.red, { seg: 16 })]),
      // a heap of buns, a blue plate, a jar of milk
      k.cyl(.3, .24, .05, -.55, .635, .16, C.blue, { seg: 16, r: .02 }), bun(k, -.7, .71, .2, .27, { sugar: 2 }), bun(k, -.4, .71, .22, .27, { ry: 1, sugar: 2 }), bun(k, -.55, .71, -.02, .27, { ry: 2, sugar: 2 }), bun(k, -.55, .85, .13, .28, { ry: 3, sugar: 3 }),
      bun(k, .14, .7, .24, .32, { ry: .5 }), k.pillow(.2, .28, .2, .8, .74, .22, C.white, { p: 3.4, sx: 9, sy: 5 }), k.pillow(.15, .07, .15, .8, .9, .22, C.blue, { p: 3, sx: 8, sy: 3 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.2, sx: 9, sy: 6 };
    return { gull: { at: [.5, .62, -.06], model: [[-1, 1].map(s => k.bar([s * .05, 0, 0], [s * .05, .1, 0], .022, C.orange, { own: 1, seg: 5, open: 1 })), k.pillow(.26, .24, .36, 0, .2, 0, C.white, o), k.pillow(.24, .23, .23, 0, .42, .1, C.white, o), [-1, 1].map(s => k.pillow(.07, .17, .32, s * .14, .22, -.04, C.metal, { ...o, sx: 6, sy: 4, rx: .25 })), face(k, 0, .45, .2, .24, { nose: false, mouth: false, cheeks: false })] },
      beak: { on: 'gull', at: [0, .4, .2], model: [k.bar([0, 0, 0], [0, -.02, .13], .042, C.orange, { own: 1, t2: .018, seg: 6 })] },
      loot: { on: 'gull', at: [0, .37, .36], model: [bun(k, 0, 0, 0, .2, { rx: 1.1, sugar: 2 })] } };
  },
  // alone: the gull picks up a bun, swallows it and looks as if nothing happened. busy: it hops away to the edge
  move: (t, busy) => { const u = t % 6, peck = u < 1 ? Math.sin(u * Math.PI) : 0; return busy ? { gull: { y: Math.abs(Math.sin(t * 7)) * .1, rz: Math.sin(t * 7) * .12, ry: -.4 }, beak: { rx: Math.max(0, Math.sin(t * 9)) * .35 }, loot: { s: 1 } } : { gull: { rx: peck * .7, ry: u < 1.2 ? -.7 : Math.sin(t * 1.3) * .7 }, beak: {}, loot: { s: u > .6 && u < 4.2 ? 1 : 0 } }; },
  use: { spots: [{ x: -.55, z: .95, rot: Math.PI, anim: 'eat' }, { x: .1, z: .95, rot: Math.PI, anim: 'raise' }, { x: .7, z: .95, rot: Math.PI, anim: 'point' }], seconds: 7, icon: '🥮', say: ['Мне две!', 'Чайка, отдай!', 'Тёплая!'] },
};
