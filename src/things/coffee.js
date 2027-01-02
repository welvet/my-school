import { face } from './lib/face.js';
// The coffee machine of the teachers' room: fat, red and very pleased with itself. Grown-ups only.
const H = .48; // the top of the little cabinet
export default {
  name: 'Кофемашина', cost: 60,
  place: 'floor', size: [1, 1], rooms: ['staff', 'rektor'], back: true, solid: true, max: 1, unlock: 'staff',
  model: k => {
    const { C } = k;
    return [
      // a fat little cabinet on red shoes
      [-1, 1].map(s => k.leg(s * .36, .17, s * .33, .14, .14, .07, C.wood, C.red)), k.box(.76, .12, .2, 0, .06, -.2, C.woodDark, { r: 0 }),
      k.box(.84, .3, .52, 0, .26, -.05, C.woodDark, { r: .07, R: .1, n: 1, nR: 1 }),
      [-1, 1].map(s => [k.slab(.34, .19, .03, s * .19, .25, .212, C.wood), k.ball(.035, s * .06, .27, .235, C.flagYellow, { rough: 1 })]),
      k.pad(.97, .1, .68, 0, H - .05, -.035, C.wood, { R: .15, n: 1, nR: 2 }),
      // the tray and the cup under the spout: open, so that one can look into it
      k.pad(.46, .06, .3, 0, H + .025, .085, C.metalDark, { R: .1, n: 1, nR: 2 }),
      k.lathe([[.07, 0], [.108, .13, 1], [.103, .147], [.085, .14, 1], [.062, .025], [.001, .025]], 0, H + .055, .135, C.porcelain, { seg: 12 }),
      k.ring(.045, .018, .115, H + .13, .135, C.porcelain, { thin: 1, seg: 5, n: 8 }),
      // sugar
      k.cyl(.07, .08, .11, -.365, H + .055, .11, C.teal, { seg: 10, open: 1 }), k.disc(.07, -.365, H + .11, .11, C.teal, { rx: -1.5708, seg: 10 }), k.slab(.08, .06, .08, -.365, H + .14, .11, C.white, { ry: .5 }),
    ];
  },
  parts: k => {
    const { C } = k, o = { p: 2.2, sx: 6, sy: 3 };
    // a spare cup, bottom up
    const spare = (x, y, z, c) => [k.cyl(.06, .086, .12, x, y + .06, z, c, { seg: 8, open: 1 }), k.disc(.06, x, y + .12, z, c, { rx: -1.5708, seg: 8 }), k.ring(.032, .015, x + .086, y + .055, z, c, { thin: 1, seg: 4, n: 6 })];
    // heavy lids over the eyes: it knows how good it is
    const lid = s => k.bar([s * .045, .548, .108], [s * .142, .548, .108], .023, C.brick, { own: 1, seg: 6 });
    return {
      maker: { at: [0, H, 0], model: [
        k.box(.66, .36, .25, 0, .18, -.215, C.red, { r: .07, R: .1, n: 1, nR: 1 }),
        k.box(.77, .35, .4, 0, .455, -.14, C.red, { r: .11, R: .15, n: 1, nR: 2 }),
        k.slab(.42, .22, .03, 0, .17, -.085, C.metalDark),
        k.box(.48, .25, .04, 0, .485, .055, C.cream, { r: .018, R: .1, n: 1, nR: 2, rx: -.2 }),
        face(k, 0, .508, .092, .37, { rx: -.35, nose: false }), lid(-1), lid(1),
        // the spout
        k.cyl(.058, .068, .06, 0, .255, .02, C.metalDark, { seg: 10, open: 1 }), k.bar([0, .255, .035], [0, .212, .098], .038, C.metal, { own: 1, seg: 8 }),
        // the top: cream lid, two cups and one on them
        k.pad(.68, .07, .36, 0, .65, -.175, C.metal, { R: .15, n: 1, nR: 2 }),
        k.cyl(.125, .135, .035, -.16, .7, -.13, C.metalDark, { seg: 12, open: 1 }),
        spare(.09, .685, -.11, C.blue), spare(.17, .685, -.27, C.white),
      ] },
      // the one big button
      button: { on: 'maker', at: [-.16, .71, -.13], model: [k.pillow(.23, .12, .23, 0, .02, 0, C.flagYellow, { p: 2.6, sx: 10, sy: 5 })] },
      brew: { at: [0, H + .087, .135], model: [k.cyl(.076, .076, .02, 0, 0, 0, C.woodDark, { seg: 12 }), k.disc(.034, .012, .012, .008, C.woodLight, { rx: -1.5708, seg: 8 })] },
      drip: { at: [0, H + .21, .103], model: [k.bar([0, 0, 0], [0, -.13, .006], .018, C.woodDark, { own: 1, seg: 6, open: 1 })] },
      puff: { at: [-.22, 1.15, -.24], model: [k.pillow(.2, .16, .18, 0, 0, 0, C.white, o)] },
      puff2: { at: [.24, 1.15, -.2], model: [k.pillow(.17, .14, .16, 0, 0, 0, C.white, o)] },
    };
  },
  // alone it hums and breathes. busy: it shakes, puffs, presses its own button and the cup fills
  move: (t, busy) => {
    const u = (t % 6) / 6, fill = busy ? Math.min(1, u * 1.25) : .45;
    const puff = d => { const v = (t * .8 + d) % 1; return busy ? { y: v * .42, x: Math.sin(t * 3 + d * 6) * .04, s: Math.sin(v * Math.PI) * 1.1 } : { s: 0 }; };
    return {
      maker: busy ? { x: Math.sin(t * 41) * .009, rz: Math.sin(t * 33) * .018, s: 1 + Math.sin(t * 9) * .008 } : { s: 1 + Math.sin(t * 2.2) * .012, x: Math.sin(t * 19) * .0015 },
      button: { y: busy && u < .12 ? -.035 : 0 },
      brew: { y: fill * .085 },
      drip: { s: busy && u < .8 ? 1 + Math.sin(t * 25) * .06 : 0 },
      puff: puff(0), puff2: puff(.5),
    };
  },
  use: { spots: [{ x: -.1, z: .78, rot: 3.0, anim: 'hold' }, { x: .82, z: .2, rot: -1.75, anim: 'idle' }], seconds: 6, icon: '☕', say: ['Кофе спасает!', 'Ещё полчашки!', 'Теперь можно жить'] },
  breaks: { how: 'spray', y: .8, tool: 'spanner', text: 'Кофе плюётся', broke: 'Кофе плюётся' },
};
