// A basketball hoop. The ball goes in every time, which is why children like it.
export default {
  name: 'Баскетбол', cost: 70,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, y = 1.42, z = .2;
    return [
      k.box(.5, .1, .4, 0, .05, -.28, C.dark), k.bar([0, .08, -.3], [0, 1.5, -.3], .045, C.metalDark), k.bar([0, 1.45, -.3], [0, 1.62, -.1], .035, C.metalDark), k.box(.96, .66, .04, 0, 1.68, -.07, '#ffffff'),
      [-1, 1].map(s => [k.slab(.04, .66, .01, s * .46, 1.68, -.045, C.red), k.slab(.92, .04, .01, 0, 1.68 + s * .31, -.045, C.red), k.slab(.03, .24, .01, s * .15, 1.6, -.045, C.red)]), k.slab(.3, .03, .01, 0, 1.71, -.045, C.red), k.slab(.3, .03, .01, 0, 1.49, -.045, C.red),
      k.ring(.19, .022, 0, y, z, C.orange, { rx: Math.PI / 2, seg: 5, n: 14 }), k.slab(.1, .04, .1, 0, y, -.02, C.orange), Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, b = a + .4; return [k.bar([Math.sin(a) * .19, y, z + Math.cos(a) * .19], [Math.sin(b) * .12, y - .26, z + Math.cos(b) * .12], .008, '#fff', { seg: 3 }), k.bar([Math.sin(a) * .19, y, z + Math.cos(a) * .19], [Math.sin(a - .4) * .12, y - .26, z + Math.cos(a - .4) * .12], .008, '#fff', { seg: 3 })]; }),
    ];
  },
  parts: k => ({ ball: { at: [.34, .125, .3], model: [k.ball(.125, 0, 0, 0, k.C.orange, { seg: 11 }), k.ring(.124, .007, 0, 0, 0, k.C.dark, { seg: 3, n: 14 }), k.ring(.124, .007, 0, 0, 0, k.C.dark, { seg: 3, n: 14, ry: Math.PI / 2 })] } }),
  // 0..1 up and into the hoop, 1..1.4 falls through the net, then rolls back to the child
  move: (t, busy) => { if (!busy) return { ball: {} }; const u = t % 2.4, p = (x, y, z) => ({ x: x - .34, y: y - .125, z: z - .3, rx: -t * 6 }); if (u < 1) return { ball: p(0, 1 + u * .45 + Math.sin(u * Math.PI) * .75, 1.15 - u * .95) }; if (u < 1.45) return { ball: p(0, 1.45 - ((u - 1) / .45) ** 2 * 1.32, .2) }; const v = (u - 1.45) / .95; return { ball: p(0, v < .6 ? .125 + Math.abs(Math.sin(v * 9)) * .16 : .13 + (v - .6) / .4 * .87, .2 + Math.min(1, v / .6) * .95) }; },
  use: { spots: [{ x: 0, z: 1.35, rot: Math.PI, anim: 'raise' }, { x: .8, z: .9, rot: -2.4, anim: 'cheer' }], seconds: 8, icon: '🏀', say: ['Есть!', 'Три очка!'] },
};
