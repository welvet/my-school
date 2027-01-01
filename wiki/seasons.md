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
People (src/art/people.js): `a.wear`: 'autumn'|'winter'|'spring'|'summer' for outdoors, undefined = indoors. `a.costume`: 'bun'|'lucia'|'easter'|'midsummer', all day, over it nothing. `a.part` for a special one: 'crown', 'star', 'tomte'. `a.kind 'guest'` with `a.ref.role` = guest id. `a.winter` stays as long as anybody uses it.
World: asks `L.calendar()`; `world.season(id, day)` only for the preview pages. Colours of a season change softly with the day.
Sim: `sim.startDay()` looks at the kind of day itself. `sim.clock.kind`. Events `visit` `{ cls, guest, on }` and `feast` `{ step }` for sound and interface.
