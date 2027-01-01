// An autumn walk: a moose and its calf cross the yard, going round whatever is built, and have a look at the apples on the way. Click: it shakes its head.
import { part } from './lib/walk.js';
import moose from './moose.js';
const V = 1.15, REST = 6;
export default {
  name: 'Лось гуляет', large: true, often: 1.6, needs: ['autumn'], size: 1.1, mid: 1.3,
  models: k => { const { moose: { wash, ...big }, calf } = moose.models(k); return { moose: big, calf }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1; for (let i = 0; i < 4; i++) { const a = y.edge(s), m = y.spot(1.4), b = y.edge(-s), one = a && m && y.way(a, m, .95), two = one && b && y.way(m, b, .95); if (two) return { one, two, t1: one.length / V }; } return null; },
  move(t, p, h) {
    const L1 = p.one.length, L2 = p.two.length, d = t < p.t1 ? t * V : t < p.t1 + REST ? L1 : L1 + (t - p.t1 - REST) * V, gone = d - L1 - L2; if (gone > 2.4) return null;
    const on = e => e < L1 ? p.one.at(e) : p.two.at(e - L1), still = part(t, p.t1 - .2, p.t1 + .4) * (1 - part(t, p.t1 + REST - .3, p.t1 + REST + .2)), shake = h < 1.6 ? Math.sin(h * 19) * .38 * Math.exp(-h * 1.6) : 0, legs = (q, a) => ({ a: { rx: Math.sin(q) * a }, b: { rx: -Math.sin(q) * a }, c: { rx: -Math.sin(q) * a }, d: { rx: Math.sin(q) * a } });
    const q = d * 3.1, hq = t * 9, big = on(Math.max(0, d)), e = d - 2.2 + still * Math.sin((t - p.t1) * 1.2) * .25, small = on(Math.max(0, e)), eat = still * (.55 + Math.sin(t * 5) * .06);
    return [{ ...big, y: Math.abs(Math.sin(q)) * .03, s: Math.max(0, 1 - Math.max(0, gone) / .6), dark: [.8, 1.7], parts: { ...legs(q, .42 * (1 - still)), head: { rx: eat * (Math.sin(t * .9) > -.2 ? 1 : -.2), ry: shake + Math.sin(t * .8) * .12 + Math.max(-.7, Math.min(.7, Math.atan2(Math.sin(-big.ry), Math.cos(-big.ry)) * .6)), rz: shake * .7 } } },
      { m: 'calf', ...small, y: Math.abs(Math.sin(hq / 2)) * (still ? .02 : .14), s: e < 0 ? 0 : Math.min(1, e / .5, (L1 + L2 + .2 - e) / .5 > 0 ? 1 : 0), dark: [.45, .9], parts: { ...legs(hq / 2, .5 * (1 - still)), head: { rz: Math.sin(t * 2.3) * .15, rx: h < 1.5 ? -.35 : 0 } } }];
  },
  cues: p => [[p.t1 + 1, [[150, 0, .7, .1, 'sawtooth', 105]]]], sound: moose.sound,
};
