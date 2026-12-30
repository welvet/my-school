import { face } from './lib/face.js';
// The three letters only Swedes are proud of: Å for åska (thunder), Ä for äpple (with a guest), Ö for ö (an island).
export default {
  name: 'Буквы', cost: 20,
  place: 'wall', size: [2],
  model: k => {
    const { C } = k, o = { p: 2.3, sx: 8, sy: 5 };
    return [
      [[-.63, C.blue], [0, C.green], [.63, C.orange]].map(([x, c]) => [k.box(.6, 1.04, .08, x, 1.17, .04, c, { R: .14, n: 1 }), k.box(.48, .42, .03, x, .92, .085, C.white, { r: .012, R: .1, n: 1, nR: 2 })]),
      // thunder
      [[-.1, -.02, .17], [0, .03, .22], [.1, -.01, .18]].map(([x, y, w]) => k.pillow(w, w * .85, .09, -.63 + x, 1.02 + y, .12, C.metalDark, o)), k.cookie([[.02, .15], [.1, .15], [.055, .02], [.12, .02], [-.07, -.16], [-.02, -.04], [-.09, -.04]], .06, -.62, .88, .15, C.flagYellow, { r: .012, R: .008, n: 1, nR: 1 }),
      // apple
      [-1, 1].map(s => k.pillow(.2, .26, .14, s * .055, .9, .12, C.red, o)), k.bar([0, 1, .13], [.02, 1.08, .14], .018, C.woodDark, { own: 1, seg: 6 }), k.pillow(.13, .07, .05, .08, 1.06, .14, C.leaf, { ...o, rz: .4 }),
      // island
      k.box(.44, .1, .05, .63, .77, .105, C.water, { r: .02, R: .04, n: 1 }), k.pillow(.32, .15, .12, .63, .82, .12, C.sand, o), k.bar([.62, .85, .14], [.66, 1, .14], .026, C.woodDark, { own: 1, seg: 7 }), [-1, 1].map(s => [k.pillow(.17, .06, .06, .66 + s * .07, 1.0, .15, C.leaf, { ...o, rz: -s * .5 }), k.pillow(.13, .06, .06, .66 + s * .045, 1.055, .15, C.leafLight, { ...o, rz: s * .5 })]),
    ];
  },
  parts: k => {
    const { C } = k, t = .042, w = C.white, b = (p, q) => k.bar([...p, 0], [...q, 0], t, w, { own: 1, seg: 7 }), A = y => [b([-.14, -.17], [0, y]), b([.14, -.17], [0, y]), b([-.08, -.06], [.08, -.06])], dots = y => [-1, 1].map(s => k.ball(.05, s * .09, y, 0, w, { seg: 7 }));
    return {
      a: { at: [-.63, 1.41, .11], model: [A(.09), k.ring(.05, .025, 0, .19, 0, w, { n: 9 })] }, b: { at: [0, 1.41, .11], model: [A(.12), dots(.2)] }, c: { at: [.63, 1.41, .11], model: [k.ring(.12, t, 0, -.05, 0, w, { n: 16, seg: 6, s: [1, 1.1, 1] }), dots(.2)] },
      worm: { at: [.1, .9, .19], model: [k.bar([-.05, -.02, 0], [.05, .03, .02], .036, C.leafLight, { own: 1, seg: 6 }), k.ball(.055, .08, .05, .03, C.leafLight, { seg: 8 }), face(k, .08, .06, .078, .11, { nose: false, rx: -.2 })] },
    };
  },
  move: (t, busy) => { const hop = i => ({ y: busy ? Math.max(0, Math.sin(t * 5 - i * 1.1)) * .07 : 0, rz: Math.sin(t * (busy ? 5 : 1.2) - i) * (busy ? .16 : .05) }); return { a: hop(0), b: hop(1), c: hop(2), worm: { x: (Math.sin(t * 1.3) - 1) * .035, rz: Math.sin(t * 2.6) * .2 } }; },
  use: { spots: [{ x: -.4, z: .5, rot: Math.PI, anim: 'sway' }, { x: .4, z: .5, rot: Math.PI, anim: 'raise' }], seconds: 5, icon: '🔤', say: ['О-о-о!', 'Э-э-э!', 'Там червяк!'] },
};
