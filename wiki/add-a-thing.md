# Add a thing in five minutes

One thing = one file in `src/things/`. Nothing else has to be changed.

1. `node tools/things.mjs new lamp floor` makes `src/things/lamp.js` (floor, wall or yard). Change it, or copy from a neighbour: `globe` (at a wall, turns), `poster` (wall), `dog` (parts that hang on each other), `balls` (played with in time).
2. `node tools/check-thing.mjs lamp` names every mistake.
3. `node tools/shot.mjs thing-page shots/lamp.png --js "show('lamp', { t: 2, zoom: 1.5 })"`: four sides, in use, its button. `t` freezes that second, both may be left out. `show('all')` puts all things side by side: does yours belong?

```js
import { face } from './lib/face.js';
export default {
  name: 'Лампа', cost: 30,          // Russian, at most 2 words
  place: 'floor', size: [1, 1],     // cells; on a wall: [1] = one wall piece
  back: true, solid: true,          // back: snaps to a wall. solid: nobody walks through it
  rooms: ['class'], max: 1, unlock: 'g3',   // may be left out. unlock: g2 to g9 or another key the check lists
  model: k => [k.cyl(.2, .28, .12, 0, .06, 0, k.C.red), k.bar([0, .1, 0], [0, 1, 0], .05, k.C.wood, { own: 1 }), k.pillow(.5, .4, .5, 0, 1.1, 0, k.C.flagYellow, { p: 2.6 }), face(k, 0, 1.12, .24, .36)],
  parts: k => ({ moth: { at: [0, 1.1, 0], model: [k.pillow(.12, .07, .09, .38, 0, 0, k.C.blue, { sx: 7, sy: 4 })] } }),
  move: (t, busy) => ({ moth: { ry: t * (busy ? 6 : 2) } }),
  use: { spots: [{ x: 0, z: .7, rot: Math.PI, anim: 'jump' }], seconds: 5, icon: '💡', say: ['Светло!'] },
};
```

**The style: a cartoon toy, not a drawing board.** The passport (wiki/style/passport.md) decides; in short:
- Fat. Nothing a child looks at is thinner than .04 (radius of a bar) or .05 (a board), a table top is .1, a frame .09 to .13. Only nets and strings may be thinner.
- Round corners you can see from above: `R` .1 to .17 on table tops, lids, signs and frames. A flat rug, page or stripe may be crisp (`r: 0`).
- Not a heap of balls: fat rectangles that swell a little (`pillow`). Big calm faces, then one small crisp detail. Feet stand apart (`leg`), with red shoes.
- Few big parts: 4 fat books, not 12 thin ones. Heads are half of an animal. One thing in it makes you smile.
- Everything that lives, and any toy, gets `face`: it looks up at the camera by itself.

**Measures.** 1 = one cell; x right, y up, z towards us; the front looks to +z; 0, 0, 0 = middle of its cells on the ground. Child .85 tall, seat .26, table .5, wall 1.9 (its cap begins at 1.73). On a wall z 0 is the face of the wall, z grows into the room, eye height 1.1. `back` things stay in front of z -.4, two cells deep: -.9. `through` things: z 0 = middle of the wall, .2 thick; the frame is .3 deep and covers the edge of `hole` (w, y0, y1, r = round corners) by .04.
**Seen from 52° above:** what is under a roof, on a low shelf or below a cap is hidden. Tilt signs up (`rx: -.7`), keep lids short in front, put the best detail on top. Readable at the size of a thumb.
**Soft bricks.** x,y,z = middle of the brick, c = colour, the last argument may be left out.
- `k.box(w,h,d, x,y,z, c, { r, R, top: [.9, .9] })` r = roundness of the edges, R = corners seen along the shortest side, top = narrower above. `k.pad(w,h,d, x,y,z, c, { R })` table top, lid. `k.leg(x0,z0, x1,h,z1, thick, c, k.C.red)` from the floor to the table.
- `k.pillow(w,h,d, x,y,z, c, { p: 2.4, sx: 9, sy: 6 })` body, head, bun, cushion: p 2 = egg, 3 = cushion, 5 = nearly a box; sx, sy = how fine.
- `k.cookie([[x,y,r], ...], depth, x,y,z, c, { r })` any flat shape drawn from the front, r = its corner: arch, star, ear.
- `k.bar([x,y,z],[x,y,z], thick, c, { own: 1, t2 })` own = exactly this thick, t2 = the far end. `k.cyl(rTop,rBottom,h, x,y,z, c)`, `k.ball(r, x,y,z, c)`, `k.ring(r,thick, x,y,z, c, { arc })`, `k.disc(r, x,y,z, c)`, `k.slab` small and crisp, `k.text('ABC 12!', x,y,z, size, c)` A-Z ÅÄÖ, `k.at(x,y,z, turn, () => {...})`.
- `import { face } from './lib/face.js'`: `face(k, x,y,z, width, { nose, mouth, cheeks, eyes, rx, ry })` on the front of the head; `false` leaves one out, a colour paints it. `./lib/soccer.js` is the football.
- For all: `{ rx, ry, rz, s }`. `k.random(3)`: a dice that always falls the same.

**Under 2000 triangles, never above 3000.** Heavy: text (90 a letter), ring, pad (about 200), a soft cyl (100 to 200). Cheaper: `n: 1, nR: 1` on small boxes, `r: 0` on what nobody sees, `sx: 7, sy: 4` on small pillows, `seg: 7` on small balls, `open: 1` on a cyl or bar whose ends are hidden. A model used for three parts counts three times.
**Colours.** Only names from the palette: `k.C.red blue teal orange green flagYellow cream wood woodLight woodDark brick metal dark white porcelain leaf leafLight rock water sky glass`. No '#d63a2e': the palette changes and yours would stay behind. One main colour, one friend, one small spark.
**Moving.** At most 6 parts. Each turns round its own `at`, first rz, then rx, then ry. `on: 'dog'`: hangs on that part and goes with it, `at` counts from there. `s: 0` hides. Stay within .5 of the cells, or fly above 1.2.
**Children.** `rot` 0 looks at us; `Math.atan2(dx, dz)` looks towards dx, dz. A spot may be outside the cells; if something stands there it is not used. `seat: true`: there is a seat .26 above `y`; `sit` without it is on the ground. `every: 2, at: 1`: the high moment (hit, top of the jump) comes on second 1, 3, 5 of `move`'s `t`. With their own tool: dig (spade), eat (bread), tennis (racket), plane, paint, hammer. A wrong `anim` lists all. No flags as `icon`: Windows shows letters.
**Breaking (optional).** `breaks: { how: 'tilt', y: 1.1, tool: 'hammer', text: 'Карта криво', broke: 'Карта криво' }`: the thing breaks now and then and the caretaker mends it. `how`: spray, tilt, wobble, tumble, stuck, squeak or note (drawn in src/world/broken.js, nothing to model). `y`: how high he works. `tool`: hammer or spanner. `text`, `broke`: at most 3 Russian words.
