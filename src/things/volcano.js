// The best science lesson: soda, vinegar and far too much of both.
export default {
  name: 'Вулкан', cost: 45,
  place: 'floor', size: [1, 1], back: true, solid: true,
  model: k => {
    const { C } = k, S = '#7a5236';
    return [
      k.box(.92, .05, .7, 0, .48, -.13, C.woodLight), [-1, 1].map(a => [-1, 1].map(b => k.slab(.05, .46, .05, a * .4, .23, -.13 + b * .29, C.metalDark))), k.box(.8, .03, .58, 0, .52, -.13, C.leafLight),
      k.cyl(.075, .27, .34, 0, .7, -.16, S, { seg: 9 }), k.cyl(.06, .06, .01, 0, .872, -.16, C.dark, { seg: 9 }), k.ring(.075, .025, 0, .865, -.16, C.red, { rx: Math.PI / 2, seg: 5, n: 9 }),
      [.2, 1.5, -1].map((a, i) => [k.bar([Math.sin(a) * .08, .87, -.16 + Math.cos(a) * .08], [Math.sin(a) * .23, .64 - i * .03, -.16 + Math.cos(a) * .23], .028, i ? C.orange : C.red), k.ball(.042, Math.sin(a) * .23, .635 - i * .03, -.16 + Math.cos(a) * .23, i ? C.orange : C.red, { rough: 1 })]),
      [[-.32, .05], [.33, -.3], [.3, .08]].map(([x, z]) => [k.cyl(0, .06, .16, x, .63, z, C.pine, { seg: 6 }), k.slab(.02, .04, .02, x, .55, z, C.woodDark)]),
      k.cyl(.035, .05, .1, -.3, .56, .12, C.glass, { seg: 8 }), k.slab(.07, .05, .07, -.15, .56, .12, C.flagYellow),
      // a dinosaur that has seen this before
      k.box(.09, .06, .05, .16, .59, .09, C.teal, { r: .02 }), k.bar([.2, .6, .09], [.23, .68, .09], .016, C.teal), k.box(.06, .035, .04, .245, .69, .09, C.teal, { r: .012 }), k.bar([.12, .59, .09], [.05, .57, .09], .012, C.teal), [.13, .19].map(x => k.slab(.02, .05, .04, x, .555, .09, C.teal)),
    ];
  },
  parts: k => ({ ...Object.fromEntries([0, 1, 2, 3].map(i => ['b' + i, { at: [0, .86, -.16], model: [k.ball(.045 - i % 3 * .007, 0, 0, 0, [k.C.red, k.C.orange, k.C.flagYellow][i % 3], { rough: 1 })] }])), smoke: { at: [0, .9, -.16], model: [k.ball(.07, 0, 0, 0, '#dfe3e6', { rough: 2 }), k.ball(.05, .06, .05, 0, '#eef1f3', { rough: 2 })] } }),
  move: (t, busy) => { const u = t * .45 % 1, m = { smoke: { y: u * .5, x: Math.sin(t) * .05, ry: t, s: Math.sin(u * Math.PI) * (busy ? 1.8 : .9) + .001 } }; for (let i = 0; i < 4; i++) { const v = (t * 1.1 + i / 4) % 1, a = i * 2.4; m['b' + i] = busy ? { x: Math.sin(a) * v * .36, z: Math.cos(a) * v * .3, y: v * 2.4 - v * v * 2.7, s: v < .95 ? 1.2 : .001 } : { y: i < 2 ? -.01 + Math.abs(Math.sin(t * 2 + i)) * .03 : -.05, s: .8 }; } return m; },
  use: { spots: [{ x: -.3, z: .8, rot: Math.PI, anim: 'cheer' }, { x: .35, z: .8, rot: Math.PI, anim: 'jump' }], seconds: 6, icon: '🌋', say: ['Бабах!', 'Ещё соды!'] },
};
