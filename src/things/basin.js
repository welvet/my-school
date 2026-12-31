import { face } from './lib/face.js';
// The long low basin of a school canteen: three taps, three children at once. A duck lives in it.
export default {
  name: 'Умывальник', cost: 60,
  place: 'floor', size: [2, 1], back: true, solid: true, rooms: ['canteen'], unlock: 'canteen',
  model: k => {
    const { C } = k, q = { own: 1, seg: 8 }, X = [-.6, 0, .6], col = [C.red, C.flagYellow, C.blue], rim = (a, b) => k.bar(a, b, .07, C.white, { own: 1, seg: 9 });
    return [
      // legs with shoes, a fat trough, water inside a round rim
      [-1, 1].map(s => [k.leg(s * .72, .24, s * .66, .24, .18, .075, C.white, C.red), k.leg(s * .72, -.24, s * .66, .24, -.2, .075, C.white, C.red)]),
      k.pad(1.88, .27, .74, 0, .3, .02, C.teal, { R: .24, r: .1, n: 2, nR: 4, top: [1, 1] }), k.pad(1.76, .03, .6, 0, .435, .03, C.water, { R: .18, r: .008, n: 1, nR: 3 }),
      rim([-.76, .44, .36], [.76, .44, .36]), rim([-.76, .44, .36], [-.88, .44, .24]), rim([.76, .44, .36], [.88, .44, .24]), rim([-.88, .44, .24], [-.88, .44, -.28]), rim([.88, .44, .24], [.88, .44, -.28]),
      // the wall behind, a tap for everyone with a button in its own colour
      k.box(1.9, .56, .11, 0, .68, -.33, C.white, { r: .045, R: .17, n: 1, nR: 4 }), k.box(1.66, .09, .03, 0, .57, -.27, C.teal, { r: .01, R: .04, n: 1, nR: 1 }),
      X.map((x, i) => [k.bar([x, .73, -.3], [x, .75, -.03], .06, C.metal, q), k.bar([x, .75, -.03], [x, .67, .03], .055, C.metal, q), k.pillow(.17, .1, .17, x, .82, -.16, col[i], { p: 2.6, sx: 9, sy: 4 })]),
      // a piece of soap that is glad about dirty hands
      k.pillow(.24, .13, .17, .3, .54, -.17, C.orange, { p: 3, sx: 10, sy: 5 }), face(k, .3, .56, -.08, .17, { nose: false }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 9, sy: 5 }, jet = x => ({ at: [x, .45, .05], model: [k.bar([0, 0, 0], [0, .2, -.015], .035, C.glass, { own: 1, seg: 7, open: 1 }), k.pillow(.16, .05, .14, 0, .01, 0, C.white, { ...o, sx: 8, sy: 4 })] }), bubbles = x => ({ at: [x, .5, .1], model: [[0, 0, 0, .05], [.09, .08, .02, .035], [-.07, .12, -.03, .04]].map(([a, b, c, r]) => k.ball(r, a, b, c, C.glass, { seg: 7 })) });
    return {
      a: jet(-.6), b: jet(0), c: jet(.6), foam: bubbles(-.3), foam2: bubbles(.34),
      duck: { at: [-.3, .455, .19], model: [k.pillow(.19, .13, .24, 0, .045, 0, C.flagYellow, o), k.pillow(.15, .14, .15, 0, .155, .05, C.flagYellow, o), k.pillow(.08, .035, .07, 0, .14, .135, C.orange, { ...o, sx: 6, sy: 3 }), k.pillow(.07, .06, .1, 0, .09, -.12, C.flagYellow, { ...o, sx: 6, sy: 4, rx: .7 }), face(k, 0, .175, .12, .15, { nose: false, mouth: false, cheeks: false })] },
    };
  },
  // busy: the water runs, bubbles go up and the duck dances. alone: the duck swims to and fro and turns at the ends
  move: (t, busy) => {
    const run = i => busy ? { s: 1 + Math.sin(t * 17 + i * 2) * .08 } : { s: 0 }, up = d => { const u = (t * .55 + d) % 1; return busy ? { y: u * .6, x: Math.sin(t * 2 + d * 6) * .05, s: Math.sin(u * Math.PI) } : { s: 0 }; }, w = Math.sin(t * .5);
    return { a: run(0), b: run(1), c: run(2), foam: up(0), foam2: up(.5), duck: busy ? { y: Math.abs(Math.sin(t * 5)) * .03, rz: Math.sin(t * 5) * .16, ry: .3 } : { x: w * .28, ry: Math.max(-1, Math.min(1, Math.cos(t * .5) * 3)) * 1.35, y: Math.sin(t * 2) * .008, rz: Math.sin(t * 2) * .05 } };
  },
  use: { spots: [-.6, 0, .6].map(x => ({ x, z: .8, rot: Math.PI, anim: 'wash' })), seconds: 3, icon: '🧼', say: ['Чистые руки!'] },
};
