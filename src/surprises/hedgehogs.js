// A hedgehog mother and her children in a row. The last one looks at everything and has to hurry. Click: five balls.
import { ease, part } from './lib/walk.js';
const V = 1.05, GAP = [0, .72, 1.3, 1.85, 2.5];
export default {
  name: 'Ежи', needs: ['summer'], size: .34, mid: .2, many: { mum: 1, kid: 4, ball: 5 },
  models: k => { const { C } = k, B = k.mix(C.woodDark, C.dark, .25), T = k.mix(C.wood, C.cream, .15), L = k.mix(C.wood, C.cream, .5);
    // a fat coat with short blunt spikes in rows
    const coat = (n, seg) => [k.pillow(.36, .3, .44, 0, .17, -.05, B, { p: 2.3, sx: seg, sy: 6 }), Array.from({ length: n }, (_, i) => { const y = 1 - (i + .5) / n * .95, r = Math.sqrt(1 - y * y), a = i * 2.4, x = Math.sin(a) * r, z = Math.cos(a) * r; return z > .72 ? [] : k.bar([x * .15, .17 + y * .12, z * .19 - .05], [x * .235, .17 + y * .2, z * .27 - .09], .026, i % 3 ? T : L, { own: 1, t2: .009, seg: 3, open: 1 }); })];
    const hog = (n, seg) => ({ body: { model: [coat(n, seg), k.pillow(.27, .22, .2, 0, .13, .14, L, { p: 2.3, sx: 8, sy: 4 }), k.bar([0, .115, .2], [0, .13, .32], .05, L, { own: 1, t2: .026, seg: 6, open: 1 }), k.pillow(.065, .06, .06, 0, .137, .345, C.dark, { p: 2, sx: 6, sy: 4 }), [-1, 1].map(s => [k.pillow(.055, .08, .03, s * .07, .185, .225, C.dark, { p: 2, sx: 6, sy: 4, rx: -.4 }), k.disc(.011, s * .07 + .008, .205, .243, C.white, { seg: 5, rx: -.5 }), k.pillow(.075, .075, .04, s * .115, .23, .1, T, { p: 2, sx: 6, sy: 3 })])] },
      feet: { model: [-1, 1].map(s => k.pillow(.09, .05, .12, s * .1, .025, s * .1, L, { p: 2.4, sx: 5, sy: 3 })) }, feet2: { model: [-1, 1].map(s => k.pillow(.09, .05, .12, s * .1, .025, -s * .1, L, { p: 2.4, sx: 5, sy: 3 })) } });
    return { mum: hog(40, 14), kid: hog(13, 8), ball: { body: { model: [k.pillow(.36, .34, .36, 0, .17, 0, B, { p: 2, sx: 10, sy: 7 }), Array.from({ length: 26 }, (_, i) => { const y = 1 - (i + .5) / 26 * 1.7, r = Math.sqrt(1 - y * y), a = i * 2.4, q = [Math.sin(a) * r, y, Math.cos(a) * r]; return k.bar(q.map((v, j) => v * .15 + (j === 1 ? .17 : 0)), q.map((v, j) => v * .235 + (j === 1 ? .17 : 0)), .026, i % 3 ? T : L, { own: 1, t2: .009, seg: 3, open: 1 }); })] } } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, a = y.edge(s), b = y.edge(-s), m = y.spot(.6), one = y.way(a, m), two = y.way(m, b); if (!one || !two) return null; const w = y.way(a, m) && { one, two }; return { ...w, length: one.length + two.length, late: one.length * .75 }; },
  move(t, p, h) {
    const at = d => d < p.one.length ? p.one.at(d) : p.two.at(d - p.one.length); if (t * V > p.length + 2.6) return null;
    return GAP.map((g, i) => { let d = t * V - g; if (i === 4) { const q = part(d, p.late - 1.5, p.late); d -= 1.5 * ease(q) - 1.5 * ease(part(d, p.late + .6, p.late + 2)); } // the last one stops, then runs
      const big = !i, s = big ? 1.5 : .92 + (i % 2) * .1, a = at(Math.max(0, d)), step = Math.sin(d * (big ? 13 : 19)); if (d <= 0) return { m: big ? 'mum' : 'kid', ...a, s: 0 };
      if (h < 1.8) { const u = h - i * .06, k = Math.min(1, Math.max(0, u / .12)); return { m: 'ball', ...a, y: Math.max(0, Math.sin(Math.min(1, u / .35) * Math.PI)) * .22, rz: Math.sin(h * 30) * .05 * (h > 1.2), s: s * (.8 + .3 * k), dark: [.36, .36] }; }
      return { m: big ? 'mum' : 'kid', ...a, s, y: Math.abs(step) * .02, rz: step * .06, dark: [.34, .46], parts: { feet: { z: step * .05 }, feet2: { z: -step * .05 } } }; });
  },
  sound: [[1900, 0, .04, .05, 'square', 1200], [1700, .07, .04, .05, 'square', 1100], [2000, .14, .04, .05, 'square', 1300]],
};
