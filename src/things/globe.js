export default {
  name: 'Глобус', cost: 40,
  place: 'floor', size: [1, 1], rooms: ['class', 'staff'],
  back: true, solid: true,
  model: k => {
    const { C } = k, R = k.random(8); let x = -.34;
    return [
      k.slab(.86, .05, .42, 0, .03, -.26, C.woodDark), [-1, 1].map(s => k.slab(.05, .55, .42, s * .41, .3, -.26, C.wood)), k.slab(.8, .55, .03, 0, .3, -.46, C.woodDark), k.box(.94, .05, .48, 0, .6, -.25, C.woodLight, { r: .012 }),
      Array.from({ length: 9 }, (_, i) => { const w = .055 + R() * .025, h = .28 + R() * .14, b = k.slab(w, h, .26, x + w / 2, .06 + h / 2, -.24, [C.red, C.blue, C.flagYellow, C.green, C.orange][i % 5]); x += w + .005; return b; }),
      k.cyl(.13, .15, .035, .04, .64, -.24, C.dark, { seg: 14 }), k.bar([.04, .65, -.24], [.04, .72, -.24], .02, C.dark), k.ring(.235, .013, .04, .94, -.24, C.flagYellow, { arc: Math.PI, rz: -Math.PI / 2 - .4, seg: 5 }),
      k.box(.2, .04, .15, -.28, .645, -.2, C.blue, { ry: .3, r: .006 }),
    ];
  },
  parts: k => {
    const { C } = k, land = (a, b, r, s) => { const c = Math.cos(b); return k.ball(r, Math.sin(a) * c * .17, Math.sin(b) * .17, Math.cos(a) * c * .17, C.leaf, { rough: 2, s, ry: a }); };
    return { ball: { at: [.04, .94, -.24], model: [k.ball(.21, 0, 0, 0, C.water, { seg: 18 }), land(.2, .1, .085, [.8, 1.3, .7]), land(.1, .75, .08, [1.5, .6, .7]), land(1.6, .6, .1, [1.5, .8, .6]), land(2.2, -.4, .05), land(-1.5, .6, .08, [1, 1, .7]), land(-1.2, -.35, .07, [.7, 1.4, .7]), k.ball(.09, 0, .15, 0, '#fff', { seg: 10, s: [1, .75, 1] }), k.ball(.09, 0, -.15, 0, '#fff', { seg: 10, s: [1, .75, 1] })] } };
  },
  move: (t, busy) => ({ ball: { ry: t * (busy ? 7 : .5), rz: -.4 } }),
  use: { spots: [{ x: .05, z: .68, rot: Math.PI, anim: 'point' }], seconds: 5, icon: '🌍', say: ['Где Африка?', 'Вот Швеция!'] },
};
