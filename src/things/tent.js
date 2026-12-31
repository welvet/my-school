import { face } from './lib/face.js';
// A tent for secrets. Inside is room for one child, or for one owl.
const B = .84, T = 1.5, L = Math.hypot(B, T), A = Math.atan2(B, T);
export default {
  name: 'Палатка', cost: 65,
  place: 'floor', size: [2, 2], solid: true, rooms: ['fklass'], unlock: 'fklass',
  model: k => {
    const { C } = k, o = { r: .03, n: 1, nR: 2 }, P = Math.PI, side = (a, fn) => k.at(Math.sin(a) * B, .06, Math.cos(a) * B, a, fn, -A);
    const stripe = (y0, y1, c) => k.cookie([[-B * (1 - y0 / L) + .07, y0, .02], [B * (1 - y0 / L) - .07, y0, .02], [B * (1 - y1 / L) - .05, y1, .02], [-B * (1 - y1 / L) + .05, y1, .02]], .02, 0, 0, .045, c, { r: 0, n: 1, nR: 1 });
    return [
      k.pad(1.9, .06, 1.9, 0, .03, 0, C.teal, { R: .3, r: .025, n: 1, nR: 4 }), k.pillow(.8, .14, .7, 0, .1, .2, C.red, { p: 3, sx: 12, sy: 5 }),
      [P / 2, P, -P / 2].map((a, i) => side(a, () => { k.cookie([[-B, 0, .05], [B, 0, .05], [.05, L, .03], [-.05, L, .03]], .07, 0, 0, 0, C.cream, o); stripe(.16, .46, i === 1 ? C.blue : C.orange); stripe(.78, 1.04, i === 1 ? C.orange : C.blue); })),
      // the front with its door, and the flaps tied back
      side(0, () => { k.cookie([[-B, 0, .05], [-.05, L, .03], [.05, L, .03], [B, 0, .05], [.56, 0, .04], [0, 1.36, .05], [-.56, 0, .04]], .07, 0, 0, 0, C.cream, o); for (const s of [-1, 1]) { k.bar([s * .6, 0, .03], [s * .33, .62, .05], .075, C.orange, { own: 1, t2: .06, seg: 8 }); k.bar([s * .33, .62, .05], [s * .02, 1.33, .04], .06, C.orange, { own: 1, t2: .035, seg: 8 }); k.ball(.06, s * .34, .6, .1, C.flagYellow, { seg: 8 }); } }),
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => k.bar([x * B, .05, z * B], [-x * .1, T + .2, -z * .1], .048, C.wood, { own: 1, seg: 7 })), k.ring(.07, .035, 0, T - .03, 0, C.red, { rx: P / 2, seg: 6, n: 10 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.4, sx: 9, sy: 6 }, F = C.wood;
    return {
      owl: { at: [0, .15, .42], model: [k.pillow(.34, .34, .26, 0, .17, 0, F, { ...o, sx: 10 }), k.pillow(.23, .2, .08, 0, .11, .11, C.cream, { ...o, sx: 8, sy: 5 }), [-1, 1].map(s => [k.pillow(.17, .17, .07, s * .08, .25, .11, C.cream, { p: 2.1, sx: 9, sy: 5 }), k.bar([s * .11, .31, 0], [s * .15, .41, 0], .045, F, { own: 1, t2: .012, seg: 6 }), k.pillow(.08, .22, .15, s * .17, .15, 0, C.woodDark, { ...o, sx: 7, sy: 4 })]), face(k, 0, .25, .145, .3, { nose: C.orange, mouth: false, cheeks: false })] },
      flag: { at: [0, T + .2, 0], model: [k.bar([0, -.16, 0], [0, .16, 0], .035, C.wood, { own: 1, seg: 7 }), k.cookie([[0, .14, .02], [0, -.05, .02], [.27, .045, .03]], .05, .02, 0, 0, C.red, { r: .02, n: 1, nR: 2 })] },
    };
  },
  // the owl looks out and turns its head; for a child it makes room
  move: (t, busy) => { const u = Math.max(0, Math.min(1, Math.sin(t * .6) * 3 + 1.8)); return { owl: busy ? { s: 0 } : { s: 1.18, z: -.35 + u * .42, ry: Math.sin(t * .9) * .8 * u, rz: Math.sin(t * 1.7) * .08 }, flag: { ry: Math.sin(t * 1.5) * .5 - .2 } }; },
  use: { spots: [{ x: 0, y: .16, z: .5, rot: 0, anim: 'sit' }, { x: .55, z: 1.25, rot: -2.75, anim: 'wave' }], seconds: 12, icon: '⛺', say: ['Тут тайна!', 'Пароль?'] },
};
