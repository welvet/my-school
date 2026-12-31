// A toy balloon slips out of a hand and goes up and away. Click: it bounces off your finger.
import { ease, hop } from './lib/walk.js';
export default {
  name: 'Шарик', often: 1.1, size: .55, mid: 0,
  models: k => { const { C } = k;
    return { balloon: { ball: { model: [k.lathe([[0, -.5], [.07, -.47], [.2, -.33], [.36, -.08], [.42, .16], [.37, .38], [.22, .54], [0, .59]], 0, 0, 0, C.red, { seg: 18, light: k.mix(C.red, C.orange, .35) }), k.lathe([[.085, -.58], [.05, -.52], [.03, -.47]], 0, 0, 0, k.dim(C.red, .85), { seg: 10 }), k.pillow(.11, .2, .05, -.2, .43, .2, k.mix(C.red, C.white, .75), { p: 2.2, sx: 9, sy: 6, rz: .35, rx: -.95 }), k.face(0, .2, .405, .6, { cheeks: k.mix(C.red, C.white, .35), nose: false })] },
      string: { at: [0, -.55, 0], model: k.add(k.sweep([[-.018, -.018], [-.018, .018], [.018, .018], [.018, -.018]], Array.from({ length: 13 }, (_, i) => [Math.sin(i * .75) * .06 * i / 12, -i * .1, Math.cos(i * .6) * .04 * i / 12])), C.white) } } }; },
  plan(y) { const kid = y.pick(y.kids().filter(a => y.seen(a.x, a.z))), s = kid ? [kid.x + .25, kid.z] : y.spot(.5); return s && { x: s[0], z: s[1], side: y.rnd() < .5 ? -1 : 1, from: kid ? 1.55 : 1.4, d: y.see.d }; },
  move(t, p, h) {
    const slip = ease((t - 1.4) / 1), u = Math.max(0, t - 1.5), y = p.from + u * .32 + u * u * .045 + (h < 3 ? hop(h, .5) * .3 : 0); if (y > Math.min(13, p.d * .5)) return null;
    const push = h < 9 ? (1 - Math.exp(-h * 1.6)) * .9 * Math.exp(-h * .3) : 0; return { x: p.x + Math.sin(t * .8) * .35 * slip + p.side * u * .28 + push * p.side, z: p.z - push * .6, y, fly: true, rz: Math.sin(t * .8 + 1) * -.14 - (h < 1 ? Math.sin(h * 18) * .35 * (1 - h) : 0), s: h < .35 ? [1 + hop(h, .35) * .2, 1 - hop(h, .35) * .2, 1 + hop(h, .35) * .2] : 1, parts: { string: { rz: Math.sin(t * 1.7) * .22, rx: Math.cos(t * 1.3) * .2 } } };
  },
  cues: () => [[1.4, [[500, 0, .25, .07, 'sine', 1300]]]], sound: [[300, 0, .18, .1, 'sine', 620]],
};
