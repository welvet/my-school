// A skier glides over the yard, and behind him rolls a snowball that gets bigger and bigger. It only wants to come along. Click: it jumps, he waves.
import { ease, hop } from './lib/walk.js';
const V = 2.7, LOOKS = [['#f6c39a', '#c7522a', 2, '#ed695c', '#41598d'], ['#8d5a3b', '#22222b', 1, '#f9ca56', '#4d4d68'], ['#ffd9b8', '#e0b04f', 0, '#579adc', '#387e7e']].map(([skin, hair, style, shirt, pants]) => ({ skin, hair, style, shirt, pants }));
export default {
  name: 'Лыжник', often: 3, needs: ['winter'], size: .55, mid: .5,
  models: k => { const { C } = k, W = k.mix(C.white, C.glass, .12), B = k.mix(C.white, C.blue, .22); return { ball: { body: { at: [0, 0, 0], model: [k.pillow(1, 1, 1, 0, 0, 0, W, { p: 2, sx: 16, sy: 11 }), Array.from({ length: 9 }, (_, i) => { const u = 1 - (i + .5) / 9 * 2, r = Math.sqrt(1 - u * u), a = i * 2.4; return k.pillow(.34, .34, .34, Math.cos(a) * r * .38, u * .38, Math.sin(a) * r * .38, i % 3 ? W : B, { p: 2.2, sx: 8, sy: 6 }); }), k.bar([.1, .4, .2], [.22, .66, .3], .025, C.woodDark, { own: 1, seg: 5 }), k.pillow(.16, .05, .1, .25, .66, .32, C.leaf, { p: 2.2, sx: 6, sy: 4, rz: .4 })] } } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, a = y.edge(s), b = y.edge(-s), m = y.spot(.9); let w = null; if (a && b) { const one = m && y.way(a, m), two = one && y.way(m, b); w = one && two ? [one, two] : [y.way(a, b)]; } if (!w || !w[0]) return null; const long = w.reduce((n, q) => n + q.length, 0); return long < 10 ? null : { w, long, look: y.pick(LOOKS) }; },
  on(p, d) { for (const q of p.w) { if (d <= q.length || q === p.w.at(-1)) return q.at(d); d -= q.length; } },
  move(t, p, h) { const d = t * V, back = 1.5 + 1.1 * Math.min(1, d / p.long); if (d - back > p.long) return null; const e = Math.max(0, d - back), k = .22 + .78 * ease(e / p.long), a = this.on(p, e), out = Math.min(1, (d - 1) / 1.2, (p.long + back - d) / 1); return { ...a, y: k * .5 + hop(h, .5) * .7, s: d < 1 ? 0 : Math.max(.01, k * out), size: .3 + k * .35, mid: 0, dark: [.95, .95], parts: { body: { rx: e / (k * .5) * .8 } } }; },
  folk(t, p, h) { const d = t * V; if (d > p.long) return []; const a = this.on(p, d); return [{ look: p.look, x: a.x, z: a.z, rot: a.ry, anim: 'ski', wow: h < 1.5 }]; },
  cues: () => [[1, [[500, 0, .25, .03, 'sine', 700], [520, .8, .25, .03, 'sine', 720]]]], sound: [[300, 0, .12, .08, 'sine', 620], [620, .14, .1, .05, 'sine', 420]],
};
