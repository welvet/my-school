// Table football. Red plays in one direction, blue in the other, the ball where it wants.
const X = [-.42, -.14, .14, .42];
export default {
  name: 'Мини-футбол', cost: 70,
  place: 'floor', size: [2, 1], solid: true,
  model: k => {
    const { C } = k;
    return [
      k.slab(1.16, .03, .6, 0, .42, 0, C.green), k.slab(.014, .006, .58, 0, .438, 0, '#fff'), k.ring(.1, .008, 0, .438, 0, '#fff', { rx: Math.PI / 2, seg: 4, n: 14 }), [-1, 1].map(s => [k.box(1.26, .2, .05, 0, .48, s * .32, C.wood), k.box(.05, .2, .6, s * .605, .48, 0, C.wood), k.slab(.02, .1, .2, s * .575, .48, 0, C.dark), k.slab(.1, .03, .3, s * .48, .438, 0, C.grassDark)]),
      k.slab(1.2, .08, .62, 0, .38, 0, C.woodDark), [-1, 1].map(a => [-1, 1].map(b => k.bar([a * .5, .36, b * .24], [a * .56, 0, b * .28], .035, C.woodDark, { square: true }))),
      [0, 1, 2].map(i => [k.ball(.02, .64, .6, -.1 + i * .06, C.red, { rough: 1 }), k.ball(.02, -.64, .6, -.1 + i * .06, C.blue, { rough: 1 })]),
    ];
  },
  parts: k => {
    const { C } = k, rod = (i, c, n) => ({ at: [X[i], .6, 0], model: [k.bar([0, 0, -.46], [0, 0, .46], .012, C.metal, { seg: 5 }), k.cyl(.028, .028, .1, 0, 0, (i % 2 ? -1 : 1) * .47, C.dark, { rx: Math.PI / 2, seg: 7 }), n.map(z => [k.slab(.045, .11, .07, 0, -.04, z, c), k.ball(.034, 0, .04, z, '#f6c39a', { rough: 1 }), k.slab(.05, .04, .05, 0, -.115, z, C.dark)])] });
    return { r0: rod(0, C.red, [-.12, .12]), r1: rod(1, C.blue, [-.19, 0, .19]), r2: rod(2, C.red, [-.19, 0, .19]), r3: rod(3, C.blue, [-.12, .12]), ball: { at: [0, .465, 0], model: [k.ball(.028, 0, 0, 0, '#fff', { seg: 7 })] } };
  },
  move: (t, busy) => { if (!busy) return { r0: { rz: .1 }, r1: { rz: -.2 }, r2: {}, r3: { rz: .15 }, ball: { x: .05, z: .08 } }; const r = i => { const u = (t * 1.3 + i * .37) % 1; return { rz: u < .3 ? (i % 2 ? 1 : -1) * u / .3 * Math.PI * 2 : Math.sin(t * 9 + i) * .25, z: Math.sin(t * 4 + i * 2) * .04 }; }; return { r0: r(0), r1: r(1), r2: r(2), r3: r(3), ball: { x: Math.sin(t * 3.1) * .5, z: Math.sin(t * 4.7) * .24, y: Math.abs(Math.sin(t * 9)) * .015 } }; },
  use: { spots: [{ x: -.25, z: .75, rot: Math.PI, anim: 'wash' }, { x: .25, z: -.75, rot: 0, anim: 'wash' }], seconds: 9, icon: '⚽', say: ['Гол!', 'Не крути!'] },
};
