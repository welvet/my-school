// Every Swedish music lesson: far too many ukuleles.
const X = [-.72, -.24, .24, .72];
export default {
  name: 'Укулеле', cost: 60,
  place: 'wall', size: [2],
  model: k => [k.box(1.9, .1, .04, 0, 1.5, .022, k.C.woodDark), X.map(x => [-1, 1].map(s => k.bar([x + s * .035, 1.5, .03], [x + s * .035, 1.52, .12], .012, k.C.metalDark, { seg: 5 })))],
  parts: k => {
    const { C } = k, R = { rx: Math.PI / 2, seg: 11 }, col = [C.red, C.flagYellow, C.teal, C.orange];
    const one = i => [k.cyl(.145, .145, .08, 0, -.6, 0, col[i], R), k.cyl(.11, .11, .08, 0, -.43, 0, col[i], R), k.disc(.045, 0, -.48, .042, C.dark, { seg: 10 }), k.slab(.045, .42, .03, 0, -.2, .025, C.woodDark), k.slab(.08, .1, .035, 0, .04, .02, C.wood), k.slab(.09, .022, .02, 0, -.64, .045, C.woodDark), [-1, 1].map(s => [k.slab(.006, .62, .004, s * .01, -.33, .05, '#fff'), k.ball(.016, s * .05, .05, .02, '#fff', { rough: 1 })]), i === 1 ? [[-1, 1].map(s => k.ball(.022, s * .05, -.57, .045, C.dark, { rough: 1 })), k.slab(.09, .014, .01, 0, -.69, .045, C.red)] : []];
    const note = c => [k.ball(.04, 0, 0, 0, c, { seg: 6, s: [1.2, .85, .6] }), k.slab(.015, .15, .015, .04, .07, 0, c), k.slab(.07, .025, .015, .07, .135, 0, c, { rz: -.5 })];
    return { u0: { at: [X[0], 1.5, .1], model: one(0) }, u1: { at: [X[1], 1.5, .1], model: one(1) }, u2: { at: [X[2], 1.5, .1], model: one(2) }, u3: { at: [X[3], 1.5, .1], model: one(3) }, n1: { at: [-.48, 1.2, .3], model: note(C.blue) }, n2: { at: [.48, 1.2, .3], model: note(C.red) } };
  },
  move: (t, busy) => { const sw = i => ({ rz: Math.sin(t * (busy ? 6 : 1.1) + i * 1.6) * (busy ? .14 : .03) }), note = p => { const u = (t * .7 + p) % 1; return busy ? { y: u * .4, x: Math.sin(u * 6) * .06, s: Math.sin(u * Math.PI) + .001 } : { s: .001 }; }; return { u0: sw(0), u1: sw(1), u2: sw(2), u3: sw(3), n1: note(0), n2: note(.5) }; },
  use: { spots: [{ x: -.45, z: .48, rot: 0, anim: 'sway' }, { x: .45, z: .48, rot: 0, anim: 'sway' }], seconds: 8, icon: '🎵', say: ['Трень-брень!', 'Ля-ля-ля!'] },
};
