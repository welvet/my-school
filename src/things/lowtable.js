import { face } from './lib/face.js';
// Low and round, for four. Two draw, two build, and the orange crayon has plans of its own.
const D = .79;
export default {
  name: 'Низкий стол', cost: 50,
  place: 'floor', size: [2, 2], solid: true, rooms: ['fklass'], unlock: 'fklass',
  model: k => {
    const { C } = k, y = .455, paper = (x, z, a, draw) => k.at(x, y, z, a, () => { k.box(.27, .012, .21, 0, .004, 0, C.white, { r: 0 }); draw(); }), flat = { p: 2.2, sx: 8, sy: 3 };
    return [
      k.pad(1.04, .11, 1.04, 0, .4, 0, C.woodLight, { R: .34, nR: 5 }), [-1, 1].map(a => [-1, 1].map(b => k.leg(a * .36, b * .36, a * .28, .37, b * .28, .06, C.wood, C.teal))),
      [[0, 1, C.red], [1, 0, C.flagYellow], [0, -1, C.blue], [-1, 0, C.green]].map(([x, z, c]) => [k.cyl(.2, .17, .13, x * D, .195, z * D, c, { seg: 16, r: .045 }), [0, 1, 2].map(i => { const a = i * 2.094 + .5; return k.bar([x * D + Math.sin(a) * .15, 0, z * D + Math.cos(a) * .15], [x * D + Math.sin(a) * .09, .16, z * D + Math.cos(a) * .09], .042, C.wood, { own: 1, seg: 7, open: 1 }); })]),
      // drawings: a sun, a house
      paper(-.33, 0, -Math.PI / 2 + .1, () => { k.pillow(.12, .02, .12, 0, .012, 0, C.flagYellow, flat); [0, 1, 2, 3, 4, 5].forEach(i => k.slab(.02, .01, .035, Math.sin(i * 1.047) * .085, .012, Math.cos(i * 1.047) * .085, C.orange, { ry: i * 1.047 })); }),
      paper(-.02, .33, -.1, () => { k.slab(.1, .012, .07, 0, .012, .03, C.red); k.disc(.075, 0, .024, -.025, C.blue, { rx: -Math.PI / 2, rz: Math.PI / 2, seg: 3 }); k.slab(.24, .012, .02, 0, .012, .075, C.leaf); }),
      // a cup of crayons, bricks to build with
      k.cyl(.075, .065, .13, 0, .52, -.02, C.teal, { seg: 12, r: .02 }), [[-.03, C.red, -.2], [.02, C.flagYellow, .12], [.035, C.blue, .35]].map(([x, c, a], i) => k.bar([x, .52, -.02 + (i - 1) * .025], [x + a * .15, .68, -.02 + (i - 1) * .04], .024, c, { own: 1, t2: .018, seg: 6 })),
      k.pad(.13, .12, .13, .32, .515, -.09, C.blue, { r: .02, R: .028, n: 1, nR: 2, ry: .2 }), k.pad(.13, .12, .13, .32, .515, .09, C.red, { r: .02, R: .028, n: 1, nR: 2, ry: -.1 }), k.pad(.13, .12, .13, 0, .515, -.33, C.green, { r: .02, R: .028, n: 1, nR: 2, ry: .4 }), k.pad(.13, .12, .13, .18, .515, -.28, C.orange, { r: .02, R: .028, n: 1, nR: 2, ry: -.3 }),
    ];
  },
  parts: k => {
    const { C } = k;
    return {
      crayon: { at: [-.2, .485, .2], model: [k.bar([0, 0, -.08], [0, 0, .07], .032, C.orange, { own: 1, seg: 8 }), k.bar([0, 0, .07], [0, 0, .13], .026, C.orange, { own: 1, t2: .01, seg: 7 }), k.cyl(.036, .036, .06, 0, 0, -.02, C.white, { rx: Math.PI / 2, seg: 8, open: 1 })] },
      roof: { at: [.32, .575, 0], model: [k.box(.15, .14, .3, 0, .07, 0, C.flagYellow, { r: .035, n: 1, nR: 2, top: [.6, .85] }), face(k, 0, .085, .135, .15, { nose: false, cheeks: false })] },
    };
  },
  move: (t, busy) => busy ? { crayon: { x: Math.sin(t * 5) * .05, z: Math.cos(t * 3.3) * .05, y: .04, rx: .6, ry: 1.2 + Math.sin(t * 5) * .3 }, roof: { y: Math.max(0, Math.sin(t * 1.6)) * .16, rz: Math.max(0, Math.sin(t * 1.6)) * .25 } }
    : { crayon: { x: Math.sin(t * .7) * .07, rz: -Math.sin(t * .7) * 2.2 }, roof: { ry: Math.sin(t * .6) * .12 } },
  use: { spots: [{ x: 0, z: D, rot: Math.PI, seat: true, anim: 'write', not: [0, -1] }, { x: D, z: 0, rot: -Math.PI / 2, seat: true, anim: 'wash', not: [-1, 0] }, { x: 0, z: -D, rot: 0, seat: true, anim: 'wash', not: [0, 1] }, { x: -D, z: 0, rot: Math.PI / 2, seat: true, anim: 'write', not: [1, 0] }], seconds: 12, icon: '🖍️', say: ['Это солнце!', 'Выше, выше!'] },
};
