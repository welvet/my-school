// A rack with three bicycles. Every now and then they fall over like dominoes, all by themselves.
const X = [-.85, -.3, .25];
export default {
  name: 'Велосипеды', cost: 40,
  place: 'yard', size: [3, 1], solid: true,
  model: k => [k.bar([-1.2, .05, -.32], [1.2, .05, -.32], .03, k.C.metalDark), k.bar([-1.2, .05, .02], [1.2, .05, .02], .03, k.C.metalDark), [...X, .8].map(x => [-1, 1].map(s => k.ring(.17, .018, x + s * .06, .05, -.15, k.C.metal, { ry: Math.PI / 2, arc: Math.PI, seg: 4, n: 7 }))),
    // the helmet somebody forgot
    k.ball(.12, 1.15, .05, .25, k.C.red, { seg: 9, s: [1, .9, 1.2] }), k.slab(.03, .02, .2, 1.15, .155, .25, '#fff')],
  parts: k => {
    const { C } = k, bike = (c, d) => [[-.24, .24].map(z => [k.ring(.17, .022, 0, .19, z, C.rubber, { ry: Math.PI / 2, seg: 4, n: 12 }), k.slab(.008, .32, .012, 0, .19, z, C.metal), k.slab(.008, .012, .32, 0, .19, z, C.metal)]), k.bar([0, .19, .24], [0, .44, .13], .018, c, { seg: 5 }), k.bar([0, .2, .03], [0, .44, .13], .018, c, { seg: 5 }), k.bar([0, .42, .12], [0, .46, -.15], .02, c, { seg: 5 }), k.bar([0, .2, .03], [0, .44, -.15], .018, c, { seg: 5 }), k.bar([0, .19, .24], [0, .2, .03], .014, c, { seg: 5 }), k.bar([0, .19, -.24], [0, .56, -.13], .02, c, { seg: 5 }), k.box(.08, .04, .15, 0, .48, .14, C.dark, { r: .012 }), k.bar([-.15, .57, -.1], [.15, .57, -.1], .014, C.metal, { seg: 5 }), [-1, 1].map(s => k.slab(.05, .03, .03, s * .15, .57, -.1, d)), k.box(.17, .11, .11, 0, .5, -.24, d, { r: .015 })];
    return { b0: { at: [X[0], 0, 0], model: bike(C.red, C.flagYellow) }, b1: { at: [X[1], 0, 0], model: bike(C.blue, C.orange) }, b2: { at: [X[2], 0, 0], model: bike(C.green, '#fff') } };
  },
  move: (t, busy) => { const T = busy ? 4 : 14, u = t % T, m = {}; for (let i = 0; i < 3; i++) { const v = u - i * .22 - .3, down = v < 0 ? 0 : v < .3 ? (v / .3) ** 2 : v < 1.6 ? 1 : v < 2.3 ? 1 - (v - 1.6) / .7 : 0; m['b' + i] = { rz: -down * (i === 2 ? 1.2 : .78) + .05 }; } return m; },
  use: { spots: [{ x: -.9, z: 1, rot: Math.PI, anim: 'cheer' }, { x: .7, z: 1, rot: Math.PI, anim: 'raise' }], seconds: 6, icon: '🚲', say: ['Ой!', 'Это не я!'] },
};
