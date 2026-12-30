// A yellow Swedish letter box. Letters fly in. Something looks out.
export default {
  name: 'Почта', cost: 25,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, Y = C.flagYellow;
    return [
      k.cyl(.2, .27, .13, 0, .065, 0, C.rock, { seg: 16, r: .05 }), k.bar([0, .1, 0], [0, .5, 0], .085, C.metalDark, { own: 1, seg: 9 }), k.box(.7, .66, .46, 0, .78, -.02, Y, { r: .1, R: .13, n: 3 }), k.box(.8, .15, .5, 0, 1.16, -.05, Y, { r: .07, R: .16 }),
      k.box(.52, .19, .04, 0, .955, .2, C.dark, { r: .015, R: .07, n: 1, nR: 3 }), k.box(.58, .07, .09, 0, .85, .235, C.flagBlue, { r: .03, n: 1 }),
      k.text('POST', 0, .635, .215, .034, C.flagBlue),
    ];
  },
  parts: k => {
    const { C } = k;
    return {
      eyes: { at: [0, .955, .19], model: [-1, 1].map(s => [k.pillow(.13, .14, .1, s * .075, 0, 0, C.white, { p: 2.1, sx: 10, sy: 6 }), k.pillow(.065, .08, .04, s * .07, .01, .045, C.dark, { p: 2.1, sx: 8, sy: 5, rx: -.3 }), k.disc(.013, s * .07 + .012, .035, .069, C.white, { seg: 6, rx: -.3 })]) },
      mail: { at: [0, .96, .3], model: [k.box(.32, .03, .22, 0, 0, 0, C.white, { r: .01, R: .02, n: 1, nR: 1 }), k.pillow(.09, .03, .09, 0, .018, .0, C.red, { p: 2, sx: 8, sy: 4 }), [-1, 1].map(s => k.slab(.17, .006, .016, s * .075, .017, -.055, C.metalDark, { ry: s * .6 }))] },
    };
  },
  move: (t, busy) => { const u = t % 2, f = Math.min(1, u / 1.1); return { eyes: busy ? { y: -.02, z: .02, rz: Math.sin(t * 5) * .1 } : { x: Math.round(Math.sin(t * .9)) * .1, z: Math.sin(t * .45) > -.3 ? .01 : -.12, ry: Math.sin(t * .9) * .3 }, mail: busy && u < 1.1 ? { x: (1 - f) * .3, y: Math.sin(f * Math.PI) * .3, z: (1 - f) * .75 - .1 * f, ry: (1 - f) * 5 } : { s: .001, z: -.25 } }; },
  use: { spots: [{ x: .3, z: .95, rot: -2.9, anim: 'plane' }, { x: -.45, z: .9, rot: 2.7, anim: 'wave' }], seconds: 6, icon: '💌', say: ['Письмо дедушке!', 'Там глаза!'] },
};
