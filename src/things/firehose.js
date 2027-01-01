import { face } from './lib/face.js'; import { tube } from './lib/bits.js';
// A small engine with a real hose. It sneezes water when it is excited.
export default {
  name: 'Пожарный шланг', cost: 0,
  place: 'floor', size: [1, 1], solid: true, rooms: ['class', 'fklass'], max: 1,
  model: k => {
    const { C } = k, R = C.red, n = { n: 1, nR: 2 }, wheel = (x, z) => [k.cyl(.15, .15, .12, x, .15, z, C.dark, { rz: 1.5708, seg: 12, r: .03 }), k.disc(.07, x + Math.sign(x) * .064, .15, z, C.white, { ry: Math.sign(x) * 1.5708, seg: 9 })];
    return [
      // seen from the front: cab to us, the reel on its back
      k.box(.74, .34, .94, 0, .33, -.04, R, { r: .08, R: .12, n: 1 }), k.box(.7, .34, .4, 0, .62, .18, R, { r: .09, R: .12, top: [.9, .8], n: 1 }), k.box(.56, .2, .05, 0, .64, .37, C.glass, { r: .02, R: .07, ...n, rx: -.17 }), [-1, 1].map(s => [wheel(s * .36, .24), wheel(s * .36, -.3), k.pillow(.13, .13, .07, s * .24, .36, .44, C.flagYellow, { p: 2, sx: 8, sy: 5 }), k.box(.03, .16, .2, s * .345, .63, .17, C.glass, { r: 0 })]),
      k.box(.78, .09, .1, 0, .2, .45, C.white, { r: .035, R: .04, ...n }), k.ring(.1, .02, 0, .36, .44, C.dark, { arc: Math.PI, rz: Math.PI, seg: 6, n: 7 }), k.box(.75, .06, .5, 0, .4, -.22, C.white, { r: 0 }),
      // the reel
      [-1, 1].map(s => k.cyl(.21, .21, .05, s * .23, .68, -.26, C.flagYellow, { rz: 1.5708, seg: 14, r: .02 })), [-.13, -.04, .05, .14].map(x => k.ring(.14, .05, x, .68, -.26, C.woodLight, { ry: 1.5708, seg: 6, n: 11 })),
      tube(k, [[.14, .5, -.36], [.26, .44, -.46], [.42, .3, -.42], [.47, .1, -.2], [.48, .07, .1], [.46, .07, .3], [.4, .12, .42]], .042, C.woodLight, 6),
    ];
  },
  parts: k => {
    const { C } = k;
    return {
      light: { at: [0, .8, .16], model: [k.cyl(.12, .12, .04, 0, .0, 0, C.dark, { seg: 10 }), k.pillow(.2, .2, .2, 0, .08, 0, C.blue, { p: 2.4, sx: 9, sy: 5 }), k.box(.09, .06, .03, 0, .1, .09, C.white, { r: 0 })] },
      nozzle: { at: [.4, .13, .42], model: [k.bar([0, 0, 0], [0, .18, .04], .05, C.flagYellow, { own: 1, t2: .035, seg: 8 }), k.cyl(.055, .045, .06, 0, .21, .047, C.metal, { rx: .2, seg: 9 })] },
      w1: { at: [.4, .38, .46], model: [k.pillow(.09, .15, .09, 0, 0, 0, C.water, { p: 2, sx: 7, sy: 4 }), k.ball(.035, .05, .1, 0, C.glass, { seg: 6 })] }, w2: { at: [.4, .38, .46], model: [k.pillow(.08, .13, .08, 0, 0, 0, C.glass, { p: 2, sx: 7, sy: 4 }), k.ball(.03, -.05, .08, 0, C.water, { seg: 6 })] }, w3: { at: [.4, .38, .46], model: [k.pillow(.1, .14, .1, 0, 0, 0, C.water, { p: 2, sx: 7, sy: 4 })] },
      eyes: { at: [0, .66, .4], model: [face(k, 0, 0, 0, .44, { nose: false, mouth: false, cheeks: false, rx: -.2 })] },
    };
  },
  // drops fly up in an arc and back into the nozzle's own puddle; alone only a sneeze now and then
  move: (t, busy) => {
    const on = busy || t % 6 < .9, drop = d => { const u = (t * 1.3 + d) % 1; return on ? { x: -u * .5, y: Math.sin(u * Math.PI) * 1.15 - u * .25, z: u * .03, s: Math.sin(u * Math.PI) * 1.1 + .05 } : { s: 0 }; }, sh = on ? Math.sin(t * 30) * .05 : 0;
    return { light: { ry: t * (busy ? 6 : 1.5), s: 1 + Math.sin(t * (busy ? 12 : 3)) * .08 }, nozzle: { rz: .2 + sh * 3 }, w1: drop(0), w2: drop(.33), w3: drop(.66), eyes: { x: Math.sin(t * .8) * .03, y: on ? .012 : 0 } };
  },
  use: { spots: [{ x: .95, z: .1, rot: -1.57, anim: 'point' }, { x: -.9, z: .1, rot: 1.57, anim: 'cheer' }, { x: -.1, z: 1, rot: Math.PI, anim: 'jump' }], seconds: 7, icon: '🚒', say: ['Дай подержать!', 'Вода пошла!', 'Уи-у, уи-у!'] },
};
