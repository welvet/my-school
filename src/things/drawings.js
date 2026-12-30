// Children's drawings on a string with pegs; they flutter a little.
export default {
  name: 'Рисунки', cost: 10,
  place: 'wall', size: [2],
  model: k => [k.bar([-.92, 1.5, .03], [-.3, 1.44, .04], .008, k.C.dark), k.bar([-.3, 1.44, .04], [.3, 1.44, .04], .008, k.C.dark), k.bar([.3, 1.44, .04], [.92, 1.5, .03], .008, k.C.dark), [-1, 1].map(s => k.ball(.025, s * .92, 1.5, .03, k.C.red, { rough: 1 }))],
  parts: k => {
    const { C } = k, sheet = (x, y, tilt, draw) => ({ at: [x, y, .05], model: k.at(0, 0, 0, 0, () => { k.slab(.38, .46, .008, 0, -.24, 0, '#ffffff', { rz: tilt }); k.slab(.04, .07, .03, 0, 0, .005, C.wood); draw(); }) }), z = .008;
    return {
      house: sheet(-.68, 1.47, .04, () => { k.slab(.17, .13, .004, 0, -.31, z, C.red); k.add(k.disc(.13, 0, 0, 0, C.dark, { seg: 3 })[0], C.dark, 0, -.215, z, { rz: Math.PI / 2, s: [.7, 1, 1] }); k.disc(.045, .12, -.09, z, C.flagYellow); k.slab(.36, .04, .004, 0, -.41, z, C.leaf); k.slab(.04, .07, .004, 0, -.34, .012, C.white); }),
      me: sheet(-.23, 1.44, -.05, () => { k.disc(.06, 0, -.15, z, '#f6c39a'); k.slab(.018, .14, .004, 0, -.27, z, C.dark); k.slab(.2, .016, .004, 0, -.25, z, C.dark, { rz: .3 }); for (const s of [-1, 1]) { k.slab(.016, .12, .004, s * .035, -.38, z, C.dark, { rz: s * .4 }); k.disc(.009, s * .022, -.14, .012, C.dark, { seg: 6 }); } k.slab(.05, .01, .004, 0, -.175, .012, C.red); }),
      flower: sheet(.23, 1.44, .03, () => { k.slab(.016, .2, .004, 0, -.32, z, C.leaf); for (let i = 0; i < 6; i++) k.disc(.04, Math.sin(i * 1.05) * .06, -.18 + Math.cos(i * 1.05) * .06, z, i % 2 ? C.orange : '#e35d9b'); k.disc(.035, 0, -.18, .012, C.flagYellow); }),
      cat: sheet(.68, 1.47, -.03, () => { k.disc(.11, 0, -.27, z, C.orange, { seg: 16 }); for (const s of [-1, 1]) { k.disc(.05, s * .075, -.165, z, C.orange, { seg: 3, rz: Math.PI / 2 }); k.disc(.018, s * .04, -.25, .012, C.dark); k.slab(.09, .006, .004, s * .11, -.29, .012, C.dark, { rz: s * .15 }); } k.disc(.014, 0, -.285, .012, C.red); }),
    };
  },
  move: t => ({ house: { rx: -.05 - Math.sin(t * 1.3) * .05 }, me: { rx: -.05 - Math.sin(t * 1.5 + 1) * .05 }, flower: { rx: -.05 - Math.sin(t * 1.2 + 2) * .06 }, cat: { rx: -.05 - Math.sin(t * 1.6 + 4) * .05 } }),
};
