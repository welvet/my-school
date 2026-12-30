// The three letters only Swedes are proud of: Å for åska (thunder), Ä for äpple (with a guest), Ö for ö (an island).
export default {
  name: 'Буквы', cost: 20,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, z = .035;
    return [
      [[-.62, C.blue], [0, C.green], [.62, C.orange]].map(([x, c]) => [k.box(.58, 1, .03, x, 1.18, .016, c), k.slab(.5, .4, .01, x, .92, .032, '#fff')]),
      [-.72, -.62, -.52].map((x, i) => k.disc(.075, x, .98 + (i === 1 ? .04 : 0), z + .005 + i * .001, C.metalDark)), k.slab(.3, .06, .006, -.62, .935, .042, C.metalDark), k.slab(.035, .13, .006, -.6, .88, .042, C.flagYellow, { rz: -.45 }), k.slab(.035, .13, .006, -.62, .79, .042, C.flagYellow, { rz: -.45 }), k.slab(.09, .03, .006, -.61, .835, .042, C.flagYellow),
      k.disc(.12, -.045, .89, .042, C.red, { s: [.8, 1, 1] }), k.disc(.12, .045, .89, .042, C.red, { s: [.8, 1, 1] }), k.slab(.02, .08, .006, 0, 1.03, .042, C.woodDark), k.disc(.04, .05, 1.05, .043, C.leaf, { s: [1.3, .6, 1] }),
      k.slab(.5, .1, .006, .62, .77, .04, C.water), k.disc(.13, .62, .8, .039, C.sand, { s: [1.2, .7, 1] }), k.slab(.025, .2, .006, .63, .95, .043, C.woodDark, { rz: -.1 }), [-1, 1].map(s => [k.slab(.13, .035, .006, .64 + s * .055, 1.045, .046, C.leaf, { rz: -s * .5 }), k.slab(.1, .03, .006, .64 + s * .04, 1.07, .046, C.leaf, { rz: s * .4 })]),
    ];
  },
  parts: k => {
    const at = x => [x, 1.4, .06];
    return {
      a: { at: at(-.62), model: k.text('Å', 0, 0, 0, .07, '#fff') }, b: { at: at(0), model: k.text('Ä', 0, 0, 0, .07, '#fff') }, c: { at: at(.62), model: k.text('Ö', 0, 0, 0, .07, '#fff') },
      worm: { at: [.07, .92, .05], model: [k.bar([-.03, 0, 0], [.06, .03, .02], .022, k.C.leafLight), k.ball(.032, .075, .04, .025, k.C.leafLight, { seg: 7 }), k.ball(.009, .08, .05, .055, k.C.dark, { rough: 1 })] },
    };
  },
  move: (t, busy) => { const hop = i => ({ y: busy ? Math.max(0, Math.sin(t * 5 - i * 1.1)) * .07 : 0, rz: Math.sin(t * (busy ? 5 : 1.2) - i) * (busy ? .16 : .05) }); return { a: hop(0), b: hop(1), c: hop(2), worm: { x: (Math.sin(t * 1.3) - 1) * .035, rz: Math.sin(t * 2.6) * .2 } }; },
  use: { spots: [{ x: -.4, z: .5, rot: Math.PI, anim: 'sway' }, { x: .4, z: .5, rot: Math.PI, anim: 'raise' }], seconds: 5, icon: '🔤', say: ['О-о-о!', 'Э-э-э!', 'Там червяк!'] },
};
