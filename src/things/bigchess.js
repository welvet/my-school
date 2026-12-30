// Chess as tall as a first-grader. The white horse does not follow the rules.
const q = i => -1.68 + i * .48;
export default {
  name: 'Шахматы', cost: 110,
  place: 'yard', size: [4, 4],
  model: k => {
    const { C } = k, W = '#fdf6e3', B = '#37415a', base = (x, z, c, r = .15) => [k.cyl(r * .5, r * 1.15, .3, q(x), .2, q(z), c, { seg: 7 })];
    const pawn = (x, z, c) => [base(x, z, c, .13), k.ball(.105, q(x), .4, q(z), c, { seg: 6 })], tower = (x, z, c) => [base(x, z, c), k.cyl(.14, .1, .2, q(x), .43, q(z), c, { seg: 6 }), [0, 1, 2, 3].map(i => k.slab(.07, .08, .07, q(x) + Math.sin(i * 1.57 + .78) * .1, .56, q(z) + Math.cos(i * 1.57 + .78) * .1, c))];
    const royal = (x, z, c, king) => [base(x, z, c, .17), k.cyl(.13, .08, .34, q(x), .5, q(z), c, { seg: 7 }), king ? [k.slab(.05, .2, .05, q(x), .78, q(z), C.flagYellow), k.slab(.14, .05, .05, q(x), .79, q(z), C.flagYellow)] : [k.ball(.055, q(x), .74, q(z), C.flagYellow, { seg: 6 }), [0, 1, 2, 3, 4].map(i => k.cyl(0, .035, .1, q(x) + Math.sin(i * 1.257) * .1, .71, q(z) + Math.cos(i * 1.257) * .1, c, { seg: 4 }))], k.ring(.12, .02, q(x), .36, q(z), C.flagYellow, { rx: Math.PI / 2, seg: 3, n: 7 })];
    return [k.box(3.98, .04, 3.98, 0, .02, 0, C.woodDark, { r: .01 }), k.slab(3.84, .01, 3.84, 0, .042, 0, '#efe2bf'), Array.from({ length: 32 }, (_, i) => { const z = Math.floor(i / 4), x = (i % 4) * 2 + (z % 2 ? 0 : 1); return k.slab(.48, .01, .48, q(x), .047, q(z), '#5a7a4a'); }),
      royal(3, 0, B), royal(4, 0, B, true), tower(0, 0, B), tower(7, 0, B), [1, 5, 6].map(x => pawn(x, 1, B)), pawn(3, 3, B), royal(3, 7, W), royal(4, 7, W, true), tower(0, 7, W), tower(7, 7, W), [0, 2, 5, 7].map(x => pawn(x, 6, W))];
  },
  parts: k => {
    const { C } = k, W = '#fdf6e3';
    return { horse: { at: [q(1), .05, q(5)], model: [k.cyl(.15, .17, .08, 0, .04, 0, W, { seg: 7 }), k.box(.16, .36, .2, 0, .24, -.02, W, { r: .04, top: [.85, .8] }), k.box(.15, .15, .32, 0, .44, .08, W, { r: .04, rx: .35 }), [-1, 1].map(s => [k.cyl(0, .03, .09, s * .045, .57, -.03, W, { seg: 4 }), k.ball(.02, s * .076, .49, .08, C.dark, { rough: 1 })]), k.slab(.04, .38, .06, 0, .36, -.13, C.orange), k.slab(.09, .02, .02, 0, .36, .22, C.red)] },
      pawn: { at: [q(4), .05, q(4)], model: [k.cyl(.13, .15, .08, 0, .04, 0, W, { seg: 7 }), k.cyl(.065, .11, .22, 0, .19, 0, W, { seg: 6 }), k.ball(.105, 0, .35, 0, W, { seg: 6 }), [-1, 1].map(s => k.ball(.016, s * .035, .37, -.095, C.dark, { rough: 1 }))] } };
  },
  // the horse hops an L and back; a pawn is pushed when children play
  move: (t, busy) => { const P = [[0, 0], [1, -2], [3, -3], [1, -2]], T = busy ? 1.4 : 4, n = Math.floor(t / T) % 4, f = Math.max(0, (t / T % 1 - .75) * 4), a = P[n], b = P[(n + 1) % 4]; return { horse: { x: (a[0] + (b[0] - a[0]) * f) * .48, z: (a[1] + (b[1] - a[1]) * f) * .48, y: Math.sin(f * Math.PI) * .5, ry: Math.PI + Math.sin(t) * .3 }, pawn: busy ? { z: -Math.max(0, Math.sin(t * 1.5)) * .48 } : {} }; },
  use: { spots: [{ x: .24, z: .85, rot: Math.PI, anim: 'wash' }, { x: -.72, z: -.72, rot: 0, anim: 'point' }, { x: 1.68, z: .24, rot: -Math.PI / 2, anim: 'idle' }], seconds: 10, icon: '♟️', say: ['Шах!', 'Конь, стой!'] },
};
