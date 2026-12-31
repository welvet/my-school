// A cloud of soap bubbles from nobody knows where. They wobble, some pop by themselves. Click: they all pop.
import { part, pop } from './lib/walk.js';
const N = 12;
export default {
  name: 'Мыльные пузыри', needs: ['summer'], size: .5, mid: 0, see: .8, shadow: false, many: { bubble: N, drop: 24 },
  models: k => { const { C } = k; return { bubble: { ball: { model: [k.pillow(.68, .68, .68, 0, 0, 0, k.mix(C.glass, C.white, .35), { p: 2, sx: 12, sy: 8, light: k.mix(C.glass, k.PINK, .35) }), k.pillow(.16, .1, .05, -.13, .25, .19, C.white, { p: 2.1, sx: 7, sy: 4, rx: -.95, rz: .4 }), k.pillow(.06, .05, .04, .16, .2, .24, C.white, { p: 2, sx: 5, sy: 3, rx: -.8 })] } }, drop: { d: { model: k.pillow(.09, .09, .09, 0, 0, 0, C.white, { p: 2, sx: 5, sy: 3 }) } } }; },
  plan(y) { const a = y.spot(.5); return a && { x: a[0], z: a[1], s: y.rnd() < .5 ? -1 : 1, b: Array.from({ length: N }, (_, i) => ({ at: i * .42 + y.rnd() * .2, size: .45 + y.rnd() ** 1.6 * 1.05, dx: y.between(-.1, .55), dz: y.between(-.45, .3), up: y.between(.3, .62), q: y.rnd() * 6, life: y.between(6, 11) })) }; },
  move(t, p, h) {
    const l = []; let alive = false; p.b.forEach((b, i) => { const u = t - b.at; if (u < 0) { alive = true; return; } const gone = h < 9 ? Math.min(b.life, u - h + i * .035) : b.life, at = v => ({ x: p.x + p.s * (v * b.dx + Math.sin(v * 1.3 + b.q) * .25), y: .5 + v * b.up + Math.sin(v * 1.9 + b.q) * .12, z: p.z + v * b.dz + Math.cos(v * 1.1 + b.q) * .2 });
      if (u < gone) { alive = true; const w = Math.sin(u * 4 + b.q) * .07 * (1 + 2 * Math.exp(-u * 2)), s = b.size * pop(part(u, 0, .5)); l.push({ ...at(u), fly: true, ry: 0, rz: Math.sin(u + b.q) * .3, s: [s * (1 + w), s * (1 - w), s * (1 + w)], size: .34 * b.size }); }
      else if (u < gone + .35) { alive = true; const c = at(gone), k = (u - gone) / .35; for (let j = 0; j < 6 && l.filter(q => q.m).length < 24; j++) { const a = j / 6 * 6.283 + b.q; l.push({ m: 'drop', x: c.x + Math.cos(a) * b.size * (.34 + k * .3), y: c.y + Math.sin(a) * b.size * (.34 + k * .3) - k * k * .2, z: c.z, fly: true, quiet: true, s: 1 - k }); } } });
    return alive ? l : null;
  },
  cues: () => [[.3, [[700, 0, .1, .04, 'sine', 1100], [900, .25, .1, .04, 'sine', 1400], [800, .55, .1, .04, 'sine', 1250]]]], sound: [0, .05, .09, .15, .2, .27].map((a, i) => [900 + i * 130, a, .04, .07, 'sine', 1700 + i * 100]),
};
