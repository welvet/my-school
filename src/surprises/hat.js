// The wind has taken a straw hat. It rolls over the lawn like a wheel, and its owner runs behind. Click: the hat jumps out of reach again.
import { hop, ease, part, near } from './lib/walk.js';
const V = 2.9;
export default {
  name: 'Шляпа', often: .9, size: .5, mid: .45,
  models: k => { const { C } = k, S = k.mix(C.sand, C.yellow, .3); return { hat: { hat: { model: k.at(0, 0, 0, 0, () => { k.lathe([[0, -.03], [.5, -.05], [.54, -.02], [.5, .02], [.29, .03]], 0, 0, 0, S, { seg: 22 }); k.lathe([[.3, .0], [.29, .16], [.24, .26], [.1, .29], [0, .27]], 0, 0, 0, S, { seg: 18, light: k.mix(S, C.white, .3) }); k.lathe([[.305, .02], [.318, .06], [.312, .12], [.295, .14]], 0, 0, 0, C.red, { seg: 18 }); k.pillow(.14, .1, .05, .06, .08, .31, C.red, { p: 2.2, sx: 8, sy: 5, rz: .5 }); k.pillow(.14, .1, .05, -.06, .08, .31, C.red, { p: 2.2, sx: 8, sy: 5, rz: -.5 }); }) } } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, a = y.edge(s), m = y.spot(.7), b = y.edge(-s), one = y.way(a, m), two = y.way(m, b); return one && two && { one, two, L: one.length + two.length, T: (one.length + two.length) / V + 3.2 }; },
  at(d, p) { return d < p.one.length ? p.one.at(d) : p.two.at(d - p.one.length); },
  dist(t, p) { const m = p.one.length / V; return t < m ? t * V : t < m + 1.7 ? p.one.length : p.one.length + (t - m - 1.7) * V * 1.08; }, // it lies down for a moment, he nearly has it
  move(t, p, h) {
    if (t > p.T) return null; const d = this.dist(t, p), a = this.at(Math.min(d, p.L), p), m = p.one.length / V, lie = ease(part(t, m - .3, m)) * (1 - ease(part(t, m + 1.5, m + 1.75))), j = Math.abs(Math.sin(d * 1.5)) * .35 * (1 - lie) + (h < .8 ? hop(h, .8) * 1.1 : 0) + (1 - lie) * .42;
    return { ...a, ry: a.ry, y: j + .05, s: 1.15, dark: [.8, .5], over: true, parts: { hat: { rz: (1 - lie) * -1.35, rx: lie ? 0 : 0, ry: (1 - lie) * d * 1.9 } } };
  },
  folk(t, p) { const m = p.one.length / V, d = Math.min(p.L, this.dist(t - .62, p)), a = this.at(Math.max(0, d - (t > m && t < m + 1.7 ? .35 : 0)), p), grab = t > m + .55 && t < m + 1.75; return t < .7 || t > p.T - .4 ? [] : [{ x: a.x, z: a.z, rot: a.ry, anim: grab ? 'dig' : 'run', wow: t > m + 1.6 && t < m + 2.6, look: { skin: '#f6c39a', hair: '#6b4426', style: 0, shirt: '#50b7b7', pants: '#98684b' } }]; },
  cues: p => [[p.one.length / V + 1.6, [[350, 0, .5, .06, 'sine', 1200]]]], sound: [[350, 0, .5, .08, 'sine', 1200]],
};
