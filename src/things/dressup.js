import { face } from './lib/face.js';
// Whoever opens this chest is a king or a dragon until lunch. The mouse is always the king.
const Z = .14;
export default {
  name: 'Сундук нарядов', cost: 45,
  place: 'floor', size: [1, 1], solid: true, rooms: ['fklass'], unlock: 'fklass',
  model: k => {
    const { C } = k, n = { n: 1, nR: 2 }, o = { p: 2.4, sx: 9, sy: 5 }, q = { own: 1, seg: 8 };
    return [
      k.box(.92, .36, .46, 0, .22, Z, C.woodDark, { r: .07, R: .1, n: 1 }), [-.3, .3].map(x => k.box(.1, .39, .5, x, .22, Z, C.flagYellow, { r: .025, R: .03, n: 1, nR: 1 })), k.box(.15, .15, .05, 0, .27, Z + .24, C.flagYellow, { r: .02, R: .05, ...n }), k.disc(.03, 0, .275, Z + .267, C.dark, { seg: 9 }),
      k.box(.92, .34, .13, 0, .55, Z - .27, C.woodDark, { r: .06, R: .13, rx: -.2, n: 1 }), k.box(.74, .22, .03, 0, .555, Z - .2, C.red, { r: .01, R: .08, rx: -.2, ...n }), k.pillow(.8, .14, .36, 0, .4, Z, C.blue, { p: 4, sx: 10, sy: 4 }),
      // the stand for the cape
      k.bar([.27, .1, -.3], [.27, 1.24, -.3], .05, C.wood, q), k.ball(.07, .27, 1.27, -.3, C.red, { seg: 9 }), k.bar([.09, 1.1, -.26], [.45, 1.1, -.26], .045, C.wood, q), k.bar([.02, .05, -.32], [.48, .05, -.32], .05, C.wood, q),
      // spotted scarf over the edge, funny glasses with a nose
      k.box(.19, .06, .2, .3, .44, Z + .17, C.green, { r: .025, ...n }), k.box(.19, .2, .055, .3, .34, Z + .255, C.green, { r: .025, ...n }), [[.26, .4], [.34, .34], [.27, .28]].map(([x, y]) => k.disc(.028, x, y, Z + .286, C.white, { seg: 8 })),
      k.at(.1, .52, Z + .09, 0, () => { for (const s of [-1, 1]) k.ring(.055, .02, s * .075, .03, 0, C.dark, { seg: 6, n: 9 }); k.pillow(.075, .1, .1, 0, -.02, .03, C.brick, o); k.pillow(.19, .05, .06, 0, -.075, .04, C.dark, { p: 2.2, sx: 8, sy: 4 }); }, -.7),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.4, sx: 9, sy: 6 }, star = (x, y, r) => k.cookie(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * .5 : r; return [Math.sin(a) * q, Math.cos(a) * q]; }), .02, x, y, .05, C.flagYellow, { r: 0, R: .005, n: 1, nR: 1 });
    return {
      cape: { at: [.27, 1.12, -.24], model: [k.cookie([[-.15, 0, .06], [.15, 0, .06], [.26, -.62, .07], [.09, -.56, .05], [0, -.64, .05], [-.09, -.56, .05], [-.26, -.62, .07]], .09, 0, 0, 0, C.flagBlue, { r: .035, n: 1, nR: 1 }), k.pillow(.34, .1, .14, 0, 0, .01, C.red, o), star(-.07, -.17, .06), star(.08, -.3, .055)] },
      crown: { at: [-.22, .62, Z], model: [k.cyl(.12, .1, .1, 0, .05, 0, C.flagYellow, { seg: 12, r: 0 }), [0, 1, 2, 3, 4].map(i => { const a = i * 1.257, x = Math.sin(a) * .1, z = Math.cos(a) * .1; return [k.cyl(.012, .042, .1, x, .13, z, C.flagYellow, { seg: 6 }), k.ball(.026, x, .185, z, i % 2 ? C.blue : C.red, { seg: 6 })]; })] },
      mouse: { at: [-.22, .42, Z], model: [k.pillow(.2, .16, .18, 0, .02, 0, C.rock, o), k.pillow(.25, .2, .2, 0, .12, .01, C.rock, o), [-1, 1].map(s => [k.pillow(.13, .13, .05, s * .125, .19, -.02, C.rock, { p: 2, sx: 8, sy: 5 }), k.pillow(.075, .075, .03, s * .125, .19, .005, C.brick, { p: 2, sx: 7, sy: 4 })]), face(k, 0, .135, .1, .2, { nose: C.red })] },
    };
  },
  // alone: the mouse wears the crown and hides now and then. When children come the crown flies up
  move: (t, busy) => {
    const u = Math.max(0, Math.min(1, Math.sin(t * .7) * 3 + 1.6)), ry = Math.sin(t * .7) * .4;
    return { cape: { rx: Math.sin(t * (busy ? 5 : 1.3)) * (busy ? .16 : .05) - (busy ? .14 : 0), rz: Math.sin(t * (busy ? 3.4 : .9)) * .07 }, crown: busy ? { y: Math.abs(Math.sin(t * 3)) * .4, ry: t * 3 } : { y: u * .2 - .2, ry }, mouse: busy ? { rz: Math.sin(t * 6) * .12 } : { y: u * .2 - .2, ry } };
  },
  use: { spots: [{ x: -.2, z: .85, rot: Math.PI, anim: 'raise' }, { x: .86, z: .2, rot: -Math.PI / 2, anim: 'sway' }], seconds: 7, icon: '👑', say: ['Я король!', 'А я дракон!'] },
};
