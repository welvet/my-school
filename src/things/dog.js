// The school dog. It hunts its own tail and nearly wins.
export default {
  name: 'Собака', cost: 80,
  place: 'yard', size: [2, 2], max: 2,
  model: k => {
    const { C } = k;
    return [k.box(.76, .5, .66, -.45, .25, -.5, C.blue), k.prism(.8, .32, .92, -.45, .5, -.5, C.red, { ry: Math.PI / 2 }), k.cyl(.17, .17, .02, -.45, .27, -.165, C.dark, { rx: Math.PI / 2, seg: 12 }), k.slab(.34, .26, .02, -.45, .13, -.165, C.dark), k.slab(.4, .13, .02, -.45, .585, -.035, '#fff'), k.text('BOSSE', -.45, .585, -.02, .019, C.dark),
      k.cyl(.13, .16, .08, .5, .04, -.6, C.red, { seg: 11 }), k.ball(.1, .5, .07, -.6, C.woodDark, { rough: 2, s: [1, .5, 1] }), k.slab(.2, .035, .04, .72, .02, -.2, '#fff', { ry: .6 }), [-1, 1].map(s => [-1, 1].map(q => k.ball(.03, .72 + s * .085 + q * .015, .025, -.2 - s * .055 + q * .025, '#fff', { rough: 1 })))];
  },
  parts: k => {
    const { C } = k, F = '#c9863f', W = '#fff6e8';
    return {
      dog: { at: [0, 0, 0], model: [k.box(.2, .19, .4, 0, .27, 0, F, { r: .06 }), k.ball(.09, 0, .25, .15, W, { seg: 7 }), [-1, 1].map(s => [.13, -.13].map(z => [k.cyl(.036, .032, .2, s * .07, .11, z, F, { seg: 6 }), k.ball(.042, s * .07, .025, z + .015, W, { rough: 1 })])), k.ring(.085, .02, 0, .37, .18, C.red, { rx: 1, seg: 5, n: 10 })] },
      head: { on: 'dog', at: [0, .43, .22], model: [k.box(.22, .2, .19, 0, .05, 0, F, { r: .06 }), k.box(.12, .1, .13, 0, .01, .13, W, { r: .035 }), k.ball(.03, 0, .05, .2, C.dark, { seg: 6 }), [-1, 1].map(s => [k.ball(.022, s * .055, .09, .095, C.dark, { seg: 6 }), k.box(.055, .17, .1, s * .125, .04, -.01, '#7d4a1f', { r: .02 })]), k.slab(.045, .015, .08, .02, -.045, .17, '#e8607a', { rx: .5 })] },
      tail: { on: 'dog', at: [0, .34, -.19], model: [k.bar([0, 0, 0], [0, .16, -.1], .032, F, { seg: 6 }), k.ball(.042, 0, .17, -.105, W, { seg: 6 })] },
    };
  },
  move: (t, busy) => {
    // idle: mostly sits and looks, sometimes goes round after its tail. busy: happy hops towards the children
    const u = t % 9, spin = !busy && u > 6, turn = busy ? Math.sin(t * 2) * .5 : spin ? .5 + (u - 6) / 3 * Math.PI * 6 : .5, hop = busy ? Math.abs(Math.sin(t * 7)) * .13 : spin ? Math.abs(Math.sin(t * 12)) * .04 : 0;
    return { dog: { x: .25, z: .4, y: hop, ry: turn }, head: { ry: spin ? .9 : Math.sin(t * .8) * .4, rz: busy ? Math.sin(t * 5) * .2 : 0 }, tail: { ry: Math.sin(t * (busy ? 24 : 11)) * .6 } };
  },
  use: { spots: [{ x: -.15, z: 1.15, rot: 2.6, anim: 'wave' }, { x: .95, z: .85, rot: -2.1, anim: 'jump' }], seconds: 7, icon: '🐶', say: ['Дай лапу!', 'Хороший пёс!'] },
};
