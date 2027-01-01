import { face } from './lib/face.js';
// Blue and yellow makes green, and green makes somebody. He is called Blobb.
export default {
  name: 'Стол опытов', cost: 0,
  place: 'floor', size: [1, 1], solid: true, rooms: ['class', 'fklass'], max: 1,
  model: k => {
    const { C } = k, Y = .55;
    return [
      k.pad(1.02, .1, .86, 0, .5, 0, C.white, { R: .16, n: 1, nR: 3 }), [-1, 1].map(a => [-1, 1].map(b => k.leg(a * .4, b * .31, a * .36, .46, b * .27, .055, C.metal, C.red))), k.pad(.9, .05, .6, 0, .2, 0, C.woodLight, { R: .1, r: 0, n: 1, nR: 1 }),
      // a round flask on a stand, blue; a pointed one, yellow; a spoon of powder
      k.pillow(.27, .26, .27, -.33, Y + .14, -.14, C.glass, { p: 2, sx: 10, sy: 6 }), k.pillow(.29, .16, .29, -.33, Y + .1, -.14, C.blue, { p: 2.3, sx: 10, sy: 5 }), k.cyl(.05, .06, .16, -.33, Y + .31, -.14, C.glass, { seg: 9 }), k.cyl(.065, .065, .05, -.33, Y + .4, -.14, C.brick, { seg: 9 }),
      k.lathe([[0, 0], [.16, .01], [.17, .05], [.11, .17]], .33, Y, .16, C.flagYellow, { seg: 12 }), k.lathe([[.11, .17], [.05, .28], [.05, .35], [.07, .37]], .33, Y, .16, C.glass, { seg: 10 }),
      // a pipe from one to the other goes past a rack of test tubes
      [[.16, C.red], [.28, C.green], [.4, C.orange]].map(([x, c]) => [k.cyl(.035, .035, .13, x, Y + .1, -.27, c, { seg: 7 }), k.cyl(.037, .037, .09, x, Y + .2, -.27, C.glass, { seg: 7 })]), k.box(.42, .05, .12, .28, Y + .13, -.27, C.wood, { r: .02, n: 1, nR: 1 }),
      k.pad(.2, .02, .15, -.33, Y + .01, .24, C.cream, { R: .02, r: .005, n: 1, nR: 1 }), k.text('?!', -.33, Y + .022, .24, .016, C.red, { rx: -1.5708 }),
      k.cyl(.19, .15, .2, 0, Y + .11, .1, C.glass, { seg: 12, open: 1 }), k.cyl(.17, .145, .12, 0, Y + .07, .1, C.green, { seg: 12 }),
    ];
  },
  parts: k => {
    const { C } = k, bub = (x, z, c) => ({ at: [x, .8, z], model: [k.ball(.05, 0, 0, 0, c, { seg: 6 }), k.ball(.032, .06, .07, .01, c, { seg: 6 }), k.ball(.025, -.05, .1, 0, C.white, { seg: 5 })] });
    return {
      blob: { at: [0, .62, .1], model: [k.pillow(.34, .32, .31, 0, .17, 0, C.leafLight, { p: 2.2, sx: 10, sy: 6 }), face(k, 0, .2, .145, .3, { nose: false, cheeks: C.orange }), [-1, 1].map(s => k.pillow(.13, .09, .1, s * .18, .08, .04, C.leafLight, { p: 2, sx: 7, sy: 4, rz: s * .5 })), k.pillow(.07, .13, .07, .03, .36, 0, C.leafLight, { p: 2, sx: 6, sy: 4, rz: -.4 }),
        // safety first
        [-1, 1].map(s => k.ring(.065, .016, s * .077, .205, .165, C.red, { seg: 5, n: 8, rx: -.45 }))] },
      b1: bub(-.33, -.14, C.glass), b2: bub(.33, .16, C.flagYellow), b3: bub(.05, .1, C.leafLight),
    };
  },
  move: (t, busy) => { const v = busy ? 1 : .45, up = d => { const u = (t * v + d) % 1; return { y: .1 + u * .75, x: Math.sin(u * 7 + d * 5) * .05, s: Math.sin(u * Math.PI) * (busy ? 1.3 : .9) }; }, h = busy ? 1 : Math.max(0, Math.min(1, Math.sin(t * .9) * 3 + 1)), q = Math.abs(Math.sin(t * 5)); return { blob: { y: -.22 + h * .25 + (busy ? q * .16 : 0), ry: Math.sin(t * 1.1) * .5, rz: Math.sin(t * (busy ? 5 : 1.5)) * .1, s: .7 + h * .3 }, b1: up(0), b2: up(.4), b3: up(.7) }; },
  use: { spots: [{ x: .95, z: 0, rot: -1.57, anim: 'point' }, { x: -.95, z: 0, rot: 1.57, anim: 'cheer' }, { x: -.05, z: .9, rot: Math.PI, anim: 'raise' }], seconds: 7, icon: '🧪', say: ['Оно смотрит!', 'Бульк!', 'Не пей это!'] },
};
