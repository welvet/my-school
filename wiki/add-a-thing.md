# Add a thing in five minutes

One thing = one file in `src/things/`. Nothing else has to be changed.

1. `node tools/things.mjs new lamp floor` makes `src/things/lamp.js` (floor, wall or yard). Change it, or copy from a neighbour: `globe` (at a wall, turns), `poster` (wall), `dog` (parts that hang on each other), `balls` (played with in time).
2. `node tools/check-thing.mjs lamp` names every mistake.
3. `node tools/shot.mjs thing-page shots/lamp.png --js "show('lamp', { t: 2, zoom: 1.5 })"`: four sides, in use, its button. `t` freezes that second, both may be left out. `show('all')` puts all things side by side: does yours belong?

```js
export default {
  name: 'Лампа', cost: 30,          // Russian, at most 2 words
  place: 'floor', size: [1, 1],     // cells; on a wall: [1] = one wall piece
  back: true, solid: true,          // back: snaps to a wall. solid: nobody walks through it
  rooms: ['class'], max: 1, unlock: 'g3',   // may be left out. unlock: g2 to g9 or another key the check lists
  model: k => [k.cyl(.05, .05, 1, 0, .5, 0, k.C.metal), k.ball(.2, 0, 1.1, 0, k.C.flagYellow)],
  parts: k => ({ moth: { at: [0, 1.1, 0], model: [k.ball(.03, .3, 0, 0, k.C.dark, { rough: 1 })] } }),
  move: (t, busy) => ({ moth: { ry: t * (busy ? 6 : 2) } }),
  use: { spots: [{ x: 0, z: .7, rot: Math.PI, anim: 'jump' }], seconds: 5, icon: '💡', say: ['Светло!'] },
};
```

**Measures.** 1 = one cell; x right, y up, z towards us; the front looks to +z; 0, 0, 0 = middle of its cells on the ground. Child .85 tall, seat .26, table .5, wall 1.9. On a wall z 0 is the wall, z grows into the room, eye height 1.1. `back` things keep close to z -.45.
**Seen from 52° above:** what is under a roof, on a low shelf or below a cap is hidden. Tilt signs up (`rx: -.7`). Chunky, readable at the size of a thumb, one funny detail.
**Bricks.** `k.box(w,h,d, x,y,z, c)` bevelled, `k.slab` same without bevel (small things), `k.cyl(rTop,rBottom,h, x,y,z, c)`, `k.ball(r, x,y,z, c)`, `k.ring(r,thick, x,y,z, c)`, `k.disc(r, x,y,z, c)`, `k.bar([x,y,z],[x,y,z], thick, c)`, `k.prism(w,h,d, x,y,z, c)` roof, `k.text('ABC 12!', x,y,z, size, c)` A-Z ÅÄÖ, `k.at(x,y,z, turn, () => {...})`. x,y,z = middle of the brick. Last argument `{ rx, ry, rz, s, seg: 6, rough: 1 }`. `k.random(3)`: a dice that always falls the same. Under 2000 triangles.
**Colours.** `k.C.red blue teal orange green flagYellow wood woodLight woodDark metal dark white leaf leafLight rock water glass`, or '#d63a2e'. Strong and clean, no pastel.
**Moving.** At most 6 parts. Each turns round its own `at`, first rz, then rx, then ry. `on: 'dog'`: hangs on that part and goes with it, `at` counts from there. `s: 0` hides. Stay within .5 of the cells, or fly above 1.2.
**Children.** `rot` 0 looks at us; `Math.atan2(dx, dz)` looks towards dx, dz. A spot may be outside the cells; if something stands there it is not used. `seat: true`: there is a seat .26 above `y`; `sit` without it is on the ground. `every: 2, at: 1`: the high moment (hit, top of the jump) comes on second 1, 3, 5 of `move`'s `t`. With their own tool: dig (spade), eat (bread), tennis (racket), plane, paint, hammer. A wrong `anim` lists all. No flags as `icon`: Windows shows letters.
