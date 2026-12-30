# Contracts between the parts

Units: 1 = one cell. x right (east), z towards the camera (south), y up. Cell (x,z) spans x..x+1, z..z+1. The ground of floor f is y = f*FH, FH = 2.2. Rotation `rot` about y: 0 faces south (camera), PI faces north. Lot 44 x 30 cells; pavement z 30..32; road z 32..37; road things stand at the south edge.

## src/data.js, src/logic.js (owner: rules)
Exports as they are now: read the files. Keys of ROOMS, ITEMS, OUT, SUBJ, ACT, FOOD, WORKERS, PRICE are fixed, and so are function names and return shapes; names, prices and texts may change. `s` is a live binding; `version` grows on every building change. Pure: no DOM, no three. Everything may be called from anywhere, but only the interface calls functions that build, hire or spend. *Plan() functions say if something is allowed and why not, without doing it.

## src/sim.js (owner: sim). Pure: no DOM, no three.
`createSim({ rnd = Math.random })` returns
- `agents`: [{ id, kind:'kid'|'teacher'|'worker', ref, cls, look, size, x, y, z, f, inside, rot, anim, phase, bag, tray, hidden, mood:0..100 }]
- `clock`: { on, min (450 = 7:30), slot (-1 before, 0..5, 6 after), speed (0,1,2,4) }
- `vehicles`: [{ id, kind:'bus'|'truck'|'car', color, x, z, rot, hidden }]
- `moving`: { [outId]: { a, seats:[...angles], ball:{x,y,z} } } for swing, carousel, stadium
- `step(dt)`, `startDay()`, `sync()` (after load, hire, fire, new game), `hop(agentId)` (the child clicked somebody: they jump or wave)
- `on(name, fn)`: 'bell' {slot} · 'fx' {icon,x,y,z,f} · 'litter' (s.litter changed: [{id,kind:'paper'|'peel'|'can',x,z,f}]) · 'dayEnd' (value of logic.endDay()) 
- `pickLitter(id)`, `thought(agentId)` → { icon, text } (at most 4 words)
Staff are present in the evening as well. Children come and go with the day.

`src/spots.js` (owner: sim): positions relative to the centre of a thing's footprint; art builds models to fit:
desk/bench/chair/tdesk seat at z +0.24, seat height 0.26, sitter faces north (tdesk sitter faces south, seat at z -0.24). table (2x2): seats at x ±0.45, z ±0.72, facing the middle. sofa seats x ±0.45 facing south. toilet, sink, stove, counter, fridge, piano: user stands (piano: sits, z +0.45) at z +0.6 facing north. board: teacher at x ±0.5, z +0.6. swing: seats x ±0.7, pivot height 1.7, rope 1.35, swings along z. carousel: 6 places, radius 0.95, deck height 0.2. slide (4x2): ladder at x -1.5, platform top (-1.0, 1.3), slides down to (1.6, 0.15), z -0.2. sandbox: sitters at (±0.7, ±0.7). seat (2x1): x ±0.45 facing south.

Animation names: idle walk run sit write raise nap jump sway cheer teach point hammer swing slide eat wave sweep cook wash kick dig paint play_piano plane

## src/art/ (owner: art). three only, no DOM except canvas.
- `models.js`: `model(key)` → shared BufferGeometry with vertex colours, origin at the centre of the footprint on the ground, front faces south. Keys: all ITEMS and OUT except path, plus bus truck car train litter:paper litter:peel litter:can door entrance and scenery (house1..3 birch pine rock flag lamp). `parts(key)` → [{ name, geometry, x, y, z }] for the moving pieces: swing (seat0, seat1; pivot at top), carousel (top), stadium (ball), else []. `MAT` the shared material.
- `people.js`: `new People(scene, max)` with `update(agents, time, isVisible)`; all instanced; draws every animation name above. `height(agent)`.
- `thumbs.js`: `await makeThumbs(size)` then `thumb(key)` → data URL. Keys: item and out keys, room:<type>, tool:floor, tool:wall, tool:door, tool:erase, and path.
- `face.js`: `face(look, mood)` → inline SVG string, same person as the 3D one.
- `palette.js`: colours, room floors included.

## src/world.js (owner: world). three only.
`createWorld(canvas)` returns
- `view` (0..4 or 'out'), `setView(v)`: 'out' shows the whole building with roof
- `render(dt, sim)` draws one frame, reads logic.s itself, rebuilds only when logic.version changed; new pieces pop in one after another
- `ground(px, py)` → { x, z, wx, wz, f }: cell and exact point under the mouse on the viewed floor
- `hit(px, py)` → { kind:'agent'|'litter'|'room'|'out'|'item'|null, id, room }
- `ghost(null | { tool:'floor'|'wall'|'door'|'room'|'item'|'out'|'erase', key, plan, f })`: shows a *Plan() result, green or red
- `pan(dx, dz)`, `zoom(factor, px, py)`, `focus(x, z)`, `toScreen(x,y,z)` → {px,py}, `fx(icon,x,y,z,f)`, `resize()`, `stats()`

## src/main.js, src/ui/ (owner: interface)
Everything else: panels, input, sound, saving, loop. For tests it sets `window.school = { L, sim, world }`.
