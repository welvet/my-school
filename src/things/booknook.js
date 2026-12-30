import { face } from './lib/face.js';
// A corner to read in: low shelves, a rug, two bean bags. One child always falls asleep.
export default {
  name: 'Уголок книг', cost: 80,
  place: 'floor', size: [2, 2], back: true, solid: true,
  model: k => {
    const { C } = k, z = -.7, bag = (x, z, c) => [k.pillow(.78, .34, .74, x, .16, z, c, { p: 2.7, sx: 12, sy: 6 }), k.pillow(.68, .46, .3, x, .34, z - .25, c, { p: 2.5, sx: 11, sy: 6, rx: -.2 })], book = (x, y, h, c, a = 0) => k.box(.125, h, .24, x, y + h / 2, z + .03, c, { r: .035, n: 1, nR: 1, rz: a });
    return [
      k.box(1.8, .7, .07, 0, .38, -.86, C.woodDark, { r: 0 }), [-.9, 0, .9].map(x => k.box(.12, .74, .36, x, .37, z, C.wood, { r: .05, n: 1 })), k.box(1.76, .1, .34, 0, .08, z, C.wood, { r: .04, n: 1 }), k.pad(1.98, .13, .44, 0, .78, z + .01, C.woodLight, { R: .15 }),
      book(-.75, .13, .46, C.red), book(-.61, .13, .52, C.blue), book(-.47, .13, .42, C.flagYellow), book(-.3, .14, .46, C.green, .2), book(.15, .13, .5, C.orange), book(.29, .13, .42, C.teal), k.box(.36, .1, .25, .62, .18, z + .03, C.red, { r: .035, n: 1, nR: 1 }), k.box(.32, .1, .24, .6, .28, z + .03, C.flagYellow, { r: .035, n: 1, nR: 1, ry: .15 }), k.pillow(.24, .22, .2, .63, .44, z + .04, C.leafLight, { p: 3, sx: 8, sy: 5 }),
      [[.94, C.teal], [.76, C.flagYellow], [.57, C.teal]].map(([r, c], i) => k.cyl(r, r, .028, 0, .014 + i * .008, .12, c, { seg: 24, s: [1, 1, .86] })), bag(-.47, .2, C.red), bag(.47, .2, C.blue),
      k.box(.26, .06, .19, 0, .06, .74, C.orange, { ry: .5, r: .025, n: 1, nR: 1 }), k.slab(.2, .012, .14, 0, .096, .74, C.white, { ry: .5 }),
    ];
  },
  parts: k => {
    const { C } = k, F = C.wood, o = { p: 2.4, sx: 8, sy: 5 };
    return { teddy: { at: [.5, .85, -.68], model: [k.pillow(.28, .28, .24, 0, .12, 0, F, o), k.pillow(.32, .28, .27, 0, .36, .01, F, { ...o, sx: 10, sy: 6 }), k.pillow(.15, .11, .08, 0, .33, .135, C.woodLight, { ...o, sy: 5 }), [-1, 1].map(s => [k.pillow(.12, .12, .07, s * .13, .49, 0, F, { p: 2, sx: 8, sy: 5 }), k.pillow(.11, .11, .16, s * .11, .05, .12, F, { ...o, sx: 7, sy: 5 }), k.pillow(.09, .15, .1, s * .15, .17, .06, F, { ...o, sx: 7, sy: 5, rz: s * .5 })]), face(k, 0, .4, .14, .26, { cheeks: false })] } };
  },
  move: (t, busy) => ({ teddy: busy ? { ry: Math.sin(t * 1.2) * .7, rx: .15 } : { rx: Math.max(0, Math.sin(t * .8)) * .3 } }),
  use: { spots: [{ x: -.48, z: .22, rot: .25, seat: true, anim: 'sit' }, { x: .48, z: .22, rot: -.25, seat: true, anim: 'nap' }], seconds: 14, icon: '📚', say: ['Ещё страницу!', 'Хр-р-р…'] },
};
