// The class hamster. When children watch, it runs too fast and goes round with the wheel.
export default {
  name: 'Хомяк', cost: 60,
  place: 'floor', size: [1, 1], rooms: ['class', 'staff'], back: true, solid: true,
  model: k => {
    const { C } = k, x1 = .43, z0 = -.46, z1 = -.02, y0 = .5, y1 = 1.1;
    return [
      k.box(.94, .05, .52, 0, .44, -.23, C.woodLight), [-1, 1].map(a => [z0 + .03, z1].map(z => k.slab(.05, .42, .05, a * .42, .21, z, C.woodDark))),
      k.box(x1 * 2 + .04, .09, z1 - z0 + .04, 0, .51, (z0 + z1) / 2, C.blue), k.slab(x1 * 2 - .04, .02, z1 - z0 - .04, 0, .56, (z0 + z1) / 2, C.woodLight),
      Array.from({ length: 8 }, (_, i) => k.slab(.012, y1 - y0, .012, -x1 + i * x1 * 2 / 7, (y0 + y1) / 2, z0, C.metal)), [z0, z1].map(z => k.slab(x1 * 2, .025, .025, 0, y1, z, C.blue)), [-1, 1].map(s => [k.slab(.025, .025, z1 - z0, s * x1, y1, (z0 + z1) / 2, C.blue), k.slab(.02, y1 - y0, .02, s * x1, (y0 + y1) / 2, z1, C.metal)]), k.ring(.09, .014, 0, y1 + .02, (z0 + z1) / 2, C.red, { arc: Math.PI, seg: 4, n: 7 }),
      k.box(.24, .17, .2, -.26, .65, -.32, C.red), k.prism(.28, .12, .26, -.26, .735, -.32, C.flagYellow), k.disc(.06, -.26, .63, -.217, C.dark), k.cyl(.05, .04, .04, -.3, .59, -.1, '#fff', { seg: 8 }), k.cyl(0, .025, .1, -.27, .64, -.1, C.orange, { seg: 5, rz: 1.1 }),
      k.bar([.17, .82, -.42], [.17, .56, -.42], .015, C.metalDark), k.bar([.17, .82, -.42], [.17, .82, -.3], .015, C.metalDark),
    ];
  },
  parts: k => {
    const { C } = k, F = '#d98f45';
    return {
      wheel: { at: [.17, .82, -.26], model: [k.ring(.22, .014, 0, 0, .06, C.flagYellow, { seg: 4, n: 16 }), k.ring(.22, .014, 0, 0, -.08, C.flagYellow, { seg: 4, n: 16 }), Array.from({ length: 10 }, (_, i) => k.slab(.012, .012, .15, Math.sin(i * .628) * .22, Math.cos(i * .628) * .22, -.01, C.red)), [0, 1].map(i => k.slab(.43, .014, .012, 0, 0, -.08, C.flagYellow, { rz: i * Math.PI / 2 }))] },
      pet: { at: [.17, .82, -.26], model: [k.ball(.085, 0, -.125, 0, F, { seg: 9, s: [1.25, .9, .9] }), k.ball(.06, .085, -.1, 0, F, { seg: 8 }), k.ball(.05, .0, -.145, .035, '#fff', { seg: 6 }), k.ball(.035, .12, -.12, 0, '#fff', { seg: 6 }), k.ball(.012, .15, -.105, 0, '#e35d7b', { rough: 1 }), [-1, 1].map(s => [k.ball(.022, .07, -.045, s * .04, '#8a5328', { rough: 1 }), k.ball(.011, .125, -.085, s * .037, C.dark, { rough: 1 })]), [-.05, .05].map(x => k.slab(.03, .03, .07, x, -.195, 0, '#f0b9a0'))] },
    };
  },
  move: (t, busy) => { const u = t % 3.2; return { wheel: { rz: t * (busy ? 13 : 5) }, pet: { rz: busy && u > 2 ? (u - 2) / 1.2 * Math.PI * 4 : Math.sin(t * (busy ? 17 : 8)) * .09, y: Math.abs(Math.sin(t * (busy ? 26 : 12))) * .012 } }; },
  use: { spots: [{ x: -.15, z: .65, rot: Math.PI, anim: 'point' }, { x: .85, z: -.1, rot: -Math.PI / 2, anim: 'cheer' }], seconds: 7, icon: '🐹', say: ['Быстрее!', 'Держись!'] },
};
