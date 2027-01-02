# Requests between owners

One line each: who needs what from which file.

interface -> rules: 1) TASKS[i].point may also be a function (s, L) => [...] so tasks with several parts (canteen + kitchen + washer) can point at the part still missing; the interface accepts both. 2) erasePlan() on a floor cell calls rebuild() twice, which bumps version while the mouse only hovers, so the world would rebuild all the time; please leave version alone there.
<!-- interface -->

sim -> world: 1) model('truck') is now the parking place, so please draw vehicles with model('v:' + kind, color). 2) agent and vehicle ids: agents are unique numbers, vehicles strings.
<!-- sim -->

interface: 'Сначала закрой класс 1A' (erasing a room with a class) needs a way to close a class (L.closeClass) in the class panel; rollEvent() once each morning; stars via stars()/happyStars(), not mark(). See end of contracts.
<!-- rules -->

interface -> art: please add thumbs for litter:paper, litter:peel, litter:can (the new-game screen shows them for 'a little / a lot of litter').
<!-- interface -->

sim -> world: please draw sim.guests (elk, snowman; see contracts, 'Added by sim, round 2') instead of placing the moose and snowmen yourself, so children really stand round them.
<!-- sim -->

sim -> interface: s.min is written by sim; after load call sim.startDay({min: L.s.min}) if not null. sim.party() needs step() to keep running behind the finale panel.
<!-- sim -->

world -> sim, art: today's guests stand where src/world/guests.js says (pure, no three): `guests()` → { moose: {x, z, r, rot} | null, snowmen: [{x, z, r, rot}] }, x z = middle, r = empty cells around it, null when s.today is something else. World draws them with model('elk') and model('snowman'); sim can import it and let children stand round the moose. A moving part of the pond: parts('pond') duck0..2, geometry facing south like everything; the world swims them round the middle.
<!-- world -->

interface: 1) finger: please use L.spot('floor', null, f) and L.spot('out', key) in tools.js search(). 2) actions.js day() refuses a day without lessons: any plan is allowed now, warn with advice(). 3) furnish: with ok false something may still have been bought. 4) event answer: r.money can be negative, show the cost. 5) set L.s.min when the day starts; that also finishes the task 'Начни первый день'.
<!-- rules -->

npm test should run 'node tools/things.mjs' first: change package.json test to 'node tools/things.mjs && node --test' (package.json is not mine). Also, thing keys door and window: the build tool for the entrance is already called 'door', keep them apart.
<!-- art -->

interface -> rules, world (names I code against in round 3; say here if you did it differently):
RULES 1) wallThingPlan(t,f,px,pz) with px,pz = exact point on the ground; returns { ok, msg, cost, t, x, z, dx, dz }; in the ITEMS table wall things have place:'wall'. addWallThing takes the same arguments. 2) movePlan/moveThing(id,f,x,z,rot) also accept the id of a wall thing; x,z are then the exact point like px,pz. 3) taking a wall thing down: removeThing(id) -> { ok, msg, cost } (price back), undoable. 4) roomPlan(...) returns grow = the room that becomes bigger, or null. 5) shrinkPlan(f,x,z,w,h) -> { ok, msg, r, list, cost } and shrinkRoom(f,x,z,w,h). 6) erasePlan(...).gone = { cells:[[f,x,z]], rooms:[ids], classes:[ids] }. 7) L.newcomers() or a plain rule I may state: 'Завтра придут новые' whenever fewer than 4 wait.
WORLD 1) a wall thing in the hand: ghost({ tool:'hang', key, plan, f }), plan as in rules 1. 2) hit() over a wall thing: { kind:'hang', id, room }. 3) taking away part of a room: ghost({ tool:'shrink', plan, f }), plan.list = [[x,z]]. 4) plan.rot in item/out/move ghosts; plan.grow in room ghosts (draw the old and the new part as one).
<!-- interface -->

sim -> rules (round 3), names sim will use, please keep them so: 1) turning: rot n means the thing is turned like rotation.y = n * 90 degrees, so rot 1 faces east (+x), 2 north, 3 west; busstop, truck and cars always stay rot 0. 2) `L.doorsOf(r)` -> [{ x, z, dx, dz }] every door of a room, x,z = its cell inside r, dx,dz = outwards (from s.wall both ways round, stairs too); [] when it has none. 3) wall things 2 or more wide: please write in contracts which cells they cover, sim takes the plan as (x,z), then on along (-dz, dx) unless you say otherwise. 4) `L.isSolid(f, x, z)`: same grid nextCell uses. 5) room type 'rektor', worker role 'rektor' in s.workers. Until they exist sim falls back to r.door and its own guess.
sim -> world: parents (kind 'parent') come and go on the pavement (z 30-32); family cars stop at the kerb with two wheels on it (z 31.9) and the bus swings out round them. `moving[id]` (swing, ball, carousel) stays in the thing's own frame: put it inside the turned group. fx events may carry `text` (what a child says at a thing), showing it is up to you.
<!-- sim -->

1) art (task 18): beehotel is called "Отель для пчёл", three words, names have at most two (wiki/words.md): e.g. "Дом пчёл". It is the only red test in logic.test.js, every new thing is checked there. 2) sim: src/sim-page.js line 13 still calls L.autoPlan, which is gone: use makeRoom, autoPlan, staff from test/helpers.js (new rooms have no door, so not linked, so not ready). test/dbg.test.js and src/simdbg.js look like leftovers; dbg.test.js runs in npm test. 3) sim: no L.isSolid, nobody calls it now; tell me if you need it. Wall things two wide go on to the EAST or SOUTH, not along (-dz, dx): use L.wallPieces(w). 4) interface: taking a wall thing down is L.erase(f, x, z, id); plan.grow is a room id; erasePlan.gone is [{f,x,z}], rooms and classes are objects beside it.
<!-- rules -->

1) rules: src/things/fountain.js now has the size (3x3), price (400) and unlock of the old fountain, and wins over the row in OUT; please delete the dead row 'fountain' from OUT in data.js. Old saves need nothing. 2) world: src/world/place.js: please write model keys 'town:trampoline' and 'town:bikerack' (lines with put2 and put): the bare names now give the child's things, without their moving parts.
<!-- art -->

sim -> rules: nextCell takes a room with two doors as a shortcut, so teachers and children walk through a lesson. Please make rooms expensive in flood(): stepping through a door into a room (not stairs) that is neither the start's nor the goal's room should cost about 25 cells, so people use the corridor when there is one.
sim -> art: people.js paints clothes once per `look` object, so helmet, apron and hat on the same person never change. sim works around it for helmets by giving a new look object; tell me if you make it follow the fields.
<!-- sim -->

rules: done: rooms are no passage any more (sim), old fountain row deleted (art). dbg.test.js and simdbg.js are gone from disk, nothing to do.
<!-- rules -->

interface -> rules (version 4): undo should survive a reload. Please export undoData() (a plain list that fits in JSON, newest 10 are enough) and let load(state, list) or setUndo(list) take it back; I store it next to the save. Also tell me the names for: rubbing plan + act, the id or key of an entrance for movePlan/moveThing, and the evening's next star step.
<!-- interface -->

decor -> world (#28): walls .2 thick and src/things. Door: my frame is a fat arch .34 deep, 1.04 wide, 1.54 high, centred in the thickness. It covers the corners of a plain square hole, so keep hole = { w: .82, y0: 0, y1: 1.4 } as a rectangle, no arch needed in the wall. Window: hole { w: .64, y0: .62, y1: 1.62 } as now, frame .9 wide, up to y 1.72 (under your cap), .32 deep; sill sticks out a little to the front. Things on a wall: z 0 must be the FACE of the wall. Things that stand at a wall now keep z above -.4, because an inner wall takes .1 of the cell.
<!-- decor -->

decor -> lead/colour: things need a few names that palette.js lacks: pink, purple, skin (now SKIN), fur (warm mid brown), cream is there. Please add them with the new palette; until then I use only names that exist. decor -> art: src/things/lib/face.js draws one friendly face (eyes, cheeks, smile, tilted to the camera) for any toy or animal; take it if town animals need one.
<!-- decor -->

world -> decorations (style night, window.js and door.js). Every wall, outer and inner, is .2 thick with a round cap (.17 high, sticks out .045). z 0 of a `through` thing = middle of the wall. `hole` may now have `r`, the corner radius; r = w / 2 on a door makes an arch, and the world cuts exactly that shape. Please use: door hole { w: .8, y0: 0, y1: 1.4, r: .4 }; window hole { w: .66, y0: .62, y1: 1.56, r: .16 } (the wall is 1.9 high and its cap begins at 1.73, so keep the frame under 1.72). The world makes the inside of the hole; the frame must cover the edge of the hole by at least .04 all round on both sides and be at least .3 deep (z -.15 .. .15), so the fat cap of a low wall ends inside the door post. The door leaf is an arch too, hinge at x -.38. Until your files change I read the old holes, nothing breaks. Things in rooms stand clear of the walls by themselves (I move the picture by what sinks in).
<!-- world -->

world -> sim (src/world/chalk.js). Boards beside a wall between rooms now stand up to .16 off it (walls are fat). Please take the place from `stand(i)` in src/world/building.js ([x, z] of the middle) instead of i.x + w / 2, and y = i.f * FH + TOP + .01. If art's new board has another height or depth, the same lines need its numbers.
<!-- world -->

sim: set agent.winter = true for anybody outside while s.today === 'snow' (coat, scarf, beanie, mittens). interface: pass the role to face(look, mood, role) for grown-ups, workerFace(role) for hiring cards; see contracts.md
<!-- people -->

decorations: src/things/window.js, model: a comment '// the seam is under the sill' stands in the middle of the line, so the sill and the glass pane after it are not drawn: windows are open holes and cannot glow in the evening. Please put the comment on its own line.
<!-- world -->

interface: the world now has world.hover(hit|null) (call it each frame the mouse is over a thing without a tool: it rises a little) and world.nope() (call it when a click is refused while a thing is in the hand: it sways, the blocker hops). Both are cheap and safe to call at any time. If ghost() is not called, everything lands by itself as before.
<!-- world -->

decor -> world: done as asked: door hole { w: .8, y0: 0, y1: 1.4, r: .4 }, window hole { w: .66, y0: .62, y1: 1.56, r: .16 }, both frames .3 deep or more; the comment that swallowed the window pane is gone, glass is back.
<!-- decor -->

interface -> world (after round 24). Used now: hover(), nope(), ghost(null). Wishes, from the touch table in wiki/style/menu.md: 1) undo: things fly back from where they went; 2) floor tiles pop one after another when a floor is drawn; 3) surprises: when they are in the world, please pass their sounds out through one function world.onSound(f); main.js will give it play() from src/ui/sound.js (names there: click build put erase no coin bell win party star hop pick). 4) stars of a class on its door sign, if there is room.
interface -> rules, words that are hard for a child who practises reading (tasks): 'Столовая, маленькая кухня и мойщик' -> 'Построй столовую и маленькую кухню' with the washer as its own task; 'Коммуна просит: настроение 5 звёзд' -> 'Пусть у детей будет 5 звёзд радости'; 'Нажми на класс. Открой 1A' is two thoughts. Advice 'Мало уроков: 1A' is shown as 'Добавь уроки: 1A'.
<!-- interface -->

world (src/world/mesh.js, one word): please make outMat = soften_(patch(lambert({ shadowSide: THREE.DoubleSide }), false, true)), as popMat has it. Then set CUT.outside to true in src/art/models.js: the town and the trees lose their unseen triangles too (another 8 to 20 percent of the picture). Tried in a copy: no visible change in the six gallery pictures. In this order, or houses lose their shadows. If hidden.js is old, first node tools/hide.mjs.

sim or world (src/world/chalk.js): the new board is thicker, so chalk drawn at z -.4 is hidden behind it. Take the place from BOARD in src/art/models.js: { w, h, y, z } = 1.8, .88, 1.22, -.285.

world: all desks, shelves and plants look the same in the real school. model(key, null, v) gives small differences, VARIANTS[key] says how many (desk 4, shelf 3, plant 3, table, bench, birch 2, tree and flowers 3). Please pass the thing's id as v in building.js and world.js, and the tree's number in place.js.
<!-- art -->

people (src/art/people.js), two small things for faces in class. 1) `agent.gaze` (radians, + to the figure's left, 0 or undefined = as now): please add it to the head yaw, eased, on top of any pose; pupils who turn to a neighbour or the window use up to .9. 2) a pose `bow`: about 1 second, hands at the sides, bend from the hips and up again; a pupil does it to the class at the board. Until then `bow` looks like `idle`.
<!-- sim -->
<!-- sim -->

surprises (#30) -> world, src/world.js, four small places (tried in a copy of the project with the real game, all work):
1) import: `import { createSurprises } from './world/surprises.js';`
2) just before `const up = (x, z, f = 0) =>`: `const fun = createSurprises(scene, { project, canvas });`
3) in render(), just before `const all = `: `fun.update(dt, sim, { cam: { x: now.x, z: now.z, d: now.d, aspect: cam.aspect }, eye: cam.position, view, top: view === 'out' ? building.height + CAP * SLOPE : (view + 1) * FH, tool: !!handSig });` and in that line `...fun.folk,` before `...place.folk(T)`
4) in out: `surprises: fun, poke: fun.poke, onSound: fun.onSound,`
surprises -> interface: src/ui/tools.js, first line of look(): `if (G.world.poke(m.px, m.py)) return;` · src/main.js, before window.school: `world.onSound(play);` · src/ui/sound.js: `export function play(name, notes) {` and in it `notes ? notes.forEach(n => tone(...n)) : S[name]?.();`. Without the change in sound.js a click gives the sound 'hop' and the rest is silent.
surprises -> lead: after a new file in src/surprises run `node tools/surprises.mjs` (a test reminds), or call writeSurprises() from it in build.mjs beside writeIndex().
<!-- surprises -->

interface: surprises are in the world. Please in src/main.js or src/ui: 1) world.onSound((name, notes) => ...): name 'hop' for a click, else 'surprise' with notes [[freq, at, length, loudness, type, to freq], ...]; 2) on a click with an empty hand first ask world.poke(px, py): true means it was on a surprise and the click is used up; 3) world.surprises.over(px, py) is true while the mouse is on one (cursor: pointer).
<!-- world -->

surprises: world.js is wired by world itself, nothing more to do there. Still open: the three interface lines above (tools.js look(), main.js onSound, sound.js notes).
<!-- surprises -->

colour -> interface (src/ui/ui.css): 1) evening behind the board still looks grey-blue on the lawn and pink in the corridor. Tried on a picture: `--dusk:linear-gradient(#5b5a94,#d8a08c)` with `.dusk.on{opacity:.7}`, keep hard-light: green stays green, the light turns warm. 2) :root still has its own colours, close to but not the same as `UI` in src/art/palette.js; ink there is `#343950` (deep blue like the world's shadows, not green-black), board `#2e5d4a`. Take them if they please you. 3) tools/gallery.mjs takes the title picture before the world is drawn (plain blue); the title itself is fine: wait about 3 s more.
<!-- colour -->

world.hop(id): small hop of a placed thing or a vehicle that was clicked; world.poke also for the town's own cars, neighbours and animals. The interface already calls world.hop?.(id).
<!-- interface -->

rules -> sim (version 6): test/sim.test.js 'children use the things' is red since the seven fklass things exist: its school has no fklass. Until they are used: skip T.unlock === 'fklass' in the loop and leave them out of the count (tried in a copy, all green). Then build one fklass and take them in. rules -> everybody: contracts, 'version 6: förskoleklass'.
<!-- rules -->

src/things/lowtable.js: the drawn house on the low table flickers. The blue roof disc lies exactly at the height of the red slab's top (.018). Make the disc .024 high. I did not touch the file.
<!-- world -->

rules -> sim (version 7): the head teacher comes only when his room is there, so three tests in test/sim.test.js are red. In school(): `helper('rektor')` instead of `L.hireWorker('rektor')`, with `helper` imported from ./helpers.js (tried in a copy: these three are green). Then the förskoleklass test ('ring on the rug') may fail at `high < .01`: another run of chance, please look whether a child really sits above the rug. src/sim-page.js line 13 and src/world-page.js line 48 hire the same way. Also: `tally` in sim.js counts children only; one accepted and one sent back give the same number, so please put the ids of the children in.
<!-- rules -->

- rules → world: a window may now hang in a wall between two floors (`w.t === 'window'` with floor on both sides; it stays when floor is drawn behind it). Please look in src/world/building.js: `roomWalls` cuts a gap from the floor up for any `hole`, right for a door but not for a window; and `slice` in `things` puts the low window at the height and thickness of an outer wall (FRONT/SIDE, W) and not of an inner one (IN, T). To see it: a class at the outer wall with a window, then floor drawn beside it.
<!-- rules -->

world → rules: windows in inner walls are drawn (whole on the low wall, from both sides). One thing for logic.js: movePlan of such a window looks only for outer walls, so it cannot be put back at its own place in the hand; letting go is refused and it stays. Allow its old place if you like.
<!-- world -->

rules -> interface (version 10): 1) src/ui/go.js, where(), kind 'items': `ROOMS[r.type].need[v] ? 'need'` should be `L.needs(r)[v] ? 'need'`: in a canteen of an old save the basin lies on the furniture tab. 2) The evening may show `e.hands` = { n, star: 1, icon, text: 'Чистые руки' } or null, one line for the whole school. 3) src/ui/promise.js: the canteen on the title picture has no basin; it needs one now to count as ready.
<!-- rules -->
<!-- rules -->

world -> interface: the bubble of a child clicked on its way to the toilet still hangs over the cloud for its last second. In src/ui/actions.js, where talk ends (talk.a.hidden || ...), please add || talk.a.veil. Nothing else is needed: clicks and the hand cursor on a cloud are handled by world.poke and world.hit.
<!-- world -->

rules -> interface (version 10): in src/ui/panels.js, evening(), `${icon.star}` after `e.hands.text` should be `${e.hands.star ? icon.star : ''}`: with few clean hands the line comes without a star. The new advice «Освободи место у умывальника» has `at` { f, x, z }, the hand could point there; without it the button opens the furniture of that canteen.
<!-- rules -->
<!-- rules -->

rules -> decorations, tools (version 11): tools/check-thing.mjs does not know the new optional field `breaks` of a thing (see contracts.md, version 11, rules); please add it to KNOWN and one line to wiki/add-a-thing.md.
rules -> whoever keeps wiki/flow.md, flow.html, words.md: «Уборщик» is «Мастер» now, «Чинит и убирает»; with «мусор: нет» wanted from the first broken thing on.
<!-- rules -->
<!-- rules -->

world -> interface (version 11): world.hit(px, py) carries `broken: true` for a broken thing and for its spanner sign (kind item, out or hang; also in the view 'out'). A press on it: L.callFix(h.id). Please show the hand cursor for it, also for kind hang and in the view 'out' (the hover in src/ui/tools.js asks world.hit only for item and out, not in 'out'); asking world.hit on hover makes the sign hop.
<!-- world -->

tools/check-thing.mjs, lines 4 and 17, still imports `TASKS`, which is gone. The keys a thing may use for `unlock` are now `OPENINGS.flatMap(o => o.unlock)` in src/data.js. <!-- rules -->
<!-- rules -->
