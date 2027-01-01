// Wild geese fly over in a V, low, and one is on the wrong side. Their shadows come first. Click: they honk.
const V = 3.4;
export default {
  name: 'Гуси', often: 2.5, needs: ['autumn', 'wide'], size: .6, mid: 0, many: { goose: 7 },
  models: k => { const { C } = k, G = k.mix(C.rock, C.woodDark, .35), L = k.mix(C.rock, C.cream, .6), D = C.dark;
    const wing = s => ({ on: 'body', at: [s * .13, .06, .02], model: [k.pillow(.5, .07, .34, s * .24, 0, 0, G, { p: 2.5, sx: 8, sy: 4 }), k.pillow(.3, .05, .24, s * .52, 0, -.04, D, { p: 2.4, sx: 6, sy: 3 })] });
    return { goose: { body: { model: [k.pillow(.32, .28, .66, 0, 0, 0, L, { p: 2.2, sx: 9, sy: 6, light: G }), k.pillow(.24, .07, .24, 0, .02, -.36, C.white, { p: 2.4, sx: 6, sy: 3 }), k.bar([0, .04, .24], [0, .1, .62], .075, D, { own: 1, t2: .06, seg: 6, open: 1 }), k.pillow(.17, .16, .22, 0, .12, .7, D, { p: 2.2, sx: 7, sy: 5 }), k.pillow(.18, .08, .08, 0, .08, .68, C.white, { p: 2.2, sx: 6, sy: 3 }), k.bar([0, .1, .78], [0, .09, .9], .04, C.orange, { own: 1, t2: .01, seg: 5, open: 1 }), [-1, 1].map(s => k.pillow(.03, .045, .04, s * .07, .16, .75, C.white, { p: 2, sx: 4, sy: 3 }))] }, wingL: wing(-1), wingR: wing(1) } }; },
  plan(y) { const s = y.rnd() < .5 ? -1 : 1, k = y.sky(3.4, 3.8), e = y.see; return { s, y: k.y, z: k.z + 1, k: k.s, x0: s > 0 ? e.x0 - 5 : e.x1 + 5, T: (e.x1 - e.x0 + 17) / V }; },
  move(t, p, h) {
    if (t > p.T) return null; return Array.from({ length: 7 }, (_, i) => { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, late = i === 6 ? Math.sin(Math.min(1, t / p.T) * 9) * .5 : 0, f = t * 7.5 - row * .9 + (i === 6 ? t * 3 : 0), w = Math.sin(f) * .5 + .12, call = h - i * .1;
      return { x: p.x0 + p.s * (t * V - row * 1.25 * p.k + late), z: p.z + side * row * .95 * p.k, y: p.y + Math.sin(f + .6) * -.09 + (i === 6 ? late * .4 : 0), ry: p.s * Math.PI / 2, rx: call > 0 && call < .3 ? -.25 : 0, fly: true, s: p.k * 1.05, parts: { wingL: { rz: -w }, wingR: { rz: w } } }; });
  },
  cues: p => [1.5, 4.5, 7.5].map(a => [a, [[420, 0, .16, .06, 'sawtooth', 340], [470, .24, .12, .05, 'sawtooth', 380]]]), sound: [0, .14, .3, .42].map((a, i) => [400 + i % 2 * 90, a, .14, .07, 'sawtooth', 330]),
};
