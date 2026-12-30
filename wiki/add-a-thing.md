# Add a thing in five minutes

One thing = one file in `src/things/`. Nothing else has to be changed.

1. `node tools/things.mjs new lamp floor` makes `src/things/lamp.js` (floor, wall or yard).
2. Change it. Copy from a neighbour: `globe` (stands at a wall, turns), `poster` (flat, on a wall), `birdbath` (yard, animated), `balls` (children play with it).
3. `node tools/check-thing.mjs lamp` names every mistake.
4. `node tools/shot.mjs thing-page shots/lamp.png --js "show('lamp')"` shows four sides, the thing in use and its button. Look at it, then mend it.

```js
export default {
  name: 'Лампа', cost: 30,          // short Russian word
  place: 'floor', size: [1, 1],     // cells; on a wall: [1] = one wall piece
  back: true, solid: true,          // back: snaps to a wall. solid: nobody walks through it
  rooms: ['class'], max: 1, unlock: 'g3',   // all three may be left out
  model: k => [k.cyl(.05, .05, 1, 0, .5, 0, k.C.metal), k.ball(.2, 0, 1.1, 0, k.C.flagYellow)],
  parts: k => ({ moth: { at: [0, 1.1, 0], model: [k.ball(.03, .3, 0, 0, k.C.dark, { rough: 1 })] } }),
  move: (t, busy) => ({ moth: { ry: t * (busy ? 6 : 2) } }),
  use: { spots: [{ x: 0, z: .7, rot: Math.PI, anim: 'jump' }], seconds: 5, icon: '💡', say: ['Светло!'] },
};
```

**Measures.** 1 = one cell. x right, y up, z towards us; the front looks to +z. Middle of its cells on the ground = 0, 0, 0. A child is .85 tall, a seat .26, a table .5, a wall 1.9. On a wall z 0 is the wall, z grows into the room, eye height is about 1.1. Whatever has `back` keeps close to z -.45.
**Bricks.** `k.box(w,h,d, x,y,z, colour)` bevelled, `k.slab` same without bevel (small things), `k.cyl(rTop,rBottom,h, x,y,z, c)`, `k.ball(r, x,y,z, c)`, `k.ring(r,thick, x,y,z, c)`, `k.disc(r, x,y,z, c)` flat, looks at us, `k.bar([x,y,z],[x,y,z], thick, c)`, `k.prism(w,h,d, x,y,z, c)` roof, `k.text('ABC', x,y,z, size, c)` Swedish capitals, `k.at(x,y,z, turn, () => {...})`. x,y,z is the middle of the brick. Last argument may be `{ rx, ry, rz, s, seg: 6, rough: 1 }`. `k.random(3)` gives a dice that always falls the same.
**Colours.** `k.C.red blue teal orange green flagYellow wood woodLight woodDark metal dark white leaf leafLight rock water glass`, or '#d63a2e'. Strong and clean, no pastel.
**Moving.** Each part turns round its own `at`. `move` gets seconds and whether somebody uses it, returns x y z rx ry rz s for the parts by name.
**Children.** `rot` 0 looks at us, `Math.PI` away from us. `seat: true` on a spot: there is a seat .26 above `y`. For kicks in time with `move`: `every: 2, at: 1` means every 2 seconds, on second 1 (see `balls`). A wrong `anim` makes the check print all movements.
**Good things** are chunky, readable from above at the size of a thumb, and have one funny detail.
