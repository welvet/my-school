// Chalk squares. A frog lives here and is better at it than anybody.
const BOX = [[0, 1.62, '1'], [0, 1.08, '2'], [0, .54, '3'], [-.24, 0, '4'], [.24, 0, '5'], [0, -.54, '6'], [-.24, -1.08, '7'], [.24, -1.08, '8'], [0, -1.62, '9']];
export default {
  name: 'Классики', cost: 15,
  place: 'yard', size: [1, 4],
  model: k => {
    const { C } = k, col = [C.red, C.blue, C.flagYellow, C.green, C.orange, C.teal, C.flagYellow, C.red, C.blue];
    return [k.box(1, .03, 3.96, 0, .015, 0, C.asphalt, { r: .01 }), BOX.map(([x, z, n], i) => [k.slab(.47, .01, .51, x, .034, z, '#ffffff'), k.slab(.41, .01, .45, x, .038, z, col[i]), k.text(n, x, .046, z, .055, '#ffffff', { rx: -Math.PI / 2 })]), [[-.4, 1.8, C.red, .4], [-.36, 1.7, C.flagYellow, 1.2], [.4, 1.75, C.blue, 2]].map(([x, z, c, r]) => k.slab(.035, .035, .13, x, .05, z, c, { ry: r }))];
  },
  parts: k => {
    const { C } = k, G = C.leafLight;
    return { frog: { at: [0, .04, 0], model: [k.ball(.1, 0, .08, 0, G, { seg: 9, s: [1, .75, 1.15] }), k.ball(.075, 0, .065, .06, '#f1f0c0', { seg: 7, s: [1, .7, 1] }), [-1, 1].map(s => [k.ball(.04, s * .055, .16, .05, G, { seg: 7 }), k.ball(.024, s * .058, .172, .078, '#fff', { seg: 6 }), k.ball(.012, s * .06, .178, .098, C.dark, { rough: 1 }), k.ball(.05, s * .1, .045, -.05, G, { seg: 6, s: [.7, .8, 1.3] }), k.slab(.05, .015, .07, s * .09, .01, .09, G)]), k.slab(.09, .01, .01, 0, .088, .132, C.dark)] } };
  },
  // seven rows up, seven rows back; when children jump it sits on the edge and watches
  move: (t, busy) => { if (busy) return { frog: { x: .4, z: -.54, ry: -Math.PI / 2, y: Math.max(0, Math.sin(t * 6)) * .06 } }; const u = t * .9 % 14, n = Math.floor(u), f = Math.max(0, (u - n - .5) * 2), row = i => (i < 7 ? 3 - i : i - 10) * .54; return { frog: { z: row(n) + (row((n + 1) % 14) - row(n)) * f, y: Math.sin(f * Math.PI) * .25, ry: n < 6 || n === 13 ? Math.PI : 0 } }; },
  use: { spots: [{ x: 0, z: 1.08, rot: Math.PI, anim: 'jump' }, { x: 0, z: -.4, rot: Math.PI, anim: 'jump' }], seconds: 7, icon: '🐸', say: ['Раз, два!', 'Не на черту!'] },
};
