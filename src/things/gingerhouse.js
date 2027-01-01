import { face } from './lib/face.js';
// Gingerbread, icing and sweets. The owner looks out to see who has been eating his roof.
export default {
  name: 'Пряничный домик', cost: 40,
  place: 'floor', size: [1, 1], solid: true,
  model: k => {
    const { C } = k, D = C.woodDark, W = C.white, P = Math.PI, slope = (s, fn) => k.at(0, .98, 0, s * P / 2, fn, .78), q = { r: 0 };
    const drop = (x, y, z, r, c, o) => k.pillow(r * 2, r * 1.2, r * 2, x, y, z, c, { p: 2.1, sx: 7, sy: 4, ...o });
    return [
      k.pad(1.02, .1, .98, 0, .05, 0, W, { R: .22, nR: 3 }), k.cookie([[-.32, 0, .03], [.32, 0, .03], [.32, .42, .02], [0, .8, .03], [-.32, .42, .02]], .62, 0, .1, 0, D, { r: .03, n: 1, nR: 1 }),
      // two roof halves with icing along the eaves and rows of sweets
      [-1, 1].map(s => slope(s, () => { k.box(.84, .09, .62, 0, 0, .29, C.brick, { r: .035, R: .06, n: 1, nR: 2 }); for (let i = 0; i < 5; i++) k.pillow(.2, .12, .16, -.34 + i * .17, .0, .58, W, { p: 2.1, sx: 7, sy: 4 }); for (const [x, z, c] of [[-.25, .2, C.red], [0, .2, C.flagYellow], [.25, .2, C.green], [-.13, .4, C.blue], [.13, .4, C.red]]) drop(x, .06, z, .05, c); })),
      k.bar([0, 1, -.42], [0, 1, .42], .065, W, { own: 1, seg: 7 }), k.cyl(.07, .07, .24, -.2, .96, -.22, C.brick, { seg: 9 }), k.pillow(.2, .09, .2, -.2, 1.09, -.22, W, { p: 2.3, sx: 8, sy: 4 }),
      // door with a heart-shaped sweet, icing at the corners, candy canes
      k.cookie([[-.11, 0, .01], [.11, 0, .01], [.11, .26, .1], [-.11, .26, .1]], .06, .13, .1, .32, C.red, { r: .02, n: 1, nR: 3 }), k.ball(.022, .2, .24, .36, C.flagYellow, { seg: 6 }), [-1, 1].map(s => k.bar([s * .32, .12, .31], [s * .32, .5, .31], .035, W, { own: 1, seg: 6 })),
      [-.4, .42].map((x, i) => [0, 1, 2, 3].map(j => k.cyl(.035, .035, .085, x, .14 + j * .08, .41, j % 2 ? W : C.red, { seg: 7, open: 1 }))), [-.4, .42].map(x => k.ball(.06, x, .47, .41, C.red, { seg: 7 })), k.cookie([[-.1, 0, .02], [.1, 0, .02], [.1, .2, .02], [-.1, .2, .02]], .03, -.14, .24, .32, C.flagYellow, { r: 0, n: 1, nR: 1 }),
    ];
  },
  parts: k => {
    const { C } = k, D = C.wood;
    return { man: { at: [-.14, .28, .33], model: [k.pillow(.24, .22, .1, 0, .09, .03, D, { p: 2.3, sx: 10, sy: 6 }), face(k, 0, .1, .07, .22, { nose: false, eyes: C.dark, cheeks: C.red, rx: -.3 }), k.pillow(.14, .05, .05, 0, .195, .05, C.white, { p: 2, sx: 7, sy: 4 }), k.bar([.1, .0, .02], [.17, .1, .07], .035, D, { own: 1, seg: 6 })] },
      puff: { at: [-.2, 1.12, -.22], model: [k.pillow(.2, .16, .2, 0, 0, 0, C.white, { p: 2.1, sx: 8, sy: 5 }), k.pillow(.13, .11, .13, .09, .05, 0, C.white, { p: 2, sx: 7, sy: 4 })] } };
  },
  move: (t, busy) => { const u = t * .4 % 1, h = Math.max(0, Math.min(1, Math.sin(t * .8) * 3 + 1.8)); return { man: busy ? { rz: Math.sin(t * 8) * .25, z: .03 } : { s: .3 + h * .7, z: -.08 + h * .1, rz: Math.sin(t * 1.5) * .08 }, puff: { y: u * .5, x: Math.sin(u * 5) * .07, s: .3 + Math.sin(u * Math.PI) * .9 } }; },
  use: { spots: [{ x: -.4, z: .9, rot: 2.8, anim: 'point' }, { x: .4, z: .9, rot: -2.8, anim: 'eat' }], seconds: 6, icon: '🍪', say: ['Кто ел крышу?', 'Не я!', 'Пахнет корицей!'] },
};
