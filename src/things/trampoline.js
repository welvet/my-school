import { face } from './lib/face.js';
// A trampoline. While nobody jumps, the cat does.
export default {
  name: 'Батут', cost: 100,
  place: 'yard', size: [2, 2], solid: true,
  model: k => {
    const { C } = k;
    return [k.ring(.85, .115, 0, .34, 0, C.blue, { rx: Math.PI / 2, seg: 8, n: 28, s: [1, 1, .75] }), Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + .5; return k.bar([Math.sin(a) * .84, .33, Math.cos(a) * .84], [Math.sin(a) * .88, .06, Math.cos(a) * .88], .06, C.metalDark, { own: 1, seg: 7 }); }), Array.from({ length: 8 }, (_, i) => k.box(.2, .1, .22, Math.sin(i * .7854) * .85, .385, Math.cos(i * .7854) * .85, C.flagYellow, { ry: i * .7854, r: .045, R: .05, n: 1, nR: 1 })),
      [[-.46, .3], [-.24, -.2]].map(([x, r]) => k.at(x, 0, .95, r, () => { k.pillow(.14, .11, .26, 0, .06, 0, C.red, { p: 2.7, sx: 8, sy: 4 }); k.slab(.15, .025, .27, 0, .015, 0, C.white); }))];
  },
  parts: k => {
    const { C } = k, F = C.orange, o = { p: 2.4, sx: 10, sy: 6 };
    return {
      mat: { at: [0, .35, 0], model: [k.cyl(.8, .8, .02, 0, 0, 0, C.dark, { seg: 28 }), k.ring(.4, .025, 0, .012, 0, C.white, { rx: Math.PI / 2, seg: 6, n: 24, s: [1, 1, .4] })] },
      cat: { at: [0, .36, 0], model: [k.pillow(.27, .25, .38, 0, .14, -.03, F, o), k.pillow(.36, .3, .28, 0, .35, .12, F, o), k.pillow(.17, .12, .07, 0, .31, .25, C.white, { ...o, sx: 8, sy: 5 }), [-.08, .03].map(z => k.pillow(.28, .22, .05, 0, .16, z, C.brick, { p: 2.4, sx: 8, sy: 5 })), [-1, 1].map(s => [k.cookie([[-.07, 0], [.07, 0], [0, .13]], .07, s * .115, .455, .11, F, { r: .02, R: .025, n: 1, nR: 1, rz: -s * .25 }), [.1, -.1].map(z => k.bar([s * .08, .1, z], [s * .16, .04, z * 1.9], .05, F, { own: 1, seg: 7 }))]), face(k, 0, .385, .26, .3, { nose: C.red }), k.bar([0, .17, -.19], [.04, .38, -.28], .045, F, { own: 1, seg: 7 }), k.ball(.052, .04, .39, -.285, C.white, { seg: 7 })] },
    };
  },
  move: (t, busy) => { const u = Math.abs(Math.sin(t * 2.6)); return busy ? { mat: { y: -.02 + Math.cos(t / .7 * Math.PI * 2) * .03 }, cat: { x: .98, z: .82, y: -.36, ry: -2.4 } } : { mat: { y: u < .25 ? -(.25 - u) * .3 : 0 }, cat: { y: u * .75 - Math.max(0, .25 - u) * .3, ry: Math.floor(t * 2.6 / Math.PI) % 2 ? t * 2 : 0 } }; },
  use: { spots: [{ x: -.38, y: .36, z: .1, rot: .3, anim: 'jump', every: .7 }, { x: .38, y: .36, z: -.1, rot: -.3, anim: 'jump', every: .7 }], seconds: 8, icon: '🤸', say: ['Выше!', 'Я лечу!'] },
};
