# Playtest: the first half hour

Tester `kid`, playing as a clever, impatient 8-year-old. Real mouse at 1366x768, empty save, litter "Много", building "По заданиям". Played tasks 1 to 13 and three full days. Screen only; the code was read afterwards to name the file. Pictures are `shots/kid-*.png`. I could not hear sound or the voice button. "Bored" and "annoyed" are my guesses at a child, not a child's words.

## Blocks

**1. "Новая школа" from the title screen kills the game.** `kid-v01`, `kid-v02`, `kid-u05`. With a saved school: title, Новая школа, Начать. Expected the question "Старая школа пропадёт". Got a town with no buttons, title or dialog. Clicking and Escape did nothing; only a page reload helped (the old school is safe). Happened 2 times out of 2. The same path from the in-game menu works (`kid-v05`).
Cause: the question in `src/ui/panels.js` (`ask`) has class `top`, and `src/ui/ui.css` line 26 hides everything called `.top` until play starts.

**2. A day of only "Игры" is refused with the wrong reason.** `kid-o02`, `kid-o05`. I filled all 6 boxes with games, the first thing a child will try. "Начать день 2" opened the plan and said "Сначала составь план". The plan is full and has no red "!". The words vanish after a moment and nothing says a lesson is needed. I pressed again and got the same.
Yet a second class with a completely empty plan starts the day without a word (`kid-s03`). Expected: let me do it and show the result, or say "Нужен хотя бы один урок".
`src/ui/actions.js` (`day`).

**3. "Обставь сам" gives up and says "Тут уже всё есть".** `kid-e07`, `kid-e15`, `kid-e16`. I put 4 desks along the top wall of the smallest class. The board only goes on that wall, so it had no place. The magic button bought the teacher's desk, skipped the board silently, and still offered itself for 185. The next press said everything is there, next to a red "0 из 1" for the board. The way out is to guess that desks must be erased. Expected: "Нет места для доски. Убери парты", or let it move the desks.
`src/logic.js` (`furnish`).

## Hurts

**4. The board does not explain where it goes.** `kid-e08`, `kid-e09`, `kid-e10`. With the mouse in the middle of the class it said "Место занято"; at the left edge, inside the class, "Поставь в класс"; on the wall itself, "Поставь в класс" again. Nothing says it hangs on the back wall. `src/logic.js` (`itemPlan`), `src/ui/tools.js` (`makePlan`: a 2-wide thing is centred on the mouse, so its corner falls outside).

**5. Furniture cannot be moved.** `kid-e13`, `kid-e14`. Clicking a desk opens the class panel; dragging it moves the camera. I expected to pick it up. Only erase and buy again works (the full price does come back). `src/ui/tools.js`.

**6. "Убрать" sounds like cleaning but erases the classroom.** `kid-l02`. After "Много мусора" I took "Убрать" and clicked a paper ball. The whole class turned red: "Сначала закрой класс 1A". Litter goes away with a plain click and no tool, which is lovely, but nothing on the screen says so. `src/ui/tools.js` (`makePlan`, `commit`): with the eraser, litter should win over the room.

**7. "Много мусора" is red every evening and the game offers no answer.** `kid-k01`, `kid-r01`, `kid-u01`. On day 1 there were about 4 bits on screen. No bin or cleaner was on sale through task 14; they arrive with task 16. The label appears for a single piece of litter. `src/logic.js` (`mood`), `src/data.js` (task order).

**8. Reloading in the middle of a day throws the day away.** `kid-p02`, `kid-p03`, `kid-p04`. At 10:25 on day 2 I reloaded and was back at "Начать день 2". The school was kept, but the menu promises "Игра сохраняется сама". `src/ui/game.js` (`save`): the clock is not saved.

**9. The bus, the best moment, happens where nobody looks.** `kid-sheet7` against `kid-sheet5`. Every morning the bus stops and the children pile out. The camera stays on the school, so I saw an empty building for about 10 seconds, then heads along the wall. I only saw the bus by dragging to the road myself. Expected the camera to show it, at least on the first morning after building the stop. `src/ui/actions.js` (`morning`).

**10. Hiring one teacher makes the other three vanish.** `kid-f02`, `kid-f03`. I wanted both Saras. I hired one and all four cards changed, so the second was gone. `src/logic.js` (`hire` calls `newCands`).

**11. "Обставь сам" reads as "do it yourself".** `kid-d06`. For a child "сам" can mean "you, on your own", the opposite of the button. "Заполни сам" has the same trouble. The price also surprises: 225 when only a board (60) and a desk (40) were missing, because extras are counted in. `src/ui/panels.js`.

**12. The evening does not say that a class had no lessons.** `kid-r01`. 1B sat all day without a teacher. The evening said litter, no games, hungry. Nothing about lessons or the empty plan, which was the real mistake. `src/logic.js` (`mood`), `src/ui/panels.js` (evening).

## Small

- "Начни первый день" stays on the board all day after I started the day. I thought I had done it wrong. `kid-i03`. `src/data.js`.
- The task says "Расписание", the button says "План". `kid-h01`. `src/data.js`.
- The red "!" covers the class name on its tab: "1" and half an "A". `kid-h02`. `src/ui/ui.css`.
- A filled plan box can be changed but not emptied, and "Заполни сам" wipes my own plan without asking; "Отменить" stays grey. `kid-i02`, `kid-o07`. `src/ui/actions.js`.
- On pause there are two identical play buttons side by side. `kid-i04`. `src/ui/hud.js`.
- The fastest speed is remembered, so the next morning flies past. `kid-s03`. `src/ui/actions.js` (`morning`).
- The first day at normal speed is long: about 28 seconds for half an hour of school, so over 6 minutes. I went to the fast button before the first lesson ended. `kid-sheet2`.
- "Сначала подними все стены" does not show which wall is missing, and no button glows to help. `kid-n05`. `src/ui/hud.js`, `src/ui/tools.js`.
- "Отменить" goes grey as soon as I take a reward, so the last thing built cannot be undone. `kid-b02`, `kid-m01`. `src/logic.js` (`claim` clears undo).
- The pointing finger for the swing pointed at a school window, not at grass. `kid-l04`. `src/ui/tools.js` (`search`).
- The bottom buttons shift each time a new one appears, so the hand misses. `kid-a04`, `kid-d01`, `kid-l03`. `src/ui/hud.js`.
- "Коммуна" in the evening money is a strange word for a child. `kid-k01`. `src/ui/panels.js`.

## Fun

- Drawing the floor: tiles run out from the corner like a wave. `kid-a12`.
- One click raises a whole wall with windows. `kid-b07`.
- Extending the floor through a wall simply opens the wall. `kid-j04`.
- The bus drives up the second the stop is paid for. The best surprise. `kid-n01`.
- Children on the swings and in the toilet: they use what I built. `kid-sheet6`.
- A class without a teacher goes wild and covers the floor in paper. `kid-sheet8`, `kid-r02`. Funny enough to do on purpose.
- Clicking people: "Тихо без детей", "Трудно, но интересно". `kid-g06`, `kid-i07`.
- The unhappy faces in 1B made me want to fix their plan. `kid-s02`.

## Worked well when I was silly

Wrong places got a short, true answer: a door in the floor, a class on the grass, a desk in the doorway, a toilet across the entrance, a swing indoors, a floor far from the school. A tiny class grew to its smallest size by itself. Building a class during the day worked. "Закрыть класс" asks first. A reload between days lost nothing.

## Fix first

1, then 2, then 3. After those, 9: it costs little and shows the best thing in the game.
