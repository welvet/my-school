// Somebody threw a paper plane much too well: it crosses the whole yard, loops the loop and lands on its nose. Click: one more loop.
import { ease, part, mix } from './lib/walk.js';
export default {
  name: 'Бумажный самолётик', size: .6, mid: 0, many: { dash: 14 },
  models: k => { const { C } = k, W = C.white, P = k.mix(C.blue, C.white, .72);
    return { plane: { wings: { model: [-1, 1].map(s => k.at(0, 0, 0, 0, () => { k.cookie([[0, -.62, .01], [s * .47, .42, .03], [0, .5, .01]], .035, 0, .02, 0, W, { r: .012, n: 1, rx: -Math.PI / 2, rz: 0, s: [1, 1, 1] }); })) }, keel: { model: [k.cookie([[-.5, 0, .01], [.62, .0, .01], [-.42, -.24, .02]], .07, 0, 0, 0, P, { r: .02, n: 1, ry: -Math.PI / 2 }), k.slab(.02, .045, .5, 0, .042, -.1, C.blue), [-1, 1].map(s => k.slab(.045, .012, .62, s * .2, .046, .05, C.red, { ry: s * -.42 }))] } },
      dash: { d: { model: k.pillow(.11, .11, .26, 0, 0, 0, W, { p: 2.4, sx: 7, sy: 4 }) } } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, e = y.see, end = y.spot(.6); return end && { s, x0: s < 0 ? e.x1 + 2 : e.x0 - 2, x1: end[0], z0: end[1] - y.between(1, 4), z1: end[1], y: Math.max(2.6, y.top + .8), T: Math.max(6.5, Math.abs(end[0] - (s < 0 ? e.x1 + 2 : e.x0 - 2)) / 2.4) }; },
  where(t, p) { // a glide with waves and one loop in the middle
    const k = t / p.T, L = .56, w = .16, u = part(k, L - w / 2, L + w / 2), run = k < L - w / 2 ? k / (1 - w) : k > L + w / 2 ? (k - w) / (1 - w) : (L - w / 2) / (1 - w), a = u > 0 && u < 1 ? u * Math.PI * 2 : 0, R = 1.15;
    return { x: mix(p.x0, p.x1, run) + p.s * Math.sin(a) * R, y: p.y * (1 - ease(part(run, .45, 1))) + Math.sin(run * 13) * .3 * (1 - run) + (1 - Math.cos(a)) * R + .1, z: mix(p.z0, p.z1, ease(run)) + Math.sin(run * 6) * .5 * (1 - run) }; },
  move(t, p, h) {
    if (t > p.T + 3.4) return null; const W = this.where, on = Math.min(t, p.T - .02), q = W(on, p), b = W(Math.max(0, on - .06), p), v = [q.x - b.x, q.y - b.y, q.z - b.z], turn = Math.atan2(v[1], Math.abs(v[0]) < 1e-6 ? 1e-6 : v[0] * p.s), land = part(t, p.T, p.T + .25), g = h < .9 ? h / .9 : 0;
    const out = [{ ...q, y: q.y + land * (.27 + Math.max(0, Math.sin((t - p.T) * 9)) * .2 * Math.exp(-(t - p.T) * 2.5)) + (g ? (1 - Math.cos(g * 6.283)) * .7 : 0), fly: true, ry: p.s * 1.571 + (land ? 0 : -Math.atan2(v[2], Math.abs(v[0]) + .02) * p.s * .8), rx: -turn * (1 - land) + land * .1 - g * 6.283, rz: land ? 0 : Math.sin(t * 2) * .16, s: 1.25 * (1 - part(t, p.T + 2.9, p.T + 3.4)) }];
    if (t < p.T) for (let i = 1; i < 14; i++) { const a = t - i * .17 - .1; if (a <= 0) break; const n = Math.floor(a / .17) * .17, c = W(n, p), d = W(n + .05, p); out.push({ m: 'dash', x: c.x, y: c.y, z: c.z, fly: true, quiet: true, ry: p.s * 1.571, rx: -Math.atan2(d.y - c.y, (d.x - c.x) * p.s), s: Math.max(0, 1 - (t - n) / 2.4) }); }
    return out;
  },
  cues: p => [[p.T * .5, [[500, 0, .5, .06, 'sine', 1500]]]], sound: [[600, 0, .35, .07, 'sine', 1500]],
};
