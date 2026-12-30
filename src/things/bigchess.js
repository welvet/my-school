import { face } from './lib/face.js';
// Chess as tall as a first-grader. The white horse does not follow the rules.
const q = i => -1.68 + i * .48;
export default {
  name: 'Шахматы', cost: 110,
  place: 'yard', size: [4, 4],
  model: k => {
    const { C } = k, W = C.porcelain, B = C.teal, G = C.flagYellow, body = (x, z, c, h, r) => k.cyl(r * .42, r, h, q(x), .05 + h / 2, q(z), c, { open: 1 });
    const pawn = (x, z, c) => [body(x, z, c, .32, .17), k.ball(.125, q(x), .43, q(z), c, { seg: 7 })], tower = (x, z, c) => [body(x, z, c, .4, .2), k.cyl(.17, .13, .18, q(x), .5, q(z), c, { seg: 9, r: 0 }), [0, 1, 2, 3].map(i => k.box(.11, .1, .11, q(x) + Math.sin(i * 1.57 + .78) * .12, .62, q(z) + Math.cos(i * 1.57 + .78) * .12, c, { r: 0, ry: i * 1.57 + .78 }))];
    const royal = (x, z, c, king) => [body(x, z, c, .56, .21), k.cyl(.17, .09, .16, q(x), .66, q(z), c, { seg: 10, r: 0 }), k.cyl(.14, .15, .05, q(x), .56, q(z), G, { open: 1 }), king ? [k.box(.075, .25, .075, q(x), .86, q(z), G, { r: 0 }), k.box(.2, .075, .075, q(x), .88, q(z), G, { r: 0 })] : [k.ball(.085, q(x), .78, q(z), G, { seg: 6 }), [0, 1, 2, 3].map(i => k.cyl(0, .055, .13, q(x) + Math.sin(i * 1.57 + .78) * .13, .79, q(z) + Math.cos(i * 1.57 + .78) * .13, c, { seg: 4, open: 1 }))]];
    return [k.box(3.98, .05, 3.98, 0, .02, 0, C.woodDark, { r: .02, R: .12, n: 1 }), k.disc(2.71, 0, .0475, 0, C.cream, { rx: -Math.PI / 2, seg: 4, rz: Math.PI / 4 }), Array.from({ length: 32 }, (_, i) => { const z = Math.floor(i / 4), x = (i % 4) * 2 + (z % 2 ? 0 : 1); return k.disc(.339, q(x), .051, q(z), C.leafLight, { rx: -Math.PI / 2, seg: 4, rz: Math.PI / 4 }); }),
      royal(3, 0, B), royal(4, 0, B, true), tower(0, 0, B), tower(7, 0, B), pawn(1, 1, B), pawn(3, 3, B), royal(3, 7, W), royal(4, 7, W, true), tower(0, 7, W), tower(7, 7, W), [2, 6].map(x => pawn(x, 6, W))];
  },
  parts: k => {
    const { C } = k, W = C.porcelain, o = { p: 2.6, sx: 9, sy: 5 };
    return { horse: { at: [q(1), .05, q(5)], model: [k.cyl(.17, .21, .13, 0, .065, 0, W, { seg: 11, r: 0 }), k.cyl(.1, .15, .3, 0, .27, -.02, W, { seg: 10, r: 0 }), k.pillow(.23, .24, .25, 0, .47, 0, W, o), k.pillow(.2, .17, .26, 0, .42, .13, W, o), k.pillow(.1, .34, .13, 0, .48, -.13, C.orange, o),  [-1, 1].map(s => [k.cyl(.01, .045, .12, s * .08, .61, -.03, W, { seg: 6, r: 0 }), k.disc(.013, s * .04, .44, .262, C.dark, { seg: 6, rx: -.3 })]), face(k, 0, .52, .11, .26, { nose: false, mouth: false })] },
      pawn: { at: [q(4), .05, q(4)], model: [k.cyl(.075, .17, .32, 0, .16, 0, W, { seg: 11, r: 0 }), k.ball(.135, 0, .4, 0, W, { seg: 8 }), face(k, 0, .42, -.115, .2, { ry: Math.PI, nose: false })] } };
  },
  // the horse hops an L and back; a pawn is pushed when children play
  move: (t, busy) => { const P = [[0, 0], [1, -2], [3, -3], [1, -2]], T = busy ? 1.4 : 4, n = Math.floor(t / T) % 4, f = Math.max(0, (t / T % 1 - .75) * 4), a = P[n], b = P[(n + 1) % 4]; return { horse: { x: (a[0] + (b[0] - a[0]) * f) * .48, z: (a[1] + (b[1] - a[1]) * f) * .48, y: Math.sin(f * Math.PI) * .5, ry: Math.PI + Math.sin(t) * .3 }, pawn: busy ? { z: -Math.max(0, Math.sin(t * 1.5)) * .48 } : {} }; },
  use: { spots: [{ x: .24, z: .85, rot: Math.PI, anim: 'wash' }, { x: -.72, z: -.72, rot: 0, anim: 'point' }, { x: 1.68, z: .24, rot: -Math.PI / 2, anim: 'idle' }], seconds: 10, icon: '♟️', say: ['Шах!', 'Конь, стой!'] },
};
