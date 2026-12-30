// A yellow Swedish letter box. Letters fly in. Something looks out.
export default {
  name: 'Почта', cost: 25,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, Y = C.flagYellow;
    return [
      k.cyl(.16, .2, .08, 0, .04, 0, C.rock, { seg: 9 }), k.bar([0, .05, 0], [0, .5, 0], .05, C.metalDark, { square: true }), k.box(.6, .62, .42, 0, .78, 0, Y, { r: .035 }), k.box(.68, .06, .52, 0, 1.11, .02, Y, { r: .02 }), k.box(.68, .05, .24, 0, 1.13, .16, Y, { rx: .35, r: .015 }),
      k.slab(.44, .13, .02, 0, .96, .211, C.dark), k.slab(.48, .03, .05, 0, .885, .22, C.metalDark),
      // the post horn
      k.ring(.075, .018, -.02, .69, .222, C.flagBlue, { seg: 4, n: 14, s: [1.2, 1, .5] }), k.cyl(.055, .018, .1, .125, .75, .222, C.flagBlue, { rz: -1.9, seg: 6, s: [1, 1, .4] }), k.slab(.2, .025, .012, .02, .765, .216, C.flagBlue), k.text('POST', 0, .55, .215, .02, C.flagBlue),
    ];
  },
  parts: k => ({
    eyes: { at: [0, .955, .19], model: [-1, 1].map(s => [k.ball(.038, s * .06, 0, 0, '#fff', { seg: 8 }), k.ball(.018, s * .06, 0, .03, k.C.dark, { rough: 1 })]) },
    mail: { at: [0, .96, .3], model: [k.slab(.26, .012, .18, 0, 0, 0, '#fff'), k.slab(.05, .006, .05, .08, .009, -.05, k.C.red), k.slab(.1, .006, .012, -.05, .009, .02, k.C.dark), k.slab(.1, .006, .012, -.05, .009, .05, k.C.dark)] },
  }),
  move: (t, busy) => { const u = t % 2, f = Math.min(1, u / 1.1); return { eyes: busy ? { y: -.02, z: .02, rz: Math.sin(t * 5) * .1 } : { x: Math.round(Math.sin(t * .9)) * .1, z: Math.sin(t * .45) > -.3 ? .01 : -.12, ry: Math.sin(t * .9) * .3 }, mail: busy && u < 1.1 ? { x: (1 - f) * .3, y: Math.sin(f * Math.PI) * .3, z: (1 - f) * .75 - .1 * f, ry: (1 - f) * 5 } : { s: .001, z: -.25 } }; },
  use: { spots: [{ x: .3, z: .95, rot: -2.9, anim: 'plane' }, { x: -.45, z: .9, rot: 2.7, anim: 'wave' }], seconds: 6, icon: '💌', say: ['Письмо дедушке!', 'Там глаза!'] },
};
