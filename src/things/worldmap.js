// A map of the world. A little plane flies round it, a red pin shows where we live.
const MAP = [
  '...NN..GGGG.......AA.AAAA.....',
  '.NNNNNN.GGG...E.AAAAAAAAAAAA..',
  'NNNNNNNN.GG..EE.AAAAAAAAAAAAA.',
  '.NNNNNNNN....EEEAAAAAAAAAAAA..',
  '..NNNNNN....EEEEAAAAAAAAAA.A..',
  '..NNNNN.....E.EEAAAAAAAAAA.A..',
  '...NNN......FFFFFAAAAAAAA.....',
  '....NN.....FFFFFF.AA.AAA......',
  '.....NSS...FFFFFFF.A..AA......',
  '......SSSS..FFFFFF.....A.A....',
  '.....SSSSS....FFF.......A.A...',
  '......SSSS....FFF........OOO..',
  '......SSS.....FF.F......OOOOO.',
  '......SS......FF........OOOO..',
  '......S....................O..'], Q = .057;
export default {
  name: 'Карта мира', cost: 25,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, land = (c, ...p) => k.cookie(p.map(([x, y]) => [x * 1.02, y]), .045, 0, 1.2, .075, c, { r: .018, R: .025, n: 1, nR: 2 });
    return [
      k.box(1.86, 1.02, .06, 0, 1.2, .045, C.white, { r: .015, R: .06 }), k.box(1.74, .9, .03, 0, 1.2, .068, C.water, { r: .01, R: .05 }), [-1, 1].map(s => [k.bar([-.9, 1.2 + s * .5, .07], [.9, 1.2 + s * .5, .07], .058, C.wood, { own: 1, seg: 10 }), [-1, 1].map(a => k.ball(.085, a * .95, 1.2 + s * .5, .085, C.red, { seg: 10 }))]),
      land(C.orange, [-.82, .34], [-.68, .4], [-.4, .39], [-.42, .27], [-.3, .24], [-.34, .13], [-.44, .08], [-.44, -.02], [-.56, 0], [-.5, -.1], [-.64, .0], [-.72, .16]), land(C.white, [-.28, .4], [-.12, .4], [-.15, .27], [-.22, .22]), land(C.leafLight, [-.56, -.08], [-.38, -.06], [-.26, -.18], [-.35, -.3], [-.43, -.42], [-.5, -.28]),
      land(C.red, [-.17, .12], [-.12, .24], [-.07, .26], [-.03, .39], [.06, .39], [.08, .15]), land(C.flagYellow, [-.2, .06], [.08, .07], [.11, -.03], [.19, -.07], [.06, -.37], [-.03, -.37], [-.06, -.13], [-.2, -.09]), land(C.leaf, [.1, .38], [.42, .41], [.82, .35], [.7, .22], [.62, .02], [.5, .06], [.47, -.1], [.4, .05], [.31, -.14], [.25, .04], [.13, -.06], [.1, .12]), land(C.orange, [.5, -.18], [.68, -.16], [.75, -.3], [.6, -.36], [.47, -.3]),
      // a whale in the south, and the red pin: here we live
      k.pillow(.2, .13, .08, .28, .9, .09, C.blue, { p: 2.2, sx: 10, sy: 6 }), [-1, 1].map(s => k.pillow(.09, .045, .04, .165, .94 + s * .025, .09, C.blue, { p: 2, sx: 6, sy: 4, rz: s * .7 })), k.disc(.013, .33, .915, .134, C.dark, { seg: 7 }), k.bar([.03, 1.5, .09], [.03, 1.53, .16], .016, C.dark, { own: 1, seg: 6 }), k.ball(.042, .03, 1.55, .19, C.flagYellow, { seg: 9 }),
    ];
  },
  parts: k => { const { C } = k, o = { p: 2.4, sx: 8, sy: 5 }; return { plane: { at: [0, 1.2, .16], model: [k.pillow(.27, .1, .1, 0, 0, 0, C.white, o), k.pillow(.09, .3, .035, 0, 0, 0, C.red, o), k.pillow(.055, .15, .03, -.11, 0, .02, C.red, o), k.pillow(.07, .07, .06, .08, 0, .03, C.dark, o)] } }; },
  move: (t, busy) => { const a = t * (busy ? 1.8 : .5); return { plane: { x: Math.sin(a) * .7, y: Math.cos(a) * .3, rz: Math.atan2(-Math.sin(a) * .3, Math.cos(a) * .7) } }; },
  use: { spots: [{ x: 0, z: .5, rot: Math.PI, anim: 'point' }], seconds: 5, icon: '🗺️', say: ['Мы вот тут!', 'Хочу в Африку!'] },
};
