// A squirrel runs in, sits up, looks at the child with a nut in its paws, and races up a tree. Click: it throws the nut.
import { ease, part, hop, near } from './lib/walk.js';
const V = 4.2; // cells a second
export default {
  name: 'Белка', often: 1.2, size: .42, mid: .4,
  models: k => { const { C, FUR } = k, L = k.mix(FUR, C.cream, .75), D = k.mix(FUR, C.woodDark, .45);
    return { squirrel: {
      body: { model: [k.pillow(.27, .27, .42, 0, .2, 0, FUR, { p: 2.5 }), k.pillow(.2, .2, .3, 0, .16, .07, L, { p: 2.3, sx: 10, sy: 6 }), [-1, 1].map(s => [k.pillow(.13, .18, .2, s * .11, .13, -.1, FUR, { p: 2.3, sx: 9, sy: 6 }), k.pillow(.08, .06, .15, s * .1, .035, -.02, D, { p: 2.5, sx: 8, sy: 5 })])] },
      head: { on: 'body', at: [0, .33, .17], model: [k.pillow(.29, .26, .26, 0, .06, 0, FUR, { p: 2.5 }), k.pillow(.16, .11, .1, 0, 0, .1, L, { p: 2.3, sx: 9, sy: 5 }), k.face(0, .06, .13, .27, { cheeks: k.PINK }), [-1, 1].map(s => [k.pillow(.09, .15, .07, s * .1, .21, -.02, FUR, { p: 2.2, sx: 8, sy: 6, rz: -s * .2 }), k.bar([s * .115, .25, -.02], [s * .14, .33, -.03], .02, D, { own: 1, t2: .008, seg: 6 })])] },
      paws: { on: 'body', at: [0, .2, .2], model: [-1, 1].map(s => k.bar([s * .09, 0, -.03], [s * .045, -.07, .07], .035, D, { own: 1, seg: 7 })) },
      tail: { on: 'body', at: [0, .2, -.19], model: [[-.05, 0, .15, .18, .2, .9], [.02, -.07, .2, .22, .2, .6], [.12, -.11, .25, .25, .23, .25], [.23, -.11, .29, .27, .27, 0], [.34, -.07, .29, .26, .28, -.35], [.41, .02, .22, .22, .24, -.8]].map(([y, z, w, h, d, rx], i) => k.pillow(w, h, d, 0, y, z, k.mix(FUR, C.yellow, i * .07), { p: 2.1, sx: 11, sy: 8, rx })) },
      nut: { on: 'body', at: [0, .14, .32], model: [k.pillow(.11, .12, .11, 0, 0, 0, C.wood, { p: 2.2, sx: 9, sy: 6 }), k.pillow(.12, .06, .12, 0, .05, 0, C.woodDark, { p: 2.3, sx: 9, sy: 4 })] } } }; },
  plan(y) {
    const side = y.rnd() < .5 ? -1 : 1, spot = y.spot(.8), a = y.edge(side), tree = y.trees().filter(t => y.seen(...t, 0)).sort(() => y.rnd() - .5)[0]; if (!spot || !a) return null;
    const b = tree ? [[0, 1], [side, 0], [-side, 0]].map(([p, q]) => [tree[0] + p * .8, tree[1] + q * .8]).find(p => y.open(...p)) : y.edge(-side), one = y.way(a, spot), two = b && y.way(spot, b); if (!one || !two) return null;
    return { one, two, tree, t1: one.length / V, t2: one.length / V + 4.6, t3: one.length / V + 4.6 + two.length / V };
  },
  move(t, p, h) {
    const run = (w, u) => { const a = w.at(u * V), q = u * V / 1.15, j = Math.abs(Math.sin(q * Math.PI)); return { ...a, y: j * .26, rx: -Math.cos(q * Math.PI * 2) * .3 * Math.sign(1), dark: [.3, .45], s: 1.3, parts: { tail: { rx: -.75 + j * .35 }, nut: { s: 0 } } }; };
    if (t < p.t1) return run(p.one, t);
    if (t < p.t2) { const u = t - p.t1, a = p.one.at(p.one.length), c = p.two.at(0), up = ease(u / .3) * (1 - part(u, 4.2, 4.6)), throwing = h < 1.1, chew = Math.sin(t * 26) * (Math.sin(t * 2.2) > 0 ? 1 : 0);
      return { x: a.x, z: a.z, ry: near(near(a.ry, 0, ease(u / .35)), c.ry, part(u, 4.2, 4.6)), y: hop(h, .3) * .2, s: 1.3, dark: [.34, .4], rx: -up * .75, parts: { head: { rx: up * .55, ry: Math.sin(u * 1.4) * .18, rz: u > 1.6 && u < 2.6 ? Math.sin((u - 1.6) * Math.PI) * .3 : 0 }, paws: { rx: throwing ? -1.4 * hop(h, .5) : chew * .12 }, tail: { rx: .55 * up + Math.sin(u * 3) * .1 }, nut: throwing ? { y: .1 + h * 1.5 - h * h * 1.8, z: h * 3, rx: h * 12 } : { s: up, y: .03 + chew * .008 } } }; }
    if (t < p.t3) return run(p.two, t - p.t2);
    if (!p.tree) return null; const u = t - p.t3, k = part(u, 0, .85), a = p.two.at(p.two.length), dx = a.x - p.tree[0], dz = a.z - p.tree[1], g = Math.atan2(dx, dz) + k * 1.4, r = .8 - .46 * ease(u / .2); // up the trunk in a spiral
    return u > .95 ? null : { x: p.tree[0] + Math.sin(g) * r, z: p.tree[1] + Math.cos(g) * r, y: k * 1.55, ry: g + Math.PI, rx: -1.4 * ease(u / .2), s: 1.3 * (1 - part(u, .75, .95)), over: true, parts: { tail: { rx: -.7 }, nut: { s: 0 } } };
  },
  sound: [[1500, 0, .05, .06, 'square', 2100], [1700, .09, .05, .06, 'square', 2300], [900, .2, .12, .05, 'sine', 400]],
};
