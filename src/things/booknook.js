// A corner to read in: low shelves, a rug, two bean bags. One child always falls asleep.
export default {
  name: 'Уголок книг', cost: 80,
  place: 'floor', size: [2, 2], back: true, solid: true,
  model: k => {
    const { C } = k, R = k.random(11), col = [C.red, C.blue, C.flagYellow, C.green, C.orange, C.teal], row = (y, x0, x1) => { const out = []; for (let x = x0; x < x1 - .1;) { const w = .07 + R() * .035, h = .22 + R() * .08; out.push(k.slab(w - .008, h, .2, x + w / 2, y + h / 2, -.8, col[out.length % 6])); x += w; } return out; };
    const bag = (x, z, c) => [k.ball(.36, x, .13, z, c, { seg: 11, s: [1, .42, 1] }), k.ball(.25, x, .27, z - .26, c, { seg: 9, s: [1.25, .85, .6] })];
    return [
      k.slab(1.84, .04, .3, 0, .03, -.82, C.woodDark), k.slab(1.84, .78, .03, 0, .4, -.96, C.woodDark), [-.91, 0, .91].map(x => k.slab(.04, .78, .32, x, .4, -.81, C.wood)), k.slab(1.8, .03, .3, 0, .42, -.82, C.wood), k.box(1.92, .05, .36, 0, .8, -.8, C.woodLight),
      row(.05, -.88, -.05), row(.05, .04, .85), row(.44, -.88, -.3), row(.44, .04, .85), k.slab(.2, .05, .16, -.17, .46, -.8, C.red), k.slab(.18, .05, .15, -.17, .51, -.8, C.blue, { ry: .2 }),
      k.cyl(.92, .92, .02, 0, .012, .15, C.teal, { seg: 20, s: [1, 1, .85] }), k.cyl(.7, .7, .02, 0, .018, .15, C.flagYellow, { seg: 20, s: [1, 1, .85] }), k.cyl(.55, .55, .02, 0, .024, .15, C.teal, { seg: 20, s: [1, 1, .85] }),
      bag(-.48, .2, C.red), bag(.48, .2, C.blue), k.slab(.17, .025, .12, 0, .05, .62, C.orange, { ry: .5 }), k.slab(.16, .025, .12, .03, .075, .6, C.green, { ry: .1 }),
    ];
  },
  parts: k => {
    const { C } = k, F = '#b97a41';
    return { teddy: { at: [.55, .825, -.78], model: [k.ball(.1, 0, .09, 0, F, { seg: 8 }), k.ball(.08, 0, .23, .01, F, { seg: 8 }), k.ball(.035, 0, .215, .075, '#edca92', { seg: 6 }), k.ball(.013, 0, .225, .108, C.dark, { rough: 1 }), [-1, 1].map(s => [k.ball(.032, s * .065, .3, 0, F, { rough: 1 }), k.ball(.04, s * .09, .05, .08, F, { rough: 1 }), k.ball(.012, s * .03, .25, .078, C.dark, { rough: 1 }), k.slab(.055, .04, .01, s * .034, .25, .083, C.dark)])] } };
  },
  move: (t, busy) => ({ teddy: busy ? { ry: Math.sin(t * 1.2) * .7, rx: .15 } : { rx: Math.max(0, Math.sin(t * .8)) * .3 } }),
  use: { spots: [{ x: -.48, z: .22, rot: .25, seat: true, anim: 'sit' }, { x: .48, z: .22, rot: -.25, seat: true, anim: 'nap' }], seconds: 14, icon: '📚', say: ['Ещё страницу!', 'Хр-р-р…'] },
};
