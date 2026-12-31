// A small cloud comes, rains on one place only, and leaves a rainbow behind. Click: it laughs and rains harder.
import { ease, part, hop } from './lib/walk.js';
const N = 34;
export default {
  name: 'Радуга', large: true, needs: ['summer', 'wide'], often: 1.2, size: 1.3, mid: .2, see: .96, many: { drop: N },
  models: k => { const { C, SHIRT } = k, W = k.mix(C.white, C.sky, .16), B = [C.red, C.orange, C.yellow, k.mix(C.green, C.leafLight, .35), k.mix(C.blue, C.sky, .25), SHIRT[4]];
    return { cloud: { puff: { model: [k.blob([[0, 0, 0, .85], [.85, -.08, .05, .62], [-.85, -.1, .05, .66], [.38, .42, -.1, .62], [-.35, .36, -.1, .56], [0, -.02, .4, .66], [1.35, -.22, 0, .36], [-1.4, -.22, 0, .34]], 0, 0, 0, W, { detail: 8, melt: 22, light: C.white, flat: -.42 }), k.face(0, .22, 1.0, 1.05, { nose: false, cheeks: k.PINK })] } },
      drop: { d: { model: k.lathe([[0, -.13], [.07, -.08], [.085, 0], [.05, .1], [0, .2]], 0, 0, 0, C.water, { seg: 7 }) } },
      bow: { arc: { model: B.map((c, i) => k.ring(6.1 - i * .36, .19, 0, 0, 0, c, { arc: Math.PI, n: 40, seg: 6, s: [1, 1, .55] })), ao: 0 } } }; },
  plan(y) { const a = y.spot(1.2); if (!a) return null; const s = y.rnd() < .5 ? -1 : 1, k = Math.max(.7, Math.min(1.35, y.see.d / 36)); return { x: a[0], z: a[1], s, k, y: Math.max(3.4, y.top + 1.2), from: s > 0 ? y.see.x0 - 3 : y.see.x1 + 3, drops: Array.from({ length: N }, () => [y.between(-1.15, 1.15), y.between(-.35, .75), y.rnd()]) }; },
  move(t, p, h) {
    const T1 = 6, T2 = 12.5, T3 = 24, T4 = 28; if (t > T4) return null; const go = 1 - ease(part(t, 0, T1)), off = ease(part(t, T2 + 1.5, T4 - 1)), x = p.x + (p.from - p.x) * go + p.s * off * 22 * (1 - go), laugh = h < 1.4 ? Math.abs(Math.sin(h * 13)) * .16 * (1.4 - h) : 0, wet = Math.max(part(t, T1 - .3, T1 + .5) * (1 - part(t, T2 - .8, T2)), h < 2 ? .9 : 0);
    const l = [{ x, z: p.z - p.y * .35, y: p.y + Math.sin(t * 1.1) * .15 + laugh, fly: true, s: [p.k * (1 + Math.sin(t * 1.7) * .02 + laugh * .5), p.k * (1 - Math.sin(t * 1.7) * .02 - laugh * .4), p.k] }];
    if (wet > 0) p.drops.forEach(([dx, dz, q], i) => { if (i / N > wet) return; const u = (t * 1.35 + q) % 1; l.push({ m: 'drop', quiet: true, fly: true, x: x + dx * p.k, z: p.z - p.y * .35 + dz * p.k, y: (p.y - .4) * (1 - u * u) + .1, s: 1.15 * p.k }); });
    if (t > T2 - 1.5) { const up = ease(part(t, T2 - 1.5, T2 + 2.2)), down = ease(part(t, T3, T4)); l.push({ m: 'bow', fly: true, quiet: true, x: p.x, y: -.15, z: p.z + .4, s: p.k * .92, rx: -.62, rz: p.s * (Math.PI * (1 - up) - Math.PI * down) }); } return l;
  },
  look: () => [[14, 5]],
  cues: () => [[6, [0, .3, .5, .9, 1.2, 1.6].map((a, i) => [1200 + i * 170 % 500, a, .06, .03, 'sine', 700])], [11.4, [523, 587, 659, 784, 880, 1047].map((f, i) => [f, i * .13, .4, .06, 'sine'])]], sound: [[500, 0, .1, .08, 'sine', 800], [600, .14, .1, .08, 'sine', 950], [700, .28, .16, .08, 'sine', 1100]],
};
