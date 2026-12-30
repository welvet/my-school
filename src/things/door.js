// Between two rooms, or a room and the corridor. The leaf opens by itself when somebody comes (busy).
export default {
  name: 'Дверь', cost: 0,
  place: 'wall', size: [1], through: true,
  hole: { w: .84, y0: 0, y1: 1.36 },
  model: k => {
    const { C } = k;
    return [[-1, 1].map(s => k.slab(.09, 1.4, .2, s * .45, .7, 0, C.white)), k.slab(1, .1, .2, 0, 1.4, 0, C.white), k.slab(.84, .015, .2, 0, .008, 0, C.woodDark)];
  },
  parts: k => {
    const { C } = k;
    return { leaf: { at: [-.4, 0, -.03], model: [
      k.box(.8, 1.32, .05, .4, .68, 0, C.teal, { r: .01 }), k.slab(.3, .42, .06, .42, .98, 0, C.white), k.slab(.24, .36, .07, .42, .98, 0, C.glass),
      k.slab(.5, .1, .06, .4, .16, 0, '#17757f'), [-1, 1].map(s => [k.bar([.7, .66, 0], [.7, .66, s * .07], .014, C.metal), k.bar([.7, .66, s * .07], [.6, .66, s * .07], .014, C.metal)]),
    ] } };
  },
  move: (t, busy) => ({ leaf: { ry: busy ? 1.45 : .28 } }),
};
