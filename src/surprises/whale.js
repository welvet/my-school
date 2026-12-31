// An airship that is a whale, or a whale that is an airship. It swims over the school and looks down at the children. Click: it blows a fountain.
import { ease, hop } from './lib/walk.js';
const V = 1.5;
export default {
  name: 'Летающий кит', large: true, needs: ['wide'], size: 2.1, mid: .3, many: { drop: 22 },
  models: k => { const { C } = k, B = k.mix(C.blue, C.teal, .45), L = k.mix(B, C.white, .22), W = k.mix(C.cream, C.white, .3), D = k.dim(B, .85);
    return { whale: {
      body: { model: [k.paint(k.lathe(k.round([[0, -2.15], [.32, -1.98], [.86, -1.25], [1.26, -.3], [1.4, .55], [1.26, 1.4], [.8, 2.02], [0, 2.25]], 17), 0, 0, 0, B, { seg: 28, rx: Math.PI / 2, s: [1.08, 1, .92] }), (x, y, z) => { const a = Math.atan2(y, Math.abs(x)); return a < .2 && a > -.03 ? L : a < .2 && z > -1.4 ? W : null; }),
        [-1, 1].map(s => [k.pillow(.36, .5, .26, s * .87, .76, 1.46, C.rubber, { p: 2, sx: 12, sy: 8, ry: s * .62, rx: -.8 }), k.pillow(.13, .15, .1, s * .84, .95, 1.53, C.white, { p: 2, sx: 8, sy: 5, rx: -.8 }), k.pillow(.4, .24, .16, s * 1.12, .4, 1.5, k.PINK, { p: 2, sx: 9, sy: 5, ry: s * .9, rx: -.4 })]), k.add(k.sweep([[-.045, -.045], [-.045, .045], [.045, .045], [.045, -.045]], Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [u * .5, .42 + u * u * .12, 2.16 - u * u * .16]; })), D), k.ring(.16, .06, 0, 1.24, .3, D, { rx: Math.PI / 2, n: 14 }),
        [[-.5, 1.1, -.35, .2], [.5, 1.02, -.6, .26], [.1, 1.12, -1.0, .17], [-.5, .85, -1.15, .22]].map(([x, y, z, r]) => k.pillow(r * 2, r * .5, r * 1.8, x, y, z, k.mix(B, C.white, .45), { p: 2, sx: 14, sy: 6, rx: z * -.28, rz: -x * .5 }))] },
      tail: { at: [0, .05, -1.95], model: [k.bar([0, 0, .35], [0, .2, -.75], .36, B, { own: 1, t2: .17, seg: 10 }), [-1, 1].map(s => k.pillow(1.0, .2, .62, s * .46, .26, -1.0, B, { p: 2.3, sx: 13, sy: 6, ry: s * .55, }))] },
      finL: { at: [-1.25, -.25, .35], model: k.pillow(1.15, .2, .62, -.48, 0, -.1, D, { p: 2.3, sx: 13, sy: 6, ry: -.5 }) }, finR: { at: [1.25, -.25, .35], model: k.pillow(1.15, .2, .62, .48, 0, -.1, D, { p: 2.3, sx: 13, sy: 6, ry: .5 }) } },
    drop: { d: { model: k.pillow(.2, .24, .2, 0, 0, 0, k.mix(C.water, C.white, .3), { p: 2, sx: 8, sy: 5 }) } } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, k = y.sky(2, 4.6), e = y.see; return { s, k: k.s * 1.05, y: k.y + .8, z: k.z + 1.6, x0: s > 0 ? e.x0 - 4 : e.x1 + 4, T: (e.x1 - e.x0 + 8) / V }; },
  move(t, p, h) {
    if (t > p.T) return null; const w = t * 1.7, x = p.x0 + p.s * t * V, y = p.y + Math.sin(w * .5) * .4, z = p.z + Math.sin(t * .3) * .7, l = [{ x, y, z, fly: true, s: p.k, ry: p.s * .8 + Math.sin(t * .3) * .12, rx: Math.cos(w * .5) * -.09 - .12, rz: Math.sin(t * .6) * .05, parts: { tail: { rx: Math.sin(w) * .3, ry: Math.sin(w * .5) * .15 }, finL: { rz: Math.sin(w - .8) * .35 + .1 }, finR: { rz: -Math.sin(w - .8) * .35 - .1 } } }];
    const jet = h < 2.6 ? h : (t + 5) % 11 < 2 ? (t + 5) % 11 : 9; if (jet < 2.6) for (let i = 0; i < 22; i++) { const u = jet - i * .06; if (u < 0 || u > 1.25) continue; const a = i * 2.4, r = .25 + u * .95; l.push({ m: 'drop', quiet: true, fly: true, x: x + Math.cos(a) * r * u * .9 + p.s * .4, z: z + Math.sin(a) * r * u * .9 + .2, y: y + p.k * 1.2 + u * 3.1 - u * u * 3.4, s: p.k * (1 - u * .45) }); } return l;
  },
  look: p => [[p.T * .4, 5]],
  cues: p => [[2, [[180, 0, 1.2, .08, 'sine', 330], [330, 1.2, 1, .08, 'sine', 210]]], [p.T * .6, [[220, 0, 1.4, .07, 'sine', 150]]]], sound: [[200, 0, .8, .1, 'sine', 420], [900, .1, .5, .03, 'sawtooth', 2400]],
};
