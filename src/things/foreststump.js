import { face } from './lib/face.js';
// An old stump and everybody who lives in it. The owl can turn its head all the way round and is proud of it.
export default {
  name: 'Лесной пень', cost: 0,
  place: 'floor', size: [1, 1], solid: true, rooms: ['class', 'fklass'], max: 1,
  model: k => {
    const { C } = k, shroom = (x, z, q, a) => [k.cyl(.035 * q, .05 * q, .14 * q, x, .05 + .07 * q, z, C.white, { seg: 8 }), k.pillow(.2 * q, .13 * q, .2 * q, x, .07 + .16 * q, z, C.red, { p: 2.2, sx: 9, sy: 5 }), [0, 1, 2].map(i => k.pillow(.045 * q, .025 * q, .045 * q, x + Math.sin(i * 2.1 + a) * .05 * q, .07 + .222 * q, z + Math.cos(i * 2.1 + a) * .05 * q, C.white, { p: 2, sx: 5, sy: 3 }))];
    return [
      k.pillow(1.06, .12, 1.02, 0, .015, 0, C.leaf, { p: 2.6, sx: 16, sy: 4 }), k.lathe([[.46, .02], [.36, .14], [.32, .34], [.33, .5], [.31, .56]], -.04, 0, -.06, C.woodDark, { seg: 14 }), [.5, 1.9, 3.4, 4.9].map(a => k.pillow(.2, .18, .38, -.04 + Math.sin(a) * .36, .07, -.06 + Math.cos(a) * .36, C.woodDark, { p: 2.3, sx: 8, sy: 4, ry: a })),
      // the cut with its rings
      k.cyl(.3, .3, .04, -.04, .56, -.06, C.woodLight, { seg: 16, r: .012 }), k.ring(.21, .014, -.04, .58, -.06, C.wood, { rx: 1.5708, seg: 4, n: 16, thin: 1 }), k.ring(.11, .014, -.04, .58, -.06, C.wood, { rx: 1.5708, seg: 4, n: 12, thin: 1 }),
      // a door for the mouse, moss, ferns
      k.cookie([[-.1, 0, .01], [.1, 0, .01], [.1, .16, .09], [-.1, .16, .09]], .05, -.04, .1, .29, C.dark, { r: 0, n: 1, nR: 3, rx: -.1 }), k.pillow(.3, .1, .2, -.26, .5, .12, C.leafLight, { p: 2.2, sx: 9, sy: 4, rz: .3 }), shroom(.36, .3, 1.25, 0), shroom(.26, .42, .75, 1), shroom(-.4, .3, .8, 2),
      [-.5, 0, .5].map(a => k.pillow(.09, .34, .05, .38 + a * .22, .2, -.3, a ? C.leaf : C.leafLight, { p: 2, sx: 6, sy: 4, rz: -a, rx: -.2 })),
    ];
  },
  parts: k => {
    const { C } = k, F = C.wood, o = { p: 2.4, sx: 10, sy: 6 };
    return {
      owl: { at: [-.04, .57, -.08], model: [k.pillow(.36, .36, .3, 0, .17, 0, F, o), k.pillow(.24, .24, .1, 0, .15, .12, C.cream, { ...o, sx: 8, sy: 5 }), [-1, 1].map(s => [k.pillow(.09, .27, .2, s * .18, .17, -.01, C.woodDark, { ...o, sx: 7, sy: 4 }), k.pillow(.09, .05, .1, s * .07, .01, .12, C.orange, { p: 2, sx: 6, sy: 3 })])] },
      head: { on: 'owl', at: [0, .36, .01], model: [k.pillow(.39, .3, .32, 0, .1, 0, F, o), [-1, 1].map(s => [k.pillow(.2, .2, .08, s * .09, .11, .125, C.cream, { p: 2.1, sx: 9, sy: 5 }), k.bar([s * .12, .2, 0], [s * .18, .31, 0], .05, C.woodDark, { own: 1, t2: .012, seg: 6 })]), face(k, 0, .115, .165, .34, { nose: false, mouth: false, cheeks: false }), k.bar([0, .08, .17], [0, .03, .2], .035, C.orange, { own: 1, t2: .01, seg: 6 })] },
      mouse: { at: [-.04, .12, .3], model: [k.pillow(.17, .15, .16, 0, .055, 0, C.rock, { ...o, sx: 8, sy: 5 }), [-1, 1].map(s => k.pillow(.09, .09, .03, s * .07, .135, -.01, C.rock, { p: 2, sx: 7, sy: 4 })), face(k, 0, .07, .075, .15, { nose: C.red, mouth: false, cheeks: false })] },
    };
  },
  move: (t, busy) => { const u = t % 7, turn = busy ? t * 2.4 : u > 5 ? (u - 5) / 2 * 6.2832 : Math.sin(u / 5 * 6.2832) * .7, m = Math.max(0, Math.min(1, Math.sin(t * .9 + 2) * 3)); return { owl: { y: busy ? Math.abs(Math.sin(t * 5)) * .05 : 0, rz: Math.sin(t * 1.3) * .04 }, head: { ry: turn }, mouse: { z: -.14 + m * .2, ry: m * Math.sin(t * 3) * .5 } }; },
  use: { spots: [{ x: .95, z: 0, rot: -1.57, anim: 'point' }, { x: -.95, z: 0, rot: 1.57, anim: 'listen' }, { x: 0, z: 1, rot: Math.PI, anim: 'wave' }], seconds: 7, icon: '🦉', say: ['У-ху! У-ху!', 'Голова не отвалится?', 'Тут мышь живёт!'] },
};
