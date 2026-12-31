export default {
  name: 'Глобус', cost: 40,
  place: 'floor', size: [1, 1], rooms: ['class', 'staff', 'fklass'],
  back: true, solid: true,
  model: k => {
    const { C } = k, z = -.13;
    return [
      k.box(.84, .62, .07, 0, .33, -.35, C.woodDark), [-1, 1].map(s => k.box(.12, .64, .46, s * .39, .33, z, C.wood, { r: .05 })), k.box(.8, .1, .44, 0, .07, z, C.wood, { r: .04 }), k.pad(1, .13, .56, 0, .67, z, C.woodLight, { R: .17 }),
      [[-.26, .34, C.red], [-.14, .4, C.blue], [-.02, .32, C.flagYellow]].map(([x, h, c]) => k.box(.115, h, .28, x, .12 + h / 2, z + .02, c, { r: .035, n: 1, nR: 1 })), k.box(.115, .36, .28, .13, .3, z + .02, C.green, { r: .035, rz: -.22, n: 1, nR: 1 }),
      k.cyl(.08, .18, .11, .06, .775, z, C.dark, { r: .04 }), k.ring(.31, .032, .06, 1.09, z, C.flagYellow, { arc: Math.PI, rz: -Math.PI / 2 - .4, n: 14 }), k.box(.24, .07, .18, -.31, .765, z + .06, C.red, { ry: .3, r: .03 }), k.slab(.17, .01, .13, -.31, .805, z + .06, C.white, { ry: .3 }),
    ];
  },
  parts: k => {
    const { C } = k, land = (a, b, w, h, c = C.leaf) => k.at(0, 0, 0, a, () => k.pillow(w, h, .1, 0, Math.sin(b) * .225, Math.cos(b) * .225, c, { p: 2.4, sx: 8, sy: 5, rx: -b }));
    return { ball: { at: [.06, 1.09, -.13], model: [k.ball(.265, 0, 0, 0, C.water, { seg: 16 }), land(.1, .05, .24, .3), land(.15, .85, .32, .16, C.leafLight), land(1.5, .5, .36, .24, C.leafLight), land(2.1, -.45, .16, .13), land(-1.6, .55, .28, .24), land(-1.25, -.35, .18, .28, C.leafLight), k.pillow(.26, .09, .26, 0, .25, 0, C.white, { p: 2, sx: 9, sy: 4 })] } };
  },
  move: (t, busy) => ({ ball: { ry: t * (busy ? 7 : .5), rz: -.4 } }),
  use: { spots: [{ x: .05, z: .68, rot: Math.PI, anim: 'point' }], seconds: 5, icon: '🌍', say: ['Где Африка?', 'Вот Швеция!'] },
};
