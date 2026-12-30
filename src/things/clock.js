// A cuckoo clock. The cuckoo comes out when it likes, not when it should.
export default {
  name: 'Часы', cost: 35,
  place: 'wall', size: [1],
  model: k => {
    const { C } = k, P = Math.PI;
    return [
      k.cookie([[-.36, .88, .1], [.36, .88, .1], [.36, 1.38, .06], [0, 1.68, .08], [-.36, 1.38, .06]], .24, 0, 0, .13, C.falu, { r: .05 }), [-1, 1].map(s => k.box(.62, .13, .36, s * .2, 1.565, .18, C.woodDark, { r: .06, rz: -s * .7, R: .06 })),
      k.cyl(.27, .27, .09, 0, 1.13, .25, C.flagYellow, { rx: P / 2, seg: 20, r: .035 }), k.disc(.21, 0, 1.13, .298, C.white, { seg: 24 }), [0, 1, 2, 3].map(i => k.box(.03, .055, .012, Math.sin(i * P / 2) * .165, 1.13 + Math.cos(i * P / 2) * .165, .312, C.dark, { r: 0, rz: -i * P / 2 })),
      k.cyl(.12, .12, .05, 0, 1.475, .245, C.white, { rx: P / 2, seg: 14, r: .02 }), k.disc(.095, 0, 1.475, .272, C.dark),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.3, sx: 9, sy: 6 };
    return {
      hour: { at: [0, 1.13, .325], model: [k.bar([0, -.02, 0], [0, .1, 0], .024, C.dark, { own: 1, seg: 7 })] }, minute: { at: [0, 1.13, .345], model: [k.bar([0, -.03, 0], [0, .16, 0], .017, C.red, { own: 1, seg: 7 }), k.ball(.035, 0, 0, 0, C.red, { seg: 8 })] },
      pendulum: { at: [0, .9, .13], model: [k.bar([0, 0, 0], [0, -.24, 0], .022, C.woodDark, { own: 1, seg: 7 }), k.cyl(.1, .1, .06, 0, -.3, 0, C.flagYellow, { rx: Math.PI / 2, seg: 14, r: .025 })] },
      cuckoo: { at: [0, 1.475, .16], model: [k.pillow(.17, .17, .2, 0, 0, .05, C.blue, o), k.pillow(.07, .06, .1, 0, -.01, .16, C.orange, o), [-1, 1].map(s => [k.ball(.028, s * .045, .045, .11, C.white, { seg: 7 }), k.ball(.016, s * .046, .055, .132, C.dark, { seg: 6 })]), k.pillow(.04, .09, .05, 0, .1, .04, C.red, { ...o, rx: .3 })] },
    };
  },
  move: (t, busy) => { const T = busy ? 1.4 : 7, u = t % T, n = busy ? 1.4 : 2.1, out = u < n ? Math.abs(Math.sin(u / .7 * Math.PI)) : 0; return { hour: { rz: -t * .05 }, minute: { rz: -t * .6 }, pendulum: { rz: Math.sin(t * 3) * .35 }, cuckoo: { z: out * .2, rx: out * .25 } }; },
  use: { spots: [{ x: 0, z: .5, rot: Math.PI, anim: 'cheer' }], seconds: 5, icon: '🐦', say: ['Ку-ку!', 'Уже обед?'] },
};
