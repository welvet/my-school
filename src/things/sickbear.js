import { face } from './lib/face.js';
// The bear is ill. It is nothing bad: he ate the thermometer's honey.
export default {
  name: 'Мишка болеет', cost: 0,
  place: 'floor', size: [1, 1], solid: true, rooms: ['class', 'fklass'], max: 1,
  model: k => {
    const { C } = k;
    return [
      // a little bed, head end at the back, seen along its length
      k.box(.9, .2, .96, 0, .24, 0, C.woodLight, { r: .05, R: .1, n: 1 }), k.box(.94, .62, .1, 0, .4, -.44, C.teal, { r: .04, R: .2, n: 1, nR: 4 }), k.box(.94, .34, .09, 0, .24, .47, C.teal, { r: .04, R: .14, n: 1, nR: 3 }), [-1, 1].map(s => [-1, 1].map(q => k.ball(.065, s * .38, .06, q * .44, C.red, { seg: 7 }))), [-1, 1].map(s => k.ball(.06, s * .36, .73, -.44, C.flagYellow, { seg: 7 })),
      k.pillow(.76, .2, .36, 0, .43, -.24, C.white, { p: 3, sx: 12, sy: 5 }),
      k.pillow(.14, .2, .14, .34, .47, .26, C.red, { p: 3.4, sx: 8, sy: 5 }), k.box(.1, .09, .02, .34, .47, .335, C.white, { r: 0 }),
    ];
  },
  parts: k => {
    const { C } = k, F = C.wood, o = { p: 2.4, sx: 11, sy: 7 };
    return {
      bear: { at: [0, .5, -.12], model: [k.pillow(.42, .36, .34, 0, .1, -.02, F, o), [-1, 1].map(s => [k.pillow(.17, .17, .1, s * .17, .27, -.05, F, { p: 2, sx: 8, sy: 5 }), k.pillow(.09, .09, .04, s * .17, .275, 0, C.cream, { p: 2, sx: 7, sy: 4 })]), k.pillow(.2, .15, .1, 0, .05, .145, C.cream, { ...o, sx: 8, sy: 5 }), face(k, 0, .13, .145, .34),
        // a bandage over one ear, the thermometer, a plaster on the nose
        k.ring(.2, .045, 0, .215, -.04, C.white, { rx: 1.45, ry: 0, rz: .0, seg: 6, n: 14, s: [1.02, .86, 1] }), k.box(.13, .1, .05, .1, .24, .125, C.white, { r: .015, n: 1, nR: 1, rx: -.4 }), k.box(.07, .025, .02, .1, .25, .155, C.red, { r: 0, rx: -.4 }), k.box(.025, .07, .02, .1, .25, .157, C.red, { r: 0, rx: -.4 }), k.bar([.03, .02, .19], [.14, .05, .3], .02, C.white, { own: 1, seg: 6 }), k.ball(.028, .15, .053, .31, C.red, { seg: 6 })] },
      quilt: { at: [0, .44, .16], model: [k.pillow(.84, .3, .66, 0, .02, 0, C.red, { p: 3.4, sx: 12, sy: 6 }), k.box(.8, .07, .13, 0, .15, -.24, C.white, { r: .03, R: .05, n: 1, nR: 2 }), [[-.22, .0], [.2, .05], [0, .18], [-.24, .22], [.02, -.1]].map(([x, z], i) => k.pillow(.13, .04, .13, x, .165 - Math.abs(z) * .05, z, i % 2 ? C.flagYellow : C.white, { p: 2, sx: 7, sy: 3 })), [-1, 1].map(s => k.pillow(.14, .11, .18, s * .2, .19, -.26, F, { ...o, sx: 7, sy: 4 }))] },
    };
  },
  // alone: he breathes, and sneezes now and then. busy: he sits up, already much better
  move: (t, busy) => { const a = t % 5, z = !busy && a < .5 ? Math.sin(a * 6.2832) : 0, b = Math.sin(t * 1.8); return { bear: busy ? { rx: -.3, y: .09 + Math.abs(Math.sin(t * 5)) * .07, rz: Math.sin(t * 5) * .15 } : { rx: -.42 + z * .5, y: .07 + b * .01 + Math.abs(z) * .04, rz: Math.sin(t * .6) * .12 }, quilt: { y: b * .012 + Math.abs(z) * .03, rx: busy ? .05 : 0 } }; },
  use: { spots: [{ x: .9, z: -.1, rot: -1.57, anim: 'wash' }, { x: -.9, z: -.1, rot: 1.57, anim: 'wash' }, { x: 0, z: .95, rot: Math.PI, anim: 'wave' }], seconds: 7, icon: '🩹', say: ['Не бойся, мишка!', 'Скажи «А-а-а»!', 'Ему уже лучше!'] },
};
