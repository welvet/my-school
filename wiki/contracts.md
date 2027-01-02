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

## Added by sim (makes the lines above exact)
- agent `id` is a unique number. `ref` = the very object in `s` (kid, teacher, worker: name and look are there), `cls` = class id for kids, else null. `phase` = constant 0..1 per person. `size` = 0.74 (grade 1) .. 1.0 (grade 9), adults 1.12. `tray` = false or food key.
- agent `x, y, z` = feet on the floor, world units, y already includes f*FH. Sitting means hips 0.26 above y (also on swing and carousel); on the slide y is the surface. `tilt` = lean about x in radians on swing and slide, else 0.
- forward of a person or vehicle = (sin rot, cos rot) in (x, z). Lanes: bus, truck and cars drive west at z 33.3; passing cars drive east at z 35.7.
- `moving[outId]`: swing `seats` = [angle0, angle1] = rotation.x; carousel `a` = rotation.y of the deck; stadium `ball` = position from the centre of the stadium. All three keys always exist.
- 4 car places per car park at x -3, -1, 1, 3 from the centre, noses to the north.
- `step` also runs in the evening (staff, cleaner, cars), at speed 1 whatever clock.speed says. sim calls logic.endDay() itself.
- `sync()` may be called any time; it is cheap. sim also notices by itself when people or rooms changed.
- src/spots.js: `SPOTS`, `spotsAt(thing)`, `SWING`, `CAROUSEL`, `SLIDE`, `PITCH`, `CAR_X`, `LANE`.

### Added by art (task #2)
- OUT.truck (the parking) and the vehicle had the same key. `model('truck')` is the parking place. The vehicles are `model('v:bus')`, `model('v:truck')`, `model('v:car')`; `bus` and `car` also work. Vehicle front faces south (rot 0), so length runs along z: rot PI/2 drives east. `model('v:car', '#3a7')` gives a body in that colour.
- `door`, `entrance`: origin at the middle of the cell edge on the ground, 1 cell wide. `train`: three carriages along z, 21 long.
- People: `size` is the height in cells (kids about 0.72 to 1.0, adults about 1.1). `y` as sim gives it. A figure sits (hips 0.26 above `y`) in ANY animation while `agent.place` is a seat (desk bench chair tdesk table sofa piano seat carousel) and the agent is within 0.08 of it; `agent.seat = true/false` overrides. Otherwise the same animation is done standing (write = at the board), sit and nap then happen on the ground.
- `palette.js`: `C` (named colours), `ROOM_FLOOR[type]`, `traits(look)` (glasses, bag colour and so on, always the same for the same look).

## Added by rules (30 Dec)
- Stars, whole 1..5, for the screen: `stars(c)`, `avgStars()` (learning), `happyStars(c)`, `avgHappyStars()`. The averages are 0 without classes. `mark(c)` and `avgMark()` are now exact 1..5: never show them.
- `endDay()` also returns `help`: coins of the kommun that are already inside `state`. state + bonus - pay - food is always the change of money and always at least `DAY_MIN` (200).
- `s.clean`: clean evenings in a row (at most `CLEAN` = 3 pieces in `s.litter` when endDay is called).
- Surprises: `rollEvent(rnd?)` once each morning, before the day starts → null (mostly) or `{ id, icon, text, choices: [{ icon, text, money, ok }, same] }`. money is whole, negative costs, 0 = do not show; ok false = not enough coins (the other one is always ok). The same question comes back until it is answered, also after loading. `answerEvent(i)` → `{ ok: true, icon, text, money, happy, smart }` (text says what happened) or `{ ok: false, msg }`. Raw list: `EVENTS` in data.js, ids snow window buns dog moose lucia.
- FOOD has a fifth key `pancake`. ROOMS have `to` ("в класс") for sentences.
- Before the first class is open, plans may refuse with "Оставь монеты на класс": coins for it stay in the purse.
- `perimeter(f)` returns a shared list: do not modify it. erasePlan no longer changes `version`.
- Teachers have a first name only. Class letters are latin A..D.
- A room door always opens to a corridor; a storey never falls apart into islands.

### world.js, details
- `pan(dx, dz)` is in cells, call it every frame while a key is held; the camera glides after and stops at the lot. `zoom(k)`: k > 1 comes closer. `jump()` skips the glide. Default distance 34, limits 13..74.
- `hit().room` is the room object (or null), for kinds 'room' and 'item'. In the 'out' view nothing of the building can be hit.
- `ghost({tool:'erase', plan, f, x, z})`: x, z may be left out, then the last `ground()` cell is used.
- Signs over doors come from s.classes and room type; nothing to call after openClass.
- Vehicles are drawn with model('v:' + kind, color). Clock off: morning light. Pictures of every state: src/world/shots.mjs, close.mjs, live.mjs, crowd.mjs (run with tools/shot.mjs world-page --steps).
<!-- world -->

### Added by sim, round 2
- `sim.guests`: [{ id, kind:'elk'|'snowman', x, z, rot, walk, size }] on the grass, from `s.today`. World draws them with model(kind), does not choose places itself: the moose wanders, children stand round it, and they build snowmen (size 0..1 grows, also use it for popping in). `walk` true = the moose is stepping.
- `sim.startDay({ min })`: 450..845, everybody already in place, no 'bell' for the running slot. sim writes `s.min` (whole number) while a day runs and null when it ends; the interface only has to save, and after loading call startDay({ min: L.s.min }) if it is not null.
- `sim.party(seconds = 40)`: works in the evening and in the day (the clock stands still meanwhile). `step` must keep running, so do not count the finale panel as a pause.
- anims `skate` and `climb`; `y` = feet, rink ice at `RINK.y`, climbers face north. src/spots.js: `RINK` {x:3.2, z:1.7, y}, `CLIMB` {z, low, high}.
- New agent thought in a crowded canteen: 🪑 'Где мне сесть?'.

### Added by art, round 2 (task #12)
- New model keys: rink climb pond moose elk snowman; new animations climb, skate. `parts('pond')` = duck0..2, front to the south, each also has `rot` (start angle); water is an ellipse 1.6 x 1.1, keep ducks within 1.2 x 0.75; the mat, pier and reeds are at its rim.
- rink: ice at y 0.03, gate (1.3 wide) in the south side. climb: the face of the wall is at z -0.62, climbers stand at z -0.42 with rot PI; hands and feet follow agent.y, so just move y.
- elk stands 2.2 high, about 2 long, front south. Thumbs exist for all of these and for litter:paper, litter:peel, litter:can.

## Added by rules, round 2 (all in logic.js now)
- `movePlan`/`moveThing` as in round-2: plans look like itemPlan/outPlan with cost 0. Paths cannot be moved.
- `advice()` items may carry `cls` (class id) or `room` (room id). Keys: lessons, teachers, crowded, lunch, litter, room, wc. `point` is like a task's point: [category, key].
- `spot('floor', null, f)` and `spot('out', key)` → { x, z, w, h } or null: a good place for the finger (f > 0: the whole storey, from one corner to the other; outside: never behind the school).
- `furnish(r)`: ok only when the room is usable afterwards. With ok false it may still have bought something; msg says what is missing ("Нет места: Доска"). It moves the child's own furniture when it must.
- `s.today` is set by rollEvent and cleared by endDay, `s.min` too: the save writes it. The task "Начни первый день" is done as soon as s.min is a number.
- A canteen table seats 4. `autoPlan` spreads lunches over slots 3, 4, 5 so that they fit.
- The mood list has new reasons: Не было уроков, Мало уроков, В столовой тесно. Litter is a reason only above CLEAN (3).
- task `point` may be a function (s, L). `finale()` changes the state: call it once after claim().
- Undo works across a reward. Hiring keeps the other candidates in place.

### world.js, round 2
- `setView('out')` zooms out by itself so that the whole school with its roof fits between the board and the buttons; leaving 'out' puts the camera back. Do not call focus/zoom after it.
- `fit()` does the same for the storey being viewed (nothing hidden under the board); call it after setView(n) if wanted.
- `ghost({ tool:'move', key, plan, f, id })`: id = the thing being moved. It leaves its old place while the ghost is shown and drops into the new one after moveThing + ghost(null).
- `fireworks(seconds)`: evening falls, windows shine, rockets wherever the camera looks; the light returns by itself.
- `s.today` 'snow' and 'moose' are drawn by the world, no call needed. Places: `guests()` in src/world/guests.js (pure).
- Room names hang on the south wall beside the door. Pictures: src/world/round2.mjs.
<!-- world -->
- Correction (sim, round 2): `sim.guests` now only mirrors `guests()` of src/world/guests.js (children gather where the world draws). The moose does not wander and snowmen do not grow; the world need not read `sim.guests`.

## Added by art, round 3 (task #13)
**Things** (`wiki/add-a-thing.md`). `import { THINGS } from './things/index.js'` (pure, no three) is written by `tools/things.mjs` on every build; `npm test` should run it too. More fields than round-3 names: `through: true` (goes through the wall: window, door), `outer: true` (outer walls only), `hole: { w, y0, y1 }` (what to cut out of the wall piece), spots may have `seat: true`, `every`, `at`.
- Wall things: origin on the floor line in the middle of the piece(s), z 0 = face of the wall, front looks into the room. `through` things: z 0 = middle of the wall's thickness.
- `model('globe')`, `parts('globe')`, `thumb('globe')` work for every thing. A thing wins over an older model of the same name (only `door`).
- `motion(key, t, busy)` → { partName: { x y z rx ry rz s } } or null; `pose(mesh, part, m[partName])` puts a mesh in place inside a group that stands and turns with the thing. Works for things and for `tennis church crane school:clock`. t must be the same time as in `People.update`, or kicks miss the ball. busy: somebody uses it (door: somebody is near).
- sim: `use.spots` turn with the thing. Keep `agent.place = { ...spot, thing }`, then seats and kicks work by themselves.

**People.** kinds `parent` (coat, some with scarf or beanie, from the look), `rektor` (suit, tie, glasses; ref.role 'rektor' works too), `adult`. Size of grown-ups 1.05 to 1.15. New fields: `push: 'stroller'` (while walking or standing), `hand: 1 | -1` (gives the left or right hand while walking; stand .58 apart, the child on the parent's left: parent 1, child -1), `bike: { x, z, rot }` (their bicycle stands parked there), `behind: parentAgent`, `helmet`, `apron`, `beat`.
New animations: `ride` (on a bicycle, drawn by itself, wheels turn with the way travelled; children too), `passenger` (with `behind`: sits on the carrier of that parent, place follows by itself), `hug` (both, face to face, .34 apart), `straight` (sits up straight), `tennis`. `ANIMS` lists all.

**Neighbourhood** (`src/art/town.js`), keys for `model()`; fronts look south; `SIZE[key]` = [w, d] of ground.
homes villa1 villa2 villa3 villa4 row flats · places shop bakery kiosk tennis church watertower crane · station (platform 18 long along x, .5 high, its edge with the yellowish line to the north: put z so that the edge is .1 from the train; signs read from both sides) · gardens trampoline shed mailboxes appletree hedge bikerack bicycle(colour) stroller(colour). `row` and `flats` are 11-12 thousand triangles, villas 3-5: about 2 + 2 of the big ones are enough. house1..3 stay but look poor next to these.
Moving parts: tennis ball, church hands, crane arm and load: `parts` + `motion`. People of a place: `townsfolk(key, t, x, z, rot)` → agents, add them to the list for `People.update` (tennis shop bakery kiosk station crane); they are not in the sim.

**Outside of the school**, pieces for world: wall pieces (origin on the wall's face, ground line of the floor, wall at z < 0): `school:pipe` (downpipe, one floor), `school:lamp`; `school:gutter` (1 long, origin at the eaves), `school:clock` (origin = its middle, + moving hands), `school:porch` (3 x 1.6 in front of the entrance, columns, gable, SKOLA). On the roof (origin on the roof): `school:chimney vent skylight solar belltower`; skylight and solar lie flat, tilt them to the slope.
`ROOM_FLOOR.rektor` and thumb `room:rektor` exist.

## Added by rules, round 3 (working in logic.js now)
**v2 state.** Rooms: `{ id, type, f, cells: {'x,z': 1}, x, z, w, h, door }`; `door` = first of `doorsOf(r)` or **null**: a new room has no door, test for it. Items and out: `rot`. `s.wall`: `{ id, t, f, x, z, dx, dz }`. The entrance stays in `s.doors`.
- ITEMS and OUT hold everything, things included; `place` 'floor' | 'wall' | 'yard'. ITEMS also has wall things now: filter by `place`. `D.wall` and `D.any` are gone: `D.back` (stands at a wall), `rooms` missing = everywhere. `D.hang` (board, hoop) covers the wall behind it.
- `dims(t, rot)` [w, d] · `FRONT[rot]` [dx, dz] · rot 0 south, 1 east, 2 north, 3 west (angle rot * PI / 2).
- `itemPlan`: x, z = corner of the size `dims(t, rot)`. The plan answers with the nearest place that fits (x, z, rot): draw that. With rot left out a `back` thing chooses its wall; with rot given, the nearest wall on that side.
- Walls: `hasWall(f,x,z,dx,dz)`, `wallThingPlan(t,f,px,pz)` → { ok, msg, cost, t, f, x, z, dx, dz }, `addWallThing`, `wallThingAt(f,px,pz)`, `wallPieces(w)`, `wallMiddle(w)` (exact middle on the wall line), `wallIn(room)`. A two-wide thing starts at x,z and goes on to the east or south. `movePlan/moveThing(id,f,px,pz)` move wall things too, with the exact point.
- Rooms: `inRoom`, `doorsOf(r)` [{x,z,dx,dz}] seen from inside, `linked(r)` = one can walk in from the street; `ready` and `openClass` need it. `roomPlan` gives `list` (new cells) and `grow` (id of the room that gets bigger). It grows when the rectangle overlaps a room of that type, or touches one and is too small to be a room itself; a full-size rectangle beside it is a new room, so two classes can stand side by side. `shrinkPlan(id,x,z,w,h)` / `shrinkRoom(...)`.
- `erasePlan(f,x,z,id)`: id = a wall thing that was hit. For floor: `gone` [{f,x,z}] on all storeys, `rooms`, `classes`, `things`, `walls`, `doors`. A room can be erased with its class in it (`classes` says so). Undo brings the class back. The outer wall closes by itself after a cut.
- When a wall disappears, what hung on it is paid back; furniture with a back moves to the nearest wall.
- Hiring: `hire(id)` and `hireWorker(role)` → { ok, msg }; `canHireWorker(role)`; WORKERS[role].max. Applicants come in endDay.
- New: room and worker `rektor`; category key **`walls`** (`unlocked('c:walls')`), advice keys `door`, `window`; `spot('hang', 'door' | 'window' | any, f)` → { x, z } exact point.
- `unlocked(key)` works for things. `unlocked('door')` is the entrance tool; the door of a room (ITEMS.door) comes with 'c:walls'.
- furnish and autoPlan are gone. For tests and show pages: `test/helpers.js` (`makeRoom` with door, furniture, windows; `giveDoor`, `giveWindows`, `furnish`, `autoPlan`, `staff(n)`, `seeded`).

## Added by sim, round 3
- `agents` now also holds kind `parent`: `with` = child id, `kid`, `stage` come > bye > off (brings) or fetch > meet > home (collects), `trip` foot | bike | car | bus. They exist only while on the way; many ids per day. Grades 1 to 3 never go alone. Family cars are vehicles of kind 'car' at the kerb (z 31.9).
- Somebody at a thing: `a.deed` true, `a.place.thing.id` = the thing, `a.words` = what they say now (thought() gives it too). fx events may carry `text`.
- Yard things: spots beyond the lot (z >= 30), in a wall or inside another thing are not used.
- Head teacher: worker role `rektor`; `say` 'boss'. A class without a door: children and teacher wait in the corridor, thought 🚪.
- `helmet` changes give the agent a new `look` object (art paints clothes once per look).
<!-- sim -->

### world, round 3
- `src/ground.js`: `height(x, z)`, pure. Level (0) under floors, big things in the yard, the street and the railway; a 1 x 1 thing (tree, flowers) stands on its rise. The world lifts people, cars, litter, fx and `toScreen` by itself: everybody else goes on using y as on flat ground.
- Everything around the school stands in `src/world/street.js` as numbers (key, x, z, turn): change the neighbourhood there, the ground levels itself under it.
- `s.wall` is all that is drawn on walls: no window or room door appears by itself. Things on a south wall lean on its low top and look at the child; low walls rise behind things that hang on a side or north wall.
- `ghost`: `room` (plan.grow = one shape with the old room), `shrink`, `erase` (gone, rooms, things, walls all red, on every storey), wall things under any tool name (`hang`, `item`, `move`) when plan has dx, dz. `plan.rot` turns the ghost.
- `hit()` → { kind:'hang', id, room } for a thing on a wall, doors and windows too.
- Moving parts run for things inside, outside and on walls. busy = an agent whose `place.thing` it is; a door opens when anybody is within .8.
- `sim.moving[id]` is in the thing's own frame (it turns with the thing).
- People of the shops, station and tennis court come from `townsfolk`; they are not in the sim and cannot be clicked.
- Pictures: `ONE=shapes,west,g5 node tools/shot.mjs world-page --steps src/world/round3.mjs`.
<!-- world -->

### Added by art after task #18
- A part may hang on another: `on: 'dog'`. `motion()` then gives `{ matrix }` for it and `pose()` understands that, so whoever uses `pose()` need not change.
- Spots with `every`, `at` work for `TIMED` (people.js): jump kick tennis raise cheer wave sway hammer eat dig sweep cook wash hug.
- `fountain` is now only a thing (3 x 3, 400, comes with the task as before); the old model is gone from models.js.
- `model('town:trampoline')`, `model('town:bikerack')` are the neighbours' ones; the bare names are the things a child can place, whose moving parts are not in `model()`.

**Walking (rules, after round 3).** `nextCell` never uses a room as a passage: a path enters a room only when the goal is in it or the walker starts in it; stairs are free. Only when there is no other way (a room behind a room) it goes through.
- After round 3: something nobody has looked at yet is looked at first (new things within the next break; after loading everything is new). A thing whose own `use.spots` are all blocked is looked at from the nearest free cell. Parents wait beside the path and along the edge of the lot and walk round everything that stands or lies in the yard.
<!-- sim -->

## Added by rules, version 4 (working in logic.js now)
**Entrance.** `s.doors[i].id`. `entranceAt(px, pz)` → the entrance at a point or null. Its id works like that of a wall thing, with the exact point under the mouse: `movePlan(id, 0, px, pz)` → { ok, msg, cost: 0, t: 'door', f: 0, x, z, dx, dz, e } (draws in ghost 'move' and in ghost 'door'), `moveThing(id, 0, px, pz)`, `erasePlan(f, x, z, id)`, `erase(f, x, z, id)`. The refusal is in the plan now, not only after the click: 'Нужен один вход'.
**Rubbing.** One stroke = one plan, one price, one undo.
- `eraseManyPlan(f, cells, what)` → like erasePlan: { ok, msg, what, name, cost, gone, rooms, classes, things, walls }; ghost 'erase' draws it as it is. `eraseMany(f, cells, what)` does it.
- `cells`: `[[x, z, id?], ...]` in the order of the mouse. `id` = the wall thing or entrance under the mouse there, if any. Fast jumps between cells are filled in.
- `what`: from `erasePlan(...)` at the first cell, keep it for the whole stroke. 'wall' (windows take windows, room doors take room doors, the rest take each other), 'door' (entrances), 'thing', 'path', 'floor' (skips rooms, things, entrances and what carries a storey), 'room' (one cell: the whole room; several: only these cells, the room gets smaller). Everything of another kind under the mouse stays. Litter is yours.
**Evening.** `endDay()` also gives `news` [{ kind: 'room'|'out'|'wall'|'item', key, name, n }] = built since the last evening, `came` = new teachers waiting, and in each row `stars` and `more` (stars won or lost today).
- `nextStep()` → { of: class id, kind: 'smart'|'happy', star, icon, text, point?, cls?, room?, soon? } or null when everything has five. `soon`: nothing is missing, no button. point, cls, room as in advice().
**Undo after a reload.** Save `L.undoData()` beside the state, `L.load(state, undo)`.
Wide wall things slide along their wall to the nearest gap by themselves; the plan says where.

## Added by people: faces for everybody
- `face(look, mood = 70, role)` in face.js. `role`: 'cook' | 'washer' | 'cleaner' | 'rektor' | 'teacher' | 'parent'; without it a child (or a cook, when `look.hat`). Always pass the role of a grown-up: hat, apron, kerchief, suit, beard and grown-up hair come from it. Teachers: 'teacher'.
- `workerFace(role, mood = 80)` → a face for a hiring card before anybody is hired. The same picture every time.
- `person(look, role)` → the details both the 3D figure and the face use (hair, beard, clothes). Pure, no three.
- people.js: `agent.winter = true` puts a coat, scarf, beanie and mittens on anybody (for snow days outside). It may change at any time.
- Grown-ups are now taller than children in the figure itself, `size` keeps its meaning. `height(agent)` knows.
- people.js: `agent.wow = true` gives a surprised face for as long as it is set. All other expressions follow anim, mood and sleep by themselves.

## Added by sim: the blackboard
- `sim.boards`: Map room id -> `{ cls, slot, subj, grade, n, done, part, ans, apart, face, wipe }` (see the note in src/chalk.js). No entry = a clean board. Not saved: after loading it is worked out again from class, day, slot and minute.
- src/chalk.js: all texts (a line format explained at the top) and `drawing(B)` = strokes on a 512 x 256 sheet. src/chalk-font.js: letters and pictures as strokes. A new letter or picture goes there.
- src/world/chalk.js lays the sheet just in front of the green part of the model `board` (its size and place are in `BOARD` there: 1.8 x .88, middle at y 1.22, z -.4). Whoever changes that model changes `BOARD` too.
<!-- sim -->

world (#28): world.hover(hit|null), world.nope(); world.scene, renderer, sun are there for measuring only. Light, air and shadow numbers: LIGHT in src/world/look.js, colours: LOOK in palette.js. Times and sizes of touch: T in src/world/touch.js. stand(item) in building.js says where furniture really stands (off the fat walls). A hole in a wall may have r, its corner radius. On slow graphics the world lowers its pixel ratio by itself (2, 1.5, 1.25, 1). Pictures: src/world/look-steps.mjs, touch-steps.mjs; speed: node src/world/weak.mjs src/world/speed-steps.mjs with WEAK=1 (processor graphics).
<!-- world -->

## Added by sim, style night
- `sim.lure(x, z, seconds, max = 8)` -> how many children come (0 outside a break). Children who are free run there, stand round it each on an own place, look at it, and leave in time for their next lesson. Always inside the lot (z < 30), also when x, z is on the street.
- `sim.lookAt(x, z, seconds = 2)` -> how many people stop, look there and point: people outside, and inside those near a window on that side. Pupils only look up for a moment. Families on the way home walk on.
- `sim.fun.halt`: null or `(vehicle, x, z) => true` when a vehicle may not go on to x, z (geese on the road). It waits up to 12 seconds.
- `agent.winter` true outside on a snow day. `agent.gaze`: how far the head is turned from the body (radians, + to the figure's left), 0 = as before; people.js does not read it yet. anim `bow`: a pupil bows to the class at the board; until people.js knows it, it looks like `idle`.
- Pupils turn sideways on the chair (face +-1.7 from the desk) for a second or two; feet and desk do not need anything from art.
<!-- sim -->

art: src/art/hidden.js is written by node tools/hide.mjs (13 seconds). It lists the triangles of each model that camera and sun never see, and model() leaves them out. A model changed since then is drawn whole: nothing breaks, it is only slower, so run the tool after changing a model or a thing. model(key, colour, v): v is a variant, see VARIANTS. BOARD: where chalk goes. kit.js has new bricks lathe, sweep, frame, relief, scales, ribbon, bend, and mix(), dim() for shades of palette colours.
<!-- art -->

world, round 2: world.surprises, poke(px, py), onSound(f). Things get their id as variant: model(key, null, id). Weak graphics are recognised by name: they start with at most 2.4 million pixels and draw shadows every second picture; the pixel ratio later only goes down. Undo is seen by the world from the length of L.undoData.
<!-- world -->

## Added by people: round 2
- people.js now reads `agent.gaze` (added to the head yaw, eased) and has the pose `bow` (1 second from the moment `anim` becomes `bow`).
- People have two sets of shapes: when the camera is higher than 24 above the ground (`DISTANT`) everybody is drawn with about 40% fewer triangles. It switches by itself.
<!-- people -->

World, round three: neighbours (dog walker, cyclist, gardener, sweeper) live in src/world/neighbours.js and come with place.folk(t); decoration, not in the sim, not clickable. Signs draw 1.7 nearer than they hang (signs.js NEARER), so people pass behind them. palette roofRed and LOOK sun/shade/bounce/power/fill were retuned.
<!-- world -->

### People, round 3 (gym ball, meals, hands)
- New poses: `chalk` (writes at the board, half turned to the class: face = direction to the board + 1.95), `ready hold bounce pass catch shoot star roll` (gym; `roll` is one somersault of 2.6 s on a mat).
- `agent.ball`: `1` = in the hands, `{ x, y, z }` = in the air (x, z in the world, y above the floor `agent.y`), else falsy. Drawn by people.js; the ball lying in the hoop model is only a spare.
- `agent.tray` is a key of `FOOD`: each meal has its own shape in people.js (`soup pasta fish pancake pizza`); an unknown one shows the soup.
- `agent.hand` (1 left, -1 right) with `agent.kid` / `agent.parent`: both arms reach for one point between the two.

### People, round 4
- `person()` in face.js gives children more hair colours than logic.js deals out (list `HUES`); card and figure stay the same.
- Under any cap, scarf or helmet the hair is pressed down (`flat` in people.js); a new hairstyle must stay below 1.17 of the head, or the caps must grow.
- Face: `agent.say` in `MERRY` (lunch, play, thing, tag, ball, snow, party) and the roundabout always look happy. Elsewhere, also in the queue for a chair, the face follows `agent.mood`.
- `litter()` lands on free floor, .4 from walls and furniture. Front door: `bookDoor` returns the speed for this step, `agent.turn` is the booked moment; at most two in the opening.

World: when the interface shows .dusk.on the world goes to dusk by itself (lamps lit indoors, warm windows). Signs fade while somebody stands at them, SKOLA never.
<!-- world -->

World: world.hop(id) makes a placed thing (items, out) or a vehicle duck and jump (.34 s), true when found, no sound. world.poke(px, py) also finds neighbours, the walked dog and parked cars of the town; it sends 'hop' to onSound, as for surprises.
<!-- world -->

## Added by rules, version 6: förskoleklass (working in logic.js now)
- `ROOMS.fklass` (min 5 x 5: ring, two low tables and toy box are 18 cells), `ROOMS[type].seats` = [thing, children per thing]: class ['desk', 1], fklass ['lowtable', 4]. `L.isHome(room)`: a class can live here. Ask that, not `r.type === 'class'`, unless only ordinary classes are meant.
- **`grade` is 0 for FA, FB, FC, FD.** Never `grade ||`, never `if (grade)`. `L.isF(c)`; every name through `L.className(c)`, a new one through `L.className({ grade, letter: L.nextLetter(grade) })`.
- `L.grades(room)`: who may move in: [0] for a fklass, 1 to 9 as unlocked for a class. `openClass(room, 0)` works only in a fklass, 1 to 9 only in a class; else null.
- Lessons: `canTeach` refuses English and Труд. `lessonRoom` of an F class is always null: sport and music too are at home or in the yard.
- A good day: two games and two or three lessons. `L.planHint(c)` → 'Малышам хватит 3 уроков' or '', for the plan; the evening list says the same.
- Unlock key `fklass` with 'Начни первый день', the furniture too. FA counts for "Открой ещё один класс", "Пусть будет 3 класса" and "50 детей", not for 1A, 5A, 9A.
- `endDay().hint`: once in a school's life { icon, text, point }, else null: there is a room for the smallest.
- What a room needs is not `decor`, also when it comes from src/things.

## Added by sim, version 6: förskoleklass
- A lesson in a fklass has two halves: until the middle of the hour all sit on the `ring` (the spot with `teacher: true` is the teacher's), then the children go to the `lowtable` seats; sport stays round the rug, standing. No rug: at the tables all the time. More children than seats: the rest stand.
- `agent.floor` true: sits on the rug. people.js keeps the legs crossed whatever `anim` moves the arms. New anim `clap` (standing, on a seat, on the rug).
- Who sits where: `ROOMS[type].seats[0]`, never 'desk'. At a low table a child does the `anim` of its spot.
- Boards for grade 0 are the table `F` in src/chalk.js, five for each subject they may have. `boards(subj, 0)` gives them. All steps are written at the start of the lesson, the answer comes in the second half.
<!-- sim -->

## Added by rules, version 7: pupils, helpers, drafts (working in logic.js now)
Ids everywhere (class, room, child), never objects. Every refusal is `{ ok: false, msg }`. Every `*Plan`, `undoMsg`, `kidTabs`, `places`, `waiting` changes nothing.
- **Queue.** `s.queue: [{ id, name, look, like, grade, day }]`, first come first. Children in a class: `{ id, name, look, like }`. `like` is a key of ITEMS or OUT (list `LIKES` in data.js). `L.waiting(grade?)` gives the children.
- `L.kidTabs()`: `{ cls, grade, letter }`, `{ room, grade, letter }` (empty room, ready to open) or `{ grade, letter }` (no room yet). `L.className(tab)` is its name. The two kinds without a class appear only while somebody of that grade waits. F classes come last.
- `L.places(class or empty room)` -> `{ have, free }`.
- `L.accept(kidId, tab)` -> `{ ok, msg, cls, opened }`; `L.acceptAll(tab)` -> the same and `kids: [ids]`; `L.sendBack(kidId)` -> `{ ok, msg, cls }`, to the end of the queue; `L.closeClass(c)`: the children stand first in the queue.
- `endDay()` has three more: `joined`, `left`, `back` (whose desk is gone), lists of children.
- `openClass(room, grade)` fills the class at once, from the queue first. Only for tests and show pages. Nothing else ever fills a class, a new desk stays empty.
- An erased room: its children stand in the queue at once; undo puts them back.
- **Undo** survives the opening of a class. `L.undo()` false and `L.undoMsg()` not '': say it («Тут уже учатся дети»). `canUndo()` is still true then.
- **Helpers.** `L.helpersWanted(role)`, `L.canHireWorker(role)`, `L.hireWorker(role)` refuses above that: «Больше не нужно», «Сначала кухня», «Сначала кабинет», «Тут и так чисто». `L.nextWorker(role)`: the candidate; when nobody more is wanted, the person who works here. `WORKERS[role]`: `from`, `room` instead of `max`. Tests that need a helper without his room: `helper(role)` in test/helpers.js.
- **Drafts.** `L.fitPlan(type, f, x, z)`: what a click without a pull gives, round the cell x, z; type is a key of ROOMS (stairs too) or 'floor'. Answers like `roomPlan` or `floorPlan`, with x, z, w, h. Build it with `addRoom` or `addFloor`.
- `poor: n` in `roomPlan`, `floorPlan`, `fitPlan`, `sidesPlan`: the place is good, only n coins are missing (before the first class the coins kept for it count).
- `L.sidesPlan(id, { n, e, s, w })` (+ out, - in) -> `{ ok, msg, cost, list, gone, cells, x, z, w, h, poor? }`, cells as [x, z]; `L.resizeRoom(id, sides)` -> `{ ok, id, cost }`, one undo. The cost is exact, below 0 coins come back. Doors, windows and pictures go along with their side.
- New words in roomPlan: «Тут стена. Подвинь», «Место занято», «Нужен коридор».
- data.js: `ROOMS[k].good`, `ITEMS/OUT[k].many`, `FLOOR_GOOD`, `LIKES`, `TASKS[i].kids`. The window task counts windows of a class.
<!-- rules -->

## Added by sim, version 7: the queue at the gate, the liked thing
- src/gate.js, pure: the first five of `L.s.queue`, each with a parent, on open grass at the pavement beside the way in (the ground has no fence towards the street). `gatePlaces()` gives the places; things, paths, driveways, snowmen and the moose are kept clear, and the queue moves by itself when something is built there. No room at all: nobody stands there.
- **They are not in `sim.agents`.** `sim.gate.folk` holds them, drawn like agents (ids are strings, 'gate:' + id of the child, + 'p' for the parent). So counts, bells, plans and saves know nothing of them.
- **Who moves them:** world.render calls `sim.gate.step(dt)` for every picture. They move before «Начать день», under an open board and while the day is stopped. `sim.step()` is not needed for them.
- They follow `L.s.queue` by themselves, no call is needed: accepted -> the child jumps as long as a board stands still over the game, then goes home by the hand, or, when the day runs (or begins), in: `sim` takes both over as real agents. Sent back or class closed: they walk back to the gate. A free place is taken by the next in the queue, who comes along the pavement.
- `world.poke` answers for them too: a hop. New anims: `whisper`, `listen`.
- A break (play, free) begins with the thing in `like`, if the school has it and a place is free.
- Tests: `SEED=2 node --test` changes all names, looks, teachers and the simulation. Without it every run is the same.
<!-- sim -->

## Added by rules, version 8: after the playtest (working in logic.js now)
- **`L.planReady(c)` -> `{ ok, msg, a, b }`** (was true/false). One truth for the task, the plan board and the morning: three lessons (two for F), games, no empty place. msg: «Нужно ещё 2 урока», «Добавь игры», «Заполни пустые места».
- `L.dayCheck()` -> null or `{ key, icon, text, point, cls?, f?, room? }`: what the morning asks about (no class, open outer walls, a class without a door, a plan). Only a warning, the child may begin.
- **`L.undo()` -> false or `{ ok, msg }`**, msg «Убрано: столовая», «Вернулось: парта». `L.canRedo()`, `L.redo()` the same way, `L.redoMsg()` why not. Any new building, and the evening, end the redo. It is not saved.
- `outPlan` for busstop, truck, cars: more than five cells from their place at the road it says «Ставь у дороги» and stays under the mouse. In tests and show pages give z near the road, not 0. Elsewhere «Мало места. Ставь дальше» when the thing would reach into the school. `L.nearestOut(key, x, z)` -> `{ x, z, w, h }` or null.
- `L.needFloor(type)`: true when no storey has room for one more of this kind. `advice()` and `nextStep()` then say «Сначала построй ещё пол», point ['build', 'floor'].
- `L.needs(room)`: what a room needs now; desks and low tables grow with the pupils. `L.seatHint(c)`: «Нужна ещё 1 парта» or ''. New advice key `seats`. `L.furnished(room)` still asks only for `ROOMS[type].need`.
- `L.tooTight(room)`: a needed thing that fits nowhere in it any more, or null. itemPlan and advice (key `tight`, point ['room', id]) say «Мало места. Увеличь комнату».
- `ROOMS[k].min`: class 4 x 4, fklass 5 x 6, canteen 4 x 5. Smaller rooms of old saves stay and may grow.
- `s.classes`, `kidTabs()` and the evening rows are always in the order FA, 1A, 1B, 2A.
- Evening of an F class with one game: «Дети играли» (good) and «Хотят ещё поиграть» (a minus). The sum is as before.
<!-- rules -->

## version 9: after the second playtest (rules)
- `L.smartHint(c?)`: null (five stars, no class) or `{ msg, text, icon, of, kind, star, days, point?, cls?, room?, f?, slot?, soon? }`. Without c: the class nearest to five stars. `days`: evenings till the star when this is done, 99 when one more thing will be needed. `nextStep()` has the same fields.
- The task «5 звёзд за учёбу» wants one class with five stars. A class goes 60 % of the way to its target each day (was 40 %).
- `slot` (from 0) in advice, nextStep and smartHint: the place of the plan to fill or change. Full plan: «Поменяй место 6: Рисование».
- `f` in advice, nextStep, dayCheck, smartHint: the storey to open; missing for plan, people, day, and where any storey will do. All plans of building carry `f`.
- `at: { f, x, z, dx, dz }` in a refusal «Сначала подними все стены» and in dayCheck `walls`: a missing piece of wall. `L.wallGap(f)` gives the same or null.
- `L.setPlan(c, i, p)`: the way for the child to change the plan, an undo step. `L.fire(id)` gives `{ ok, msg }` and is an undo step too: undo brings the person back with all lessons.
- The undo list begins anew after an evening and after `claim()`. `undoMsg()` is «Дальше нельзя» when it is empty.
- A window that hangs stays when floor comes behind it (an inner wall may have a window); new ones only go on outer walls. What really loses its wall: `lost: [names]`, `lostMsg` in floorPlan, roomPlan, fitPlan, sidesPlan («Уберу: окно», the coins counted in `cost`) and in the answer of the building («Убрано: окно»).
- No two adults of one school have one name. Skin and hair colour are free for every name; only the hair style goes with the name.
- Money: 35 coins a child. A day that would bring less than 200 gets three quarters of what is missing, never less than `DAY_MIN` = 100.
<!-- rules -->

- `movePlan` / `moveThing`: the old place of the thing in the hand is always good and changes nothing (no undo step), also for a window in an inner wall; elsewhere the usual rules. `wallThingPlan` has a last argument `own`, the thing itself while it is moved.
<!-- rules -->

- `L.wayDoor(room)`: null when one can walk there or the school has no entrance; `{ x, z }` for the next door towards the way (the first, when it takes several); `{ msg, at? }` when no door can: `at { f, x, z, dx, dz }` is the wall whose place is taken by a thing.
- advice (key `door`) says «Нужна ещё дверь: Класс», or that msg with point ['room', id] and `at`, or ['build', 'floor'] for «Нужен коридор…». A finished room without a way comes first in `nextStep()` (then it has key `door` and no of, kind, star) and in `dayCheck()` after the plan.
- Upstairs a floor or a room behind the stairs, where no door could lead, is refused.
<!-- rules -->

- `wayDoor(room)` also looks at the other storeys: `{ x, z, f, room }`, room: whose wall gets the door, on storey f (it may be on a storey below, by the stairs). Without a door: `{ msg, f, at? }`, f: the storey where something is to be done. Advice of key `door`, nextStep and dayCheck carry that room and f, and `for`: the room nobody can walk to. Text then: «Нужна дверь у лестницы».
- New stairs need a way from the entrance to the cell in front, else «Сначала сделай сюда дверь». Such a place counts in roomFits/needFloor: floor is not what is missing.
<!-- rules -->

## version 10: clean hands (rules)
- New thing `basin` «Умывальник», src/things/basin.js: 60 coins, 2 x 1, back to the wall, only in the canteen. `ROOMS.canteen` needs it (`need.basin`), min 5 x 5, good 5 x 6. The child buys and places it; nothing places it for them.
- A canteen from a save older than this stays ready without a basin: its room id stands in `s.dry`. Ask `L.needs(room)` and `L.furnished(room)`, never `ROOMS[type].need`. For such a canteen the advice of key `basin` says «Поставь умывальник в столовую», point ['items', 'basin'], room, f; when no place is left «Увеличь столовую для умывальника», point ['room', id].
- `L.endDay({ washed: { wc, lunch } })`: how often children washed their hands today, after the toilet and before lunch. The answer has `hands`: `{ n, star: 1, icon, text: 'Чистые руки' }` or null; every class gets a small joy (+2). Without the argument, or with zeros: null, and nothing else happens. No basin is never a reproach.
- **For sim, washing before lunch:** the basins of the canteen the child eats in: things `basin` in that room, places from `use.spots` in src/things/basin.js (three each, x -.6 0 .6, z .8, `wash`), taken and released like every place. A place may be blocked by furniture. No basin, no free or reachable place, or a line that takes too long: the child goes to eat without washing. **No child may miss lunch or stay hungry because of the line**, and the class starts eating in time; so give the waiting an end. Count into `washed.lunch` only who really washed.
- **For sim, breaks:** the basin has `use` like a toy, but it is not one: leave it out of the things children play with in a break.
<!-- rules -->

Hands and toilet (version 10).
- `sim.covered`: Map toilet id -> { id, x, z, y, f, rot, k }: a cloud stands over this toilet, k 0..1 how far it has grown (.33 s of the simulation). k is 1 whenever a child is at the toilet, also after loading, on pause, after erasing. The world draws it (src/world/clouds.js) and adds nothing of its own to whether it is there.
- `agent.covered` true: stands in the cloud, is not drawn and not hit. `agent.veil` true: in or beside it; sim.hop does nothing. New anim `stand`: stands still (only in a cloud, people.js never draws it). `agent.say`: 'wc' on the way there, in line and in the cloud, 'hands' at the sink.
- `function* washHands(a, places, what, line = [])` in src/sim.js, for everybody the same: takes a free place or waits calmly in line, washes, lifts both hands to the camera, gets the star. places: () => list of places now (inRoom(r, 'sink'), or placesOf a basin); what: 'wc' or 'lunch'; line: places to wait at (lineOf(r) or []). Returns false only when no place can be reached. `yield* washHands(...)`.
- event `clean` { id, what }: hands are clean; the world draws star and bubbles over that child. `sim.washed` = { wc, lunch }: how many today, anew each morning; goes to L.endDay({ washed }). It is not saved, after loading it counts from 0.
- a child that was at the toilet and is called away by the bell washes first (`a.unwashed`).
- world.hit may return kind 'cloud' { id: toilet, room }; world.poke answers a click on it with a puff.
<!-- world -->

### Version 10, sim: hands before lunch, and presses

- Order: basin, food, table. A few seconds (3 to 6.5) before a lunch bell the children who eat in a canteen with a basin set off one after another (`trickle`), so the lesson before it ends a little sooner for them; `agent.early` is then the slot of the lunch.
- At a tap: first come, first served, also while still walking to a place in the line (`tapTurn`, `serve`). The line is along the wall next to the basin (`tapLine`), clear of door, taps and chairs. When others wait the washing is shorter.
- The wait ends: whoever could not wash and still eat all of the food before the bell goes and eats at once. Once per lunch, never while a saved day is resumed.
- No basin (`s.dry`): a free sink in a toilet room on the same storey, if it is hardly a detour. Otherwise straight to lunch.
- If furniture stands right in front of a basin, one child at a time washes from the nearest free cell: keep the cells in front of it open.
- The basin is not in the list of things children look at or play with (`G.deeds`).
- `sim.hop(id)` never holds anybody up: only a child at leisure who stands about stops for it. Whoever walks, washes, eats, learns or works goes on and jumps or waves meanwhile. One answer in 4 seconds, in between only a sign.

### Version 10, rules: who washes, and what helps
- The evening compares `washed.lunch` with who ate. sim gives nothing new: logic counts the lunches itself from the plans of the day (`c.plan`, ready canteens with a basin, four chairs a table, seated like `canteenOf`). A day that goes on from a save in the middle (`s.part`) is not judged, because `washed` starts at 0 there.
- `hands.star`: 1 when more than half of the lunches began with clean hands (or nobody ate in such a canteen), else 0: then the line «Чистые руки» comes without a star. **For the interface:** draw the star only when `e.hands.star` is 1.
- Advice of key `basin`: «Нужен ещё один умывальник», point ['items', 'basin'], or «Увеличь столовую для умывальника», point ['room', id]. It comes when at least three children and more than 15 % did not wash, one basin a day, up to one for eight children and never more than four in a canteen: in the simulation more bring nothing. `nextStep()` says it first for one evening at each number of basins, later it waits in `advice()`.
- Advice of key `tap`: «Освободи место у умывальника», point ['items'], room, f, `at: { f, x, z }` the cell in front of a basin where a thing stands. Placing there stays allowed.
- Saved: `s.wash`, `s.part`. Old saves have neither, nothing is said before their first evening.
<!-- rules -->
<!-- rules -->

### Version 11, people: the caretaker («Мастер», role key stays `cleaner`)

- Look: orange cap with a blue peak, blue overalls, tool belt, rolled sleeves. Any skin, hair, woman or man. The overalls are always blue, `look.pants` is not used for this role; the shirt is `look.shirt` (orange, as logic deals it). `face(look, mood, 'cleaner')` and `workerFace('cleaner')` draw the same person. In winter clothes the cap stays, the belt is under the coat.
- `agent.hand = 'toolbox'`: the red toolbox hangs from the right hand (walk, idle, run, others). In `repair`, `fixed`, `point`, `wave`, `cheer`, `sweep` it stands on the floor to the right, about .36 away. Set it to 0 when the box is put away. For children and parents `hand` stays a number (1, -1, 0: holding hands).
- `agent.fix = { y, tool }` for `repair`. y: height of the broken spot above the floor the person stands on, in metres (default .4). Below about .7 the person kneels, above that stands, above about 1.2 on tiptoe with the arms up. tool: 'hammer' (default) or 'spanner'. Face the thing, about .45 away from it.
- Anim `repair`: loop of 4 s, best shown for one whole loop. Hammer blows land at .5, 1.15, 1.8, 3.2 and 3.52 s: good moments for a sound or a puff. Spanner: pulls at .1 to 1 and 1.2 to 2, slips at 3.05 s.
- Anim `fixed`: 1.1 s: wipes the forehead, hops, thumb up. Then holds the thumb up until the next anim.
- Anim `hurry`: runs at full speed, one hand on the cap that nearly flies off. `run` together with `hand: 'toolbox'` looks the same, so sim may keep using `run`.
- Tidying: `sweep` as before. Children near by: `clap` was there already, standing and sitting.
<!-- people -->

### Version 11, rules: what breaks, when, and who mends it (design: wiki/repairs.md)

**The table.** `BREAKS` in src/data.js: thing key -> `{ how, y, tool, text, broke }`. how: `spray`, `tilt`, `wobble`, `tumble`, `stuck`, `squeak`, `note`. y and tool go straight into `agent.fix`. text: «Кран брызгает»; broke: «Сломался кран», for task and evening. A thing in src/things may say it itself in one line: `breaks: { how: 'tilt', y: 1.1, tool: 'hammer', text: 'Карта криво', broke: 'Карта криво' }`.

**For sim**
- `L.breakNow(min, free?)` during the day, every few game minutes or oftener, never in the evening: the thing that breaks at this very minute (a job, see below) or null. The lots are drawn, saved and thrown in logic: one a day on average, 9:00 to 13:00, 150 minutes apart, never more than two broken. `free(thing)` false: not this one now, for example because a child is on it; the next one is taken, or it asks again for 20 minutes.
- The first thing breaks without breakNow, when its task begins (also in the evening or on pause): so look at `L.broken()`, not only at the answer of breakNow.
- **A job:** `{ id, t, it, f, room, how, y, tool, text, broke, day, min, called, by }`. it: the thing itself, room: id or 0 (corridor, yard). `L.broken()`: all jobs, oldest first; what was sold is not in it. Moving keeps it broken.
- `L.isBroken(thing or id)`. Broken means only: not used, while something else is free. It never changes `furnished`, `ready`, `needs`, seats or lunch. When there is no other (the only desk, table, sink), children use it all the same or go on without. A door that squeaks can always be walked through.
- `L.takeJob(workerId, dist?)`: the job of this caretaker or null. dist(job): how far, Infinity when there is no way. Called ones first, then the nearest; each has one; he keeps it until it is done, but leaves an uncalled one for a called one. `by` is saved. Ask again when a job is called or gone. Jobs go before litter, also outside the day.
- `L.fixed(id)` when it is whole again: `{ ok, id, coins, star }`; coins 5 and star 1 when the child had called, else 0. ok false: it is gone, no stars.

**For the interface**
- A press on a broken thing: `L.callFix(id)` -> `{ ok, first, msg }`, «Мастер уже бежит»; without a caretaker ok false, «Найми мастера», point ['people', 'cleaner']. Pressing again changes nothing, the thanks come once, from `fixed`.
- `L.task()` may now give a copy with its own text: the new task says «Сломался кран! Найми мастера», then «…! Позови мастера». Compare tasks by `L.s.task`, not by object or text.
- `endDay()` has `mended`: `{ n, icon: '🔧', text: 'Починили: 2' }` or null (every class +2 joy), and `broken`: null or the advice «Сломался кран. Нужен мастер» (key `fix`, point ['people', 'cleaner'], thing). It is in `advice()` too, and `nextStep()` says it first for one evening a thing.
- `helpersWanted('cleaner')`: 1, from 4 classes 2, from 8 classes 3; with «мусор: нет» 0 until the first thing broke. Else hiring says «Пока всё цело».

**When.** The task stands after the canteen task. In a school with everything open, and in a save that is past the task, the lots begin two days later. After two in one day comes a quiet day, never two quiet days. Saved in `s.mend`. A day with a broken basin is not judged for clean hands.
<!-- rules -->
<!-- rules -->

### Version 11, sim: breaking and mending, for world and interface

- What is broken now is `L.broken()`; the events only say when to play something. Draw the state from `L.broken()` / `L.isBroken(id)`, so that a loaded day looks right.
- Event `broke { id, kind, how }`: this moment it broke (kind: the thing key). Also sent for the first thing (the task). Not after loading a save.
- Event `mended { id, kind, how, coins, star, by }`: whole again, sent at the end of the repair, together with the start of anim `fixed`. by: agent id of the caretaker. coins 5 and star 1 when the child had called.
- Caretaker on a job: `agent.say` 'fix', `agent.job4` = id of the thing (0 otherwise), `agent.hand` 'toolbox', anim `run` when called, else `walk`; at the thing `repair` with `agent.fix = { y, tool }`, 4 s per loop, started new at the thing; then `fixed`.
- Children who watch: `agent.say` 'watch', then `clap`.
<!-- sim -->

## Version 11, world: broken things

src/world/broken.js draws every frame what L.broken() says; no events needed, a loaded day shows it at once. world.hit(px, py) answers as before (kind item, out or hang, id, room) plus `broken: true` when the thing is broken, the same whether the thing or its spanner sign is under the mouse. In the view 'out' the signs of things inside are shown and can be pressed too. The pointed sign hops while world.hit is asked for the mouse. A new way to break: one function in WAYS (a matrix in the thing's own frame, from time, amount k and the model's box).
<!-- world -->

world.hit also says `sign: true` when the spanner sign itself is under the mouse, not the thing: with a tool in the hand only the sign calls the caretaker.
<!-- world -->

### Version 11, sim: what it does

- Whether a thing breaks is asked three times a second of game time, only for things the caretaker can get to and nobody is riding on. Children busy at it step back and laugh; in a lesson, at food or at a tap they laugh and go on.
- Called: the caretaker drops the broom or an uncalled way at once and runs. A repair in hand is finished first. Not called: he walks when the piece of litter is done. If the thing is sold or moved meanwhile, he starts anew. While a saved day is resumed nothing breaks and nothing is mended.
- He stands about .45 from the edge of the thing, in front if there is room; if it is built in, at the nearest free cell. No way at all: it stays broken, he goes on tidying.
- A broken thing comes last wherever somebody chooses a place. Toys and things to look at are left out while broken, a ride only if there is another. A child with a broken desk takes a spare one, if the class has one.
- Up to six children at leisure within 7 m come to watch and clap; never from a lesson, before food, or shortly before the bell.
<!-- sim -->

## The town keeps its ways free (world)

src/world/place.js returns `town`: { solids, ways }, everything that stands in the town and every road and path with its width. test/town.test.js holds them apart: whoever adds a house, tree, lamp, car or path in street.js or place.js runs it. `place.ahead(t)`: where the walker, the dog and the bicycle will be; a surprise that would walk into them does not come.
<!-- world -->

### Version 14, rules: several school buildings (design: wiki/buildings.md)

Nothing new to call for building: `addFloor` anywhere on the ground begins a building. A building is a piece of floor that hangs together on the ground, with everything above it (one column of cells belongs to one building on every storey).

- `L.buildings()` -> list, the main one first; the same list until the building changes, do not modify it: `{ n, main, cells: [[x, z]], x, z, w, h, doors, stairs: [{ x, z, top }], height }`. n: place in this list, only good for this very moment (L.version). doors: the entrances from `s.doors`. stairs: usually none or one, two after joining houses; top: the highest storey they lead to. height: 1 to 5.
- `L.buildingAt(x, z)` -> one of them or null, for any storey. Main: the building of `s.doors[0]`: sign, clock, bell tower.
- With a last argument b (one of `buildings()`, or its n) these speak of that building only, without it of all: `L.cells(f, b)`, `L.missingWalls(f, b)`, `L.wallsDone(f, b)`, `L.wallGap(f, b)`, `L.perimeter(f, b)`, `L.canFloor(f, b)`, `L.openFloor(f, b)`.
- `s.stairs` is only kept for reading: the stairs of the main building, else the first there are, else null. Ask `L.buildings()[i].stairs`, or the rooms of type `stairs`: one on each storey they reach. People change storey at a stairs room when there is one with the same x, z on the next storey.
- `s.floors[f]` holds the floor and walls of all buildings on storey f; `s.floors.length` is the height of the tallest.
- `floorPlan(0, …)`: «Соедини или отступи 2 клетки» with `close: [[x, z]]`, the floor that is too near; a new house is at least 3 x 3. `floorPlan(f, …)` upstairs asks only the building under the drawing. When that building has no storey f yet and its stairs and walls allow it, the plan has `opens: [{ x, z }]`: the stairwell comes with it, free. So `openFloor(f)` is needed only for a storey no building has yet.
- `L.storeys()`: finished storeys of all buildings together, for the tasks.
<!-- rules -->
<!-- rules -->

### Version 14, rules: done, and what the others ask instead

- `L.cameLate('wc' | 'canteen')`: sim calls it once for each child who really came too late because the way was far. Four in one day: next day `advice()` has key `far` («Далеко идти. Построй ещё туалет»), until one more is built.
- Tasks have `show`, the words to read, when they differ from `text`; `L.task().text` gives the right one already. `text` stays the key of the save. The stairs task is also done by a second house; the storey tasks ask `L.storeys()`.
- `wayDoor(r)` for a room whose building has no entrance: `{ msg: 'Сначала поставь входную дверь', f: 0, entrance: true }`; advice then points to `['build', 'door']` with `room`.
- Erasing: a stroke may part a building; nothing is lost, both walls close. Refusals: «Сотри хотя бы 2 клетки» (the parts would stand too near), «Сначала сделай второй вход» (a part with rooms and no entrance).
- Things in the yard: «Не загораживай вход» also when they would close the way over the yard to any entrance.
- World: roof, walls, stairs and «finished» per building, `L.wallsDone(f, b)` and `b.height`, not `s.floors.length`; several rooms of type `stairs` on one storey (`filter`, not `find`); slab holes at each of them, not only `s.stairs`; sign, clock, tower: `L.buildings()[0]`.
- Sim: stairs from the rooms, not `s.stairs`; doors, party and visitors: `s.doors[0]` is only the main entrance; the nearest is among all `s.doors`; a random storey: of `L.buildingAt(x, z).height`.
- Interface: `wallGap(f, b)` and `wallsDone(f, b)` for the building under the mouse or of the room; `canFloor(f, b)`; no `openFloor` needed when `floorPlan(f, …)` has `opens`; the draft paints `opens` (2 x 3) and `close`.
<!-- rules -->
<!-- rules -->

### Version 14, world: several buildings on screen

- Nothing new to call for the pictures: `setView(n)` opens every building that has storey n; lower ones stand closed with their roof on, or open where walls are missing. `setView('out')`: finished buildings closed, the others open. Main building = `L.buildings()[0]`: tower, clock, SKOLA; every other entrance has a porch without the name.
- `world.fit(least, free, one)`: all buildings of the view; with `one` (a building or its n) only that one.
- Interface: the camera of storeys 1 to 5 is still its own (`school()` in src/ui/game.js: all floor of the storey). In a storey view `world.hit` and `world.ground` ask that storey only: a click on the roof of a lower building hits nothing of that building.
- Sim: people inside are drawn when their storey is the one in view, in every building alike; on the way over the yard they need `inside: false` and f 0, as today, or they vanish in 'out' and stand at height 0 on a rise.
- The world makes only the building anew that changed. A thing that changes how a building looks must be in `sign()` in src/world/building.js.
<!-- world -->

### Version 14, sim: over the yard between the houses

- `a.tour` while somebody goes from one house to another: `{ leg }` 0 to the way out, 1 over the yard (`inside: false`, f 0, outdoor clothes as in a break), 2 in the other house. Undefined otherwise, and always with one house. `a.trip` is something else: how a parent came.
- `a.line`: walks in the loose line of a class. The teacher has `say: 'lead'` and goes in front when free; one who comes from another house first waits at the door of the class. A teacher with another class just before or after goes alone, and so does the class.
- Ways: drawn paths first, then grass; things in the yard are gone round; the pavement and the car park only when there is no other way.
- `L.cameLate('canteen')`: more than 7 s after the bell from 20 cells away or more. `L.cameLate('wc')`: a far toilet made the child miss time. Each at most once per child, day and reason.
- Parents bring and fetch at the entrance of the house of the child's class.
<!-- sim -->

### Version 14, interface: which house is meant

- `src/ui/go.js` knows it, without a page: `workAt(x, z)` remembers the cell where the child built or pressed last; `houses(f)` gives the houses with storey f, the meant one first, then its neighbours. Before the first class the first one is the house that is cheapest to finish (the coins are kept for it).
- `shellFor(k, f)`: what a new room of kind k waits for. null when any house is ready for it; else `{ f, x, z, door? }`, the missing wall or the house without an entrance. So a house that is begun never blocks a room in another.
- `higher()`: the next step of the storey tasks. First what is begun, then up where stairs are ready; else the stairs, or a place for one more house (`house: true`) when all houses are low and nobody has stairs.
- Drafts (`draft.js`): new floor beside a house from 1 x 1, away from it from 3 x 3. `paint(D)`: the cells with the stairwell of `opens`; `close` goes as `gone` (orange). `firstFor(D)`: a draft that waits for walls or an entrance gets the button «Показать» (`act.lead`) instead of «Построить», and afterwards the way back to what was drawn.
- The hand looks in `houses(f)` one after another: walls where they are missing, the entrance in a house that has none, floor above the storey below, beside a house, or a free place of its own (`ownSpot`).
- Walls stay in the hand while another house still has gaps. When a house is closed and has no entrance, the door is marked on the shelf.
- A press on the roof of a lower house in a storey view goes down to that house. The storey buttons and the roof button are there as soon as there are two houses.
- A stroke of the eraser that takes nothing says why. A path drawn quickly has no gaps.
- `advice()` key `far` is a small card in the evening («Туалет далеко. Можно построить ещё»), at most every third day (`s.seenFar`); it is never the big button.
<!-- interface -->

### Version 15, sim: slower days, the queue at the toilet, ways round the furniture
- Speed: `SPEEDS = [.6, 1, 2]` in src/ui/game.js, the first is the default after loading and for a new game; later mornings keep what the player chose (`G.speed`). `clock.speed` may be any number. In the evening people go at `clock.speed` too, but never faster than 1; a feast always runs at 1. What is drawn for a thing in the sim must run on sim time (`dt * clock.speed`).
- Toilet: everybody goes to the door first, then the line, then in. `wcLine(r)` is always outside: along the wall beside the door, on along the walls of the same corridor or room, in the last resort in the yard. A toilet is held until a sink is free, so inside there is one child to a toilet and one to a sink, never a second line. With a long line (toilets + 3) nobody else sets off.
- Ways inside a room: src/ways.js. A point every quarter cell, its cost grows with how deep a body would be in a thing; where there is no free way people squeeze past beside it, slowly and turned sideways. Outside rooms (corridor, yard) people still go by cells.
- `HULLS` in src/spots.js says what ground a thing really takes, `[x0, x1, z0, z1, soft]`. A new thing that does not fill its cells but for a rim needs a line there.
- A place in front of a thing (a blackboard, say) moves to the nearest clear spot when other furniture stands on it.
- test/bumps.js measures who walks through what, against the real models; the test holds the limits. Share of the walking time before and after, per cent. Through the middle: school .76 > .02, full class 1.28 > .01, village .82 > .03, tower .18 > .02. Body half in a thing or more: 2.2 > .8, 4.2 > 1.2, 2.7 > 1.7, .8 > .3. What is left are mostly ends of benches and chairs in rooms without any gap.
<!-- sim -->

World: world.season(id, day, kind) for preview pages; outdoor people without a.wear are dressed by the world; surprise needs 'summer' is gone, now autumn winter spring green warm; details in wiki/seasons.md, World
<!-- world -->

### Version 17, rules: no tasks, things open by themselves
- The contract is in wiki/free-play.md. `L.nextOpening()`, `L.open()`, `L.seen([keys])`, `s.fresh`, `newState({ all, money, breaks, litter })`; the list is `OPENINGS` in src/data.js.
- Gone: `TASKS`, `V1_TASKS`, `L.task`, `L.progress`, `L.claim`, `L.finale`, `L.breakFirst`, `L.firstBroken`, `L.smartHint`, `L.classWindows`, `s.task`, `s.at`, `s.feast`, `s.clean`, `s.mend.first`, `s.mend.wait`.
<!-- rules -->
<!-- rules -->

### Version 17, rules: who washes up
- `WORKERS.washer.room` is now a list, `['dish', 'kitchen']`: one of them is enough. `L.kitchen()`: 'kitchen' with a cook, else 'dish' with a washer, as before. In the plan's mood a cook without a washer is the row «Повар не успевает», -5.
- Sim: people in a kitchen hold their place with `take`; with a washer hired the cook keeps to the stove.
<!-- rules -->
<!-- rules -->
