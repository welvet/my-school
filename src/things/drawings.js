import { face } from './lib/face.js';
// Children's drawings on a string with pegs; they flutter a little.
export default {
  name: 'Рисунки', cost: 10,
  place: 'wall', size: [2],
  model: k => { const p = [[-.92, 1.56], [-.46, 1.49], [0, 1.47], [.46, 1.49], [.92, 1.56]]; return [p.slice(1).map((q, i) => k.bar([...p[i], .06], [...q, .06], .016, k.C.dark, { own: 1, seg: 6 })), [-1, 1].map(s => k.ball(.055, s * .92, 1.56, .05, k.C.red, { seg: 9 }))]; },
  parts: k => {
    const { C } = k, o = { p: 2.4, sx: 8, sy: 5 }, sheet = (x, y, tilt, draw) => ({ at: [x, y, .06], model: k.at(0, 0, 0, 0, () => { k.box(.42, .52, .022, 0, -.26, 0, C.white, { r: .006, R: .02, n: 1, nR: 1, rz: tilt }); k.box(.07, .13, .07, 0, -.01, .01, C.wood, { r: .025, n: 1, nR: 1 }); draw(); }) }), z = .02;
    return {
      house: sheet(-.69, 1.52, .05, () => { k.box(.22, .15, .03, -.01, -.36, z, C.red, { n: 1, nR: 1 }); k.cookie([[-.16, 0], [.16, 0], [0, .13]], .035, -.01, -.29, z, C.blue, { r: .01, R: .025, n: 1, nR: 1 }); k.pillow(.1, .1, .03, .13, -.13, z, C.flagYellow, o); k.box(.36, .045, .025, 0, -.455, z, C.leaf, { n: 1, nR: 1 }); k.box(.06, .09, .04, .02, -.39, z, C.flagYellow, { n: 1, nR: 1 }); }),
      me: sheet(-.23, 1.475, -.05, () => { k.pillow(.2, .18, .04, 0, -.2, z, C.woodLight, o); k.pillow(.21, .09, .045, 0, -.125, z, C.woodDark, o); k.box(.12, .14, .035, 0, -.35, z, C.orange, { n: 1, nR: 1 }); for (const s of [-1, 1]) { k.bar([s * .05, -.32, z], [s * .14, -.25, z], .018, C.orange, { own: 1, seg: 6 }); k.bar([s * .035, -.4, z], [s * .05, -.47, z], .02, C.blue, { own: 1, seg: 6 }); k.disc(.013, s * .04, -.2, z + .024, C.dark, { seg: 7 }); } k.ring(.03, .007, 0, -.22, z + .022, C.red, { arc: Math.PI, rz: Math.PI, n: 5, thin: 1 }); }),
      flower: sheet(.23, 1.475, .04, () => { k.bar([0, -.46, z], [0, -.25, z], .018, C.leaf, { own: 1, seg: 6 }); k.pillow(.11, .05, .03, .06, -.39, z, C.leaf, { ...o, rz: .5 }); for (let i = 0; i < 6; i++) k.pillow(.1, .1, .035, Math.sin(i * 1.047) * .08, -.2 + Math.cos(i * 1.047) * .08, z, i % 2 ? C.orange : C.red, { ...o, sx: 7, sy: 4 }); k.pillow(.1, .1, .05, 0, -.2, z + .01, C.flagYellow, o); }),
      cat: sheet(.69, 1.52, -.04, () => { k.pillow(.28, .24, .045, 0, -.3, z, C.orange, o); for (const s of [-1, 1]) k.cookie([[-.05, 0], [.05, 0], [0, .1]], .03, s * .09, -.21, z, C.orange, { r: .008, R: .02, n: 1, nR: 1, rz: -s * .2 }); face(k, 0, -.285, z + .02, .2, { rx: 0, cheeks: false }); }),
    };
  },
  move: t => ({ house: { rx: -.05 - Math.sin(t * 1.3) * .05 }, me: { rx: -.05 - Math.sin(t * 1.5 + 1) * .05 }, flower: { rx: -.05 - Math.sin(t * 1.2 + 2) * .06 }, cat: { rx: -.05 - Math.sin(t * 1.6 + 4) * .05 } }),
};
