import { face } from './lib/face.js'; import { flower, swag } from './lib/bits.js';
// Daisies, cornflowers and one sunflower that follows everybody with its eyes.
export default {
  name: 'Гирлянда цветов', cost: 25,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, F = [[-.8, C.white], [-.66, C.red], [-.28, C.blue], [-.15, C.white], [.15, C.flagYellow], [.28, C.white], [.66, C.blue], [.8, C.red]];
    return [swag.rope(k, C.leaf, C.red), F.map(([x, c], i) => flower(k, x, swag.at(x) - .03, .16, i % 2 ? .24 : .28, c, { rx: -.3, heart: c === C.flagYellow ? C.orange : C.flagYellow })), [-.73, -.4, -.22, .22, .4, .73].map((x, i) => k.pillow(.16, .08, .05, x, swag.at(x) - .08, .11, i % 2 ? C.leafLight : C.leaf, { p: 2, sx: 6, sy: 3, rz: i % 2 ? .7 : -.7 }))];
  },
  parts: k => {
    const { C } = k;
    return {
      sun: { at: [.475, 1.13, .15], model: [Array.from({ length: 9 }, (_, i) => { const a = i * .6981; return k.pillow(.14, .2, .06, Math.sin(a) * .18, -.06 + Math.cos(a) * .18, 0, C.flagYellow, { p: 2, sx: 6, sy: 4, rz: -a }); }), k.pillow(.3, .3, .14, 0, -.06, .03, C.wood, { p: 2.2, sx: 10, sy: 6 }), face(k, 0, -.04, .09, .24, { nose: false, rx: -.25 })] },
      daisy: { at: [-.475, 1.13, .15], model: [flower(k, 0, -.06, 0, .44, C.white, { n: 7, rx: -.15 })] },
      bee: { at: [-.475, 1.13, .36], model: [k.pillow(.1, .09, .14, 0, 0, 0, C.flagYellow, { p: 2, sx: 7, sy: 4 }), k.ring(.045, .015, 0, 0, 0, C.dark, { seg: 6, n: 7 }), [-1, 1].map(s => k.pillow(.11, .02, .07, s * .07, .05, 0, C.glass, { p: 2, sx: 5, sy: 3, rz: s * .4 }))] },
    };
  },
  move: (t, busy) => { const a = t * (busy ? 2.4 : 1.2); return { sun: { rz: Math.sin(t * (busy ? 4 : 1.3)) * (busy ? .35 : .12), ry: Math.sin(t * .8) * .35 }, daisy: { rz: Math.sin(t * .7) * .25 }, bee: { x: .25 * Math.sin(a), y: .1 * Math.sin(a * 2), ry: Math.cos(a) * 1.3, rz: Math.sin(t * 24) * .1 } }; },
  use: { spots: [{ x: -.45, z: .75, rot: Math.PI, anim: 'raise' }, { x: .5, z: .75, rot: Math.PI, anim: 'sway' }], seconds: 4, icon: '🌻', say: ['Он на меня смотрит!', 'Пчела, не сюда!'] },
};
