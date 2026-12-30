// Table football. Red plays in one direction, blue in the other, the ball where it wants.
const X = [-.42, -.14, .14, .42];
export default {
  name: 'Мини-футбол', cost: 70,
  place: 'floor', size: [2, 1], solid: true,
  model: k => {
    const { C } = k, n = { n: 1 };
    return [
      k.slab(1.2, .04, .6, 0, .42, 0, C.green), k.slab(.025, .006, .56, 0, .443, 0, C.white), k.ring(.12, .012, 0, .441, 0, C.white, { rx: Math.PI / 2, n: 16, s: [1, 1, .3] }), k.box(1.24, .16, .68, 0, .34, 0, C.wood, { r: .05, R: .12, ...n }),
      [-1, 1].map(s => [k.box(1.38, .24, .11, 0, .48, s * .35, C.wood, { r: .05, ...n }), k.box(.12, .24, .68, s * .63, .48, 0, C.wood, { r: .05, ...n }), k.box(.03, .12, .24, s * .565, .48, 0, C.dark, { r: 0 })]), [-1, 1].map(a => [-1, 1].map(b => k.leg(a * .54, b * .3, a * .46, .34, b * .24, .07, C.woodDark, C.red))),
      [0, 1, 2].map(i => [k.ball(.036, .63, .61, -.11 + i * .11, C.red, { seg: 6 }), k.ball(.036, -.63, .61, -.11 + i * .11, C.blue, { seg: 6 })]),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.6, sx: 6, sy: 4 }, rod = (i, c, n) => ({ at: [X[i], .62, 0], model: [k.bar([0, 0, -.47], [0, 0, .47], .02, C.metal, { own: 1, seg: 6 }), k.bar([0, 0, (i % 2 ? -1 : 1) * .47], [0, 0, (i % 2 ? -1 : 1) * .55], .05, C.dark, { own: 1, seg: 7 }), n.map(z => [k.pillow(.09, .2, .12, 0, -.05, z, c, o), k.ball(.052, 0, .085, z, C.woodLight, { seg: 7 })])] });
    return { r0: rod(0, C.red, [0]), r1: rod(1, C.blue, [-.15, .15]), r2: rod(2, C.red, [-.15, .15]), r3: rod(3, C.blue, [0]), ball: { at: [0, .485, 0], model: [k.ball(.045, 0, 0, 0, C.white, { seg: 8 })] } };
  },
  move: (t, busy) => { if (!busy) return { r0: { rz: .1 }, r1: { rz: -.2 }, r2: {}, r3: { rz: .15 }, ball: { x: .05, z: .08 } }; const r = i => { const u = (t * 1.3 + i * .37) % 1; return { rz: u < .3 ? (i % 2 ? 1 : -1) * u / .3 * Math.PI * 2 : Math.sin(t * 9 + i) * .25, z: Math.sin(t * 4 + i * 2) * .04 }; }; return { r0: r(0), r1: r(1), r2: r(2), r3: r(3), ball: { x: Math.sin(t * 3.1) * .5, z: Math.sin(t * 4.7) * .24, y: Math.abs(Math.sin(t * 9)) * .015 } }; },
  use: { spots: [{ x: -.25, z: .75, rot: Math.PI, anim: 'wash' }, { x: .25, z: -.75, rot: 0, anim: 'wash' }], seconds: 9, icon: '⚽', say: ['Гол!', 'Не крути!'] },
};
