import { face } from './lib/face.js';
// Father Christmas, mostly belly. A bullfinch warms itself on his hat.
export default {
  name: 'Санта Клаус', cost: 50,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, o = { p: 2.6, sx: 9, sy: 5 };
    return [
      k.pillow(1.1, .14, 1.06, 0, .02, 0, C.white, { p: 2.6, sx: 16, sy: 4 }), [-1, 1].map(s => k.pillow(.27, .18, .36, s * .16, .13, .08, C.dark, o)),
      // the sack, open, with what is in it
      k.pillow(.48, .56, .42, .3, .36, -.26, C.woodLight, { p: 2.5, sx: 10, sy: 6 }), k.cyl(.19, .14, .12, .3, .66, -.26, C.wood, { seg: 10, r: .03 }), k.box(.16, .2, .14, .25, .75, -.27, C.blue, { r: .025, n: 1, nR: 1, rz: .2 }), k.box(.05, .21, .15, .25, .75, -.27, C.flagYellow, { r: 0, rz: .2 }), k.ball(.08, .38, .75, -.24, C.green, { seg: 7 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.4, sx: 11, sy: 7 }, tuft = (x, y, z, w, h, d) => k.pillow(w, h, d, x, y, z, C.white, { p: 2.1, sx: 7, sy: 4 });
    return {
      body: { at: [0, .17, .02], model: [k.pillow(.74, .66, .62, 0, .3, 0, C.red, { ...o, p: 2.7 }), k.box(.76, .1, .64, 0, .2, 0, C.dark, { r: .03, R: .28, n: 1, nR: 4 }), k.box(.2, .16, .05, 0, .2, .32, C.flagYellow, { r: .025, n: 1, nR: 1 }), k.bar([-.33, .48, 0], [-.43, .28, .16], .1, C.red, { own: 1, seg: 8 }), k.ring(.1, .04, -.42, .27, .17, C.white, { rx: 1, ry: -.5, seg: 6, n: 9 }), k.ball(.095, -.43, .2, .2, C.green, { seg: 8 })] },
      arm: { at: [.3, .68, .04], model: [k.bar([0, 0, 0], [.16, .2, .08], .1, C.red, { own: 1, seg: 8 }), k.ring(.09, .038, .17, .21, .085, C.white, { rx: -1.1, rz: -.6, seg: 6, n: 9 }), k.pillow(.2, .2, .15, .2, .31, .11, C.green, { p: 2.3, sx: 8, sy: 5 })] },
      head: { at: [0, .78, .05], model: [k.pillow(.5, .44, .42, 0, .17, 0, C.woodLight, o), k.pillow(.52, .46, .26, 0, -.01, .16, C.white, { p: 2.2, sx: 11, sy: 6 }), k.pillow(.15, .1, .06, 0, .035, .285, C.red, { p: 2, sx: 8, sy: 4 }), [-1, 1].map(s => k.pillow(.12, .09, .07, s * .19, .15, .18, C.red, { p: 2, sx: 7, sy: 4 })), [-1, 1].map(s => k.pillow(.24, .1, .11, s * .1, .115, .28, C.white, { p: 2.1, sx: 7, sy: 4, rz: s * .25 })), k.pillow(.13, .11, .12, 0, .165, .25, C.brick, { p: 2, sx: 8, sy: 5 }), [-1, 1].map(s => k.pillow(.12, .05, .06, s * .12, .335, .17, C.white, { p: 2.1, sx: 6, sy: 3, rz: -s * .3 })), face(k, 0, .235, .19, .36, { nose: false, mouth: false, cheeks: false }),
        k.ring(.2, .07, 0, .36, -.02, C.white, { rx: 1.5708, seg: 7, n: 14 }), k.cyl(.11, .21, .22, 0, .47, -.02, C.red, { seg: 12, r: .05 }), k.bar([0, .53, -.02], [-.14, .68, -.03], .1, C.red, { own: 1, t2: .07, seg: 8 }), k.bar([-.14, .68, -.03], [-.3, .62, 0], .07, C.red, { own: 1, t2: .05, seg: 7 }), k.ball(.085, -.34, .57, .01, C.white, { seg: 8 })] },
      bird: { on: 'head', at: [.09, .6, .0], model: [k.pillow(.18, .17, .19, 0, .07, 0, C.metalDark, { p: 2.1, sx: 8, sy: 5 }), k.pillow(.14, .13, .08, 0, .055, .065, C.red, { p: 2, sx: 7, sy: 4 }), k.bar([0, .09, .08], [0, .085, .14], .024, C.dark, { own: 1, t2: .01, seg: 5 }), [-1, 1].map(s => k.ball(.016, s * .05, .12, .078, C.dark, { seg: 5 }))] },
    };
  },
  move: (t, busy) => { const h = Math.abs(Math.sin(t * (busy ? 8 : 2))) * (busy ? .045 : .012), w = Math.sin(t * (busy ? 9 : 2.4)); return { body: { y: h * .6, s: 1 + h * .5 }, head: { y: h, rz: Math.sin(t * (busy ? 4 : 1.2)) * .08, rx: busy ? -.12 : 0 }, arm: { y: h * .6, rz: busy ? .2 + w * .35 : w * .12 - .15 }, bird: { y: busy ? Math.abs(Math.sin(t * 6)) * .16 : 0, ry: Math.sin(t * .9) * .9 } }; },
  use: { spots: [{ x: -.45, z: .95, rot: 2.7, anim: 'wave' }, { x: .35, z: .95, rot: -2.8, anim: 'jump' }, { x: -.95, z: .1, rot: 1.57, anim: 'cheer' }], seconds: 7, icon: '🎅', say: ['Хо-хо-хо!', 'А мне подарок?', 'Птичка на шапке!'] },
};
