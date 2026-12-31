import { face } from './lib/face.js';
// Soup of the day: wooden carrot. The pot likes to be cooked in.
export default {
  name: 'Игрушечная кухня', cost: 70,
  place: 'floor', size: [2, 1], back: true, solid: true, rooms: ['fklass'], unlock: 'fklass',
  model: k => {
    const { C } = k, z = -.08, q = { own: 1, seg: 7 }, P = Math.PI / 2;
    return [
      k.box(1.78, .4, .5, 0, .24, z, C.cream, { r: .07, R: .1 }), k.pad(1.92, .1, .62, 0, .48, z, C.teal, { R: .15 }), k.box(1.8, .52, .1, 0, .76, -.33, C.cream, { r: .045, R: .16, n: 1 }), k.pad(1.9, .1, .26, 0, 1.04, -.26, C.woodLight, { R: .1, n: 1, nR: 3 }),
      // oven with a bun in it, cupboard
      k.box(.6, .3, .05, -.46, .24, .175, C.red, { r: .02, R: .08, n: 1, nR: 2 }), k.box(.4, .17, .03, -.46, .22, .2, C.glassDark, { r: 0 }), k.pillow(.2, .1, .04, -.46, .19, .22, C.orange, { p: 2.4, sx: 8, sy: 4 }), k.bar([-.64, .36, .225], [-.28, .36, .225], .026, C.white, q),
      k.box(.6, .3, .05, .46, .24, .175, C.flagYellow, { r: .02, R: .08, n: 1, nR: 2 }), k.ball(.045, .24, .27, .21, C.red, { seg: 7 }),
      // two rings, a sink with water, a tap
      [[-.68, .05], [-.27, .02]].map(([x, a]) => [k.disc(.17, x, .536, z + a, C.dark, { rx: -P, seg: 18 })]), k.disc(.2, .5, .54, -.04, C.water, { rx: -P, seg: 18 }), k.ring(.2, .03, .5, .54, -.04, C.white, { rx: P, seg: 6, n: 18 }), k.bar([.5, .52, -.26], [.5, .75, -.26], .038, C.metal, q), k.bar([.5, .75, -.26], [.5, .73, -.12], .038, C.metal, q), [-1, 1].map(s => k.ball(.04, .5 + s * .13, .57, -.24, s < 0 ? C.red : C.blue, { seg: 6 })),
      // on the shelf: plates, a cup, tea, a wooden egg
      k.pillow(.26, .08, .24, -.6, 1.12, -.25, C.blue, { p: 2.6, sx: 12, sy: 4 }), k.pillow(.2, .07, .18, -.6, 1.165, -.25, C.flagYellow, { p: 2.6, sx: 10, sy: 4 }), k.pillow(.15, .15, .15, -.24, 1.16, -.25, C.red, { p: 4, sx: 10, sy: 5 }), k.ring(.045, .02, -.15, 1.15, -.25, C.red, { seg: 6, n: 7 }), k.box(.24, .19, .13, .15, 1.18, -.26, C.green, { r: .04, n: 1, nR: 2 }), k.pillow(.13, .08, .03, .15, 1.18, -.19, C.white, { p: 2.2, sx: 7, sy: 4 }), k.pillow(.13, .17, .13, .62, 1.16, -.25, C.white, { p: 2.1, sx: 8, sy: 5 }),
      // the pot
      k.cyl(.165, .145, .19, -.68, .655, -.03, C.blue, { seg: 16, r: .035 }), [-1, 1].map(s => k.ball(.045, -.68 + s * .185, .69, -.03, C.dark, { seg: 6 })), face(k, -.68, .675, .13, .23, { nose: false, rx: -.3 }), k.disc(.135, -.68, .753, -.03, C.orange, { rx: -P, seg: 14 }),
    ];
  },
  parts: k => {
    const { C } = k, q = { own: 1, seg: 7 };
    return {
      lid: { at: [-.68, .77, -.03], model: [k.pillow(.35, .09, .35, 0, .015, 0, C.flagYellow, { p: 2.4, sx: 12, sy: 4 }), k.ball(.042, 0, .07, 0, C.red, { seg: 8 })] },
      carrot: { at: [-.68, .7, -.05], model: [k.bar([0, -.06, 0], [0, .1, 0], .055, C.orange, { own: 1, t2: .06, seg: 8 }), [-1, 0, 1].map(i => k.pillow(.045, .15, .045, i * .035, .19, 0, i ? C.leaf : C.leafLight, { p: 2, sx: 6, sy: 4, rz: -i * .45 }))] },
      pan: { at: [-.27, .575, -.06], model: [k.pillow(.3, .07, .3, 0, .015, 0, C.metalDark, { p: 3, sx: 14, sy: 4 }), k.bar([.12, .03, .04], [.27, .05, .11], .03, C.wood, q)] },
      egg: { at: [-.27, .625, -.06], model: [k.pillow(.2, .03, .17, 0, 0, 0, C.white, { p: 2.3, sx: 9, sy: 4 }), k.pillow(.085, .06, .085, .01, .012, 0, C.flagYellow, { p: 2, sx: 8, sy: 4 })] },
    };
  },
  // busy: the lid dances, the egg is tossed. alone: a carrot lifts the lid and looks whether anybody is coming
  move: (t, busy) => {
    const u = Math.max(0, Math.min(1, Math.sin(t * .9) * 2.5 - .8)), f = t % 2 < 1 ? t % 2 : 0;
    return busy ? { lid: { y: Math.abs(Math.sin(t * 9)) * .035, rz: Math.sin(t * 9) * .12 }, carrot: { s: 0 }, pan: { rz: Math.sin(f * Math.PI) * -.1 }, egg: { y: Math.sin(f * Math.PI) * .42, rx: f * Math.PI * 2 } } : { lid: { y: u * .24, rz: u * .35, x: -u * .03 }, carrot: { y: -.12 + u * .12, s: u ? .6 + u * .3 : 0, ry: Math.sin(t * 2) * .5 }, pan: {}, egg: {} };
  },
  use: { spots: [{ x: -.46, z: .68, rot: Math.PI, anim: 'cook' }, { x: .5, z: .68, rot: Math.PI, anim: 'wash' }], seconds: 9, icon: '🍳', say: ['Суп готов!', 'Кому блинчик?'] },
};
