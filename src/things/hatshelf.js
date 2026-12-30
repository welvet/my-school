// The shelf every Swedish school corridor has: hats on top, jackets on hooks, boots below.
export default {
  name: 'Вешалка', cost: 30,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, q = { n: 1, nR: 1 }, coat = (x, c, s) => [k.box(.34, .46, .17, x, .83, .13, c, { r: .07, R: .1, top: [.72, .85], n: 1 }), [-1, 1].map(a => k.bar([x + a * .12, .98, .13], [x + a * .2, .7, .17], .055, c, { own: 1, seg: 7 })), k.pillow(.2, .09, .16, x, 1.07, .13, s, { p: 2.4, sx: 9, sy: 4 }), [0, 1].map(i => k.disc(.026, x, .9 - i * .14, .222, s, { seg: 8 }))];
    const hat = (x, c, p) => [k.pillow(.32, .28, .28, x, 1.43, .19, c, { p: 2.3, sx: 10, sy: 6 }), k.ring(.135, .045, x, 1.36, .19, p, { rx: Math.PI / 2, seg: 6, n: 10, s: [1.05, .95, 1] }), k.ball(.07, x, 1.6, .19, p, { seg: 8 })];
    const boot = (x, c) => [-1, 1].map(s => [k.cyl(.058, .055, .17, x + s * .08, .33, .13, c, { r: 0 }), k.pillow(.125, .11, .23, x + s * .08, .26, .19, c, { p: 2.6, sx: 7, sy: 4 }), k.disc(.043, x + s * .08, .417, .13, C.dark, { rx: -Math.PI / 2, seg: 9 })]);
    return [
      k.box(1.94, .16, .08, 0, 1.08, .04, C.woodLight, { r: .035, ...q }), k.box(1.94, .09, .32, 0, 1.27, .19, C.wood, { r: .04, R: .1, n: 1 }), k.bar([.32, 1.1, .06], [.32, 1.12, .17], .035, C.red, { own: 1, seg: 7 }),
      coat(-.62, C.red, C.flagYellow), coat(-.02, C.blue, C.white), coat(.64, C.flagYellow, C.teal), hat(-.6, C.teal, C.white), hat(-.08, C.orange, C.flagYellow),
      // a forgotten mitten pair and a straw hat
      k.pad(.44, .06, .32, .56, 1.34, .19, C.sand, { R: .16, r: .025, nR: 3 }), k.pillow(.25, .2, .22, .56, 1.42, .19, C.sand, { p: 2.6, sx: 10, sy: 6 }), k.cyl(.125, .13, .045, .56, 1.38, .19, C.red, { seg: 12, open: 1 }),
      k.box(1.94, .1, .36, 0, .16, .2, C.woodLight, { r: .045, R: .1, n: 1 }), [-.8, .8].map(x => k.box(.12, .14, .28, x, .07, .19, C.woodDark, { r: 0 })), boot(-.6, C.green), boot(.0, C.red), boot(.55, C.blue),
    ];
  },
  use: { spots: [{ x: -.45, z: .45, rot: Math.PI, anim: 'raise' }, { x: .45, z: .45, rot: Math.PI, anim: 'raise' }], seconds: 2, icon: '🧢', say: ['Где моя шапка?'] },
};
