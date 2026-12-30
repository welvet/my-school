// A basketball hoop. The ball goes in every time, which is why children like it.
export default {
  name: 'Баскетбол', cost: 70,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, y = 1.42, z = .2, q = { own: 1, seg: 8 };
    return [
      k.pillow(.72, .24, .5, 0, .1, -.26, C.blue, { p: 3.4, sx: 12, sy: 6 }), k.bar([0, .12, -.32], [0, 1.45, -.32], .075, C.metalDark, q), k.bar([0, 1.45, -.32], [0, 1.65, -.12], .06, C.metalDark, q), k.box(1, .72, .1, 0, 1.7, -.08, C.red, { r: .045, R: .16 }), k.box(.86, .58, .05, 0, 1.7, -.04, C.white, { r: .015, R: .1, n: 1 }),
      [[0, 1.76, .32, .045], [0, 1.54, .32, .045]].map(([x, b, w, h]) => k.slab(w, h, .012, x, b, -.01, C.red)), [-1, 1].map(s => k.slab(.045, .26, .012, s * .14, 1.65, -.01, C.red)),
      k.ring(.2, .04, 0, y, z, C.orange, { rx: Math.PI / 2, seg: 8, n: 18 }), k.box(.16, .08, .12, 0, y, -.01, C.orange, { r: .03, n: 1, nR: 1 }), Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [-.4, .4].map(d => k.bar([Math.sin(a) * .19, y - .02, z + Math.cos(a) * .19], [Math.sin(a + d) * .13, y - .29, z + Math.cos(a + d) * .13], .014, C.white, { own: 1, seg: 4 })); }), k.ring(.13, .016, 0, y - .29, z, C.white, { rx: Math.PI / 2, seg: 6, n: 12 }),
    ];
  },
  parts: k => ({ ball: { at: [.34, .15, .3], model: [k.ball(.15, 0, 0, 0, k.C.orange, { seg: 12 }), [0, 1].map(i => k.ring(.146, .011, 0, 0, 0, k.C.dark, { seg: 6, n: 16, ry: i * Math.PI / 2 })), k.ring(.146, .011, 0, 0, 0, k.C.dark, { seg: 6, n: 16, rx: Math.PI / 2 })] } }),
  // 0..1 up and into the hoop, 1..1.4 falls through the net, then rolls back to the child
  move: (t, busy) => { if (!busy) return { ball: {} }; const u = t % 2.4, p = (x, y, z) => ({ x: x - .34, y: y - .125, z: z - .3, rx: -t * 6 }); if (u < 1) return { ball: p(0, 1 + u * .45 + Math.sin(u * Math.PI) * .75, 1.15 - u * .95) }; if (u < 1.45) return { ball: p(0, 1.45 - ((u - 1) / .45) ** 2 * 1.32, .2) }; const v = (u - 1.45) / .95; return { ball: p(0, v < .6 ? .125 + Math.abs(Math.sin(v * 9)) * .16 : .13 + (v - .6) / .4 * .87, .2 + Math.min(1, v / .6) * .95) }; },
  use: { spots: [{ x: 0, z: 1.35, rot: Math.PI, anim: 'raise' }, { x: .8, z: .9, rot: -2.4, anim: 'cheer' }], seconds: 8, icon: '🏀', say: ['Есть!', 'Три очка!'] },
};
