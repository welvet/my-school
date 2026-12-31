// A father duck and five ducklings cross the street. The cars wait, of course. Click: quack.
import { ease, part } from './lib/walk.js';
import { ROAD } from './lib/yard.js';
const V = .95, GAP = .62;
export default {
  name: 'Утки', needs: ['road', 'summer', 'quiet'], often: 1.6, size: .4, mid: .25, many: { kid: 5 },
  models: k => { const { C } = k, B = k.mix(C.wood, C.woodDark, .4), Y = C.yellow, O = C.orange;
    const duck = (c, w, big) => ({ body: { model: [k.pillow(.3, .26, .42, 0, .22, 0, c, { p: 2.2, sx: big ? 12 : 8, sy: big ? 8 : 5 }), k.pillow(.16, .1, .16, 0, .29, -.2, c, { p: 2.2, sx: 6, sy: 3, rx: .7 }), [-1, 1].map(s => k.pillow(.08, .17, .27, s * .145, .24, -.02, w, { p: 2.3, sx: 6, sy: 4 }))] },
      head: { on: 'body', at: [0, .36, .16], model: [k.pillow(.24, .24, .23, 0, .08, 0, big ? k.mix(C.green, C.dark, .25) : c, { p: 2.2, sx: big ? 10 : 8, sy: big ? 7 : 6 }), big ? k.lathe([[.1, 0], [.115, .02], [.1, .045]], 0, -.045, 0, C.white, { seg: 10 }) : [], k.pillow(.14, .05, .15, 0, .06, .15, O, { p: 2.3, sx: 7, sy: 4 }), [-1, 1].map(s => [k.pillow(.045, .07, .03, s * .07, .135, .09, C.rubber, { p: 2, sx: 6, sy: 4, rx: -.5 }), k.disc(.012, s * .07 + .008, .152, .11, C.white, { seg: 5, rx: -.6 })])] },
      footL: { at: [-.07, .03, .02], model: k.pillow(.1, .05, .15, 0, 0, .02, O, { p: 2.5, sx: 5, sy: 3 }) }, footR: { at: [.07, .03, .02], model: k.pillow(.1, .05, .15, 0, 0, .02, O, { p: 2.5, sx: 5, sy: 3 }) } });
    return { mum: duck(B, k.mix(B, C.cream, .35), true), kid: duck(Y, k.mix(Y, C.orange, .3), false), car: { car: { model: () => k.model('v:car', C.teal) } } }; },
  plan(y) { let x = null; for (let i = 0; i < 30 && x == null; i++) { const a = i < 12 ? y.between(...ROAD.zebra) : Math.round(y.see.x + (y.rnd() - .4) * (y.see.x1 - y.see.x0) * .5) + .5; if (a > y.see.x0 + 3 && a < y.see.x1 - 3 && a > 2 && a < 42 && y.open(a, 28) && y.open(a, 29) && !(y.sim.vehicles || []).some(v => Math.abs(v.x - a) < 5)) x = a; } return x == null ? null : { x, T: 11.4 / V + 5 * GAP / V, west: -16 }; },
  car(t, p) { const stop = p.x - 2.6, go = p.T - 2.1, a = 5.2; return t < a ? stop - (stop - p.west) * (1 - Math.min(1, t / a)) ** 1.7 : t < go ? stop : stop + (t - go) ** 2 * 1.6; },
  move(t, p, h) {
    const cx = this.car(t, p); if (cx > 66) return null; const l = []; for (let i = 0; i < 6; i++) { let d = t * V - i * GAP - (i ? .25 : 0); if (i === 5) d -= .75 * ease(part(d, 3, 3.6)) * (1 - ease(part(d, 5, 6.2))); if (d < 0 || d > 11.6) continue; const q = d * (i ? 17 : 12), w = Math.sin(q), kid = i > 0, quack = h < .8 ? Math.max(0, Math.sin((h - i * .05) * 14)) : 0, wave = Math.sin(d * .9) * .12;
      l.push({ m: kid ? 'kid' : 'mum', x: p.x + wave, z: 27.9 + d, ry: Math.cos(d * .9) * .11, y: Math.abs(w) * .03 + quack * (kid ? .16 : .04), rz: w * .11, s: (kid ? .92 : 1.6) * Math.min(1, d * 3, (11.6 - d) * 3), dark: [.34, .44], over: true, parts: { head: { rx: -quack * .4 + Math.sin(q * 2) * .06, ry: !kid && t > 4 && t < 8 ? -.7 : 0 }, footL: { z: w * .06, y: Math.max(0, Math.cos(q)) * .04 }, footR: { z: -w * .06, y: Math.max(0, -Math.cos(q)) * .04 } } }); }
    l.push({ m: 'car', x: cx, z: 35.7, ry: Math.PI / 2, rx: t > 4.6 && t < 5.6 ? Math.sin((t - 4.6) * 9) * .03 * Math.exp(-(t - 4.6) * 3) : 0, y: 0, dark: [1.2, 2.3], quiet: true, over: true }); return l;
  },
  road(t, p) { const l = [[this.car(t, p) - .5, 35.7, 3.2, 1]], d = t * V; if (d > 2.4 && d < 11 + 4 * GAP) l.push([p.x, 33.8, 2.2, 1.2], [p.x, 35.7, 2, 1.2]); return l; },
  cues: p => [[1, [[520, 0, .09, .08, 'sawtooth', 300], [520, .16, .09, .08, 'sawtooth', 300]]], [6.5, [[440, 0, .14, .06, 'square'], [440, .2, .2, .06, 'square']]], [8, [[520, 0, .09, .08, 'sawtooth', 300], [520, .16, .09, .08, 'sawtooth', 300]]]], sound: [0, .15, .3].map(a => [540, a, .1, .09, 'sawtooth', 300]),
};
