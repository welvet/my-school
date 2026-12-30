// An ice cream cart. The seller is a penguin; nobody asks questions while there is ice cream.
export default {
  name: 'Мороженое', cost: 90,
  place: 'yard', size: [2, 1], solid: true,
  model: k => {
    const { C } = k, P = '#e8488a';
    return [
      k.box(1.3, .46, .56, -.1, .42, .08, '#ffffff', { r: .03 }), Array.from({ length: 6 }, (_, i) => k.slab(.11, .3, .012, -.64 + i * .216, .36, .365, i % 2 ? C.blue : C.red)), k.box(1.4, .05, .64, -.1, .67, .08, C.teal), k.slab(.62, .15, .02, -.1, .54, .372, C.flagYellow), k.text('GLASS', -.1, .54, .386, .026, C.dark),
      [-.42, .3].map(x => [k.cyl(.17, .17, .05, x, .17, .39, C.rubber, { rx: Math.PI / 2, seg: 12 }), k.cyl(.07, .07, .06, x, .17, .395, C.flagYellow, { rx: Math.PI / 2, seg: 8 })]), k.bar([.54, .56, .08], [.86, .72, .08], .025, C.metal), k.bar([.86, .72, -.12], [.86, .72, .28], .025, C.red),
      [[-.6, P], [-.42, '#6b4226'], [-.24, C.leafLight]].map(([x, c]) => [k.cyl(.08, .08, .03, x, .705, .16, C.metal, { seg: 9 }), k.ball(.068, x, .72, .16, c, { seg: 7 })]),
      k.bar([.3, .66, -.05], [.3, 1.5, -.05], .022, C.metal),
    ];
  },
  parts: k => {
    const { C } = k, P = '#e8488a';
    // the umbrella: eight ribs of two colours, round and striped from above
    const top = Array.from({ length: 8 }, (_, i) => k.at(0, 0, 0, i * Math.PI / 4, () => k.cyl(0, .23, .5, 0, .06, .24, i % 2 ? '#fff' : C.red, { seg: 3, rx: -1.25, s: [1, 1, .16] })));
    return {
      shade: { at: [.3, 1.5, -.05], model: [top, k.ball(.04, 0, .15, 0, C.flagYellow, { seg: 6 })] },
      cone: { at: [-.6, .7, -.16], model: [k.cyl(.12, .02, .32, 0, .16, 0, C.wood, { seg: 8 }), k.ball(.14, 0, .37, 0, P, { seg: 9 }), k.ball(.115, 0, .54, 0, '#fff6d8', { seg: 8 }), k.ball(.04, .02, .67, 0, C.red, { seg: 6 }), [0, 1, 2, 3, 4].map(i => k.slab(.012, .045, .012, Math.sin(i * 1.26) * .125, .43, Math.cos(i * 1.26) * .125, i % 2 ? C.flagYellow : C.blue, { rz: i }))] },
      seller: { at: [-.12, .3, -.33], model: [k.ball(.14, 0, .28, 0, C.dark, { seg: 9, s: [1, 1.6, .85] }), k.ball(.115, 0, .27, .035, '#fff', { seg: 8, s: [1, 1.6, .85] }), k.ball(.115, 0, .56, 0, C.dark, { seg: 9 }), k.cyl(0, .035, .1, 0, .54, .14, C.orange, { rx: Math.PI / 2, seg: 6 }), [-1, 1].map(s => [k.ball(.026, s * .045, .59, .09, '#fff', { seg: 6 }), k.ball(.012, s * .045, .592, .115, C.dark, { rough: 1 }), k.slab(.03, .22, .08, s * .155, .34, .02, C.dark, { rz: s * .7 })]), k.cyl(.1, .1, .06, 0, .67, 0, '#fff', { seg: 9 }), k.slab(.14, .03, .02, 0, .43, .125, C.red)] },
    };
  },
  move: (t, busy) => ({ shade: { ry: t * .25 }, cone: { ry: t * 1.5, y: busy ? Math.abs(Math.sin(t * 5)) * .06 : 0 }, seller: { ry: Math.sin(t * (busy ? 3 : .9)) * .5, rz: Math.sin(t * (busy ? 9 : 2)) * .1, y: busy ? Math.abs(Math.sin(t * 9)) * .05 : 0 } }),
  use: { spots: [{ x: -.5, z: .85, rot: Math.PI, anim: 'raise' }, { x: .1, z: .9, rot: 0, anim: 'eat' }, { x: .65, z: .85, rot: -.4, anim: 'eat' }], seconds: 8, icon: '🍦', say: ['Мне клубничное!', 'Два шарика!'] },
};
