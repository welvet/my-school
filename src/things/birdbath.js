import { face } from './lib/face.js';
export default {
  name: 'Птичья ванна', cost: 60,
  place: 'yard', size: [1, 1], solid: true,
  model: k => {
    const { C } = k;
    return [
      k.cyl(.27, .35, .13, 0, .065, 0, C.rock, { seg: 14, r: .05 }), k.cyl(.12, .18, .36, 0, .3, 0, C.porcelain, { seg: 12, r: .04, belly: -.03 }), k.cyl(.41, .18, .16, 0, .54, 0, C.porcelain, { seg: 20, r: .03 }), k.ring(.36, .075, 0, .61, 0, C.porcelain, { rx: Math.PI / 2, seg: 8, n: 22 }), k.disc(.35, 0, .635, 0, C.water, { rx: -Math.PI / 2, seg: 22 }), k.ring(.17, .014, .06, .637, .02, C.sky, { rx: Math.PI / 2, n: 14, seg: 6, s: [1, 1, .4] }),
      [[.33, .28, C.red], [-.36, .16, C.flagYellow], [-.24, .32, C.white]].map(([x, z, c]) => [k.pillow(.22, .13, .2, x, .06, z, C.leaf, { p: 2.3, sx: 7, sy: 4 }), k.pillow(.12, .08, .12, x, .16, z, c, { p: 2, sx: 7, sy: 4 })]),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 9, sy: 6 };
    const bird = (c, belly) => [k.pillow(.21, .19, .25, 0, .12, 0, c, o), k.pillow(.17, .14, .1, 0, .09, .09, belly, { ...o, sx: 8, sy: 5 }), k.pillow(.2, .18, .18, 0, .26, .045, c, o), k.pillow(.09, .05, .17, 0, .15, -.16, C.dark, { p: 2.6, sx: 7, sy: 4, rx: .35 }), k.pillow(.055, .05, .1, 0, .245, .15, C.orange, { p: 1.8, sx: 6, sy: 4 }), [-1, 1].map(s => [k.pillow(.06, .11, .16, s * .1, .14, -.02, C.dark, { p: 2.2, sx: 7, sy: 4 }), k.slab(.035, .02, .06, s * .045, .01, .03, C.orange)]), face(k, 0, .285, .125, .2, { nose: false, mouth: false, cheeks: false, rx: -.35 })];
    return { tit: { at: [-.2, .62, .14], model: bird(C.blue, C.flagYellow) }, robin: { at: [.34, .66, 0], model: bird(C.woodDark, C.red) } };
  },
  // one bathes and shakes, the other hops on the rim; when children come close both fly up and circle
  move: (t, busy) => busy ? { tit: { x: .2 + Math.sin(t * 2.5) * .7, y: .75 + Math.sin(t * 5) * .12, z: -.14 + Math.cos(t * 2.5) * .7, ry: t * 2.5 + Math.PI / 2 }, robin: { x: -.34 + Math.sin(t * 2.2 + 2.5) * .6, y: 1 + Math.sin(t * 4) * .1, z: Math.cos(t * 2.2 + 2.5) * .6, ry: t * 2.2 + 2.5 + Math.PI / 2 } }
    : { tit: { ry: .8 + (t % 3 < .8 ? Math.sin(t * 40) * .3 : 0), y: t % 3 < .8 ? Math.abs(Math.sin(t * 14)) * .03 : 0 }, robin: { ry: -1.6 + Math.floor(t / 2.3) % 3 * .5, y: Math.max(0, Math.sin(t * 2.7) - .8) * .4, rx: Math.max(0, Math.sin(t * 1.4)) * .3 } },
  use: { spots: [{ x: -.15, z: .85, rot: Math.PI, anim: 'idle' }, { x: .85, z: .1, rot: -Math.PI / 2, anim: 'wave' }], seconds: 5, icon: '🐦', say: ['Тише!', 'Синица!'] },
};
