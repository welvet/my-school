import { face } from './lib/face.js'; import { tube } from './lib/bits.js';
// A cinnamon bun as high as a child. Nobody knows which oven it came from. A mouse moved in this morning.
const turn = i => { const u = i / 46, a = 3.3 + u * 15.5, r = u < .3 ? .97 - u * .25 : .895 * (1 - (u - .3) / .76); return [Math.sin(a) * r, .38 + .62 * (1 - r / .97) ** .85, Math.cos(a) * r]; };
export default {
  name: 'Большая булочка', cost: 60,
  place: 'yard', size: [3, 3], solid: true,
  model: k => {
    const { C } = k, sugar = k.random(7);
    return [
      // a plate with a paper cup round the bun
      k.pad(2.94, .1, 2.94, 0, .05, 0, C.blue, { R: 1.4, r: .04, n: 1, nR: 6 }), k.cyl(1.32, 1.22, .05, 0, .115, 0, C.white, { seg: 24, r: .02 }),
      k.lathe([[.9, .12], [.84, .5], [.5, .86], [0, 1]], 0, 0, 0, C.woodDark, { seg: 14 }), tube(k, Array.from({ length: 47 }, (_, i) => turn(i)), .235, C.wood, 8), tube(k, Array.from({ length: 34 }, (_, i) => { const [x, y, z] = turn(i + 12), [p, q, r] = turn(Math.max(0, i + 12 - 18.65)), m = (Math.hypot(x, z) + Math.hypot(p, r)) / 2 / Math.hypot(x, z); return i + 12 < 18.65 ? [x * 1.0, y, z] : [x * m, (y + q) / 2 + .17, z * m]; }), .09, C.woodDark, 4), k.pillow(.46, .46, .4, ...turn(0), C.wood, { p: 2, sx: 8, sy: 5 }),
      Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .25 + .74 * Math.sqrt(i / 13), q = .07 + sugar() * .05; return k.box(q, q, q * 1.2, Math.sin(a) * r, .62 + .6 * Math.max(0, 1 - r / .97) ** .85, Math.cos(a) * r, C.white, { r: 0, ry: i, rx: .4 }); }),
      face(k, 0, .585, 1.105, .68, { nose: false, rx: -.85 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 10, sy: 6 };
    return { mouse: { at: [0, 1.02, -.02], model: [k.pillow(.34, .34, .3, 0, .08, 0, C.rock, o), k.pillow(.42, .34, .34, 0, .34, 0, C.rock, o), [-1, 1].map(s => [k.pillow(.2, .2, .07, s * .2, .5, -.02, C.rock, { p: 2, sx: 9, sy: 5 }), k.pillow(.12, .12, .04, s * .2, .5, .02, C.brick, { p: 2, sx: 7, sy: 4 }), k.pillow(.1, .09, .1, s * .12, .17, .17, C.rock, { ...o, sx: 6, sy: 4 })]), face(k, 0, .37, .155, .34, { nose: C.red }),
      k.cyl(.13, .12, .14, 0, .55, -.02, C.white, { seg: 12, open: 1 }), k.pillow(.36, .2, .34, 0, .68, -.02, C.white, { p: 2.4, sx: 10, sy: 5 }), k.pillow(.2, .1, .16, 0, .17, .22, C.wood, { ...o, sx: 7, sy: 4 })] } };
  },
  // the mouse in its baker's hat looks out of the middle and hides again; when children come it dances
  move: (t, busy) => { const u = Math.max(0, Math.min(1, Math.sin(t * .8) * 3 + 2)); return { mouse: busy ? { y: Math.abs(Math.sin(t * 5)) * .14, ry: Math.sin(t * 2.5) * .7, rz: Math.sin(t * 5) * .14 } : { y: -.62 + u * .62, ry: Math.sin(t * .8) * .6 } }; },
  use: { spots: [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3 + .5; return { x: Math.sin(a) * 1.85, z: Math.cos(a) * 1.85, rot: a + Math.PI, anim: ['eat', 'cheer', 'point'][i % 3] }; }), seconds: 9, icon: '🥮', say: ['Вот это булка!', 'Там мышь!', 'Можно кусочек?'] },
};
