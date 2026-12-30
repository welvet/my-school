// A trampoline. While nobody jumps, the cat does.
export default {
  name: 'Батут', cost: 100,
  place: 'yard', size: [2, 2], solid: true,
  model: k => {
    const { C } = k;
    return [k.ring(.88, .075, 0, .34, 0, C.blue, { rx: Math.PI / 2, seg: 6, n: 24, s: [1, 1, .6] }), Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + .5; return k.bar([Math.sin(a) * .86, .33, Math.cos(a) * .86], [Math.sin(a) * .9, 0, Math.cos(a) * .9], .03, C.metalDark, { seg: 5 }); }), Array.from({ length: 12 }, (_, i) => k.box(.1, .03, .13, Math.sin(i * .5236) * .88, .39, Math.cos(i * .5236) * .88, C.flagYellow, { ry: i * .5236, r: .008 })),
      k.box(.1, .06, .2, -.42, .03, .98, C.red, { r: .02, ry: .3 }), k.box(.1, .06, .2, -.25, .03, 1, C.red, { r: .02, ry: -.2 })];
  },
  parts: k => {
    const { C } = k, F = C.orange;
    return {
      mat: { at: [0, .35, 0], model: [k.cyl(.83, .83, .015, 0, 0, 0, C.dark, { seg: 24 }), k.ring(.4, .014, 0, .008, 0, '#fff', { rx: Math.PI / 2, seg: 3, n: 20 })] },
      cat: { at: [0, .36, 0], model: [k.ball(.12, 0, .12, 0, F, { seg: 8, s: [.85, .85, 1.3] }), k.ball(.1, 0, .25, .13, F, { seg: 8 }), k.ball(.04, 0, .225, .21, '#fff', { seg: 6 }), k.ball(.013, 0, .245, .245, '#e35d7b', { rough: 1 }), [-1, 1].map(s => [k.cyl(0, .04, .08, s * .06, .35, .12, F, { seg: 4 }), k.ball(.018, s * .042, .275, .212, C.dark, { rough: 1 }), k.bar([s * .06, .1, .1], [s * .12, .02, .2], .025, F, { seg: 5 }), k.bar([s * .06, .1, -.1], [s * .12, .02, -.2], .025, F, { seg: 5 })]), k.bar([0, .15, -.14], [.03, .36, -.24], .024, F, { seg: 5 })] },
    };
  },
  move: (t, busy) => { const u = Math.abs(Math.sin(t * 2.6)); return busy ? { mat: { y: -.02 + Math.cos(t / .7 * Math.PI * 2) * .03 }, cat: { x: .98, z: .82, y: -.36, ry: -2.4 } } : { mat: { y: u < .25 ? -(.25 - u) * .3 : 0 }, cat: { y: u * .75 - Math.max(0, .25 - u) * .3, ry: Math.floor(t * 2.6 / Math.PI) % 2 ? t * 2 : 0 } }; },
  use: { spots: [{ x: -.38, y: .36, z: .1, rot: .3, anim: 'jump', every: .7 }, { x: .38, y: .36, z: -.1, rot: -.3, anim: 'jump', every: .7 }], seconds: 8, icon: '🤸', say: ['Выше!', 'Я лечу!'] },
};
