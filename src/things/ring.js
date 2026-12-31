import { face } from './lib/face.js';
// The rug for the morning circle: a flower with nine petals, one for each. The flower itself is always glad to see everybody.
const N = 9, A = i => Math.PI + i * Math.PI * 2 / N, R = 1.04; // petal 0 is at the far side: the teacher looks at us
export default {
  name: 'Круглый ковёр', cost: 60,
  place: 'floor', size: [3, 3], rooms: ['fklass'], max: 1, unlock: 'fklass',
  model: k => {
    const { C } = k, col = [C.cream, C.red, C.flagYellow, C.blue, C.orange, C.green, C.red, C.flagYellow, C.teal];
    return [
      k.cyl(1.2, 1.2, .03, 0, .015, 0, C.leafLight, { seg: 36, r: .01 }),
      col.map((c, i) => k.pillow(.75, .07, .86, Math.sin(A(i)) * R, .021, Math.cos(A(i)) * R, c, { p: 2.7, sx: 14, sy: 4, ry: A(i) })),
      k.cyl(.74, .76, .05, 0, .035, 0, C.cream, { seg: 32, r: .02 }), k.cyl(.4, .42, .06, 0, .05, 0, C.flagYellow, { seg: 24, r: .025 }),
      // letters, shapes and dots to count, in turn
      Array.from({ length: N }, (_, i) => {
        const x = Math.sin(A(i) + .35) * .58, z = Math.cos(A(i) + .35) * .58, c = [C.red, C.blue, C.green, C.orange][i % 4], q = i / 3 | 0, dot = (r, X, Z, seg, rz = 0) => k.disc(r, x + X, .068, z + Z, c, { rx: -Math.PI / 2, rz, seg });
        return i % 3 === 0 ? k.text('ABC'[q], x, .064, z, .032, c, { rx: -Math.PI / 2 }) : i % 3 === 1 ? dot(.12, 0, 0, [3, 4, 16][q], [Math.PI / 2, Math.PI / 4, 0][q]) : Array.from({ length: q + 1 }, (_, j) => dot(.05, (j - q / 2) * .115, j === 1 && q > 1 ? -.08 : 0, 10));
      }),
      face(k, 0, .085, -.02, .56, { rx: -Math.PI / 2 + .12, nose: C.orange }),
      // the teacher's petal carries a star
      k.cookie(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = i % 2 ? .11 : .22; return [Math.sin(a) * q, Math.cos(a) * q, .02]; }), .03, 0, .054, -R - .06, C.orange, { r: .008, n: 1, nR: 1, rx: -Math.PI / 2 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.2, sx: 9, sy: 6 };
    return {
      bug: { at: [0, .06, 0], model: [k.pillow(.2, .15, .22, 0, .06, 0, C.red, o), k.pillow(.13, .11, .1, 0, .055, .11, C.dark, { ...o, sx: 7, sy: 4 }), [-1, 1].map(s => [k.disc(.026, s * .05, .125, -.03, C.dark, { rx: -1.4, seg: 7 }), k.ball(.022, s * .035, .1, .145, C.white, { seg: 6 })])] },
      ball: { at: [0, .19, 0], model: [k.ball(.13, 0, 0, 0, C.blue, { seg: 11 }), k.ring(.126, .018, 0, 0, 0, C.white, { seg: 6, n: 14 })] },
    };
  },
  // alone: a ladybird walks along the letters and shapes. busy: the ball rolls through the circle, from one child to another
  move: (t, busy) => {
    const a = -t * .35; if (!busy) return { bug: { x: Math.sin(a) * .58, z: Math.cos(a) * .58, ry: a - Math.PI / 2, rz: Math.sin(t * 12) * .06 }, ball: { s: 0 } };
    const n = Math.floor(t / 1.6), f = Math.min(1, t / 1.6 % 1 * 1.35), p = i => A(i * 4 % N), x = q => Math.sin(q) * .62, z = q => Math.cos(q) * .62, u = p(n), v = p(n + 1), dx = x(v) - x(u), dz = z(v) - z(u);
    return { bug: { s: 0 }, ball: { x: x(u) + dx * f, z: z(u) + dz * f, ry: Math.atan2(dx, dz), rx: f * 9 } };
  },
  // the first spot is the teacher's, the other eight belong to the children
  use: { spots: Array.from({ length: N }, (_, i) => ({ x: Math.sin(A(i)) * R, y: .05, z: Math.cos(A(i)) * R, rot: A(i) + Math.PI, anim: 'sit', ...(i ? {} : { teacher: true }) })), seconds: 12, icon: '🌼', say: ['Мяч ко мне!', 'Все тут?'] },
};
