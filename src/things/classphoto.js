// The school photo. Somebody always ducks, somebody always makes rabbit ears.
export default {
  name: 'Фото класса', cost: 15,
  place: 'wall', size: [1],
  model: k => {
    const { C } = k, skin = ['#f6c39a', '#e0a878', '#8d5a3b', '#ffd9b8'], hair = ['#e0b04f', '#3b2a20', '#a8672f', '#22222b', '#c8542a'], shirt = [C.red, C.blue, C.flagYellow, C.green, C.orange, C.teal];
    const kid = (x, y, i, z) => [k.slab(.12, .13, .006, x, y - .1, z, shirt[i % 6]), k.disc(.058, x, y + .012, z + .004, hair[i % 5]), k.disc(.047, x, y - .006, z + .006, skin[i % 4]), [-1, 1].map(s => k.slab(.011, .013, .004, x + s * .017, y, z + .009, C.dark)), k.slab(.03, .008, .004, x, y - .025, z + .009, C.red)];
    return [
      k.box(.92, .78, .04, 0, 1.2, .022, C.woodDark), k.slab(.82, .68, .01, 0, 1.2, .042, C.sky), k.slab(.82, .22, .01, 0, .97, .044, C.leafLight),
      [-.27, -.09, .27].map((x, i) => kid(x, 1.38, i + 1, .052)), [-.3, -.1, .1, .3].map((x, i) => kid(x, 1.23, i + 4, .066)), [-.27, .09, .27].map((x, i) => kid(x, 1.07, i * 2 + 9, .08)),
      k.slab(.4, .07, .02, 0, .84, .1, C.white), k.slab(.3, .012, .01, 0, .85, .112, C.dark), k.slab(.2, .012, .01, 0, .828, .112, C.dark),
    ];
  },
  parts: k => {
    const { C } = k;
    return {
      tall: { at: [.09, 1.38, .05], model: [k.slab(.12, .13, .006, 0, -.1, 0, C.red), k.disc(.058, 0, .012, .004, '#22222b'), k.disc(.047, 0, -.006, .006, '#e0a878'), [-1, 1].map(s => k.slab(.011, .013, .004, s * .017, 0, .009, C.dark)), k.disc(.016, 0, -.027, .009, C.dark), k.slab(.014, .025, .004, 0, -.042, .012, '#e8607a')] },
      ears: { at: [-.1, 1.27, .06], model: [-1, 1].map(s => k.slab(.016, .085, .005, s * .016, .04, 0, '#8d5a3b', { rz: -s * .25 })) },
      small: { at: [-.09, 1.05, .082], model: [k.slab(.12, .13, .006, 0, -.1, 0, C.orange), k.disc(.06, 0, .012, .004, '#e0b04f'), k.disc(.047, 0, -.006, .006, '#ffd9b8'), [-1, 1].map(s => k.slab(.02, .005, .004, s * .018, 0, .009, C.dark)), k.slab(.02, .008, .004, 0, -.025, .009, C.red)] },
    };
  },
  move: (t, busy) => { const v = busy ? 5 : 1.3; return { tall: { y: Math.max(0, Math.sin(t * v)) * .07 }, ears: { y: Math.max(-1, Math.min(1, Math.sin(t * v * .7) * 3)) * .035 - .02 }, small: { rz: Math.sin(t * v * .8) * .2, x: Math.sin(t * v * .5) * .015 } }; },
  use: { spots: [{ x: -.2, z: .5, rot: Math.PI, anim: 'point' }, { x: .25, z: .55, rot: Math.PI, anim: 'cheer' }], seconds: 5, icon: '📷', say: ['Это не я!', 'Скажи сыр!'] },
};
