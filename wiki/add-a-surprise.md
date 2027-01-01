# Add a surprise

One surprise is one file in `src/surprises/`. Copy `mole.js` (small) or `whale.js` (large), then run `node tools/surprises.mjs`; nothing else needs to know about it. Surprises are for joy: nothing to win, nothing to look after.

```js
export default {
  name: 'Крот', large: false, often: 1.5,       // often: 1 is normal
  needs: ['green'], size: .4, mid: .2,         // size: half its width, for the click; mid: height of its middle
  many: { drop: 16 },                           // how many of a model at once, when more than one
  models: k => ({ mole: { body: { model: [k.pillow(...)] }, head: { on: 'body', at: [0, .5, .2], model: [...] } } }),
  plan(y) { const a = y.spot(.6); return a && { x: a[0], z: a[1] }; }, // null: no place now, another one comes
  move(t, p, h) { return t > 12 ? null : { x: p.x, z: p.z, ry: 0, parts: { head: { ry: Math.sin(t) } } }; },
  sound: [[600, 0, .1, .08, 'sine', 900]],      // click: [frequency, at, length, loudness, wave, to frequency]
};
```

- `move(t, p, h)`: t seconds since it came, p the plan, h seconds since the click (99: none). Gives one body or a list; null: gone. A body: `m` (model, else the first), `x z y ry rx rz s`, `parts`, `fly: true` (y is absolute), `over` (may cross things), `quiet` (cannot be clicked), `dark: [w, d]` (soft shade). Faces look along +z, the camera stands at +z and looks down at 52 degrees.
- `needs`: tree, road, street (in sight, or children outside to run there), quiet (no buses), kids, fence, wide (camera far enough), noschool; the season: autumn, winter, spring, green (spring and summer), warm (no snow). A surprise without a season comes all year, so nothing in it may look wrong in the snow. `folk` may also give `hold`, `slope`; `y.way(a, b, .95)` is a way for somebody large.
- The yard `y`: `spot(r)` free place, `edge(side)` where one walks in, `way(a, b)` over free grass, `lane(r)` straight through for somebody big, `sky(r)` height and depth for a flyer, `trees() kids() see rnd() pick() between()`.
- If wanted: `folk(t, p, h)` people as the game draws them; `cues(p)` = `[[second, notes]]`; `look(p)` = `[[second, for how long]]` people stop and point; `treat(t, p)` = `{ x, z, seconds, max }` children in the break run there; `road(t, p)` = `[[x, z, w, d]]` where cars must wait.

Rules: colours from `k.C` and `k.SHIRT` only; at most 3000 triangles for a small one, 8000 for a large one; small ones cast no real shadow; no brands, no known characters. The director (`src/surprises/lib/director.js`) decides when: a small one about every minute, a large one about once a game day, two at most, never two large.

Look at it: `node tools/shot.mjs surprise-page shots/surprises/mole.png --size 2000x1000 --js "strip('mole', { d: 18, poke: 6 })"`. Test: `node --test test/surprises.test.js`.
