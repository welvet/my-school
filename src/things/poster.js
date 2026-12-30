import { face } from './lib/face.js';
export default {
  name: 'Плакат', cost: 10,
  place: 'wall', size: [1],
  model: k => { // the sun and its planets
    const { C } = k, star = (x, y, r) => k.cookie(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * .5 : r; return [Math.sin(a) * q, Math.cos(a) * q]; }), .02, x, y, .075, C.flagYellow, { r: .004, R: .006, n: 1, nR: 1 });
    return [
      k.box(.92, 1.06, .07, 0, 1.17, .036, C.white, { R: .13 }), k.box(.78, .92, .03, 0, 1.17, .066, C.glassDark, { R: .09 }),
      k.pillow(.44, .44, .16, -.14, 1.4, .08, C.flagYellow, { p: 2.2 }), Array.from({ length: 9 }, (_, i) => k.pillow(.1, .07, .06, -.14 + Math.sin(i * .698) * .25, 1.4 + Math.cos(i * .698) * .25, .08, C.orange, { p: 2.2, sx: 6, sy: 4, rz: -i * .698 + Math.PI / 2 })), face(k, -.14, 1.41, .155, .34, { rx: -.15, nose: false }),
      k.pillow(.2, .2, .12, .21, 1.16, .09, C.water, { p: 2, sx: 10, sy: 6 }), k.pillow(.1, .08, .06, .18, 1.19, .135, C.leaf, { p: 2, sx: 7, sy: 4 }), k.pillow(.07, .06, .05, .25, 1.13, .13, C.leaf, { p: 2, sx: 6, sy: 4 }),
      k.pillow(.23, .23, .14, -.18, .92, .09, C.orange, { p: 2, sx: 10, sy: 6 }), k.ring(.16, .02, -.18, .92, .11, C.sand, { rz: .35, rx: .35, n: 14, s: [1, .32, .6] }), k.pillow(.11, .11, .08, .02, 1.06, .09, C.red, { p: 2, sx: 8, sy: 5 }),
      // one small rocket on its way home
      k.at(.2, .9, .1, 0, () => { k.cyl(.02, .05, .17, 0, .02, 0, C.white, { rz: -.5, seg: 8 }); k.cyl(.012, .034, .07, .055, .115, 0, C.red, { rz: -.5, seg: 8 }); k.pillow(.06, .08, .05, -.055, -.09, 0, C.orange, { p: 2, sx: 6, sy: 4, rz: -.5 }); }), star(.28, 1.5, .05), star(.3, 1.34, .03), star(-.31, 1.13, .035), star(.02, .8, .03),
    ];
  },
};
