// Three circus elephants in a row, each holding the tail of the one before. Click: a trumpet and a fountain.
import { part, near } from './lib/walk.js';
const V = 1.15;
export default {
  name: 'Слоны', large: true, size: 1, mid: 1, many: { elephant: 3, drop: 16 }, needs: ['summer'],
  models: k => { const { C, SHIRT } = k, G = k.mix(C.rock, C.blue, .16), D = k.dim(G, .86), P = k.PINK;
    const leg = (x, z) => ({ at: [x, .62, z], model: [k.lathe([[.0, -.62], [.2, -.62], [.215, -.55], [.18, -.38], [.2, .05]], 0, 0, 0, G, { seg: 9 }), [-1, 1].map(i => k.pillow(.12, .1, .05, i * .07, -.55, .185, C.cream, { p: 2.2, sx: 6, sy: 3 }))] });
    const hose = [[0, 0, .3], [0, -.16, .5], [0, -.38, .6], [0, -.58, .66], [0, -.7, .8], [0, -.68, .94]];
    return { elephant: {
      body: { model: [k.pillow(1.02, .98, 1.4, 0, 1.0, 0, G, { p: 2.4, sx: 15, sy: 9 }), k.paint(k.pillow(1.13, .94, .92, 0, 1.12, -.08, C.red, { p: 2.8, sx: 14, sy: 12, rx: Math.PI / 2 }), (x, y, z) => Math.abs(z + .08) > .3 ? C.yellow : null), [-1, 1].map(s => [-.32, -.08, .16].map(z => k.pillow(.1, .13, .1, s * .53, .8, z, C.blue, { p: 2, sx: 6, sy: 4 }))), k.bar([0, 1.15, -.66], [0, .85, -.86], .045, G, { own: 1, t2: .035, seg: 6 }), k.pillow(.1, .16, .1, 0, .8, -.88, D, { p: 2, sx: 6, sy: 5 })] },
      head: { on: 'body', at: [0, 1.36, .72], model: [k.pillow(.84, .82, .74, 0, .1, .1, G, { p: 2.4, sx: 14, sy: 9 }), k.face(0, .22, .45, .72, { nose: false, mouth: false, cheeks: P }), k.pillow(.5, .13, .48, 0, .5, .08, C.blue, { p: 2.6, sx: 12, sy: 5 }), k.lathe([[.2, 0], [.17, .1], [0, .15]], 0, .54, .08, C.yellow, { seg: 12 }), k.pillow(.26, .24, .26, 0, .76, .08, SHIRT[5], { p: 2, sx: 8, sy: 6 }), [-1, 1].map(s => k.bar([s * .22, -.2, .36], [s * .25, -.26, .58], .05, C.cream, { own: 1, t2: .02, seg: 6 }))] },
      earL: { on: 'head', at: [-.36, .22, -.02], model: [k.pillow(.62, .72, .14, -.26, -.08, 0, G, { p: 2.3, sx: 10, sy: 6 }), k.pillow(.42, .5, .1, -.27, -.1, .045, P, { p: 2.3, sx: 8, sy: 5 })] },
      earR: { on: 'head', at: [.36, .22, -.02], model: [k.pillow(.62, .72, .14, .26, -.08, 0, G, { p: 2.3, sx: 10, sy: 6 }), k.pillow(.42, .5, .1, .27, -.1, .045, P, { p: 2.3, sx: 8, sy: 5 })] },
      trunk: { on: 'head', at: [0, -.02, .12], model: [k.add(k.sweep(Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * 6.283) * .125, Math.sin(i / 8 * 6.283) * .125]), hose), G), [1, 2, 3].map(i => k.pillow(.27, .05, .27, ...hose[i], D, { p: 2, sx: 8, sy: 4, rx: 1.2 - i * .3 }))] },
      a: leg(-.29, .42), b: leg(.29, .42), c: leg(-.29, -.42), d: leg(.29, -.42) }, drop: { d: { model: k.pillow(.16, .2, .16, 0, 0, 0, C.water, { p: 2, sx: 7, sy: 5 }) } } }; },
  plan(y) { const z = y.lane(1); if (z == null) return null; const s = y.rnd() < .5 ? -1 : 1, e = y.see; return { s, z, x0: s > 0 ? e.x0 - 2 : e.x1 + 2, n: e.x1 - e.x0 + 10 }; },
  move(t, p, h) {
    const d0 = t * V; if (d0 > p.n) return null; const l = [], K = [1.25, .86, .66], G = [0, 2.35, 4.0];
    K.forEach((s, i) => { const d = d0 - G[i], q = d * 3.3 / s, up = h < 2.4 ? part(h, i * .15, .25 + i * .15) * (1 - part(h, 1.9, 2.3)) : 0, w = Math.sin(q), a = .34; l.push({ x: p.x0 + p.s * d, z: p.z, ry: p.s * (Math.PI / 2 - .16), s, y: Math.abs(w) * .035, rz: w * .035, dark: [1, 1.6], size: s, mid: s, parts: { a: { rx: w * a }, b: { rx: -w * a }, c: { rx: -w * a }, d: { rx: w * a }, head: { rx: Math.sin(q * 2) * .04 - up * .25, ry: -p.s * (i ? .35 : .75 + Math.sin(t * .7) * .3) }, trunk: { rx: (i ? -.55 : Math.sin(t * 1.6) * .16) - up * 1.7 }, earL: { ry: Math.sin(t * 3.2 + i) * .3 - .25 - up * .4 }, earR: { ry: -Math.sin(t * 3.2 + i) * .3 + .25 + up * .4 } } }); });
    if (h > .3 && h < 2.6) { const b = l[0]; for (let i = 0; i < 16; i++) { const u = (h - .35 - i * .09); if (u < 0 || u > 1.1) continue; const a = i * 2.4; l.push({ m: 'drop', quiet: true, over: true, x: b.x + p.s * .95 + Math.cos(a) * u * .9, z: b.z + .5 + Math.sin(a) * u * .9, y: Math.max(.05, 2.6 + u * 2.6 - u * u * 4.6), s: 1.1 }); } } return l;
  },
  look: () => [[9, 4]],
  cues: () => [[2.5, [[300, 0, .5, .08, 'sawtooth', 620], [620, .5, .35, .07, 'sawtooth', 480]]]], sound: [[320, 0, .4, .1, 'sawtooth', 700], [700, .4, .6, .1, 'sawtooth', 520]],
};
