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
    const { C } = k, paint = { N: C.orange, S: C.leafLight, G: '#fff', E: C.blue, F: C.flagYellow, A: C.leaf, O: C.red };
    return [
      k.slab(1.84, 1, .02, 0, 1.2, .012, C.white), k.slab(1.74, .9, .02, 0, 1.2, .02, '#5cc0ea'), [-1, 1].map(s => k.bar([-.95, 1.2 + s * .5, .03], [.95, 1.2 + s * .5, .03], .025, C.woodDark)),
      MAP.map((row, y) => [...row.matchAll(/([A-Z])\1*/g)].map(m => k.slab(Q * m[0].length, Q, .012, (m.index + m[0].length / 2 - 15) * Q, 1.21 + (7 - y) * Q, .034, paint[m[1]]))),
      
      k.ball(.04, -.03, 1.55, .08, C.red, { seg: 7 }), k.slab(.012, .012, .05, -.03, 1.55, .055, C.dark),
    ];
  },
  parts: k => ({ plane: { at: [0, 1.2, .09], model: [k.slab(.2, .05, .05, 0, 0, 0, '#fff'), k.slab(.06, .2, .02, 0, 0, 0, k.C.red), k.slab(.04, .1, .02, -.09, 0, .01, k.C.red), k.ball(.028, .1, 0, 0, k.C.dark, { rough: 1 })] } }),
  move: (t, busy) => { const a = t * (busy ? 1.8 : .5); return { plane: { x: Math.sin(a) * .7, y: Math.cos(a) * .3, rz: Math.atan2(-Math.sin(a) * .3, Math.cos(a) * .7) } }; },
  use: { spots: [{ x: 0, z: .5, rot: Math.PI, anim: 'point' }], seconds: 5, icon: '🗺️', say: ['Мы вот тут!', 'Хочу в Африку!'] },
};
