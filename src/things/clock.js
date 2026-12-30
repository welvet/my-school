// A cuckoo clock. The cuckoo comes out when it likes, not when it should.
export default {
  name: 'Часы', cost: 35,
  place: 'wall', size: [1],
  model: k => {
    const { C } = k;
    return [
      k.box(.54, .6, .2, 0, 1.2, .11, C.falu), k.prism(.32, .2, .76, 0, 1.49, .16, C.woodDark, { ry: Math.PI / 2 }), [-1, 1].map(s => k.slab(.05, .6, .03, s * .25, 1.2, .215, C.white)), k.slab(.54, .05, .03, 0, .92, .215, C.white),
      k.cyl(.19, .19, .03, 0, 1.13, .22, C.white, { rx: Math.PI / 2, seg: 18 }), k.ring(.19, .02, 0, 1.13, .235, C.flagYellow, { seg: 5, n: 18 }), Array.from({ length: 12 }, (_, i) => k.slab(.014, i % 3 ? .025 : .045, .006, Math.sin(i * Math.PI / 6) * .15, 1.13 + Math.cos(i * Math.PI / 6) * .15, .238, C.dark, { rz: -i * Math.PI / 6 })),
      k.disc(.085, 0, 1.44, .214, C.dark), [-1, 1].map(s => k.slab(.06, .15, .015, s * .125, 1.44, .235, C.flagYellow, { ry: s * -.9 })),
    ];
  },
  parts: k => {
    const { C } = k;
    return {
      hour: { at: [0, 1.13, .247], model: [k.slab(.026, .1, .008, 0, .04, 0, C.dark)] }, minute: { at: [0, 1.13, .257], model: [k.slab(.018, .15, .008, 0, .06, 0, C.red), k.disc(.022, 0, 0, .006, C.red)] },
      pendulum: { at: [0, .92, .1], model: [k.slab(.018, .28, .012, 0, -.14, 0, C.woodDark), k.cyl(.06, .06, .025, 0, -.3, 0, C.flagYellow, { rx: Math.PI / 2 })] },
      cuckoo: { at: [0, 1.44, .12], model: [k.bar([0, -.03, -.05], [0, -.03, .06], .012, C.metal), k.ball(.06, 0, 0, .06, C.blue, { seg: 8 }), k.cyl(0, .022, .07, 0, 0, .14, C.orange, { rx: Math.PI / 2, seg: 5 }), [-1, 1].map(s => k.ball(.012, s * .032, .025, .108, C.dark, { rough: 1 })), k.slab(.02, .06, .02, 0, .07, .05, C.red)] },
    };
  },
  move: (t, busy) => { const T = busy ? 1.4 : 7, u = t % T, n = busy ? 1.4 : 2.1, out = u < n ? Math.abs(Math.sin(u / .7 * Math.PI)) : 0; return { hour: { rz: -t * .05 }, minute: { rz: -t * .6 }, pendulum: { rz: Math.sin(t * 3) * .35 }, cuckoo: { z: out * .2, rx: out * .25 } }; },
  use: { spots: [{ x: 0, z: .5, rot: Math.PI, anim: 'cheer' }], seconds: 5, icon: '🐦', say: ['Ку-ку!', 'Уже обед?'] },
};
