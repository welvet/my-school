// A hotel for bees. All rooms are taken.
export default {
  name: 'Отель пчёл', cost: 30,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, R = k.random(9);
    return [
      [-1, 1].map(s => k.bar([s * .3, 0, 0], [s * .3, .42, 0], .04, C.woodDark, { square: true })), k.box(.86, .8, .26, 0, .8, 0, C.falu), k.slab(.76, .7, .02, 0, .8, .125, '#5a3a22'), k.prism(1.02, .3, .52, 0, 1.18, .02, C.teal), [-1, 1].map(s => k.slab(.05, .8, .03, s * .42, .8, .13, '#fff')), k.slab(.86, .05, .1, 0, .42, .13, '#fff'), [.68, .94].map(y => k.slab(.8, .03, .08, 0, y, .15, C.woodLight)), k.slab(.03, .28, .08, 0, .81, .15, C.woodLight),
      Array.from({ length: 8 }, (_, i) => [k.cyl(.042, .042, .05, -.32 + i * .092, .555 + (i % 2) * .06, .15, i % 2 ? C.wood : C.woodLight, { rx: Math.PI / 2, seg: 6 }), k.disc(.022, -.32 + i * .092, .555 + (i % 2) * .06, .177, C.dark, { seg: 6 })]), Array.from({ length: 6 }, (_, i) => k.cyl(.035, .035, .04, -.32 + (i % 3) * .11, .76 + Math.floor(i / 3) * .1, .15, [C.flagYellow, C.orange, C.woodLight][Math.floor(R() * 3)], { rx: Math.PI / 2, seg: 6 })),
      k.cyl(.075, .075, .02, .2, .81, .14, C.dark, { rx: Math.PI / 2, seg: 9 }), k.box(.74, .22, .03, 0, 1.345, .165, C.flagYellow, { r: .012, rx: -.714 }), k.text('HOTELL', 0, 1.36, .182, .027, C.dark, { rx: -.714 }), [[-.4, C.red], [.4, C.blue], [.12, '#fff']].map(([x, c]) => [k.bar([x, 0, .3], [x, .16, .3], .012, C.leaf, { seg: 4 }), k.ball(.05, x, .19, .3, c, { rough: 1 }), k.ball(.02, x, .2, .345, C.flagYellow, { rough: 1 })]),
    ];
  },
  parts: k => {
    const { C } = k, bee = [k.ball(.06, 0, 0, 0, C.flagYellow, { seg: 8, s: [.85, .85, 1.3] }), [-.03, .03].map(z => k.cyl(.052, .052, .022, 0, 0, z, C.dark, { rx: Math.PI / 2, seg: 8 })), [-1, 1].map(s => [k.ball(.014, s * .025, .02, .07, C.dark, { rough: 1 }), k.slab(.1, .008, .05, s * .06, .055, -.01, '#ffffff', { rz: s * .5 })])];
    return { a: { at: [0, 1, .4], model: bee }, b: { at: [0, .9, .4], model: bee }, c: { at: [.2, .8, .12], model: bee } };
  },
  move: (t, busy) => { const fly = (v, r, p, h) => ({ x: Math.sin(t * v + p) * r, z: Math.cos(t * v + p) * r - .35, y: h + Math.sin(t * 5 + p) * .08, ry: t * v + p + Math.PI / 2, rz: Math.sin(t * 40) * .1 }); return busy ? { a: fly(3, .8, 0, .15), b: fly(3.4, .9, 2, .05), c: fly(2.7, .75, 4, .5) } : { a: fly(1.6, .55, 0, .1), b: fly(1.2, .65, 3, -.1), c: { z: Math.sin(t * .7) * .1 } }; },
  use: { spots: [{ x: -.35, z: 1.2, rot: Math.PI, anim: 'point' }, { x: .45, z: 1.15, rot: Math.PI, anim: 'wave' }], seconds: 6, icon: '🐝', say: ['Мест нет!', 'Ж-ж-ж!'] },
};
