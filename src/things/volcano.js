import { face } from './lib/face.js';
// The best science lesson: soda, vinegar and far too much of both.
export default {
  name: 'Вулкан', cost: 45,
  place: 'floor', size: [1, 1], back: true, solid: true,
  model: k => {
    const { C } = k, S = C.woodDark, z = -.09;
    return [
      k.pad(.98, .11, .64, 0, .45, z, C.woodLight, { R: .17 }), [-1, 1].map(a => [-1, 1].map(b => k.leg(a * .4, z + b * .24, a * .34, .42, z + b * .19, .055, C.wood, C.red))), k.box(.86, .05, .54, 0, .52, z, C.leafLight, { r: .02, R: .15, n: 1 }),
      k.cyl(.13, .31, .4, 0, .72, -.13, S, { seg: 16, r: .03, belly: -.03 }), k.disc(.1, 0, .925, -.13, C.dark, { rx: -Math.PI / 2, seg: 14 }), k.ring(.115, .05, 0, .905, -.13, C.red, { rx: Math.PI / 2, seg: 7, n: 14 }),
      [.95, -1.05].map((a, i) => k.bar([Math.sin(a) * .13, .88, -.13 + Math.cos(a) * .13], [Math.sin(a) * .25, .68 - i * .06, -.13 + Math.cos(a) * .25], .045, i ? C.orange : C.red, { own: 1, t2: .055, seg: 7 })), face(k, 0, .72, .135, .3, { rx: -.6, nose: false, cheeks: C.orange, eyes: C.dark }),
      // trees, soda, and a dinosaur that has seen this before
      [[-.36, -.24], [.35, -.26]].map(([x, q]) => [k.cyl(.02, .1, .22, x, .66, q, C.leaf, { seg: 10 })]), k.cyl(.05, .075, .14, -.33, .61, .12, C.water, { seg: 10 }), k.ball(.04, -.33, .7, .12, C.orange, { seg: 7 }),
      k.pillow(.17, .13, .11, .28, .61, .09, C.teal, { p: 2.4, sx: 9, sy: 6 }), k.bar([.33, .63, .1], [.36, .75, .11], .035, C.teal, { own: 1, seg: 7 }), k.pillow(.13, .09, .1, .38, .79, .13, C.teal, { p: 2.5, sx: 8, sy: 5 }), k.bar([.22, .6, .09], [.13, .56, .11], .04, C.teal, { own: 1, t2: .015, seg: 6 }), [-1, 1].map(s => k.ball(.015, .4 + s * .03, .82, .175, C.dark, { seg: 6 })),
    ];
  },
  parts: k => { const { C } = k; return { ...Object.fromEntries([0, 1, 2, 3].map(i => ['b' + i, { at: [0, .9, -.13], model: [k.ball(.065 - i % 3 * .008, 0, 0, 0, [C.red, C.orange, C.flagYellow][i % 3], { seg: 7 })] }])), smoke: { at: [0, .95, -.13], model: [k.pillow(.18, .15, .17, 0, 0, 0, C.white, { p: 2.1, sx: 7, sy: 4 }), k.pillow(.14, .12, .13, .09, .05, 0, C.white, { p: 2.1, sx: 7, sy: 4 }), k.pillow(.12, .1, .12, -.08, .04, .02, C.white, { p: 2.1, sx: 7, sy: 4 })] } }; },
  move: (t, busy) => { const u = t * .45 % 1, m = { smoke: { y: u * .5, x: Math.sin(t) * .05, ry: t, s: Math.sin(u * Math.PI) * (busy ? 1.8 : .9) + .001 } }; for (let i = 0; i < 4; i++) { const v = (t * 1.1 + i / 4) % 1, a = i * 2.4; m['b' + i] = busy ? { x: Math.sin(a) * v * .36, z: Math.cos(a) * v * .3, y: v * 2.4 - v * v * 2.7, s: v < .95 ? 1.2 : .001 } : { y: i < 2 ? -.01 + Math.abs(Math.sin(t * 2 + i)) * .03 : -.05, s: .8 }; } return m; },
  use: { spots: [{ x: -.3, z: .8, rot: Math.PI, anim: 'cheer' }, { x: .35, z: .8, rot: Math.PI, anim: 'jump' }], seconds: 6, icon: '🌋', say: ['Бабах!', 'Ещё соды!'] },
};
