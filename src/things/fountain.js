import { face } from './lib/face.js';
// The big fountain with a duck that will not leave. Children nearby make it shoot higher.
export default {
  name: 'Фонтан', cost: 400, unlock: 'fountain',
  place: 'yard', size: [3, 3], solid: true,
  model: k => {
    const { C } = k, S = C.porcelain;
    return [
      k.cyl(1.44, 1.48, .14, 0, .07, 0, C.rock, { seg: 26 }), k.ring(1.24, .17, 0, .29, 0, S, { rx: Math.PI / 2, seg: 7, n: 26, s: [1, 1, 1.25] }), k.disc(1.22, 0, .37, 0, C.water, { rx: -Math.PI / 2, seg: 28 }), k.cyl(.19, .3, .66, 0, .6, 0, S, { seg: 12, r: .04, belly: -.05 }), k.cyl(.52, .18, .22, 0, .99, 0, S, { seg: 18 }), k.ring(.48, .075, 0, 1.09, 0, S, { rx: Math.PI / 2, seg: 7, n: 16 }), k.disc(.46, 0, 1.115, 0, C.water, { rx: -Math.PI / 2, seg: 20 }), k.pillow(.26, .34, .26, 0, 1.24, 0, C.flagYellow, { p: 2.3, sx: 8, sy: 5 }), face(k, 0, 1.27, .115, .26, { nose: false, cheeks: false, mouth: false }), // a gold fish that spits water
      // coins with a wish each
      [[.6, .75], [-.8, .3], [-.3, .9]].map(([x, z], i) => k.cyl(.075, .075, .02, x, .378, z, i % 2 ? C.flagYellow : C.metal, { seg: 7 })),
    ];
  },
  parts: k => {
    const { C } = k, Y = C.flagYellow, o = { p: 2.3, sx: 9, sy: 5 }, ring = n => ({ at: [0, 1.32, 0], model: Array.from({ length: 5 }, (_, i) => { const a = i * Math.PI * .4 + n * .42; return k.pillow(.2, .29, .2, Math.sin(a) * .9, 0, Math.cos(a) * .9, i % 3 ? C.sky : C.white, { p: 2, sx: 6, sy: 4 }); }) });
    return {
      r0: ring(0), r1: ring(1), r2: ring(2),
      duck: { at: [0, .36, 0], model: [k.pillow(.34, .26, .46, 0, .1, 0, Y, o), k.pillow(.3, .27, .27, 0, .33, .13, Y, o), k.pillow(.2, .065, .16, 0, .29, .3, C.orange, { p: 2.6, sx: 8, sy: 4 }), k.pillow(.14, .15, .15, 0, .2, -.23, Y, { p: 2, sx: 7, sy: 4, rx: -.5 }), [-1, 1].map(s => k.pillow(.08, .15, .25, s * .165, .14, -.03, C.yellow, { p: 2.2, sx: 7, sy: 4 })), face(k, 0, .39, .25, .28, { nose: false, mouth: false }),
        k.pillow(.13, .07, .06, 0, .46, .15, C.red, { p: 2.2, sx: 7, sy: 4 })] },
    };
  },
  // each ring of drops grows out of the jet, flies over the bowl and falls into the pool
  move: (t, busy) => { const m = { duck: { x: Math.sin(t * .5) * .85, z: Math.cos(t * .5) * .85, y: Math.sin(t * 3) * .015, ry: t * .5 + Math.PI / 2, rz: Math.sin(t * 2.4) * .08 } }, up = busy ? 3.4 : 1.9; for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; m['r' + i] = { s: .08 + u * .98, y: u * up - u * u * (up + .92) }; } return m; },
  use: { spots: [{ x: -1.1, z: 1.65, rot: 2.55, anim: 'cheer' }, { x: .9, z: 1.7, rot: -2.65, anim: 'wave' }, { x: 1.8, z: .1, rot: -Math.PI / 2, anim: 'point' }], seconds: 7, icon: '⛲', say: ['Брызги!', 'Привет, утка!'] },
};
