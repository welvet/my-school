import { face } from './lib/face.js';
// Five bricks high, and then: boom. That is the best part.
const H = .23, N = 5, P = [[-.42, .3, 1.2], [.44, .42, -.9], [-.36, -.36, 2], [.44, -.24, .6], [-.02, .5, -.4]]; // where each one lands
export default {
  name: 'Кубики', cost: 25,
  place: 'floor', size: [1, 1], rooms: ['fklass'], unlock: 'fklass',
  model: k => { const { C } = k, n = { r: .04, n: 1, nR: 2 }; return [k.pad(.98, .035, .98, 0, .0175, 0, C.leafLight, { R: .3, r: .012, n: 1, nR: 5 }), k.cookie([[-.17, 0, .03], [-.17, .2, .06], [.17, .2, .06], [.17, 0, .03], [.08, 0, .01], [.08, .09, .05], [-.08, .09, .05], [-.08, 0, .01]], .16, -.3, .03, -.36, C.red, { r: .025, n: 1, nR: 2, ry: .3 }), k.pad(.17, .17, .17, .38, .12, .1, C.white, { r: .025, R: .035, n: 1, nR: 2, ry: .3 }), k.cyl(.075, .075, .2, -.36, .11, .12, C.blue, { rx: Math.PI / 2, ry: .4, seg: 12, r: .025 })]; },
  parts: k => {
    const { C } = k, b = (i, c, w, l, d) => ({ at: [0, .035 + H * i, 0], model: [k.pad(w, H - .004, w, 0, H / 2, 0, c, { r: .03, R: .045, n: 2, nR: 3 }), k.text(l, 0, H * .53, w / 2 - .002, .019, d)] });
    return {
      b0: b(0, C.blue, .29, 'A', C.white), b1: b(1, C.flagYellow, .27, 'B', C.dark), b2: b(2, C.green, .25, 'C', C.white), b3: b(3, C.orange, .24, '1', C.white),
      b4: { at: [0, .035 + H * 4, 0], model: [k.pad(.28, .24, .28, 0, .12, 0, C.red, { r: .035, R: .05, n: 2, nR: 3, top: [.4, .4] }), face(k, 0, .11, .11, .17, { nose: false, cheeks: C.orange, rx: -.35 })] },
    };
  },
  // busy, 7 seconds: every .8 a brick comes down on the tower, on second 5 it falls, lies, and is gathered again. alone: it stands and sways a little
  move: (t, busy) => {
    const m = {}, u = t % 7; for (let i = 0; i < N; i++) {
      const w = Math.sin(t * (busy ? 5 : 1.4)) * .008 * i, turn = Math.sin(i * 2.3) * .14, [x, z, a] = P[i], d = Math.max(0, Math.min(1, (u - .3 - i * .8) / .4 + 1)), f = Math.max(0, Math.min(1, (u - 5 - (N - i) * .03) / .5)), g = Math.max(0, Math.min(1, (u - 6.4) / .5));
      m['b' + i] = !busy ? { x: w, ry: turn } : f ? { x: w + (x - w) * f, z: z * f, y: H * i * (1 - f * f) - H * i, ry: turn + a * f, rz: f < 1 ? f * Math.PI * 2 : 0, s: 1 - g } : { s: d ? .3 + d * .7 : 0, y: (1 - d * d) * .5, x: w, ry: turn + (1 - d) };
    } return m;
  },
  use: { spots: [{ x: -.95, z: .15, rot: Math.PI / 2, anim: 'raise', every: .8, at: .3 }, { x: .95, z: .25, rot: -Math.PI / 2, anim: 'cheer' }], seconds: 14, icon: '🧱', say: ['Ещё один!', 'Бум!'] },
};
