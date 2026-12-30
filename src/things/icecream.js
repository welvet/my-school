import { face } from './lib/face.js';
// An ice cream cart. The seller is a penguin; nobody asks questions while there is ice cream.
export default {
  name: 'Мороженое', cost: 90,
  place: 'yard', size: [2, 1], solid: true,
  model: k => {
    const { C } = k;
    return [
      k.box(1.36, .46, .6, -.1, .43, .06, C.white, { r: .1, R: .16, n: 2, nR: 2 }), [0, 1, 2, 3].map(i => k.box(.17, .3, .03, -.61 + i * .34, .34, .362, i % 2 ? C.blue : C.red, { r: 0 })), k.pad(1.5, .1, .74, -.1, .68, .06, C.teal, { R: .17, n: 1, nR: 3 }), k.box(.62, .19, .05, -.1, .555, .385, C.flagYellow, { r: 0 }), k.text('GLASS', -.1, .555, .413, .027, C.dark),
      [-.46, .28].map(x => [k.cyl(.19, .19, .1, x, .19, .4, C.rubber, { rx: Math.PI / 2, seg: 16, r: .025, n: 1 }), k.cyl(.1, .1, .12, x, .19, .4, C.flagYellow, { rx: Math.PI / 2, seg: 6 })]), k.bar([.55, .56, .06], [.88, .74, .06], .045, C.metal, { own: 1, seg: 8 }), k.bar([.88, .74, -.14], [.88, .74, .26], .05, C.red, { own: 1, seg: 8 }),
      [[-.62, C.brick], [-.4, C.woodDark], [-.18, C.leafLight]].map(([x, c]) => k.pillow(.2, .17, .2, x, .75, .24, c, { p: 2.2, sx: 7, sy: 4 })), k.bar([.44, .7, -.05], [.44, 1.5, -.05], .045, C.white, { own: 1, seg: 8, open: 1 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.4, sx: 8, sy: 4 };
    // the umbrella: eight fat petals of two colours, round and striped from above
    const top = Array.from({ length: 8 }, (_, i) => k.at(0, 0, 0, i * Math.PI / 4, () => k.pillow(i % 2 ? .44 : .34, .1, .54, 0, i % 2 ? .015 : .045, .25, i % 2 ? C.white : C.red, { p: 2.4, sx: 6, sy: 3, rx: .32 })));
    return {
      shade: { at: [.44, 1.5, -.05], model: [top, k.ball(.075, 0, .17, 0, C.flagYellow, { seg: 7 })] },
      cone: { at: [-.6, .72, -.16], model: [k.cyl(.15, .04, .34, 0, .17, 0, C.wood, { seg: 12, r: 0 }), k.ring(.13, .04, 0, .34, 0, C.woodLight, { rx: Math.PI / 2, seg: 5, n: 10 }), k.pillow(.36, .3, .36, 0, .44, 0, C.brick, { ...o, p: 2.2 }), k.pillow(.29, .25, .29, 0, .62, 0, C.cream, { ...o, p: 2.2 }), k.ball(.065, .02, .77, 0, C.red, { seg: 6 }), face(k, 0, .47, .165, .24, { nose: false })] },
      seller: { at: [-.21, .33, -.3], model: [k.pillow(.36, .5, .3, 0, .27, 0, C.dark, o), k.pillow(.27, .4, .1, 0, .3, .12, C.white, { ...o, sx: 8, sy: 5 }), k.pillow(.37, .32, .3, 0, .62, 0, C.dark, o), k.pillow(.29, .21, .08, 0, .6, .125, C.white, { ...o, sx: 8, sy: 5 }), k.pillow(.11, .065, .13, 0, .575, .185, C.orange, { p: 1.9, sx: 7, sy: 4 }), [-1, 1].map(s => k.pillow(.07, .26, .13, s * .2, .36, .03, C.dark, { p: 2.3, sx: 7, sy: 4, rz: s * .7 })), k.pillow(.34, .15, .3, 0, .8, -.02, C.white, { p: 3, sx: 9, sy: 5 }),  face(k, 0, .65, .165, .32, { nose: false, mouth: false, rx: -.3 })] },
    };
  },
  move: (t, busy) => ({ shade: { ry: t * .25 }, cone: { ry: t * 1.5, y: busy ? Math.abs(Math.sin(t * 5)) * .06 : 0 }, seller: { ry: Math.sin(t * (busy ? 3 : .9)) * .5, rz: Math.sin(t * (busy ? 9 : 2)) * .1, y: busy ? Math.abs(Math.sin(t * 9)) * .05 : 0 } }),
  use: { spots: [{ x: -.5, z: .85, rot: Math.PI, anim: 'raise' }, { x: .1, z: .9, rot: 0, anim: 'eat' }, { x: .65, z: .85, rot: -.4, anim: 'eat' }], seconds: 8, icon: '🍦', say: ['Мне клубничное!', 'Два шарика!'] },
};
