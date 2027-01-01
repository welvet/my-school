// Spring hares: three hop over the young grass, stop, sit up and sniff. The last one always hops the wrong way round. Click: they all jump.
import { near, hop } from './lib/walk.js';
const V = 2.1, STOP = 2.6;
export default {
  name: 'Зайцы', often: 1.6, needs: ['spring'], size: .42, mid: .35, many: { hare: 3 },
  models: k => { const { C } = k, F = k.mix(C.wood, C.woodDark, .35), L = k.mix(C.cream, C.white, .3), P = k.PINK;
    return { hare: {
      body: { model: [k.pillow(.3, .3, .46, 0, .22, 0, F, { p: 2.3, sx: 9, sy: 6 }), k.pillow(.2, .2, .28, 0, .17, .1, L, { p: 2.2, sx: 6, sy: 4 }), k.pillow(.14, .14, .13, 0, .27, -.25, C.white, { p: 2, sx: 6, sy: 4 }), [-1, 1].map(s => [k.pillow(.14, .2, .26, s * .12, .15, -.1, F, { p: 2.3, sx: 6, sy: 4 }), k.pillow(.09, .06, .22, s * .12, .035, -.02, L, { p: 2.5, sx: 5, sy: 3 }), k.pillow(.07, .15, .08, s * .07, .08, .18, F, { p: 2.4, sx: 5, sy: 3 })])] },
      head: { on: 'body', at: [0, .38, .2], model: [k.pillow(.26, .25, .26, 0, .05, .02, F, { p: 2.3, sx: 10, sy: 7 }), k.pillow(.16, .11, .1, 0, 0, .12, L, { p: 2.2, sx: 6, sy: 4 }), k.face(0, .07, .15, .26, { cheeks: P })] },
      earL: { on: 'head', at: [-.07, .15, -.02], model: [k.pillow(.09, .36, .06, 0, .17, 0, F, { p: 2.3, sx: 6, sy: 4 }), k.pillow(.045, .25, .03, 0, .17, .025, P, { p: 2.2, sx: 5, sy: 3 })] },
      earR: { on: 'head', at: [.07, .15, -.02], model: [k.pillow(.09, .36, .06, 0, .17, 0, F, { p: 2.3, sx: 6, sy: 4 }), k.pillow(.045, .25, .03, 0, .17, .025, P, { p: 2.2, sx: 5, sy: 3 })] } } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, a = y.edge(s), m = y.spot(1.1), b = y.edge(-s), one = m && y.way(a, m), two = one && y.way(m, b); return one && two ? { one, two, t1: one.length / V } : null; },
  move(t, p, h) {
    const end = p.t1 + STOP + p.two.length / V + 1.6; if (t > end) return null;
    return [0, 1, 2].map(i => { const u = t - i * .55, still = u > p.t1 && u < p.t1 + STOP, a = u < p.t1 ? p.one.at(Math.max(0, u * V)) : p.two.at(Math.max(0, (u - p.t1 - STOP) * V)), q = ((u * 2.4 + i * .3) % 1 + 1) % 1, up = Math.sin(q * Math.PI), off = (i - 1) * .55, c = Math.cos(a.ry), e = Math.sin(a.ry), w = Math.min(1, Math.max(0, (u - p.t1) * 4)) * Math.min(1, Math.max(0, (p.t1 + STOP - u) * 4)), gone = u < 0 || u > end - 1.65, spin = i === 2 && !still ? Math.sin(u * 1.1) * .5 : 0;
      return { x: a.x + c * off * w, z: a.z - e * off * w, ry: still ? near(a.ry, 0, w) : a.ry + spin, y: (still ? 0 : up * .32) + hop(h - i * .1, .4) * .6, rx: still ? -.5 * w : (q - .5) * -.55, s: gone ? 0 : i === 2 ? 1.05 : 1.35, parts: { head: { rx: still ? .45 * w : 0, ry: still ? Math.sin(t * 2 + i * 2) * .35 : 0 }, earL: { rx: still ? Math.sin(t * 7 + i) * .1 : -.5 - up * .5, rz: .12 }, earR: { rx: still ? 0 : -.5 - up * .4, rz: i === 1 && still ? -.9 : -.12 } } }; });
  },
  sound: [[700, 0, .07, .06, 'sine', 1200], [760, .1, .07, .06, 'sine', 1300], [820, .2, .07, .06, 'sine', 1400]],
};
