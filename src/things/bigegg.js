import { face } from './lib/face.js'; import { egg, eggAt, flower } from './lib/bits.js';
// A painted egg, taller than the caretaker. Somebody inside is knocking.
const R = .74, H = 2.05, Y = .12;
export default {
  name: 'Большое яйцо', cost: 60,
  place: 'yard', size: [2, 2], solid: true,
  model: k => {
    const { C } = k, on = (t, a, out = 0) => [Math.sin(a) * (eggAt(t) * R + out), Y + t * H, Math.cos(a) * (eggAt(t) * R + out)];
    return [
      // a nest of twigs and grass
      Array.from({ length: 12 }, (_, i) => { const a = i * .5236; return k.bar([Math.sin(a) * .78, .1 + (i % 2) * .08, Math.cos(a) * .78], [Math.sin(a + .75) * .74, .16 - (i % 2) * .06, Math.cos(a + .75) * .74], .085, i % 3 ? C.wood : C.woodDark, { own: 1, seg: 5 }); }), k.cyl(.8, .8, .1, 0, .06, 0, C.leafLight, { seg: 16, r: .03 }),
      egg(k, 0, Y, 0, R, H, [[C.teal, 0, .2], [C.flagYellow, .2, .32], [C.red, .32, .56], [C.flagYellow, .56, .66], [C.teal, .66, .82]], { seg: 18, n: 2 }),
      // white zigzag, flowers and dots, painted by many hands
      Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9; return k.bar(on(i % 2 ? .685 : .785, a, .0), on(i % 2 ? .785 : .685, a + Math.PI / 9, .0), .035, C.white, { own: 1, seg: 5, open: 1 }); }),
      Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3 + .52, [x, y, z] = on(.45, a, .01); return flower(k, x, y, z, .36, C.white, { ry: a, rx: -.1 }); }), Array.from({ length: 9 }, (_, i) => { const a = i * 6.2832 / 9, [x, y, z] = on(.61, a, -.01); return k.pillow(.13, .13, .07, x, y, z, i % 2 ? C.blue : C.orange, { p: 2, sx: 7, sy: 3, ry: a }); }),
      k.lathe([[eggAt(.82) * R, Y + .82 * H], [eggAt(.82) * R - .06, Y + .82 * H - .02], [.0, Y + .8 * H]], 0, 0, 0, C.cream, { seg: 18 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.2, sx: 10, sy: 6 };
    return {
      // the top of the egg is a hat now
      chick: { at: [0, Y + .8 * H, 0], model: [k.pillow(.66, .56, .6, 0, .1, 0, C.flagYellow, o), face(k, 0, .2, .27, .5, { nose: false, mouth: false }), k.bar([0, .14, .28], [0, .11, .4], .075, C.orange, { own: 1, t2: .025, seg: 6 }), [-1, 1].map(s => k.pillow(.14, .26, .3, s * .33, .02, .05, C.flagYellow, { ...o, sx: 7, sy: 4, rz: s * .5 }))] },
      hat: { at: [0, Y + .8 * H, 0], model: [k.lathe([[eggAt(.82) * R - .06, .06], [eggAt(.82) * R, .02], [eggAt(.9) * R, .2], [.2, .36], [0, .41]], 0, 0, 0, C.blue, { seg: 16 }), Array.from({ length: 6 }, (_, i) => { const a = i * 1.0472; return k.pillow(.11, .11, .06, Math.sin(a) * .41, .19, Math.cos(a) * .41, C.white, { p: 2, sx: 7, sy: 3, ry: a, rx: -.5 }); })] },
    };
  },
  move: (t, busy) => { const u = busy ? .8 + Math.sin(t * 6) * .2 : Math.max(0, Math.min(1, Math.sin(t * .8) * 2.6 - .5)), r = Math.sin(t * .9) * .5; return { chick: { y: -.3 + u * .52, ry: r }, hat: { y: u * .66, z: -u * .1, ry: r, rz: Math.sin(t * (busy ? 6 : 2)) * .08 * u, rx: -.3 * u } }; },
  use: { spots: [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3 + .5; return { x: Math.sin(a) * 1.45, z: Math.cos(a) * 1.45, rot: a + Math.PI, anim: ['jump', 'paint', 'point'][i % 3] }; }), seconds: 9, icon: '🥚', say: ['Кто там внутри?', 'Я рисую цветок!', 'Привет, цыплёнок!'] },
};
