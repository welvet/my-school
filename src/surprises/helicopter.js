// A helicopter carries a rubber duck as big as a car. Nobody knows where to. Click: QUACK.
import { ease, hop } from './lib/walk.js';
const V = 2.1;
export default {
  name: 'Вертолёт с уткой', large: true, needs: ['wide'], size: 1.7, mid: 1.4,
  models: k => { const { C } = k, B = k.mix(C.blue, C.white, .12), W = C.white, Y = C.yellow, H = [0, 3.7, -1.8];
    return { heli: {
      body: { at: H, model: [k.pillow(1.35, 1.2, 1.75, 0, 0, .1, B, { p: 2.5, sx: 18, sy: 12 }), k.pillow(1.18, .84, .9, 0, .13, .56, k.mix(C.glass, C.glassDark, .35), { p: 2.5, sx: 14, sy: 9 }), k.pillow(1.39, .3, 1.7, 0, -.22, .08, W, { p: 2.6, sx: 16, sy: 6 }), k.bar([0, .16, -.6], [0, .36, -2.1], .26, B, { own: 1, t2: .12, seg: 10 }), k.box(.12, .72, .42, 0, .66, -2.15, C.red, { r: .05, R: .14, rx: -.3 }), k.box(.9, .09, .28, 0, .4, -1.9, C.red, { r: .04, R: .08 }), k.cyl(.14, .22, .34, 0, .72, -.05, C.metalDark, { seg: 10 }),
        [-1, 1].map(s => [k.bar([s * .62, -.86, -.7], [s * .62, -.86, .85], .07, C.metalDark, { own: 1, seg: 7 }), [-.35, .45].map(z => k.bar([s * .45, -.4, z], [s * .62, -.86, z], .05, C.metalDark, { own: 1, seg: 6 }))]), k.pillow(.2, .2, .1, 0, -.36, .96, C.cream, { p: 2, sx: 9, sy: 6 })] },
      rotor: { at: [H[0], H[1] + .95, H[2] - .05], model: [k.pillow(.34, .16, .34, 0, 0, 0, C.red, { p: 2.2, sx: 10, sy: 5 }), [0, 1, 2].map(i => k.at(0, 0, 0, i * 2.094, () => { k.box(.24, .06, 1.95, 0, .02, 1.05, C.dark, { r: .025, R: .1 }); k.box(.25, .065, .3, 0, .02, 1.8, Y, { r: .025, R: .1 }); }))] },
      tail: { at: [.14, H[1] + .42, H[2] - 2.15], model: [0, 1].map(i => k.box(.05, .82, .12, 0, 0, 0, W, { r: .02, R: .05, rx: i * 1.571 })) },
      ropes: { model: [[-.55, .25], [.55, .25], [-.45, -.75], [.45, -.75]].map(([x, z]) => k.bar([0, H[1] - .5, H[2] + .1], [x, 1.0, z], .028, W, { own: 1, seg: 5, open: 1 })) },
      duck: { model: [k.blob([[0, 0, 0, .82], [.42, -.06, .2, .62], [-.42, -.06, .2, .62], [0, .02, -.72, .5], [0, -.05, .45, .6]], 0, .55, 0, Y, { detail: 7, melt: 16 }), k.pillow(.52, .34, .5, 0, 1.0, -1.02, Y, { p: 2.1, sx: 11, sy: 7, rx: .8 }), [-1, 1].map(s => k.pillow(.3, .52, .85, s * .86, .72, -.06, k.mix(Y, C.orange, .22), { p: 2.2, sx: 11, sy: 8, rx: .25 })), [-1, 1].map(s => k.bar([s * .78, .45, -.75], [s * .78, .45, .4], .05, C.red, { own: 1, seg: 6 }))] },
      head: { on: 'duck', at: [0, 1.25, .42], model: [k.pillow(1.16, 1.06, 1.06, 0, .38, 0, Y, { p: 2.2, sx: 18, sy: 12 }), k.pillow(.62, .17, .55, 0, .32, .62, C.orange, { p: 2.4, sx: 13, sy: 6, rx: -.12 }), k.pillow(.46, .13, .4, 0, .2, .56, k.mix(C.orange, C.red, .4), { p: 2.3, sx: 11, sy: 5 }), [-1, 1].map(s => [k.pillow(.19, .27, .1, s * .31, .62, .4, C.rubber, { p: 2, sx: 10, sy: 7, rx: -.5, ry: s * .35 }), k.disc(.045, s * .31 + .04, .71, .43, C.white, { seg: 8, rx: -.6 })])] } } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, k = y.sky(2.2, 3.1), e = y.see; return { s, k: k.s * .95, y: k.y, z: k.z + 1.8 * k.s, x0: s > 0 ? e.x0 - 4 : e.x1 + 4, T: (e.x1 - e.x0 + 8) / V }; },
  move(t, p, h) { if (t > p.T) return null; const sway = Math.sin(t * 1.5) * .1, q = h < 1.2 ? Math.sin(h * 16) * Math.exp(-h * 2.5) : 0, look = p.s * .55; // looks out of the picture a little on its way
    return { x: p.x0 + p.s * t * V, y: p.y + Math.sin(t * .9) * .22, z: p.z + Math.sin(t * .4) * .5, fly: true, s: p.k, ry: look, parts: { body: { rx: .1, rz: Math.sin(t * .9) * .05 }, rotor: { ry: t * 15 }, tail: { rx: t * 21 }, duck: { rz: sway, x: sway * -1.2, s: [1 + q * .16, 1 - q * .2, 1 + q * .16] }, ropes: { rz: sway * .5 }, head: { ry: Math.sin(t * .8) * .25 - look * .6, rx: q * -.3 } } }; },
  look: p => [[p.T * .4, 4]],
  cues: p => Array.from({ length: Math.floor(p.T / 2.2) }, (_, i) => [i * 2.2, Array.from({ length: 11 }, (_, j) => [72, j * .2, .1, .035, 'triangle', 55])]), sound: [[330, 0, .16, .13, 'sawtooth', 250], [300, .2, .34, .13, 'sawtooth', 210]],
};
