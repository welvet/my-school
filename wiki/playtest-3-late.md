# Playtest of version 3: old school, big school

By `late3`, 30 December, source as of 23:30. Real mouse at 1366x768, a look at 1920x1080. Steps: `shots/late3-01` to `late3-12.mjs`, pictures `shots/late3-*.png`.

**Verdict: yes, it is fit to give to a child tonight. Nothing blocks.** Fix fault 1 first if there is half an hour: it damages the child's own school. If the child will continue an old school, say so because of fault 2.

What was prepared in code: the clock was run fast for most of each day (parts of days 1 and 2 ran at the real speed 4), and the subjects of three waiting teachers were changed so that gym and workshop were used. Building, furnishing, hiring, opening classes and planning were done with the mouse. Pictures and tables marked "watch" come from a check of every person at every step.

## Blocks
None. No page error in any run.

## Hurts
1. **A second click with Снести in the same place takes the floor.** `late3-12-same-spot`
   Repeat: Снести, click a window in the south wall, click again without moving (0.3 s later). The first click takes the window, the second takes a piece of floor: the outside wall gets a notch into the corridor. The label is hidden at that moment, so nothing warns. A child double-clicks. Undo brings it back. `ui/tools.js`: after one erase, ignore clicks in the same place until the mouse moves (`quiet` hides the label but not the click).
2. **An old school still has all its windows, and they go only one by one.** `late3-01-v1`
   Repeat: load `test/v1-save.json`: 95 windows on two storeys. Pulling Снести along 11 windows takes one. Removing them all is 95 clicks, and Undo remembers 40 steps. This is by design ("must look as before"), but a player who continues an old school sees "windows on all walls" and will think it is the old game. A new school starts with 0 windows (checked). `logic.js` (fromV1), `ui/tools.js` (pulling the eraser along a wall).
3. **After placing something, the tabs of the tray are gone.** `late3-04-after-esc`
   Repeat: Мебель, Класс, put a desk, now try to get a toilet. The tabs (Класс, Туалет, Столовая...) and the names of the tiles are hidden, also after Esc. The only way is to press Мебель twice. Every new room needs this. `ui/hud.js` (`slim`), `ui/ui.css` (`.slim .groups`).
4. **A wide wall thing says "Стена занята" beside a free place.** `late3-08-hat-refused`
   Repeat: a free piece of wall two cells wide, with a door to its left. Hold Вешалка over the left half: red, "Стена занята". Over the right half: it fits. Same for drawings, map, letters, hats, ukuleles. `ui/tools.js` (`wallPoint` gives the middle of the cell, not the mouse), `logic.js` (`wallThingPlan` takes the first of two equal places and does not try the free one).

## Small
5. With the tray На стены or Мебель open the camera goes far away; the school is about a third of the screen's width and wall things are tiny. The wheel helps. `late3-04-f0`, `late3-08-hat-refused`. `ui/game.js` (clearTray)
6. While a day runs, the task board has a third line and covers the tops of the back rooms: boards and windows of 1A and 1B. `late3-02-lesson1`. `ui/hud.js`, `ui/game.js` (showSchool)
7. Signs and other things cover each other: MATSAL is drawn over the hat shelf, "Открыть" over IDROTT, the entrance roof over REKTOR on storey 2. `late3-08-play`, `late3-08-l0-1`. `world/signs.js`
8. The head teacher is in the own office about 4% of the day, so the room the child built looks empty. `sim.js`
9. Drawing a 3x3 piece beside a class makes a second class, not a bigger one. The label says "Ещё одна". Starting the pull inside the class makes it bigger. `logic.js` (roomPlan)
10. Litter "Много" with one cleaner and three bins: at most 4 pieces at once on the day I counted, 0 every evening. `logic.js` (litterChance)

## A: the old school
- Compared before and after loading: money, day, 47 pieces of furniture, 6 outdoor things, 24 children by name, all three plans, 6 teachers, 2 workers, 4 applicants are the same. All rooms are furnished and can be reached; the kitchen works; no warnings.
- The task moved to its right place in the new list, was finished after two days, and the reward and next task came.
- 16 windows taken down with the mouse, four on each side: all 16 went. Undo brings them back one by one. A class without a window gets "Повесь окно: 1A", which is right.
- A poster was hung. Two full days ran.

## B: the big school
- Three storeys, each smaller or different from the one below; L-shaped 1A and gym, 3A of two joined pieces, a second class with a bump. Canteen, big kitchen, gym, music, workshop, staff room, head teacher's office, toilet. 1A, 3A and 5A. 14 decorations on the floor, 10 on walls, 31 things outside.
- Four full days (watch): nobody through a wall, no two teachers in one room during lessons, no child stuck. Children outside their class during a lesson were late, on the way to the toilet or coming back.
- 5A used gym, workshop and music room, each with the right teacher. `late3-09-gym-near`, `late3-09-work-near`, `late3-09-music-near`
- Children play with the decorations; 24 children at 16 seats gives the right advice, "Тесно. Построй ещё столовую".
- Reload in the middle of a day: same time, same people, nothing lost.
- 1920x1080: no overlaps, nothing cut. `late3-10-*`
- Frame time with everything built: 3.3 ms, worst 3.5 ms at 1920x1080 (488 000 triangles, 213 draw calls); one frame of 20 ms when the day starts. This is this computer; a weak laptop was not tested.

## Not checked
Sound; storeys 4 and 5; more than three classes; taking away the bridge between two parts; days watched entirely at normal speed; a release file: these tests build from `src`. The only file in `play/` is `my-school-2.html` from 22:55, older than this source, so version 3 still has to be released.
