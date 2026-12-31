// A garden gnome that is quite sure nobody sees it walk. When you look, it is a statue. Click: it freezes, whistling.
import { ease, part, near, hop } from './lib/walk.js';
const V = 2.1;
export default {
  name: 'Гном', often: .9, size: .45, mid: .45,
  models: k => { const { C } = k, B = k.mix(C.blue, C.dark, .25), W = k.mix(C.white, C.cream, .3), R = C.red;
    const arm = s => ({ on: 'body', at: [s * .2, .43, 0], model: [k.bar([0, 0, 0], [s * .06, -.16, .04], .062, B, { own: 1, seg: 8 }), k.pillow(.12, .12, .12, s * .07, -.21, .05, C.cream, { p: 2.3, sx: 8, sy: 5 })] });
    const foot = s => ({ at: [s * .1, .06, .03], model: k.pillow(.17, .13, .26, 0, 0, 0, C.woodDark, { p: 2.5, sx: 10, sy: 6 }) });
    return { gnome: { body: { model: [k.lathe([[0, .08], [.2, .08], [.25, .16], [.24, .3], [.17, .47], [0, .52]], 0, 0, 0, B, { seg: 16 }), k.ring(.225, .032, 0, .24, 0, C.dark, { rx: Math.PI / 2, n: 18 }), k.slab(.1, .09, .04, 0, .24, .24, C.yellow)] },
      head: { on: 'body', at: [0, .52, .02], model: [k.pillow(.32, .27, .29, 0, .06, 0, k.mix(C.cream, C.orange, .28), { p: 2.4 }), k.blob([[0, -.02, .06, .15], [-.09, .03, .05, .1], [.09, .03, .05, .1], [0, -.14, .08, .11], [0, -.24, .07, .065]], 0, 0, .06, W, { detail: 4, melt: 28 }), k.pillow(.13, .11, .11, 0, .075, .2, k.mix(C.orange, k.PINK, .6), { p: 2.1, sx: 9, sy: 6 }), [-1, 1].map(s => [k.pillow(.042, .07, .03, s * .08, .13, .145, C.rubber, { p: 2, sx: 7, sy: 4, rx: -.3 }), k.disc(.012, s * .08 + .01, .152, .163, C.white, { seg: 6, rx: -.4 })]), k.lathe([[.2, 0], [.215, .035], [.19, .1], [.125, .27], [.065, .42], [0, .49]], 0, .15, -.03, R, { seg: 16, rx: -.22 })] },
      armL: arm(-1), armR: arm(1), footL: foot(-1), footR: foot(1) } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, P = [y.edge(s)]; let last = P[0]; if (!last) return null; for (let i = 0; i < 3; i++) { const q = y.spot(.7, (x, z) => Math.hypot(x - last[0], z - last[1]) > 2.5); if (!q) return null; P.push(last = q); } P.push(y.edge(y.rnd() < .5 ? s : -s)); const legs = []; let t = 0; for (let i = 1; i < P.length; i++) { const w = y.way(P[i - 1], P[i]); if (!w) return null; legs.push({ w, a: t, b: t += w.length / V, c: t += i < P.length - 1 ? 2.3 : 0 }); } return { legs, end: t }; },
  move(t, p, h) {
    const l = p.legs.find(l => t < l.c) || p.legs.at(-1); if (t >= p.end) return null; const go = t < l.b && h > 1.6, a = l.w.at((Math.min(t, l.b) - l.a) * V), q = t * 17, still = t >= l.b, u = t - l.b, wob = still ? Math.sin(u * 22) * .16 * Math.exp(-u * 5) : 0;
    if (go) return { ...a, y: Math.abs(Math.sin(q / 2)) * .09, rx: .22, rz: Math.sin(q / 2) * .12, s: 1.35, dark: [.4, .4], parts: { footL: { z: Math.sin(q / 2) * .12, y: Math.max(0, Math.cos(q / 2)) * .1 }, footR: { z: -Math.sin(q / 2) * .12, y: Math.max(0, -Math.cos(q / 2)) * .1 }, armL: { rx: -1.1, rz: -.3 }, armR: { rx: -1.1, rz: .3 }, head: { ry: Math.sin(t * 2.4) * .5 } } }; // on tiptoe
    return { ...a, ry: near(a.ry, 0, h < 1.6 ? 1 : ease(u / .12)), rz: wob + (h < 1.6 ? Math.sin(h * 24) * .14 * Math.exp(-h * 4) : 0), y: h < .3 ? hop(h) * .25 : 0, s: 1.35, dark: [.4, .4], parts: { armL: { rz: .1 }, armR: { rz: -.1 }, head: { ry: u > 1.6 && h > 2 ? Math.sin((u - 1.6) * 9) * .5 : 0 } } };
  },
  sound: [[1400, 0, .16, .07, 'sine', 1700], [1700, .2, .16, .07, 'sine', 1300], [1300, .42, .3, .07, 'sine', 1900]],
};
