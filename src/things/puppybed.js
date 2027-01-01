import { face } from './lib/face.js';
// A house for one puppy. He sleeps outside, because inside is where he keeps the slipper.
export default {
  name: 'Домик щенка', cost: 0,
  place: 'floor', size: [1, 1], solid: true, rooms: ['class', 'fklass'], max: 1,
  model: k => {
    const { C } = k, door = [[-.17, 0, .01], [.17, 0, .01], [.17, .3, .15], [-.17, .3, .15]];
    return [
      k.cookie([[-.38, 0, .03], [.38, 0, .03], [.38, .42, .03], [0, .74, .05], [-.38, .42, .03]], .46, 0, .04, -.22, C.blue, { r: .03, n: 1, nR: 1 }), k.cookie(door, .03, 0, .05, .02, C.dark, { r: 0, n: 1, nR: 4 }),
      [-1, 1].map(s => k.at(0, .83, -.2, s * Math.PI / 2, () => { k.box(.64, .1, .56, 0, 0, .25, C.red, { r: .04, R: .06, n: 1, nR: 2 }); }, .68)), k.bar([0, .85, -.5], [0, .85, .1], .055, C.white, { own: 1, seg: 7 }),
      // a bone over the door
      k.bar([-.08, .56, .03], [.08, .56, .03], .03, C.white, { own: 1, seg: 6 }), [-1, 1].map(s => [-1, 1].map(q => k.ball(.034, s * .1, .56 + q * .028, .035, C.white, { seg: 6 }))),
      // the bed in front, a bowl, a chewed slipper
      k.pad(.7, .1, .5, -.1, .05, .28, C.flagYellow, { R: .2, r: .04, n: 1, nR: 3 }), k.cyl(.12, .14, .08, .41, .05, .1, C.red, { seg: 11, r: .02 }), k.disc(.095, .41, .094, .1, C.woodDark, { rx: -1.5708, seg: 10 }), k.pillow(.15, .07, .26, .4, .04, .4, C.teal, { p: 2.5, sx: 8, sy: 4, ry: -.3 }), k.pillow(.14, .11, .13, .385, .07, .45, C.teal, { p: 2.3, sx: 7, sy: 4, ry: -.3 }),
    ];
  },
  parts: k => {
    const { C } = k, F = C.woodLight, D = C.woodDark, o = { p: 2.3, sx: 10, sy: 6 };
    return {
      pup: { at: [-.1, .1, .24], model: [k.pillow(.32, .26, .34, 0, .12, -.02, F, o), k.pillow(.18, .18, .1, 0, .13, .13, C.white, { ...o, sx: 7, sy: 4 }), k.pillow(.36, .31, .3, 0, .37, .05, F, { ...o, sx: 11, sy: 7 }), k.pillow(.17, .2, .07, .085, .41, .165, D, { p: 2, sx: 8, sy: 5, rx: -.3 }), k.pillow(.2, .14, .12, 0, .305, .185, C.white, { ...o, sx: 8, sy: 5 }), face(k, 0, .4, .195, .28, { nose: false, mouth: false, cheeks: false }), k.pillow(.075, .055, .06, 0, .345, .25, C.dark, { p: 2, sx: 7, sy: 4 }), k.pillow(.075, .09, .04, .01, .245, .225, C.red, { p: 2, sx: 7, sy: 4 }), [-1, 1].map(s => k.pillow(.12, .08, .2, s * .11, .03, .16, C.white, { ...o, sx: 7, sy: 4 }))] },
      earL: { on: 'pup', at: [-.15, .49, .03], model: [k.pillow(.13, .26, .1, -.05, -.1, 0, D, { p: 2.2, sx: 7, sy: 5, rz: -.3 })] }, earR: { on: 'pup', at: [.15, .49, .03], model: [k.pillow(.13, .26, .1, .05, -.1, 0, D, { p: 2.2, sx: 7, sy: 5, rz: .3 })] },
      tail: { on: 'pup', at: [-.1, .16, -.16], model: [k.bar([0, 0, 0], [-.12, .16, -.02], .045, D, { own: 1, t2: .03, seg: 6 })] },
    };
  },
  move: (t, busy) => { const h = busy ? Math.abs(Math.sin(t * 6)) : 0, r = Math.sin(t * (busy ? 6 : 1.1)); return { pup: { y: h * .16, rz: busy ? r * .08 : Math.sin(t * .7) * .06, ry: Math.sin(t * .9) * (busy ? .5 : .3) }, earL: { rz: -h * .9 - Math.max(0, r) * .12 }, earR: { rz: h * .9 + Math.max(0, -r) * .12 }, tail: { rz: Math.sin(t * (busy ? 22 : 7)) * .5 } }; },
  use: { spots: [{ x: .95, z: .25, rot: -1.57, anim: 'wash' }, { x: -.95, z: .25, rot: 1.57, anim: 'wash' }, { x: -.1, z: 1.0, rot: Math.PI, anim: 'cheer' }], seconds: 7, icon: '🐶', say: ['Дай лапу!', 'Чей это тапок?', 'Можно погладить?'] },
};
