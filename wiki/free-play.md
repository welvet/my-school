# Free play (version 17)
**Decision: the tasks go out of the game altogether.** Free play is the only way to play, there is no choice and no second version to look after. Where this page says "free play" it means the game.

The wishes:
- "Without tasks" must really be without tasks. Today «Сразу всё» opens everything, and the board still gives one task after another.
- Without tasks one plays for pleasure. New things still appear with time, so that it is never too much at once: you have 3 classes, and the next thing opens. Nobody leads by the hand.
- A small reminder at the right shows what is needed for the next opening, no more.
- Or everything is open from the start: also a choice.
- A new game without tasks has settings: how much money, opening with time or everything at once, and the other rules of the game.

## The board of a new school
Only settings, one board, all with a choice already made, so that «Начать» can be pressed at once:
| Setting | Choices, the first is chosen |
|---|---|
| Что можно строить | Открывается само · Сразу всё |
| Монеты | 5 000 · 20 000 · 100 000 |
| Мусор | Немного · Нет · Много |
| Поломки | Есть · Нет |
Big, few words, no scrolling at 1366 x 768 or on a tablet.

## Free play
- No task, no board of tasks, no «Показать», no reward button, no yellow hints that come from a task, no feast after "the last task". The guidance that belongs to an action stays: what a room still needs, why something cannot stand here, the words while drawing, guests and festivals, the evening.
- **The board at the top is not there.** A panel that always hangs over the game and wants something makes one nervous. The top of the screen stays empty and shows the school. The board comes only while something is being drawn or changed in size: its name and size, «Построить» with the price, and the cross. Built or cancelled: it is gone at once, nothing follows it, no praise, no "next step", no jump into another menu or room.
- An open room has no board either: its name stands small at its shelf, with a cross to close. No big yellow button that leads on, no "ready" and nothing to finish: one goes in, puts things, goes out, in any order, and may leave it half done. What a room still lacks is only a quiet mark on those things in the shelf. To call the children, hire or plan are ordinary buttons where they belong, never pushed.
- Why something cannot be done is said in a few words where it was tried, and goes away by itself. A question that needs an answer (a choice event) still comes as its own board.
- The test for every element: does it wait for the player, or does it want something from the player? In free play only the first kind is allowed.
- Each opening has one condition, and it is about the size or the well-being of the school: classes, children, days, stars. **Never "build X"**: that would be a task again. It can always be reached with what is open already.
- The start is enough for a real school: floor, walls, doors, windows, class, its furniture, teachers, pupils, plan, the day, and a little for the yard and the walls of a class.
- Then about 10 to 14 openings, small ones, 2 to 5 things that belong together (canteen with dish room and truck). The first ones come fast, in the first and second day. Everything of the game is open in the end. A thing must never be open without what it needs, and nothing that the school urgently needs may come late (toilets, litter bins and the caretaker early; what small events ask for must be open).
- An opening gives no coins. It happens by itself the moment the condition is met: a short glad sign «Открылось!» with the pictures, which goes away by itself and stops nothing. What is new carries a small mark on its shelf until it was looked at. Several conditions met at once: one after the other, a few seconds apart.
- The reminder: a small quiet card at the right, under the button of the day: «Дальше», pictures of what will open, the condition in two or three words and the count, such as «3 класса» 2 of 3. Not yellow, not blinking, no button that leads anywhere. A press folds it to a small picture, another one unfolds it; that is remembered. When everything is open it is gone.
- **The advice in the evening stays**, also when the school itself shows what is missing (version 18): one quiet line on the evening board, without a button. Whoever does not know what to do next finds it there; everybody else presses «Дальше».
- «Сразу всё»: no reminder either.
- Old saves, with tasks or with «Сразу всё», all go on as the one game: nothing built is lost, whatever was open stays open, an opening whose things are all open already counts as done without a sign, a reward that was earned and not yet taken is paid on loading. Then the next opening follows.

## Who washes up
The dishwasher works in whichever kitchen there is, so he is never useless. Only one kitchen is needed.
- Small kitchen: ready food comes by truck, the dishwasher is needed, as before.
- Big kitchen: the cook cooks. With a dishwasher too, he stands at the sink and the cook only at the stove, and lunch gives the full joy. A cook alone still makes lunch, but has to wash up as well: 5 joy less, in the evening «Повар не успевает». Nothing stops, old schools go on.
- The dishwasher can be hired when there is a small or a big kitchen; his card says «Моет посуду на кухне». Two kitchens: he goes to the one that feeds the school.

## The secret button
For a grown-up, to add coins. The sum is a lock: a player of eight should not get through it, so it is no game and gives no help.
It is inside the menu only (the panel that the button with the three lines opens), never on the screen of the game. A small grey picture in the corner of that panel, without words, nothing that invites a child to press; nothing in the game mentions it. Large enough to press on a tablet.
1. A press asks a multiplication of two two-digit numbers, both from 12 to 39 and neither a multiple of 10 («17 × 24 = ?»), new each time. The answer is typed: keys of the keyboard, and number buttons on the screen for a tablet.
2. Wrong: back to the menu, without a word about the right answer. The next press asks a new one. The cross leaves at any time.
3. Right: «Сколько монет добавить?», the amount is typed, 1 to 1 000 000, with the same number buttons; «Добавить». Back to the menu, the purse shows the new amount. The next time the lock asks again.
The purse must show large amounts without breaking the row (up to 9 999 999, no more than that is kept).

## Contract
Rules, src/logic.js and src/data.js:
- `newState({ all, money, breaks, litter })`. `all` false: things open with time; `money` 5000 by default; `breaks` true by default, false: nothing ever breaks, and the question about the broken window does not come. Without litter and without breaking `L.unlocked('cleaner')` is false: there is nothing to do for a caretaker.
- Gone, with everything that serves only them: `TASKS`, `V1_TASKS`, `L.task()`, `L.progress()`, `L.claim()`, `L.finale()`, `L.breakFirst()`, `L.firstBroken()`, `s.task`, `s.at`. Of the old task table stays only what loading an old save needs (`OLD_TASKS`: texts, pay, was it done). Gone too: `L.smartHint()`, `L.classWindows()`, `s.feast`, `s.clean`.
- Things begin to break two days after the caretaker opens. At least 4 children of one grade always wait, so one more class can always be opened.
- `START` in data.js: the keys that are open at once. A thing of src/things that stands neither there nor in `OPENINGS` is open from the start too, or comes with its `unlock`.
- `OPENINGS` in data.js: `{ id, text, check(s, L) -> [a, b], unlock: [...] }`, in order. `id` never changes, the save keeps the ids that are done, so that openings can be added later in the middle.
- `L.nextOpening()` -> `{ id, text, a, b, things }` or null. `things`: the keys worth a picture (rooms, furniture, yard, grades as 'g3', people), the most interesting first, without the furniture that only belongs to a new room, and only what is not open yet (an old save may have a part of it). Openings that count stars (`stars: 1`) are shown only when nothing else is left; they may open earlier without having been announced.
- `L.open()` -> `{ id, things }` when a condition is met, and opens it; else null. None holds back the others: it takes the first in the list that is met, also when an earlier one is not done. Only one with `after` waits for that id, because its things need those. The interface calls it, at most once every few seconds. Undo neither takes an opening back nor is lost by it.
- `L.addMoney(n)` -> the amount really added: a whole number from 1 to 1 000 000, the purse never over 9 999 999; anything else adds 0. Building and undo afterwards neither lose nor double these coins. They count for no opening and not in the evening sum. Undo may lift the purse a little over the limit, so that no price is lost; the evening brings it back to 9 999 999.
- `s.fresh`: `{ key: 1 }` of everything that was opened, the furniture of a room too, and not looked at yet. `L.seen([keys])` clears them.
Interface, src/ui: everything on the screen, and everything that serves only tasks goes: the board of tasks, rewards, «Показать», the hints that lead to a task.
