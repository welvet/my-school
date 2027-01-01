import { face } from './lib/face.js'; import { eggAt } from './lib/bits.js';
// Three, two, one. The cat is the captain, because he was sitting in it first.
const r = y => .3 * Math.min(1, Math.sin(Math.min(1, (1.22 - y) / .7) * Math.PI / 2) ** .8);
export default {
  name: 'Ракета', cost: 0,
  place: 'floor', size: [1, 1], solid: true, rooms: ['class', 'fklass'], max: 1,
  model: k => { const { C } = k; return [k.pad(1.02, .07, 1.02, 0, .035, 0, C.metalDark, { R: .46, r: .025, n: 1, nR: 4 }), k.ring(.38, .025, 0, .07, 0, C.flagYellow, { rx: 1.5708, seg: 6, n: 20 }), [[-.42, .36, .13], [.42, .34, .15], [-.2, .44, .1]].map(([x, z, q]) => k.pillow(q * 1.5, q * 1.1, q * 1.5, x * .95, .1, z, C.white, { p: 2.1, sx: 7, sy: 4 }))]; },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 9, sy: 6 }, B = (a, b, c) => k.lathe(Array.from({ length: 4 }, (_, i) => { const y = a + (b - a) * i / 3; return [r(y) * (y < .4 ? .8 + (y - .12) * .71 : 1), y]; }), 0, 0, 0, c, { seg: 16 });
    return {
      ship: { at: [0, .12, 0], model: [B(.12, .24, C.red), B(.24, .85, C.white), B(.85, 1.219, C.red), k.ball(.05, 0, 1.24, 0, C.flagYellow, { seg: 7 }), k.cyl(.17, .21, .1, 0, .09, 0, C.metalDark, { seg: 12, open: 1 }), [0, 1, 2].map(i => k.at(0, 0, 0, i * 2.0944 + Math.PI, () => k.cookie([[.2, .5, .03], [.42, .24, .07], [.45, -.02, .04], [.36, .0, .03], [.2, .16, .03]], .09, 0, 0, 0, C.blue, { r: .03, n: 1, nR: 2, ry: -1.5708 }))),
        // the window
        k.ring(.17, .045, 0, .66, .265, C.flagYellow, { rx: -.12, seg: 7, n: 18 }), k.pillow(.33, .33, .07, 0, .66, .265, C.glassDark, { p: 2, sx: 12, sy: 6, rx: -.12 }), [-1, 1].map(s => k.ball(.025, s * .1, .36, .27, C.metalDark, { seg: 6 }))] },
      cat: { on: 'ship', at: [0, .64, .29], model: [k.pillow(.23, .2, .1, 0, 0, 0, C.orange, { ...o, sx: 10 }), [-1, 1].map(s => k.bar([s * .07, .06, 0], [s * .09, .135, 0], .042, C.orange, { own: 1, t2: .012, seg: 6 })), k.pillow(.11, .07, .05, 0, -.035, .045, C.white, { p: 2, sx: 7, sy: 4 }), face(k, 0, .02, .05, .2, { rx: -.3, nose: C.red, mouth: false, cheeks: false })] },
      paw: { on: 'ship', at: [.1, .56, .33], model: [k.pillow(.07, .1, .06, 0, .04, 0, C.orange, { p: 2, sx: 6, sy: 4 })] },
      fire: { at: [0, .18, 0], model: [k.pillow(.3, .36, .3, 0, -.06, 0, C.orange, { p: 2, sx: 9, sy: 5 }), k.pillow(.18, .22, .2, 0, -.06, .09, C.flagYellow, { p: 2, sx: 7, sy: 4 })] },
      puff: { at: [0, .12, 0], model: [0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 + .6; return k.pillow(.26, .2, .26, Math.sin(a) * .3, 0, Math.cos(a) * .3, C.white, { p: 2.1, sx: 7, sy: 4 }); }) },
    };
  },
  // busy: five seconds of shaking and up it goes, one head high, and down again. alone it only dreams of it
  move: (t, busy) => { const u = t % 5, up = busy ? u < 1.2 ? 0 : Math.sin((u - 1.2) / 3.8 * Math.PI) : 0, sh = busy && u < 1.4 ? Math.sin(t * 50) * .015 : 0; return { ship: { y: up * .6, x: sh, rz: Math.sin(t * 3) * .05 * up + (busy ? 0 : Math.sin(t * .8) * .012) }, cat: { x: Math.sin(t * .9) * .03, y: Math.sin(t * 1.7) * .012 }, paw: { rz: Math.sin(t * 7) * .5 }, fire: { y: up * .6, s: busy ? .55 + up * .6 + Math.sin(t * 30) * .08 : 0 }, puff: { s: busy ? .55 + (u % 1) * .55 : 0, ry: t } }; },
  use: { spots: [{ x: .95, z: .1, rot: -1.57, anim: 'point' }, { x: -.95, z: .1, rot: 1.57, anim: 'cheer' }, { x: 0, z: 1.05, rot: Math.PI, anim: 'wave' }], seconds: 10, icon: '🚀', say: ['Три, два, один!', 'Кот полетел!', 'Возьми меня!'] },
};
