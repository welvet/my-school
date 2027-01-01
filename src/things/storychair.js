import { face } from './lib/face.js';
// Sit down and it begins. Mind the dragon on page seven.
export default {
  name: 'Кресло сказок', cost: 0,
  place: 'floor', size: [1, 1], solid: true, rooms: ['class', 'fklass'], max: 1,
  model: k => {
    const { C } = k, T = C.teal, o = { p: 3.2, sx: 12, sy: 7 };
    return [
      [-1, 1].map(s => [-1, 1].map(q => k.bar([s * .34, .04, q * .3], [s * .32, .14, q * .28], .055, C.woodDark, { own: 1, seg: 7 }))), k.box(.86, .22, .8, 0, .22, 0, T, { r: .08, R: .16, n: 1 }),
      // a tall back with ears, fat arms
      k.cookie([[-.4, 0, .06], [-.45, .72, .16], [-.16, .86, .16], [.16, .86, .16], [.45, .72, .16], [.4, 0, .06]], .2, 0, .3, -.34, T, { r: .08, n: 2, nR: 3 }), [-1, 1].map(s => [k.pillow(.24, .36, .78, s * .4, .38, .02, T, o), k.pillow(.16, .36, .28, s * .42, .86, -.24, T, { ...o, sx: 8, sy: 5 }), k.pillow(.16, .16, .05, s * .4, .44, .4, C.flagYellow, { p: 2, sx: 8, sy: 4 })]),
      k.pillow(.6, .16, .62, 0, .37, .06, C.red, { p: 3, sx: 12, sy: 5 }), [[-.15, .95], [.15, .95], [0, .78]].map(([x, y]) => k.ball(.03, x, y, -.235, C.flagYellow, { seg: 6 })),
      // books beside it
      [[C.red, .03, .1], [C.flagYellow, .1, -.2], [C.blue, .17, .25]].map(([c, y, a]) => k.box(.24, .065, .18, -.36, y + .01, .46, c, { r: .02, n: 1, nR: 1, ry: a })),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 9, sy: 6 }, page = s => k.box(.25, .03, .33, s * .125, .045, 0, C.white, { r: 0, rz: s * .18 });
    return {
      book: { at: [0, .5, .12], model: [[-1, 1].map(s => k.box(.28, .04, .38, s * .135, .01, 0, C.woodDark, { r: .015, n: 1, nR: 1, rz: s * .18 })), page(1), page(-1), [-1, 1].map(s => [0, 1, 2].map(i => k.slab(.16, .008, .02, s * .13, .068, -.08 + i * .07, C.metal, { rz: s * .18 })))] },
      dragon: { on: 'book', at: [0, .04, .0], model: [k.pillow(.2, .26, .17, 0, .08, 0, C.green, o), k.pillow(.29, .24, .25, 0, .28, .02, C.green, o), k.pillow(.2, .12, .15, 0, .235, .13, C.leafLight, { ...o, sx: 8, sy: 5 }), face(k, 0, .31, .125, .26, { nose: false, mouth: false }), [-1, 1].map(s => [k.bar([s * .07, .38, -.01], [s * .1, .47, -.03], .03, C.flagYellow, { own: 1, t2: .01, seg: 6 }), k.pillow(.2, .15, .04, s * .17, .17, -.05, C.orange, { p: 2, sx: 7, sy: 4, rz: s * .5 }), k.ball(.012, s * .035, .255, .2, C.dark, { seg: 5 })]), [0, 1].map(i => k.pillow(.05, .08, .07, 0, .4 - i * .1, -.1, C.orange, { p: 2, sx: 6, sy: 3 }))] },
      fire: { on: 'dragon', at: [0, .2, .2], model: [k.pillow(.11, .1, .17, 0, 0, .06, C.orange, { p: 2, sx: 7, sy: 4 }), k.pillow(.06, .06, .1, 0, .02, .09, C.flagYellow, { p: 2, sx: 6, sy: 4 })] },
    };
  },
  move: (t, busy) => { const u = busy ? 1 : Math.max(0, Math.min(1, Math.sin(t * .8) * 3 - .6)), f = t % 3 < .7 ? Math.sin(t % 3 / .7 * Math.PI) : 0; return { book: { y: busy ? .2 + Math.sin(t * 2) * .04 : Math.sin(t * 1.5) * .01, rz: Math.sin(t * 1.2) * .05 }, dragon: { s: .15 + u * .85, y: u * .02 - .05, ry: Math.sin(t * 1.4) * .6, rz: Math.sin(t * 3) * .08 }, fire: { s: u > .9 ? f : 0 } }; },
  use: { spots: [{ x: -.5, z: 1.0, rot: 2.75, anim: 'sit' }, { x: .5, z: 1.0, rot: -2.75, anim: 'sit' }, { x: .95, z: .25, rot: -1.7, anim: 'listen' }], seconds: 10, icon: '📖', say: ['А что дальше?', 'Дракон вылез!', 'Ещё одну сказку!'] },
};
