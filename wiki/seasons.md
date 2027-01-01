# Seasons, festivals, guests (version 16)

The wishes:
- Four seasons. Each: 10 school days, 1 day of festival, 1 day of holidays when the school is empty.
- Each season has its own clothes, and each festival its own costumes. In winter snow falls and a skier passes.
- Festivals as in Sweden. Three days before, the school can be decorated, with a few things made for that festival only (a tree and Santa for Christmas).
- No lessons on the festival day: a small feast.
- Once a season a guest comes to every class: a doctor to one, somebody else to another, spread evenly over the days. One gets ready for a guest, too.
- The two never meet: guests early in the season, the festival at its end. Both are small side missions.

Rules that hold here as everywhere: the child places everything by hand, nothing decorates itself; few words, big; no reproach when something was not done; nothing is lost; old saves go on.

## The year
| Day of the season | |
|---|---|
| 1 | first school day, the new season is announced |
| 2 to 7 | guests |
| 8 to 10 | school as always, and the festival shelf is open: decorate |
| 11 | festival |
| 12 | holidays |

A year is 48 days and begins in autumn, as school does. An old save begins with day 1 of autumn on the morning it is opened (in the middle of a day: that day is day 1).

| Season | Outside | Festival | Costumes | Main thing | Holidays, the school is empty |
|---|---|---|---|---|---|
| Осень | green at first, then yellow and red trees, falling leaves, a little rain | День булочек (kanelbullens dag) | bakers: white hat, apron | a giant cinnamon bun | people with mushroom baskets, a moose walks over the yard |
| Зима | snow on ground, roofs, trees, fences; falling snow; lights in windows | Люсия и Рождество | white gowns with a red sash, one crown of candles, star boys with pointed hats, some small tomte | a big Christmas tree | skiers, children on sledges |
| Весна | snow melts, puddles, then flowers, blossom, light green | Пасха (påsk) | Easter witches: headscarf, apron, painted cheeks, broom | a giant painted egg | kites, bicycles, lambs or hares |
| Лето | as the game looks today | Мидсоммар | wreaths of flowers, white and light clothes | the maypole | rubber rings by the stream, ice cream car |

Everyday clothes outdoors: autumn rubber boots and raincoats or jackets, winter coats, hats and mittens, spring light jackets, summer short sleeves, caps, sun hats. Coats come off indoors.

## Guests
- Each class gets one guest a season. Days 2 to 7, spread evenly: with 6 classes one a day, with 9 one or two. A class opened later takes one of the days that are left, or waits for the next season. The guest of a class is one it has not had yet, and no guest comes twice in a season while there are others.
- Eight guests: врач, пожарный, писатель, учёный, музыкант, ветеринар (with a puppy), лесник, космонавт.
- Getting ready: from two days before, a card says who comes to which class. Two things are to be put into that class by hand, both free: the thing of the guest (floor, 1 x 1) and the children's sign VÄLKOMMEN (wall). They can stand anywhere in the room. In the evening after the visit they are gone by themselves.
- The visit is the first lesson of that class. The guest comes through the gate, walks to the class and shows something for everybody to see; the children do something with it; the teacher stands aside. Ready: the long, funny visit, the class gets joy and learning, and there are 60 coins. Not ready: a short visit, children are pleased all the same, no coins.

## Festival
- From day 8 a card: «Скоро День булочек. Укрась школу», and a shelf with the five things of this festival. One is the main thing (yard, one only); the others are for walls, rooms and yard. Cheap: 20 to 60 coins.
- What is bought stays yours: on the first morning of the next season everything goes into a box, and next year it is put up again for nothing.
- Goal of the side mission: the main thing and 5 more. It counts on the card, and never blocks anything.
- The day: no lessons, nothing breaks, no choice event. Parents bring the children, all in costume, staff too. A procession, a dance round the main thing (without one: in the yard before the entrance), then something to eat, confetti. Autumn: a parade with buns. Winter: the Lucia procession, candles in front, then round the tree, a tomte with presents. Spring: witches with brooms and an egg hunt. Summer: the frog dance round the pole, parents too.
- The evening: joy for all classes, more with more decorations (a little even without any), and coins when the goal was met (200).
- With no class open there is neither festival nor guest: the days go on as school days.

## Holidays
Nobody comes to school. It is a good day for building: no plan, no wages, no food, nothing breaks. The world outside is at its most lively. The day is short, and a big button ends it at any time.

## Contract
Rules (src/logic.js, tables in src/data.js). Pure, no three, no texts elsewhere.
- `L.calendar(day = s.day)` -> `{ season: 'autumn'|'winter'|'spring'|'summer', year, day: 1..12, kind: 'school'|'feast'|'holiday', decorate: bool, left }`; `left` = days until the festival (on the holiday: of the next season). Without a class `kind` is 'school' and `decorate` false. A day that has begun (`s.min` is set) keeps its kind, whatever opens or closes. `SEASONS` in data.js: id, name, icon, feast `{ id, name, icon, main, things }`. Order autumn, winter, spring, summer.
- `L.visits()` -> `[{ cls, room, grade, day, in, guest, slot, needs: [{ t, done }], ready, over }]`, the nearest first, `in` = days until it, today 0; only what is announced. `slot`: place of the plan (from 0) of the first lesson, where the visit happens; 0 when the class has no lesson. `over`: it was today. `L.visitOf(classId)` the one of today that still has to happen, or null. `GUESTS` in data.js: id, name, icon, thing. `L.visited(classId)` is called by sim when the visit is over and gives the reward once: `{ ok, ready, coins, happy, smart }`. The coins are there at once (animate them), joy and learning come in the evening. A visit that sim did not report is closed by `endDay()` with the same reward.
- Things: the one table is `FESTIVE` in data.js, by key: `{ feast | guest, main?, name, place, size, cost, solid? }`. The file src/things/<key>.js brings model, parts, move, use and repeats name, cost, place, size and solid exactly as there (tested); `feast`, `guest` and `main` are not written in the file. Until a file exists the rules leave that thing out (a guest with nothing to put up gives no card). `ITEMS[k]` and `OUT[k]` then have `feast`, `guest`, `main`. `addThing(k, FESTIVE[k])` makes a stand-in for tests. The maypole is the main thing of summer and, like the Lucia wreath, an ordinary thing: always for sale (90), never in the box, and the wreath does not count for the goal. They are not on the usual shelves: `L.unlocked(k)` is false for all of FESTIVE, always. `L.feastShelf()` -> `[{ t, name, cost, owned, free, placed, main }]`, `free` = in the box, costs nothing; empty outside days 8 to 11. `L.guestThing(t, classId)` may be placed only in that class and only while announced. Placing goes through addItem, addOut and addWallThing as always, with undo; out of time: «Не сейчас. Жди праздника», in a wrong room: «Поставь в класс 2A». A decoration taken down, or whose room, floor or wall goes, lands in the box (`s.box`), never coins back; only undo gives the coins back. Moving is always possible. A thing for a guest goes in the evening after the visit, also when its class is gone.
- `L.feastReady()` -> `{ main, n, want: 5, done }`. `L.endDay()` closes every kind of day, its result has `kind`, `feast: { n, coins, star }` or null, `visits: [...]`, and `boxed: n`, how many decorations went into the box (0 but on the first morning of a season). `feast` also has `joy`; `visits: [{ cls, guest, ready, coins, happy, smart }]`. On the holiday `rows` is empty, `pay` and `food` are 0, `state` is 200, nobody joins or leaves the queue, applicants stay. Festival and holiday neither count nor break the clean days. `feast.coins` and the coins of visits are not part of `state`.
- `L.side()` -> the small card, or null: `{ kind: 'guest'|'feast', icon, text, a, b, point, cls?, room?, f? }`; `point` is `['items' | 'walls', t]` for a guest, `['feast', t]` for the festival, null when all is there. `dayCheck()` is null on festival and holiday. A guest comes first, then the festival; the nearest day wins.
- Choice events: `snow` only in winter, `lucia` no longer begins; none on days 10 to 12 or on a day with a visit.
People: see "People" below.
World: asks `L.calendar()`; `world.season(id, day)` only for the preview pages. Colours of a season change softly with the day.
Sim: `sim.startDay()` looks at the kind of day itself. `sim.clock.kind`. Events `visit` `{ cls, guest, on }` and `feast` `{ step }` for sound and interface.

## People
src/art/people.js draws; src/art/wardrobe.js holds clothes, costumes, guests and carried things; src/art/feast-poses.js the poses. All fields may change at any time.
- `a.wear`: 'autumn' | 'winter' | 'spring' | 'summer' outdoors, undefined indoors. `a.winter = true` still means winter when `a.wear` is empty. What somebody wears hangs on `a.look` only, so it stays the same from day to day.
- `a.costume`: 'bun' | 'lucia' | 'easter' | 'midsummer', for children and grown-ups, indoors and out; goes before `a.wear`. `a.part`, with 'lucia': 'crown', 'star' (carries the star by itself), 'tomte' (a grown-up gets beard and sack). A bike helmet goes over every hat.
- `a.hold`, a thing in the hand while standing, walking, running, in `parade`: 'candle', 'bun', 'gift', 'book', 'puppy', 'guitar', 'star', 'broom', 'flag', 'staff', 'flask', 'eggs', 'mushrooms' (baskets), 'medkit', 'hose'. undefined = what belongs to the costume or guest, false = nothing. Put away by itself when the hands are busy (tray, ball, bike) and mostly when seated.
- Guest: `a.kind = 'guest'`, `a.ref = { role: id }`, `a.look = guestLook(id)` (face.js; `workerFace(id)` is the portrait). Each carries their thing. The pose of the show is `SHOW[id]` (people.js): doctor `heart`, firefighter `hose`, writer `read`, scientist `pour`, musician `drum`, vet `stroke`, ranger `horn`, astronaut `space`.

Poses, `a.anim`. Place is `a.x a.y a.z`, direction `a.rot`; all stand on the floor unless it says otherwise. "Moves": sim moves the person, the legs follow the speed and stand still when it stops.

| Pose | Needs from sim |
|---|---|
| `parade` | moves, one behind the other, about .8 apart; `hold` 'candle' or 'bun' |
| `ring` | `a.ring = [left, right]`, the agents beside them (both must be in `ring` too); neighbours .5 to .75 apart; rot to the middle; moves along the circle. Left is the next one counter to the clock seen from above, when looking to the middle |
| `frog` | on the spot or moving slowly; everybody hops at the same time |
| `seek`, `find` | `seek` moves, `hold` 'eggs'; `find` 1.5 s from `a.age` 0 facing the egg, then the egg stays up. Hide the egg of the world at .45 s |
| `fly` | riding a broom, hovers by itself; moves. Used with any costume, brings its broom |
| `eat` with `hold` 'bun' | eats the bun, standing or seated |
| `give`, `take` | two people face to face, about .75 apart. `give` with `hold` 'gift', `age` from 0. At the hand-over set `hold` false for the giver and 'gift' for the one in `take` |
| `heart` | the patient .55 in front. The bag stands on the right |
| `hose` | free space in front; the world draws the water (src/world/spray.js) |
| `read` | the class in front |
| `pour` | rounds of 4 s from `a.age`; the puff comes at 2.2 s (sound; the world draws the cloud) |
| `drum` | the drum .5 in front; the guitar hangs on the back |
| `stroke` | .6 free in front: brings the puppy, which stands on the floor |
| `horn` | rounds of 3.4 s from `a.age`; sounds from .6 to 2.2 s |
| `space` | .6 free all round, floats .2 above the floor |
| `ski` | moves along rot; `a.slope` = angle of the ground in radians, down in front is plus: above .1 crouches. Skis and poles come along |
| `sledge` | moves along rot, `a.slope` tilts it; when it stands still, holds on. Brings the sledge |
| `kite` | stands or runs; `a.wind` = the way the wind blows, as rot. Kite about 1.5 away and 2.3 high |
| `tube` | `a.y` = the water. Lies in the rubber ring |
| `walk` with `hold` 'mushrooms' | nothing more |

Cost: clothes and costumes cost about as much as the winter clothes did before, some .6 ms a frame more than indoor clothes (100 people, slow graphics card).

## World
The world asks `L.calendar()` itself every frame. Nothing is built again for a season: src/world/season.js turns the day into some numbers (`KEYS`, a line between days; the hour counts too), the graphics card does the rest. A new season takes one frame.
- Preview pages: `world.season('winter', 5)`, with a third word `'feast'` or `'holiday'` for the kind of day; `world.season()` gives it back to the calendar.
- **What changes colour is told by the colour of the model**, once for every corner: light leaf greens turn yellow, red, white; grass and low plants wither; dark fir green (`C.pine`, `C.green`) stays and carries patches of snow; brown and grey near the ground is a road or path and stays swept; light blue that looks up is water and freezes. Snow lies on everything outdoors that looks up. So a new yard thing needs nothing, if its leaves are `C.leaf`. Something outdoors that must stay green should be `C.green`.
- Colours: `SEASON` in src/art/palette.js. Falling snow, leaves, petals and rain: src/world/drift.js; nothing falls in an open storey or through a roof. Which day brings which weather: `SNOWS`, `RAINS` in season.js. The event «Много снега» makes it thick.
- Whoever is outdoors (`!a.inside`) and has no `a.wear` of their own is dressed for the season in world.js while drawing; `a.costume` still goes first. sim need not set `a.wear`.
- Day 12: src/world/holiday.js, drawn from the calendar alone. sim has to keep the school empty and the queue at the gate at home. Pickers, skiers, kites and runners look for a way round what is built; the hill for the sledges needs free lawn of about 6 by 9 cells and is left out if there is none. Surprises of that day: moosewalk, skier, hares, icecream.
- Festival things on a wall that is drawn low hang down its front (hang.js).

## Sim

src/feast.js (festival), src/visit.js (guests), both started by src/sim.js. All times are seconds at speed 1; at the usual speed .6 a day takes 1.7 times as long.

What the interface needs:

- `sim.startDay({ min })` is the same for all three kinds of day; `sim.clock.kind` says `school`, `feast` or `holiday` also before the day begins. `sim.clock.slot` stays -1 on a festival until the way home (6) and on holidays all the time. `dayEnd` comes as always, its result has `kind`, `feast`, `visits`, `boxed`.
- `sim.endNow()`: ends a holiday at once (true, `dayEnd` is sent inside the call). On any other day, or when no day runs, it does nothing and gives false. Left alone, holidays take 60 s, the clock goes from 7:30 to 14:30.
- Event `feast` `{ step }`, in this order: `come` 31 s, `parade` 33, `dance` 25, `show` 27, `food` 19, `cheer` 6, `home` until the last child is gone; 180 to 210 s in all (a school day: about 235). A day loaded in the middle sends the step it begins with, then the rest. `sim.feast.step` is the step now, or null.
- Event `visit` `{ cls, guest, on: true, ready }` when the guest begins, `{ cls, guest, on: false, ready, coins }` when it is over; `L.visited(cls)` has been called then, do not call it again. With the second event of a ready visit comes an `fx` with the coin.
- `fx` events of guests carry `text` (at most four words, such as "Там лягушка!"). The world does not draw it; `sim.thought(id)` has the same words for whoever presses the person.
- `sim.feast.plan?.m` `{ x, z }` is the middle of the dance, a good place for the camera; `sim.visits.list` `[{ cls, guest, slot, ready, a, step }]` are today's visits, `a` is the figure or null.

Visits:

- The first lesson of the class is then always in its own room, also when the plan says gym or music, because thing and sign hang there. `sim.visits.here(c, i)` is the visit of class c in lesson i; without one it is `L.lessonRoom(c, i)` as before.
- The guest comes in time to wave at the door. Ready: children stand in half rings, `hello`, `show` (by turns or together, see SAY and `show()`), `joke`, `bye`; it starts when most children are there and ends before a class has to set off to another house. Children of a class with a guest in the first lesson come to school a little sooner. Not ready: eight seconds at the board, then the ordinary lesson.
- The thing taken away in the middle of the show: the guest goes on at the board's side, nothing is lost.

Festivals:

- Costumes from the start of the day until the evening. Winter: one crown (if that child is late, another one takes it), one star boy and one little tomte for every 12 children, six at most, one grown-up tomte with the sack.
- The middle is the main thing, or the widest free place near the entrance. Rings of 3.2 m and up, one in the other, each goes the other way round; where something stands in the way a ring is a piece of one and sways. Best for the player: four free cells round the main thing. If one place is too small, a second circle forms elsewhere.
- Special: autumn a wave of buns and the best one; winter presents handed on from ring to ring; spring flying, then looking for eggs (`sim.feast.eggs`, drawn by src/world/eggs.js); summer the frog dance, where the parents hop along from where they stand.
- Children look at the player's decorations, indoors too, while they wait and after eating. Nobody does anything else: no toilet, no canteen, nothing breaks.
- Parents of grades F to 3 stay all the time and take their child home. Bicycles stand near the street on this day.

One walks round the pole of `maypole` and through the middle of `flowerarch` (`HEART` in logic.js); before, people walked through both.

## Interface

src/ui/year.js holds all of it: calendar, card, board of a new season, what the evening says, sounds. The rest of src/ui/ only calls it.

- **Left column** (`.year`), under the purse: the calendar, below it the card. Where the board is wide, the column begins under the board, so neither covers the other. Panels push it out to the left.
- **Calendar**: picture and name of the season, ten small squares, then the festival (its main thing) and the holiday (a suitcase). Today is yellow. A press opens the board of the season with the twelve days.
- **New season**: the board comes by itself once, on the first morning, as soon as nothing else is open (`s.seenSeason` in the save). Also in a new school, and when an old save begins its year.
- **Card**: `L.side()`, on the holiday a card of its own. Full while nothing is open; with a shelf or a thing in the hand only pictures. Guest: portrait, when, who, which class, the two things, a tick on what is there. While the guest is in the class a press shows the class, during the festival the dance.
- **One door**: `go()` knows `['feast', t]` (shelf of the festival) and the things of a guest (tab «Для гостя» in the shelf of that class, only while the guest is announced). The card offers another decoration each time, those in the box first. «Праздник» also stands first on the shelf below; on a screen narrower than 70 rem only the card leads there.
- **Day**: the button says «Начать праздник» or «Начать каникулы». At the clock stands the step of the festival. The view goes to the dance once, not while a shelf is open, something is in the hand, or the player moved the view in the last 12 seconds. On the holiday «Закончить день» calls `sim.endNow()`.
- **Evening**: the sum has its own places «за праздник» and «за гостей», since these coins are not in `state`. What was not prepared is not mentioned. Festival and holiday give no advice.
- **Task of the broken thing**: on a festival or holiday it waits (`s.mend.wait`), the board says «Отдыхай. Новое задание скоро»; `endDay()` begins it on the next school day.
