import { face } from './lib/face.js';
// Every Swedish music lesson: far too many ukuleles.
const X = [-.72, -.24, .24, .72];
export default {
  name: 'Укулеле', cost: 60,
  place: 'wall', size: [2],
  model: k => [k.box(1.95, .18, .08, 0, 1.52, .04, k.C.wood, { r: .035 }), X.map(x => k.bar([x, 1.52, .05], [x, 1.55, .17], .036, k.C.white, { own: 1, seg: 7 }))],
  parts: k => {
    const { C } = k, col = [C.red, C.flagYellow, C.teal, C.orange];
    const one = i => [k.cookie([[-.2, -.83, .17], [.2, -.83, .17], [.2, -.52, .13], [.105, -.45, .04], [.155, -.4, .07], [.155, -.27, .1], [-.155, -.27, .1], [-.155, -.4, .07], [-.105, -.45, .04], [-.2, -.52, .13]], .13, 0, 0, 0, col[i], { r: .04, n: 1, nR: 2 }), k.box(.075, .4, .05, 0, -.17, .045, C.woodDark, { r: .02, n: 1, nR: 1 }), k.box(.13, .16, .07, 0, .02, .035, C.woodLight, { r: .03, n: 1, nR: 1 }), [-1, 1].map(s => k.slab(.05, .045, .045, s * .075, .03, .04, C.white)), k.box(.15, .035, .03, 0, -.73, .07, C.woodDark, { r: .012, n: 1, nR: 1 }),
      i === 1 ? face(k, 0, -.55, .065, .26, { rx: -.1, nose: false }) : k.disc(.07, 0, -.5, .067, C.dark), i === 1 ? [] : [-1, 1].map(s => k.slab(.007, .6, .005, s * .014, -.42, .078, C.white))];
    const note = c => [k.pillow(.13, .1, .07, 0, 0, 0, c, { p: 2.2, sx: 8, sy: 5, rz: .3 }), k.bar([.05, .02, 0], [.05, .2, 0], .017, c, { own: 1, seg: 6 }), k.bar([.05, .2, 0], [.12, .16, 0], .025, c, { own: 1, seg: 6 })];
    return { u0: { at: [X[0], 1.52, .13], model: one(0) }, u1: { at: [X[1], 1.52, .13], model: one(1) }, u2: { at: [X[2], 1.52, .13], model: one(2) }, u3: { at: [X[3], 1.52, .13], model: one(3) }, n1: { at: [-.48, 1.2, .34], model: note(C.blue) }, n2: { at: [.48, 1.2, .34], model: note(C.red) } };
  },
  move: (t, busy) => { const sw = i => ({ rz: Math.sin(t * (busy ? 6 : 1.1) + i * 1.6) * (busy ? .14 : .03) }), note = p => { const u = (t * .7 + p) % 1; return busy ? { y: u * .4, x: Math.sin(u * 6) * .06, s: Math.sin(u * Math.PI) + .001 } : { s: .001 }; }; return { u0: sw(0), u1: sw(1), u2: sw(2), u3: sw(3), n1: note(0), n2: note(.5) }; },
  use: { spots: [{ x: -.45, z: .48, rot: 0, anim: 'sway' }, { x: .45, z: .48, rot: 0, anim: 'sway' }], seconds: 8, icon: '🎵', say: ['Трень-брень!', 'Ля-ля-ля!'] },
};
