// Goes through an outer wall. The world cuts `hole` out of the wall; origin in the middle of the wall's thickness.
export default {
  name: 'Окно', cost: 0,
  place: 'wall', size: [1], through: true, outer: true,
  hole: { w: .66, y0: .62, y1: 1.56, r: .16 },
  model: k => {
    const { C } = k, a = .46, b = .29, lo = .54, hi = 1.71, o = { p: 2.4, sx: 9, sy: 6 };
    return [ // the seam of the frame is under the sill
      k.cookie([[-.01, lo, .001], [-a, lo, .1], [-a, hi, .2], [a, hi, .2], [a, lo, .1], [.01, lo, .001], [.01, .66, .001], [b, .66, .02], [b, 1.53, .14], [-b, 1.53, .14], [-b, .66, .02], [-.01, .66, .001]], .32, 0, 0, 0, C.white, { r: .05, n: 2 }),
      k.box(1, .15, .5, 0, .6, .06, C.white, { r: .06, R: .12 }), k.box(.64, .92, .03, 0, 1.1, 0, C.glass, { r: 0 }),
      k.bar([0, .66, 0], [0, 1.55, 0], .035, C.white, { own: 1 }), k.bar([-.31, 1.2, 0], [.31, 1.2, 0], .035, C.white, { own: 1 }), k.slab(.08, .5, .006, -.16, .95, .02, C.white, { rz: -.35 }), k.box(.6, .16, .07, 0, 1.45, .09, C.flagYellow, { r: .03 }),
      k.cyl(.1, .07, .13, .2, .735, .19, C.red, { seg: 12, r: .03 }), [-.09, 0, .09].map((x, i) => k.pillow(.08, .2, .07, .2 + x, .88 - Math.abs(x) * .4, .19, C.leaf, { ...o, rz: -x * 6 })), k.ball(.06, .2, 1, .2, C.flagYellow, { seg: 9 }),
    ];
  },
};
