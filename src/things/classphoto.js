// The school photo. Somebody always ducks, somebody always makes rabbit ears.
export default {
  name: 'Фото класса', cost: 15,
  place: 'wall', size: [1],
  model: k => {
    const { C } = k, o = { p: 2.6, sx: 8, sy: 5 }, skin = [C.woodLight, C.wood, C.woodDark], hair = [C.dark, C.orange, C.flagYellow, C.woodDark];
    const kid = (x, y, i, z, c) => [k.pillow(.2, .16, .06, x, y - .14, z, c, o), k.pillow(.215, .2, .09, x, y + .025, z, hair[i % 4], o), k.pillow(.17, .15, .08, x, y - .012, z + .02, skin[i % 3], o), [-1, 1].map(s => k.disc(.015, x + s * .04, y - .005, z + .061, C.dark, { seg: 7 })), k.ring(.025, .007, x, y - .03, z + .06, C.red, { arc: Math.PI, rz: Math.PI, n: 5, thin: 1 })];
    return [
      k.box(.98, .94, .08, 0, 1.18, .04, C.wood, { R: .14, r: .035 }), k.box(.8, .76, .03, 0, 1.18, .078, C.sky, { r: .01, R: .06 }), k.box(.8, .24, .03, 0, .92, .084, C.leafLight, { r: .01, R: .05 }),
      kid(-.24, 1.36, 1, .1, C.blue), kid(.24, 1.36, 2, .1, C.green), kid(-.13, 1.18, 3, .13, C.flagYellow), kid(.13, 1.18, 6, .13, C.red), kid(-.25, 1, 5, .16, C.teal), kid(.25, 1, 8, .16, C.orange),
      k.box(.38, .1, .05, 0, .76, .1, C.flagYellow, { r: .02 }), k.slab(.24, .025, .01, 0, .765, .128, C.dark),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.6, sx: 8, sy: 5 }, eyes = s_ => [-1, 1].map(s => k.disc(.015, s * .04, -.005, .061, C.dark, { seg: 7 }));
    return {
      tall: { at: [0, 1.38, .1], model: [k.pillow(.2, .16, .06, 0, -.14, 0, C.falu, o), k.pillow(.215, .2, .09, 0, .025, 0, C.dark, o), k.pillow(.17, .15, .08, 0, -.012, .02, C.wood, o), eyes(), k.pillow(.05, .035, .02, 0, -.04, .06, C.dark, { p: 2, sx: 7, sy: 4 }), k.pillow(.03, .05, .02, .005, -.062, .067, C.red, { p: 2, sx: 6, sy: 4 })] },
      ears: { at: [-.13, 1.25, .12], model: [-1, 1].map(s => k.bar([s * .012, 0, 0], [s * .035, .1, 0], .017, C.woodLight, { own: 1, seg: 6 })) },
      small: { at: [0, 1, .17], model: [k.pillow(.2, .16, .06, 0, -.14, 0, C.white, o), k.pillow(.215, .2, .09, 0, .025, 0, C.flagYellow, o), k.pillow(.17, .15, .08, 0, -.012, .02, C.woodLight, o), [-1, 1].map(s => k.pillow(.07, .1, .07, s * .11, .02, 0, C.flagYellow, { ...o, sx: 7, sy: 5 })), [-1, 1].map(s => k.slab(.03, .009, .006, s * .04, -.005, .061, C.dark)), k.ring(.028, .007, 0, -.03, .06, C.red, { arc: Math.PI, rz: Math.PI, n: 5, thin: 1 })] },
    };
  },
  move: (t, busy) => { const v = busy ? 5 : 1.3; return { tall: { y: Math.max(0, Math.sin(t * v)) * .07 }, ears: { y: Math.max(-1, Math.min(1, Math.sin(t * v * .7) * 3)) * .035 - .02 }, small: { rz: Math.sin(t * v * .8) * .2, x: Math.sin(t * v * .5) * .015 } }; },
  use: { spots: [{ x: -.2, z: .5, rot: Math.PI, anim: 'point' }, { x: .25, z: .55, rot: Math.PI, anim: 'cheer' }], seconds: 5, icon: '📷', say: ['Это не я!', 'Скажи сыр!'] },
};
