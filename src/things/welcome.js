import { face } from './lib/face.js'; import { flower } from './lib/bits.js';
// Painted by the whole class. Everybody did one letter, and somebody did a hand.
export default {
  name: 'Плакат гостю', cost: 0,
  place: 'wall', size: [2], rooms: ['class', 'fklass'], max: 1,
  model: k => {
    const { C } = k, col = [C.red, C.blue, C.green, C.orange], dice = k.random(11), W = 'VÄLKOMMEN', w = { M: 1.3, E: .9, L: .85 }, sum = [...W].reduce((a, c) => a + (w[c] || 1), 0); let x = -.8;
    const hand = (X, Y, c, a) => k.at(X, Y, .078, 0, () => { k.pillow(.1, .1, .02, 0, 0, 0, c, { p: 2.4, sx: 8, sy: 4 }); for (let i = 0; i < 4; i++) k.pillow(.03, .09, .018, -.045 + i * .03, .075 - Math.abs(i - 1.5) * .01, 0, c, { p: 2, sx: 5, sy: 3, rz: (1.5 - i) * .16 }); k.pillow(.07, .032, .018, a * .065, .0, 0, c, { p: 2, sx: 5, sy: 3, rz: a * .6 }); });
    return [
      // the sheet with a painted edge, held by four strips of tape
      k.cookie([[-.96, -.33, .04], [.95, -.35, .04], [.96, .31, .04], [-.95, .34, .04]], .05, 0, 1.12, .04, C.white, { r: .015, n: 1, nR: 2 }), [[-.9, 1.42, .7], [.9, 1.4, -.7], [-.9, .82, -.7], [.91, .81, .7]].map(([a, b, r]) => k.box(.2, .075, .025, a, b, .07, C.flagYellow, { r: 0, rz: r })),
      [...W].map((c, i) => { const q = (w[c] || 1) / sum * 1.6, X = x + q / 2; x += q; return k.text(c, X, 1.17 + (dice() - .5) * .07, .068, .04 + dice() * .004, col[i % 4], { rz: (dice() - .5) * .24 }); }),
      hand(-.72, .87, C.blue, 1), hand(.74, .88, C.red, -1), flower(k, -.42, .89, .08, .15, C.red), flower(k, .44, .9, .08, .15, C.blue),
      // everybody, and the guest in the middle with a very large head
      [[-.2, C.green], [.2, C.orange]].map(([a, c]) => [k.bar([a, .82, .075], [a, .88, .075], .035, c, { own: 1, t2: .018, seg: 6 }), k.pillow(.075, .075, .02, a, .935, .078, C.woodLight, { p: 2, sx: 7, sy: 4 })]), k.pillow(.19, .17, .03, 0, .92, .08, C.flagYellow, { p: 2, sx: 10, sy: 5 }), face(k, 0, .935, .094, .17, { nose: false, rx: 0 }),
    ];
  },
  use: { spots: [{ x: -.5, z: .75, rot: 0, anim: 'wave' }, { x: .5, z: .75, rot: 0, anim: 'wave' }], seconds: 4, icon: '👋', say: ['Это моя буква!', 'Мы вас ждём!'] },
};
