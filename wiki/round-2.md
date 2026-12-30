# Round 2: what the two playtests changed

Read `playtest-start` and `playtest-late` for how to repeat each fault. Decisions by the lead; the shared names below are contracts.

## Principle
When something goes wrong at school, the game says what and what to do, in 5 words, and points at the button. No "win" sound for a bad result.

## Shared names
- `L.movePlan(id, f, x, z)` / `L.moveThing(id, f, x, z)`: pick up furniture or an outdoor thing and put it elsewhere, free, same rules and undo as placing. `world.ghost({tool:'move', key, plan, f})`.
- `L.autoPlan(c)` returns { ok, need }: how many teachers are missing for a good day.
- `L.advice()` → [{ key, icon, text, point }] worst first: class without lessons, too few teachers, crowded canteen, no lunch, litter and no cleaner, unfinished room, no toilet. Used by the evening panel and before the day starts.
- `L.seats()` → { have, need } for the canteen. Crowded lowers the mood, and a second canteen really is used.
- `s.today`: key of today's surprise or null. World and sim show it: snow = white ground, snowmen; moose = a moose on the grass, children stare.
- `sim.startDay({ min })` resumes a day at that minute with everybody already in place. The save keeps the minute (`s.min`, null in the evening).
- `L.finale()` true once after the last task → sim.party(): everybody comes out, cheers; world.fireworks(seconds).
- New OUT keys to spend money on, unlocked after the stadium task (all in "everything unlocked"): `rink` Каток 8x5 1500, play 8 · `climb` Скалодром 4x2 1200, play 4 · `pond` Пруд с утками 4x3 800, decor, solid · `moose` Статуя лося 2x2 2000, decor, solid. Spots: rink = skating along an ellipse radius 3.2 x 1.7; climb = wall on the north edge 2.4 high, climbers on its south face at x -1.4 -0.5 0.5 1.4, moving up and down 0.2..1.7 (animation `climb`, skating is `skate`). pond has 3 ducks as parts(), moved by the world.
- Words: "Обставь за меня", "Заполни за меня", erase tool "Снести". Picking up litter is a plain click; the first litter of a game gets the pointing hand once.
