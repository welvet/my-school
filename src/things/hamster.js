import { face } from './lib/face.js';
// The class hamster. When children watch, it runs too fast and goes round with the wheel.
export default {
  name: 'Хомяк', cost: 60,
  place: 'floor', size: [1, 1], rooms: ['class', 'staff', 'fklass'], back: true, solid: true,
  model: k => {
    const { C } = k, x1 = .42, z0 = -.34, z1 = .14, y1 = 1.14, m = (z0 + z1) / 2, q = { own: 1, seg: 7 };
    return [
      k.pad(.98, .1, .64, 0, .42, m, C.woodLight, { R: .16 }), [-1, 1].map(a => [-1, 1].map(b => k.leg(a * .4, m + b * .24, a * .35, .4, m + b * .19, .055, C.wood, C.red))),
      k.box(x1 * 2 + .08, .15, z1 - z0 + .08, 0, .53, m, C.blue, { r: .05, R: .12 }), k.pillow(x1 * 2 - .02, .06, z1 - z0 - .02, 0, .61, m, C.sand, { p: 6, sx: 10, sy: 5 }),
      [-.21, 0, .21].map(x => k.bar([x, .58, z0], [x, y1, z0], .016, C.metal, { own: 1, seg: 5 })), [z0, z1].map(z => k.bar([-x1, y1, z], [x1, y1, z], .04, C.blue, q)), [-1, 1].map(s => [k.bar([s * x1, y1, z0], [s * x1, y1, z1], .04, C.blue, q), k.bar([s * x1, .55, z1], [s * x1, y1, z1], .032, C.blue, q), k.bar([s * x1, .55, z0], [s * x1, y1, z0], .032, C.blue, q)]),
      // house, bowl with a carrot
      k.box(.26, .2, .24, -.24, .7, -.18, C.red, { r: .04, n: 1 }), k.cookie([[-.2, 0], [.2, 0], [0, .16]], .32, -.24, .77, -.18, C.flagYellow, { r: .03, R: .05, n: 1, nR: 2 }), k.pillow(.13, .15, .04, -.24, .67, -.055, C.dark, { p: 2.4, sx: 8, sy: 5 }), k.bar([-.31, .66, .06], [-.15, .67, .08], .045, C.orange, { own: 1, t2: .02, seg: 7 }), k.pillow(.1, .06, .1, -.36, .67, .05, C.leaf, { p: 2, sx: 6, sy: 4 }),
    ];
  },
  parts: k => {
    const { C } = k, F = C.wood, o = { p: 2.3, sx: 9, sy: 6 };
    return {
      wheel: { at: [.17, .87, -.1], model: [k.ring(.25, .028, 0, 0, -.1, C.flagYellow, { seg: 6, n: 16 }), k.ring(.25, .012, 0, 0, .1, C.flagYellow, { seg: 6, n: 16 }), Array.from({ length: 8 }, (_, i) => k.slab(.05, .02, .2, Math.sin(i * .785) * .245, Math.cos(i * .785) * .245, 0, C.orange, { rz: -i * .785 })), [0, 1].map(i => k.slab(.48, .03, .02, 0, 0, -.1, C.flagYellow, { rz: i * Math.PI / 2 }))] },
      // the body runs to the right, the face looks at whoever watches
      pet: { at: [.17, .87, -.1], model: [k.pillow(.3, .22, .22, -.03, -.12, 0, F, o), k.pillow(.2, .15, .16, -.03, -.15, .05, C.white, { ...o, sx: 8, sy: 5 }), k.pillow(.2, .19, .19, .07, -.05, .04, F, o), [-1, 1].map(s => k.pillow(.07, .075, .04, .06 + s * .075, .045, .01, C.woodDark, { p: 2, sx: 7, sy: 4 })), k.pillow(.13, .09, .07, .08, -.085, .115, C.white, { ...o, sx: 8, sy: 5 }), face(k, .08, -.035, .13, .18, { ry: .15, nose: C.red }), [-.1, .04].map(x => k.pillow(.08, .045, .1, x, -.22, .02, C.woodLight, { p: 2.3, sx: 6, sy: 4 }))] },
    };
  },
  move: (t, busy) => { const u = t % 3.2; return { wheel: { rz: t * (busy ? 13 : 5) }, pet: { rz: busy && u > 2 ? (u - 2) / 1.2 * Math.PI * 4 : Math.sin(t * (busy ? 17 : 8)) * .09, y: Math.abs(Math.sin(t * (busy ? 26 : 12))) * .012 } }; },
  use: { spots: [{ x: -.15, z: .65, rot: Math.PI, anim: 'point' }, { x: .85, z: -.1, rot: -Math.PI / 2, anim: 'cheer' }], seconds: 7, icon: '🐹', say: ['Быстрее!', 'Держись!'] },
};
