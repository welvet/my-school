// Chalk squares. A frog lives here and is better at it than anybody.
const BOX = [[0, 1.62, '1'], [0, 1.08, '2'], [0, .54, '3'], [-.24, 0, '4'], [.24, 0, '5'], [0, -.54, '6'], [-.24, -1.08, '7'], [.24, -1.08, '8'], [0, -1.62, '9']];
export default {
  name: 'Классики', cost: 15,
  place: 'yard', size: [1, 4],
  model: k => {
    const { C } = k, col = [C.red, C.blue, C.flagYellow, C.green, C.orange, C.teal, C.flagYellow, C.red, C.blue];
    return [k.box(1, .035, 3.96, 0, .015, 0, C.pavement, { r: .012, R: .16, n: 1, nR: 2 }), BOX.map(([x, z, n], i) => [k.box(.46, .035, .5, x, .035, z, col[i], { r: .012, R: .12, n: 1, nR: 2 }), k.text(n, x, .056, z, .06, C.white, { rx: -Math.PI / 2 })]), [[-.38, 1.8, C.red, .4], [-.33, 1.6, C.flagYellow, 1.2], [.38, 1.72, C.blue, 2]].map(([x, z, c, r]) => k.box(.065, .065, .17, x, .06, z, c, { ry: r, r: 0 }))];
  },
  parts: k => {
    const { C } = k, G = C.leafLight, o = { p: 2.3, sx: 10, sy: 6 };
    return { frog: { at: [0, .05, 0], model: [k.pillow(.33, .2, .32, 0, .1, -.02, G, o), k.pillow(.24, .12, .12, 0, .07, .11, C.cream, { ...o, sx: 8, sy: 5 }), [-1, 1].map(s => [k.pillow(.14, .15, .14, s * .085, .22, .05, G, { p: 2.2, sx: 8, sy: 5 }), k.pillow(.1, .11, .06, s * .087, .235, .1, C.white, { p: 2.1, sx: 8, sy: 5, rx: -.4 }), k.pillow(.05, .06, .03, s * .083, .245, .128, C.dark, { p: 2, sx: 7, sy: 4, rx: -.4 }), k.pillow(.13, .14, .22, s * .16, .07, -.07, C.leaf, { p: 2.3, sx: 7, sy: 5 }), k.pillow(.11, .045, .14, s * .13, .02, .13, C.leaf, { p: 2.3, sx: 6, sy: 4 })]), k.ring(.075, .014, 0, .135, .138, C.dark, { arc: Math.PI, rz: Math.PI, n: 8, seg: 6, rx: -.35, s: [1, .55, 1] })] } };
  },
  // seven rows up, seven rows back; when children jump it sits on the edge and watches
  move: (t, busy) => { if (busy) return { frog: { x: .4, z: -.54, ry: -Math.PI / 2, y: Math.max(0, Math.sin(t * 6)) * .06 } }; const u = t * .9 % 14, n = Math.floor(u), f = Math.max(0, (u - n - .5) * 2), row = i => (i < 7 ? 3 - i : i - 10) * .54; return { frog: { z: row(n) + (row((n + 1) % 14) - row(n)) * f, y: Math.sin(f * Math.PI) * .25, ry: n < 6 || n === 13 ? Math.PI : 0 } }; },
  use: { spots: [{ x: 0, z: 1.08, rot: Math.PI, anim: 'jump' }, { x: 0, z: -.4, rot: Math.PI, anim: 'jump' }], seconds: 7, icon: '🐸', say: ['Раз, два!', 'Не на черту!'] },
};
