# Playtest: task 13 to the fifth storey

By `late`, 1366x768, real mouse, steps in `shots/late-02` to `late-14.mjs`, pictures `shots/late-*.png`.

**Result: every task from 13 to 33 can be finished with the mouse. Nothing blocks. No page errors.** Task numbers count from 1.

How it was played: tasks 1 to 12 were prepared through the rules, then the save was set to day 6 with 900 coins (my guess at a normal purse). No coins were added while playing 13 to 33. Tasks took from day 6 to day 23, 7 of those days spent waiting on purpose (fault 1). Days were started by button, but the clock was run fast in code: a day is about 215 s at speed 1, 54 s at speed 4. "Fill it for me" was used for most rooms; only the small kitchen was furnished by hand. Fixes are not made, only faults listed.

## Hurts
1. **Too few teachers, and the game never says so.** `late-06-plan-5a-auto`, `late-08-plan-naive`, `late-08-eve-naive`.
   Repeat: 3 teachers, open a 4th class, План, "Заполни сам". The class gets Отдых four times, the win sound plays, the red "!" goes away. After a few days 5A, 3A and 8A have 1 star, yet the evening shows a laughing face and only green reasons. In task 31 (all classes 4 stars) the finger points at План, where the button gives the same empty plan. After hiring 5 teachers it took 3 days. Files: `ui/actions.js` (auto), `logic.js` (autoPlan, mood has no reason for lessons), `ui/panels.js` (evening), `data.js` (point of task 31).
2. **The finger puts the bin behind the school, where it cannot be seen.** `late-05-bin-finger`, `late-13-bin-put`.
   Repeat: task 16, Улица, Урна, wait for the finger, click there. It looks like a spot in class 1B; the bin lands at 22,8, behind the back wall. Any small outdoor thing can get this. File: `ui/tools.js` (search, 'out').
3. **No finger on a new storey, and a wrong refusal.** `late-04-f2-hand`, `late-11-f4-one`.
   Repeat: open storey 2 to 5, take Пол. No finger, because the stairwell already counts as floor. Hovering in the middle of the roof says "Рисуй рядом со школой", though you are on the school. Files: `ui/tools.js` (search, 'floor'), `logic.js` (floorPlan).
4. **The next storey button blinks all the time**, from task 19 until all five are opened, next to whatever the task blinks. `late-05-grades`, `late-07-work`. Two things call at once and the storey is usually the wrong one. File: `ui/hud.js` (floors: `i >= n` always gets pulse).
5. **The open tray covers what was just built.** `late-03-canteen-panel`, `late-05-cars`, `late-07-stadium`, `late-13-bin-put`.
   Repeat: draw the canteen in the lower part of the school: its "?" mark is under the tray and cannot be clicked until Комнаты is pressed again. From 10 outdoor things on, the tray has two rows and hides about a third of the screen. Files: `ui/hud.js`, `ui/tools.js` (commit), `ui/ui.css`.
6. **Lunch with 9 classes: children stand inside each other.** `late-14-canteen`, `late-12-lunch`.
   Repeat: 69 children, one canteen with 24 seats, all at lunch in slot 5 (what "Заполни сам" does). Up to 33 wait, up to 7 in half a cell. Nothing says that a second canteen would help. Files: `sim.js` (lunch, standIn), `logic.js` (autoPlan puts all lunches in one slot).
7. **The end is flat.** `late-11-end-b`. After the fifth storey: the usual coins and "Все задания сделаны". No feast, no look at the finished school. Files: `ui/hud.js`, `ui/actions.js` (reward).

## Small
8. Evening with 6 or more classes: the rest is under a scroll with no sign of it; row 5 is cut. `late-11-eve-9`. `ui/panels.js`, `ui/ui.css`
9. Люди: from about 7 cards the hired people are below the edge, with no sign that they are there. `late-09-people`. `ui/panels.js`
10. Kitchen without a cook: fish, pancakes and taco are below the edge of the sheet. `late-06-kitchen-panel`. `ui/panels.js`
11. Sink in hand, over the corridor: "Поставь в туалет", though the kitchen is what needs it. `late-03-kitchen`. `logic.js` (itemPlan)
12. Whole-school view with 5 storeys: the roof is cut off by the top of the screen; the view does not zoom out. `late-11-out`. `ui/actions.js` (view)
13. Storeys 3 to 5: the task board covers the back wall and the tops of the back rooms. `late-07-music`, `late-11-f5-class`. `ui/game.js` (showSchool), `ui/actions.js` (view)
14. Money stops mattering: 9361 coins at task 33, with nothing to save for. `data.js`, `logic.js` (endDay)
15. Tasks 17 (4 stars) and 26 (2 clean days) were already done when they appeared. `late-04-task17`, `late-06-task26`. `data.js`
16. Surprises: "Во дворе снеговики" and the moose are never seen in the yard; there is no code for them in the world. Paying 100 for the window does not show the cost afterwards. `late-12-ev-window-a`. `world.js`, `ui/panels.js` (event)
17. SKOLA sign covers the MATSAL sign when the canteen door is near the entrance. `late-04-task17`. `world/signs.js`
18. On pause there are two equal ▶ buttons side by side. `late-14-canteen`. `ui/hud.js`

## Works well
- Storeys 2 to 5: floor in one drag, walls in 4 clicks. Stairs, gym, music, workshop, stadium, both kitchens, 5A and 9A: no trouble.
- Lessons with nine classes: in one sampled day nearly every child (never fewer than 6 of 7 in a class) was in the right room. 4A on the fifth storey had only free time, as there were 8 teachers for 9 classes (fault 1), so lessons up there were not seen.
- All six surprises open and close; with too few coins the paid choice is grey and the free one works.
- "Сразу всё": 20000 coins, everything open, trays fit, a 9A can be opened first, finished tasks can be collected one after another.
- Overlap check of buttons and panels at 1366x768 with 9 classes, in the day and in the whole-school view: clean. Nothing under 18px was found.
- Frame time with 9 classes and 80 people: 3.3 ms, worst 3.5 ms, up to 287 000 triangles, 72 draw calls. This was on an RTX 5070; a weak laptop was not tested.

## Not checked
Sound; the child's own reading of the tasks; litter "lots" over many days; furnishing gym, music and workshop piece by piece; screens other than 1366x768.
