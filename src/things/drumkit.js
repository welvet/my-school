import { face } from './lib/face.js';
// The big drum sings bass. Nobody in the next room can read now.
export default {
  name: 'Барабаны', cost: 0,
  place: 'floor', size: [1, 1], solid: true, rooms: ['class', 'fklass'], max: 1,
  model: k => {
    const { C } = k;
    return [
      k.pad(1.1, .05, 1.06, 0, .025, 0, C.blue, { R: .34, r: .015, n: 1, nR: 4 }), k.pad(.94, .02, .9, 0, .055, 0, C.teal, { R: .28, r: 0, n: 1, nR: 3 }),
      // a stool behind, stands for the cymbals
      [-1, 1].map(s => [k.bar([s * .42, .06, -.24], [s * .42, .95, -.26], .032, C.metalDark, { own: 1, seg: 6, open: 1 }), [0, 1, 2].map(i => { const a = i * 2.0944 + .5; return k.bar([s * .42, .2, -.24], [s * .42 + Math.sin(a) * .1, .07, -.24 + Math.cos(a) * .1], .025, C.metalDark, { own: 1, seg: 5 }); })]), k.bar([0, .5, -.05], [0, .78, -.1], .04, C.metalDark, { own: 1, seg: 6, open: 1 }),
    ];
  },
  parts: k => {
    const { C } = k, drum = (r, h, c, x, z, a) => [k.cyl(r, r * .96, h, 0, 0, 0, c, { seg: 14, open: 1 }), k.ring(r, .028, 0, h / 2, 0, C.white, { rx: 1.5708, seg: 6, n: 14 }), k.disc(r, 0, h / 2, 0, C.cream, { rx: -1.5708, seg: 14 })], plate = [k.lathe([[.2, -.012], [.21, 0], [.06, .03], [0, .06]], 0, 0, 0, C.flagYellow, { seg: 14 }), k.ball(.03, 0, .065, 0, C.red, { seg: 6 }), k.disc(.2, 0, -.012, 0, C.flagYellow, { rx: 1.5708, seg: 14 })];
    return {
      bass: { at: [0, .37, .16], model: [k.cyl(.32, .32, .36, 0, 0, 0, C.red, { rx: 1.5708, seg: 18, r: .03 }), k.ring(.31, .035, 0, 0, .17, C.flagYellow, { seg: 6, n: 20 }), k.disc(.29, 0, 0, .187, C.cream, { seg: 20 }), face(k, 0, .06, .19, .44, { nose: false, mouth: false, rx: -.1 }), k.pillow(.16, .12, .04, 0, -.09, .195, C.dark, { p: 2.2, sx: 9, sy: 5 }), k.pillow(.09, .05, .03, 0, -.115, .21, C.red, { p: 2, sx: 7, sy: 3 })] },
      t1: { at: [-.18, .82, .02], model: k.at(0, 0, 0, 0, () => drum(.155, .17, C.flagYellow), .3) }, t2: { at: [.18, .82, .02], model: k.at(0, 0, 0, 0, () => drum(.155, .17, C.green), .3) },
      c1: { at: [-.38, .98, -.24], model: plate }, c2: { at: [.38, 1.06, -.24], model: plate },
      sticks: { at: [0, 1.06, .02], model: [-1, 1].map(s => [k.bar([s * .07, 0, -.12], [s * .19, .06, .12], .022, C.wood, { own: 1, seg: 6 }), k.ball(.035, s * .19, .065, .13, C.red, { seg: 6 })]) },
    };
  },
  // busy: one two three bang. alone the sticks hum a little by themselves
  move: (t, busy) => { const b = t * 2 % 4, hit = (at, w = .35) => { const d = (b - at + 4) % 4; return d < w ? Math.sin(d / w * Math.PI) : 0; }, k = busy ? 1 : .22; return { bass: { s: 1 + (hit(0) + hit(2)) * .07 * k, y: hit(0) * .02 * k }, t1: { y: -hit(1) * .05 * k }, t2: { y: -hit(1.5) * .05 * k }, c1: { rz: (hit(3, .9) * Math.sin(t * 25) * .3) * k, rx: .15 }, c2: { rz: (hit(0, .9) * Math.sin(t * 25) * .3) * k, rx: .15 }, sticks: { y: .1 - (hit(1) + hit(1.5) + hit(3)) * .14 * k, rx: (hit(1) + hit(1.5)) * .5 * k, rz: (hit(1) - hit(1.5)) * .3 * k } }; },
  use: { spots: [{ x: .95, z: -.1, rot: -1.57, anim: 'clap' }, { x: -.95, z: -.1, rot: 1.57, anim: 'sway' }, { x: 0, z: 1, rot: Math.PI, anim: 'jump' }], seconds: 8, icon: '🥁', say: ['Бум-бум-тыщ!', 'Громче!', 'Мои уши!'] },
};
