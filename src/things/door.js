// Between two rooms, or a room and the corridor. The leaf opens by itself when somebody comes (busy).
export default {
  name: 'Дверь', cost: 0,
  place: 'wall', size: [1], through: true,
  hole: { w: .8, y0: 0, y1: 1.4, r: .4 },
  model: k => {
    const { C } = k; // one fat arch. It covers the edge of the hole, which is an arch too (r)
    return [k.cookie([[-.52, 0, .04], [-.52, 1.54, .4], [.52, 1.54, .4], [.52, 0, .04], [.38, 0, .02], [.38, 1.38, .375], [-.38, 1.38, .375], [-.38, 0, .02]], .34, 0, 0, 0, C.white, { r: .06, n: 2 }), k.box(.78, .035, .3, 0, .018, 0, C.wood, { r: .015, R: .04 }), k.ball(.05, 0, 1.47, .16, C.flagYellow, { seg: 8, s: [1, 1, .6] })];
  },
  parts: k => {
    const { C } = k, z = 0;
    return { leaf: { at: [-.37, .03, .02], model: [
      k.cookie([[0, .01, .06], [.74, .01, .06], [.74, 1.33, .33], [0, 1.33, .33]], .12, 0, 0, z, C.teal, { r: .05, n: 2 }), k.cookie([[.18, .76, .1], [.56, .76, .1], [.56, 1.17, .18], [.18, 1.17, .18]], .16, 0, 0, z, C.white, { r: .03, n: 1 }), k.cookie([[.24, .82, .07], [.5, .82, .07], [.5, 1.11, .125], [.24, 1.11, .125]], .175, 0, 0, z, C.glass, { r: .01, n: 1 }),
      k.box(.5, .17, .16, .37, .2, z, C.flagYellow, { r: .03 }), [-1, 1].map(s => k.ball(.075, .63, .62, s * .1, C.flagYellow, { seg: 11 })),
    ] } };
  },
  move: (t, busy) => ({ leaf: { ry: busy ? 1.45 : .28 } }),
};
