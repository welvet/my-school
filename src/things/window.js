// Goes through an outer wall. The world cuts `hole` out of the wall; origin in the middle of the wall's thickness.
export default {
  name: 'Окно', cost: 0,
  place: 'wall', size: [1], through: true, outer: true,
  hole: { w: .64, y0: .62, y1: 1.62 },
  model: k => {
    const { C } = k, W = .32, lo = .62, hi = 1.62, mid = (lo + hi) / 2;
    return [
      [-1, 1].map(s => [k.slab(.07, hi - lo + .1, .22, s * W, mid, 0, C.white), k.slab(.09, hi - lo, .02, s * (W - .1), mid, .06, '#f6e3b0')]),
      k.slab(.71, .07, .22, 0, hi + .02, 0, C.white), k.slab(.05, hi - lo, .05, 0, mid, 0, C.white), k.slab(.64, .04, .05, 0, lo + .66, 0, C.white),
      k.slab(.6, hi - lo, .02, 0, mid, -.01, C.glass), k.slab(.09, .7, .004, -.16, mid + .02, .004, '#d3eef8', { rz: -.35 }),
      k.box(.8, .05, .34, 0, lo - .02, .06, C.white, { r: .01 }), k.slab(.62, .14, .02, 0, hi - .07, .07, '#f6e3b0'),
      k.cyl(.055, .04, .09, .17, lo + .05, .14, C.red, { seg: 8 }), k.ball(.075, .17, lo + .15, .14, C.leaf, { rough: 1 }), k.ball(.03, .14, lo + .21, .18, C.flagYellow, { rough: 1 }),
    ];
  },
};
