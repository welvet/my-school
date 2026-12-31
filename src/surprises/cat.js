// A cat walks along the top of the fence as if it were its own street, sits down, washes a paw, goes on. Click: it arches its back.
import { FENCE } from './lib/yard.js';
import { ease, part, near } from './lib/walk.js';
const V = 1.25;
export default {
  name: 'Кошка', needs: ['fence'], often: 1.5, size: .45, mid: .4,
  models: k => { const { C } = k, F = k.mix(C.orange, C.cream, .22), S = k.mix(C.orange, C.woodDark, .3), W = C.white;
    const leg = (x, z) => ({ at: [x, .24, z], model: [k.bar([0, 0, 0], [0, -.17, 0], .05, F, { own: 1, seg: 8 }), k.pillow(.11, .08, .14, 0, -.2, .02, W, { p: 2.4, sx: 8, sy: 5 })] });
    return { cat: {
      body: { model: [k.pillow(.27, .29, .58, 0, .35, 0, F, { p: 2.7, sx: 14, sy: 9 }), [-.14, 0, .14].map(z => k.pillow(.23, .1, .07, 0, .465, z, S, { p: 2.7, sx: 10, sy: 5 })), k.pillow(.2, .2, .14, 0, .33, .23, W, { p: 2.3, sx: 9, sy: 6 })] },
      head: { on: 'body', at: [0, .52, .31], model: [k.pillow(.36, .3, .3, 0, .06, 0, F, { p: 2.6 }), k.pillow(.18, .11, .1, 0, 0, .13, W, { p: 2.3, sx: 9, sy: 5 }), k.face(0, .06, .155, .34, { nose: k.PINK, cheeks: false }), [-1, 1].map(s => [k.lathe([[.085, 0], [.055, .08], [0, .15]], s * .11, .17, -.02, F, { seg: 7, rz: -s * .2 }), k.lathe([[.045, 0], [.03, .05], [0, .1]], s * .108, .175, .035, k.PINK, { seg: 5, rz: -s * .2 })]), k.pillow(.05, .12, .05, 0, .2, .06, S, { p: 2.2, sx: 6, sy: 5, rx: -.6 })] },
      a: leg(-.09, .18), b: leg(.09, .18), c: leg(-.09, -.18), d: leg(.09, -.18),
      tail: { on: 'body', at: [0, .42, -.27], model: [k.add(k.sweep(Array.from({ length: 7 }, (_, i) => [Math.cos(i / 7 * 6.283) * .05, Math.sin(i / 7 * 6.283) * .05]), [[0, 0, 0], [0, .05, -.12], [0, .2, -.2], [0, .4, -.2], [0, .55, -.13]]), F), k.ball(.058, 0, .56, -.12, W, { seg: 8 })] } } }; },
  plan(y) { // the piece of the fence that is seen best
    const { see } = y, l = []; if (see.z0 < -1) l.push([[Math.max(.5, see.x0), FENCE.z0], [Math.min(43.5, see.x1), FENCE.z0]]); for (const x of [FENCE.x0, FENCE.x1]) if (x > see.x0 + .6 && x < see.x1 - .6) l.push([[x, Math.max(1, see.z0)], [x, Math.min(27, see.z1)]]);
    const p = y.pick(l); if (!p) return null; const q = y.rnd() < .5 ? p : [p[1], p[0]], n = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); return n > 6 ? { a: q[0], b: q[1], n, stop: n * y.between(.35, .6) } : null; },
  move(t, p, h) {
    const t1 = p.stop / V, t2 = t1 + 6, d = t < t1 ? t * V : t < t2 ? p.stop : p.stop + (t - t2) * V, k = d / p.n; if (k > 1) return null; const on = Math.min(1, d * 1.2, (p.n - d) * 1.2), sit = ease(part(t, t1, t1 + .5)) * (1 - ease(part(t, t2 - .5, t2))), ry = Math.atan2(p.b[0] - p.a[0], p.b[1] - p.a[1]), w = d * 7.5, mad = h < 1.5 ? Math.sin(Math.min(1, h / 1.5) * Math.PI) ** .5 : 0;
    const wash = sit * (Math.sin((t - t1) * 1.1) > 0 ? 1 : 0), s = (1 - sit) * .55, turn = near(0, -ry, .0) + Math.max(-1.35, Math.min(1.35, near(0, -ry, 1)));
    return { x: p.a[0] + (p.b[0] - p.a[0]) * k, z: p.a[1] + (p.b[1] - p.a[1]) * k, y: FENCE.y + .01 - (1 - ease(on)) * .5 + (mad ? .08 * mad : 0), over: true, ry, s: on * 1.15, parts: { body: { rx: -sit * .72, z: sit * .15, y: mad * .08, s: [1, 1 + mad * .28, 1 - mad * .16] }, head: { ry: turn * Math.max(sit * (1 - wash * .3), (1 - sit) * (.45 + Math.sin(t * .9) * .35)), rx: sit * .68 + wash * (.35 + Math.sin(t * 9) * .12), y: sit * .05 }, a: { rx: Math.sin(w) * s, z: -sit * .04 }, b: { rx: -Math.sin(w) * s - wash * (2.25 + Math.sin(t * 9) * .15), y: wash * .13, z: -sit * .04, rz: -wash * .25 }, c: { rx: -Math.sin(w) * s - sit * 1.2, y: -sit * .12, z: sit * .06 }, d: { rx: Math.sin(w) * s - sit * 1.2, y: -sit * .12, z: sit * .06 }, tail: { rz: Math.sin(t * 2.2) * .35, rx: sit * .25, s: 1 + mad * .5 } } };
  },
  sound: [[620, 0, .14, .09, 'triangle', 980], [980, .13, .3, .09, 'triangle', 520]],
};
