import { face } from './lib/face.js';
// The school dog. It hunts its own tail and nearly wins.
export default {
  name: 'Собака', cost: 80,
  place: 'yard', size: [2, 2], max: 2,
  model: k => {
    const { C } = k, x = -.45, z = -.5;
    return [k.box(.84, .5, .7, x, .27, z, C.blue, { r: .07, R: .12 }), [-1, 1].map(s => k.box(.62, .12, .92, x + s * .2, .63, z + .02, C.red, { r: .05, R: .1, rz: -s * .62, n: 1, nR: 2 })), k.cookie([[-.17, 0, .02], [.17, 0, .02], [.17, .38, .17], [-.17, .38, .17]], .03, x, .04, z + .355, C.dark, { r: 0, n: 1, nR: 3 }), k.box(.5, .19, .06, x, .52, z + .5, C.white, { r: .025, R: .07, n: 1, nR: 2, rx: -.65 }), k.text('BOSSE', x, .543, z + .53, .022, C.dark, { rx: -.65 }),
      k.cyl(.15, .19, .13, .52, .065, -.6, C.flagYellow, { seg: 14 , r: 0 }), k.pillow(.27, .13, .27, .52, .13, -.6, C.woodDark, { p: 2.2, sx: 8, sy: 4 }), k.bar([.6, .06, -.14], [.84, .06, -.3], .04, C.white, { own: 1, seg: 7 }), [[.58, -.18], [.62, -.09], [.82, -.35], [.88, -.27]].map(([a, b]) => k.ball(.06, a, .06, b, C.white, { seg: 6 }))];
  },
  parts: k => {
    const { C } = k, F = C.wood, W = C.porcelain, D = C.woodDark, o = { p: 2.5, sx: 9, sy: 6 };
    return {
      dog: { at: [0, 0, 0], model: [k.pillow(.33, .29, .52, 0, .27, -.02, F, o), k.pillow(.26, .22, .12, 0, .26, .19, W, { ...o, sx: 8, sy: 5 }), k.pillow(.2, .08, .24, -.05, .385, -.12, D, { p: 2.3, sx: 8, sy: 4 }), [-1, 1].map(s => [.15, -.17].map(z => [k.cyl(.06, .055, .2, s * .1, .12, z, F, { seg: 8, r: 0 }), k.pillow(.13, .09, .16, s * .1, .045, z + .02, W, { p: 2.5, sx: 6, sy: 3 })])), k.ring(.125, .035, 0, .385, .16, C.red, { rx: 1.1, seg: 6, n: 9 }), k.disc(.04, 0, .3, .275, C.flagYellow, { seg: 8, rx: -.4 })] },
      head: { on: 'dog', at: [0, .43, .22], model: [k.pillow(.4, .35, .33, 0, .11, .02, F, { ...o, sx: 12, sy: 7 }), k.pillow(.22, .16, .16, 0, .04, .19, W, o), k.pillow(.1, .07, .06, 0, .1, .265, C.dark, { p: 2.2, sx: 6, sy: 4 }), k.pillow(.12, .13, .05, -.09, .19, .155, D, { p: 2.2, sx: 7, sy: 4, rx: -.4 }), [-1, 1].map(s => k.pillow(.11, .27, .17, s * .2, .09, .01, D, { p: 2.6, sx: 8, sy: 5, rz: s * .22 })), face(k, 0, .165, .185, .36, { nose: false, mouth: false, cheeks: false }), k.pillow(.075, .035, .13, .02, -.035, .235, C.red, { p: 2.4, sx: 7, sy: 4, rx: .5 })] },
      tail: { on: 'dog', at: [0, .34, -.22], model: [k.bar([0, 0, 0], [0, .17, -.09], .05, F, { own: 1, seg: 8 }), k.ball(.065, 0, .2, -.1, W, { seg: 8 })] },
    };
  },
  move: (t, busy) => {
    // idle: mostly sits and looks, sometimes goes round after its tail. busy: happy hops towards the children
    const u = t % 9, spin = !busy && u > 6, turn = busy ? Math.sin(t * 2) * .5 : spin ? .5 + (u - 6) / 3 * Math.PI * 6 : .5, hop = busy ? Math.abs(Math.sin(t * 7)) * .13 : spin ? Math.abs(Math.sin(t * 12)) * .04 : 0;
    return { dog: { x: .25, z: .4, y: hop, ry: turn }, head: { ry: spin ? .9 : Math.sin(t * .8) * .4, rz: busy ? Math.sin(t * 5) * .2 : 0 }, tail: { ry: Math.sin(t * (busy ? 24 : 11)) * .6 } };
  },
  use: { spots: [{ x: -.15, z: 1.15, rot: 2.6, anim: 'wave' }, { x: .95, z: .85, rot: -2.1, anim: 'jump' }], seconds: 7, icon: '🐶', say: ['Дай лапу!', 'Хороший пёс!'] },
};
