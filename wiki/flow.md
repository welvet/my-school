# Flow: which action is reached through which menu

Written 31 December 2026 by the flow designer, after reading src/ui and playing from bare ground to the second day with a real mouse (1366x768). There is also a short Russian page with pictures: `flow.html`. The look does not change; `style/passport.md` stays in force except where section 8 says so.

Pictures of today: `shots/flow/t*.png`. Mock pictures of the new flow, made with the game's own art and styles: `shots/flow/m*.png`.

## 1. Map of today

| Screen | Opened by | Does | Leads to | Moves by itself |
|---|---|---|---|---|
| Title, options, menu | start, ☰ | new game, sound | the game | |
| Task board | always there | says what to do, «Забрать» | nowhere: it cannot be pressed | |
| Main shelf | always there | 7 kinds, eraser, undo | a shelf or a board | |
| Shelf Стройка | main shelf | floor, walls, entrance, stairs | the hand | closes on «Забрать»; walls and entrance leave the hand when done |
| Shelf Комнаты | main shelf | a click builds a room | the hand | a square is chosen under the mouse; the tool goes after one click; closes on «Забрать» |
| Shelf На стены | main shelf, room board | windows, doors, pictures | the hand | closes on «Забрать» |
| Shelf Мебель | main shelf, room board | one tab for each kind of room on the storey | the hand | the first tab is guessed |
| Shelf Улица | main shelf | six tabs | the hand | big things leave the hand, small ones stay |
| Room board | a click on a room, the mark «?» or «Открыть» | what is missing, open or close a class, size, food | a shelf, План | the camera flies away and back; shuts when a card is pressed |
| Люди | main shelf | hire on the board, let go on the shelf | small card | the next candidate slides under the mouse |
| План | main shelf, room board | six places, teachers on the shelf | | the next empty place is chosen (good) |
| Storeys, roof | little house on the right | change the storey | | |
| Day: warning, event, evening | «Начать день», the clock | | one yellow door | |

**Faults seen, worst first**

1. **A room is built before one has understood.** A green 3 by 3 square already hangs under the mouse, one click pays and builds it, the tool vanishes, the board changes (`t12`, `t13`).
2. **Two homes for furniture.** The room board has cards for what is needed, the shelves have the same things. After one thing is placed from the board, the board is gone: two or three clicks to get it back, for every kind of thing.
3. **The board offers what the shelf does not have.** In a new game, before the furniture task, the card «Доска» puts a blackboard in the hand while the shelf shows only a globe and a hamster (`t17`).
4. **The mark «🚪?» shows a thing but does not give it.** It opens a board where the same thing must be pressed again.
5. **Hiring has no answer.** The hired cleaner is replaced at once by another cleaner with the same orange cap and the same green button, under the same mouse (`t39`, `t40-cleaner1`). Two more clicks hire two more. The code stops at three, for a school with one class. For teachers the cards slide, so a second click hires the neighbour.
6. **A class fills out of thin air.** «1A» makes as many children as there are desks (`t31`). Desks added later are filled overnight, without a word.
7. **«Забрать» shuts the shelf.** The child is thrown out in the middle of work, 38 times in a game.
8. **The task board is not a door.** It says «Поставь дверь в класс», and the child must guess the shelf.
9. **The camera leaves.** Opening a room board pulled the view back to the whole village (`t47`).
10. **Dead end in the canteen:** «Что нужно для обеда?» shows four cards and none can be pressed.
11. **A silent wrong answer:** two windows hung in the corridor finish «Повесь 2 окна»; in the evening «В классе темно» (`t36`).
12. **Undo turns grey without a word** after a class is opened.
13. **«Закрыть класс» is as large as «Больше»** and stands beside it (`t31`).

## 2. The strategy: eight rules

Each can be checked by a test or by reading one file.

1. **One home for every job.** Each function of the rules that builds, hires, accepts or plans is called from exactly one place in src/ui.
2. **Everything else is a door.** All doors (task, mark, advice, warning, button on another board) go through one function, `go(point)`, and land on the exact tab, room or class. A door that names one thing also puts it in the hand.
3. **Three beats: choose, see, confirm.** *The line:* **what can be picked up and carried afterwards is placed with one click** (furniture, things on walls, everything in the yard, the entrance). **What cannot be carried is a draft with «Построить»** (floor, room, stairs, a change of size). Exception: a side of outer wall can stand in one place only, so there is nothing to choose: one click.
4. **Nothing moves by itself.** Shelf, tab, chosen room and storey change only after a press on something that says so. After a finished step the game may *offer* the next with one button. The hand empties only when nothing of that kind is left to place. «Забрать» changes the purse and the task, nothing else.
5. **Every press answers in the place where it was made:** what changed stays there with a green tick, a number grows, and a refusal says what to do in at most five words.
6. **Needed is one tab, nice is another.** The first tab of a room is «Нужно». Its cards count («0 из 4») and get a tick. The whole card is the button, as everywhere on the shelf.
7. **On the shelf stands what you can take, on the board is where it goes.** «План» already works so; «Дети» works the same. «Взрослые» stays as it is: candidates need large cards.
8. **Back is always one step towards the school:** draft, then hand, then shelf or board, then nothing. Escape, right click, arrow and cross all do this. Back never leads into another menu.

- **The view** is pulled with the middle button, or moved with the arrows and WASD, in every situation and with anything in the hand. It never does anything else.

## 3. The new map

```mermaid
stateDiagram-v2
  Look: Школа (nothing open)
  Shelf: Полка Стройка / Комнаты / Улица
  Hand: Вещь в руке
  Draft: Черновик
  Room: Комната (one line above, shelf below)
  Kids: Дети
  Adults: Взрослые
  Plan: План
  Day: День
  Evening: Вечер
  Look --> Shelf: main shelf, «Показать»
  Look --> Room: press a room, «Что нужно?», Мебель, На стены
  Look --> Kids: main shelf, «Позвать детей»
  Look --> Adults: main shelf
  Look --> Plan: main shelf
  Shelf --> Hand: press a thing
  Room --> Hand: press a thing
  Hand --> Hand: place a small thing
  Hand --> Draft: draw floor or room
  Room --> Draft: «Размер»
  Draft --> Look: «Построить» (offers «Что нужно?»)
  Room --> Kids: «Позвать детей», faces
  Room --> Plan: «План»
  Kids --> Draft: «Построить 1B», then draw
  Kids --> Room: «+ Парта»
  Kids --> Plan: «План 1A»
  Plan --> Adults: «Найми учителя»
  Look --> Day: «Начать день»
  Day --> Evening
  Evening --> Look: «Дальше» or one advice
```

After «Построить» the shelf stays open under the school.

| Job | Home | Doors to it | Beats | Answer | Back |
|---|---|---|---|---|---|
| Floor | Стройка | task | draw, pull, «Построить» | floor appears, coins fly | draft, hand, shelf |
| Outer walls, entrance | Стройка | task | take, click | wall rises; the last side empties the hand | hand, shelf |
| Stairs | Стройка | task | click, move, «Построить» | the little house appears | as floor |
| Storeys | little house | task | press a storey; on a new one Стройка opens with «Пол» in the hand (that press asked for it) | the storey is shown | press another |
| New room | Комнаты | task, «Построить 1B», advice | draw, pull, «Построить» | walls rise, mark «Что нужно?» | as floor |
| Size of a room | the room, «Размер» | | pull, «Готово» | price or coins back | «×» leaves it as it was |
| Needed things | room, tab «Нужно» | press the room, mark, task, advice | take, click | count, tick, then «Позвать детей» | hand, room |
| Extra furniture | room, tab «Мебель» | main shelf Мебель | take, click | it stands there | same |
| Walls | room, tab «На стены» | main shelf На стены | take, click | it hangs there | same |
| Food | canteen, tab «Обед» | kitchen, advice | press a dish | yellow frame and tick | room |
| Yard | Улица | task, advice | take, click | it stands there | hand, shelf |
| Pupils | Дети | mark, task, faces in the room, evening | see, press a child | the face flies to a desk | cross |
| Close a class | Дети, the tab of the class | | press, «Да, закрыть» | children stand in the queue again | «Оставить» |
| Teachers | Взрослые, Учителя | plan, task, advice | see, «Нанять» | tick, face goes to the shelf | cross |
| Helpers | Взрослые, Помощники | task, advice, canteen | same | same (section 5) | cross |
| Plan of the day | План | room, Дети, warning, task | place, card | card flies in | cross |
| Day | «Начать день» | task | press; a warning if the plan is not ready | bell, children come | |
| Evening | comes after the day | | read | sum, stars, new children | «Дальше» |
| Task | board above | | read, «Показать», do | tick, «Забрать» | |
| Eraser, undo | small shelf | | as now | as now | as now |

**The main shelf:** Стройка, Комнаты, На стены, Мебель, Улица | Дети, Взрослые, План | Ластик, Отменить. One new: Дети. «Люди» becomes «Взрослые», because children are people too. На стены and Мебель stay as tools of their own but open the *same* room shelf on their tab.

**The room home** is one short line on the board and the shelf below. Nothing covers the room, so the camera needs no jump and the day need not stop.
- Unfinished: `Класс · Нужно ещё: 3 · [Размер] · ×`
- With a class: `Класс 1A · ★★★☆☆ · [small faces, 6 из 8] · [План] · [Размер] · ×`. The faces are one button, the door to Дети.
- The chosen room has a yellow line round its floor. It changes only when another room is pressed. A thing may still be put into any room.
- Opened from the main shelf without a chosen room: the room used last on this storey, else an unfinished one, else no room: then only the tabs «Мебель» (things that fit everywhere) and «На стены».
- The tabs «Класс», «Туалет», «Столовая» on the furniture shelf go away: the chosen room is the tab.
- A thing is on one tab only; the door is the one exception (Нужно and На стены).
- «Нужно» stays useful when complete: more desks are taken there.

**What stays in the hand.** Things one wants many of stay (desk, chair, plant, window, picture, tree, path). Things one wants one of leave after one click (board, teacher's desk, swing, stadium, bus stop). One field in the data, `many`, instead of today's different rules inside and outside.

**The task board** gets one button on the right, always in the same place: cream «Показать» while the task is open, yellow «Забрать 50» when it is done. «Показать» is `go(aim())`.

## 4. Building a room in two steps

| | What is on the screen | What the child does |
|---|---|---|
| 1 | Комнаты open. Nothing is chosen in the world. Lip of the card: «8 за клетку» | presses «Класс» |
| 2 | Board: «Класс · Нарисуй на полу». Only the *one* cell under the mouse is lit. After a moment the hand shows a pull (`m1`) | pulls over the floor, or simply clicks |
| 3 | On release the draft stays: green floor, glassy low walls, four round yellow corners. Board: «Класс 6 × 5 · Тяни за углы», below it yellow «Построить 240» and a round cross (`m2`) | looks |
| 4 | A corner changes the size, the middle moves the whole draft, the floor under it does not move. Size and price change at once | pulls as often as wanted |
| 5 | «Построить»: walls rise, coins fly. The hand is empty, the shelf is still there. Over the room a mark: «Что нужно?» (`m4`) | presses the mark, or draws the next room |

- **A click without a pull** gives a draft of a sensible size, not the smallest: new field `good` in ROOMS (class 6 × 5, others their minimum plus one or as fitting). If it does not fit there, the largest that does, down to `min`.
- **Too small:** the corner stops at `min`. No red, no message.
- **Wrong place:** the draft turns red but stays where it is. The board says why («Тут стена. Подвинь», «Место занято», «Нужен коридор»), «Построить» is grey and sways when pressed (`m3`). A draft never jumps to another place.
- **Not enough coins:** «Не хватает 40 монет», grey button, green draft.
- **Escape, right click, cross:** first the draft goes (the tool stays, draw again), then the tool, then the shelf. Nothing has been paid, so nothing is asked. Undo does the same as the cross while there is a draft. A new pull outside the draft starts a new draft. Another tool, storey or «Начать день» drops it. It is never saved.
- **The draft is only an interface thing.** The rules are asked with `roomPlan`, and `addRoom` is called once, on «Построить».
- **Floor:** the same, «Пол 14 × 11 · Построить 770»; a click gives 14 × 10. **Stairs:** the same without corners.
- **Size of a room («Размер»):** the room itself becomes the draft. Pulling a side out adds that strip, pulling it in takes it off; for a room that is not a rectangle the strip is as long as the outermost cells of that side. Yellow button «Готово 48», or «Готово + 48» when coins come back. Joining an L-shape stays as now: start the pull inside the room with the room tool. The two buttons «Больше» and «Меньше» and the tool behind «Меньше» go away.

**What follows.** «Что нужно?» opens the room at «Нужно» with the first missing thing already in the hand: the door. Placing the last piece of a kind empties the hand, and a yellow dot stands on the next card (`m5`). When nothing is missing the board offers one yellow button: «Позвать детей» for a class (`m6`), nothing for a toilet. If a reward waits, «Забрать» comes first, as the passport says, and the mark over the room says «Позвать детей».

## 5. Hiring helpers

**How many:** a new rule `helpersWanted(role)`.

| Helper | Wanted |
|---|---|
| Мастер | with «мусор: нет» none until the first thing breaks; 1 up to 3 classes, 2 from 4, 3 from 8 |
| Мойщик посуды | 0 without a small kitchen, 1 with it, 2 from 5 classes |
| Повар | 0 without a big kitchen, 1 with it, 2 from 5 classes |
| Директор | 0 without his office, then 1 |

**The card.** One card for each role, always in the same place.
- Wanted and nobody there: face, «Собирает мусор», «40 в день», green «Нанять» (`m10`).
- After the press: *the same face stays*, the card sinks and turns beige, and where the button was stands a green tick «Хассан работает». The face also flies down to the shelf «Помогают в школе: 1» (`m11`). No other candidate appears, so a second click meets nothing.
- The school has grown: a new face, «Нужен ещё один», green «Нанять».
- A room is missing: cream door «Сначала кухня» or «Сначала кабинет», to Комнаты with that room in the hand.

**Teachers:** a hired card also stays in its place, beige with a tick, until the board is closed. Nothing slides. The shelf shows only the people of the open tab.

**Letting go:** as now, press the person on the shelf; card with face, «Уволить» and yellow «Оставить». The new sentence there: «40 в день», so the child sees what is saved.

**Old saves with too many:** nobody is dismissed. The card says «Работают 3. Хватит 1».

## 6. Pupils

**The idea.** Children who live nearby want to come to this school. They stand in a queue. The player gives them places.

**Home: the board «Дети»** (`m7`, `m8`, `m9`). It is built like the plan, so there is nothing new to learn.
- **Tabs:** the classes, 1A, 1B, 2A, FA. One more tab, for the next letter, appears when a furnished empty room is there or when all classes of that grade are full and somebody waits. A yellow dot on a tab: a free place *and* somebody waiting.
- **On the board: the places.** One for each desk: a face with a name, or an empty desk. After them one raised card «+ Парта» while the class has fewer than 8: a door to the room with a desk in the hand.
- **On the shelf: the queue** for that grade, first come first: face, name, and a picture of one thing the child likes. Above it «Хотят в 1 класс: 6».
- **Press a child:** the face flies to an empty desk. **Yellow «Принять 4»** takes the first ones for all free places.
- **No free place:** the children sway, «В 1A мест нет», and the next step is the yellow button.
- **Press a child in the class:** a card with the face, the name and the like, «Вернуть в очередь» and yellow «Оставить». The last child of a class cannot be sent back, only the class closed.
- Small, at the end of the board: «Закрыть класс», which asks first: «Дети вернутся в очередь».

**The one yellow button**, first that fits: «Забрать» · «Принять n» · «Построить 1B» (nobody can sit and somebody waits) · «План 1A» (its plan has holes) · «Готово».

**A class opens when its first child is accepted.** «Кто тут учится?» disappears: choosing the tab 1B or 2A for an empty room is the same choice.

**Free places** = seats (desks, or 4 at a low table), at most 8 as now, minus the children in the class. Nothing ever fills by itself.

**How the queue grows**
- A new game begins with **8 first-graders** waiting. No task is needed to get them.
- Every evening: **as many new children as the school has stars for joy.** 4 stars, 4 children. One number, seen on the same board: faces and «Новые в очереди: 4». School size has no part of its own in it, so that the child can explain the number.
- When a grade becomes available, 6 children of it stand there at once (older brothers and sisters). In a game «Сразу всё» every grade begins with 4, grade 1 with 8.
- New ones go to the available grade with the shortest queue. At most 8 wait in one grade, which is exactly one new class. A grade whose four classes are full gets nobody.
- A task can always be done: where a task needs children, at least 4 of a fitting grade wait (like `enough()` for teachers).

**Waiting long, gently.** Nobody leaves while there is room in the queue. When the queue of a grade is full and a new child comes, the one who has waited longest, and at least 4 days, goes to another school. One line in the evening: «Лео пошёл в другую школу». No stars or coins are lost.

**A desk is taken away under a child:** at the end of the day that child stands first in the queue again; undo before the evening brings the desk back.

**What the child sees in the world (last step, for joy):** the first five of the queue stand with a parent at the fence by the entrance and wave. An accepted one jumps. In a break a pupil first runs to the thing they like. No number is attached to the like.

**Friends** are left out: a second fact for every child means reading eight sentences. May come later.

**The first 1A costs no extra trouble:** «Позвать детей», «Принять 4». Two clicks, as many as «Открыть», «1A» today. Four children still wait, and from that comes the next idea: more desks, or 1B.

**Old saves.** All classes keep their children, also full ones. Without `queue` in the save it is made on loading: 4 for grade 1, 2 for every other available grade, none for a grade with four full classes. Children without a like get one from their name, so it is always the same one. The save stays version 2.

**The rules it needs**
- `s.queue: [{ id, name, look, grade, like, day }]`
- `kidTabs()` → `[{ cls } | { room, grade, letter } | { grade, letter }]`; the last has no room yet
- `waiting(grade)`, `places(c)` → `{ have, free }`
- `accept(kidId, { cls } | { room })` → `{ ok, msg, cls, opened }`, opens the class when needed
- `acceptAll(target)`, `sendBack(kidId)`, `closeClass(c)` puts the children back
- `endDay()` also returns `joined: [kid]`, `left: [kid]`
- `syncKids` only takes away, never adds. **`openClass(r, grade)` keeps filling the class**, because tests and show pages use it; the interface no longer calls it.
- Undo: opening a class no longer empties the list. A step back that would take the room or a needed thing of an open class is refused: «Тут уже учатся дети».

## 7. The flow on paper

Clicks counted as presses; a pull is one. «Before»: every part was played with the mouse, except that the furniture of the second class was put in by code and its clicks are taken from the first. «After» is counted on paper.

| Walk | Before | After |
|---|---|---|
| Bare ground to 1A with four children, all rewards taken | 46 | 41, although floor and room now need «Построить» |
| A second first-grade class, 1A is full, four desks | 21, children from nowhere | 17 |
| Hire one cleaner, from the main shelf | 3, and two quick clicks more give three cleaners | 3, more clicks do nothing |
| The board is missing in a furnished room | 3, and 2 more to see «Открыть» | 2, «Позвать детей» is offered at once |

**Bare ground to 1A, after:** floor 4 (Показать, pull, Построить, Забрать) · walls 6 (Показать, four sides, Забрать) · entrance 3 · room 4 · door 3 · two windows 4 · board, desk, four desks 10 · two teachers 4 · children 3 (Показать, Принять 4, Забрать).

**Second class, after:** Дети · Построить 1B · pull · Построить · Обставить (door in the hand) · place · Доска · place · Стол · place · Парта · four places · Позвать детей · Принять 4. If furniture tabs or the way back have to be searched, it is a fault.

**Found while walking, and solved above:** the child who enters by «Мебель» instead of the mark lands in the same place; a child with 5 desks and 4 waiting sees one empty desk and «Готово»; two empty furnished rooms: the tab is 1B for the first, then 1C; a new storey with no room yet: «Мебель» shows only things that fit everywhere.

## 8. What changes in the passport

- The look: nothing.
- The room board becomes one line; the food cards move to the canteen's tab «Обед». The list «Что нужно для обеда?» stays there, and each card that is not ticked is a door.
- «Люди» is called «Взрослые».
- The task board has a second button state, «Показать».
- New drawn thing: the yellow corner of a draft, the same yellow as «chosen».

## 9. Order of building

Each step can be played and released by itself. Files in brackets.

1. **Rules of pupils and helpers** (data.js, logic.js, test/logic.test.js, test/helpers.js). Section 6 rules, `helpersWanted`, `good` and `many` in the data, windows of the task counted only on walls of a class. *Tests:* a class never grows without `accept`; accept into a full, unfurnished, wrong-grade room is refused with words; queue grows by the stars and never above 8; nobody leaves before 4 days; every task with children can be done; all saves in test/old-saves.json and v1-save.json open with the same children; undo after opening a class; closing and reopening keeps the same faces.
2. **One door, one back** (new src/ui/go.js, actions.js, game.js, tabs.js, new test/go.test.js). `go(point)`, `back()`, «Показать», «Забрать» leaves the shelf alone. *Tests:* every point of TASKS, `advice()` and `nextStep()` leads to a home where that thing exists; each building or hiring function occurs once in src/ui. Small and useful at once.
3. **Hiring** (panels.js, hud.js, actions.js). Section 5. *Test:* ten quick clicks on «Нанять» hire one.
4. **Draft** (new src/ui/draft.js, tools.js, panels.js; logic.js: `sidesPlan(id, { n, e, s, w })`; world: glassy walls and red draft in src/world/hand.js). Section 4. *Tests:* draw, pull each corner, move, wrong place, Escape three times, undo, too few coins, change of storey, day started with a draft; money moves only on «Построить»; L-shaped room.
5. **Room home** (hud.js, panels.js, tools.js, ui.css). Tabs «Нужно», «Мебель», «На стены», «Обед»; one-line board; marks «Что нужно?», «Позвать детей». *Tests:* each thing of each room type on exactly one tab, door excepted; opening a room moves the camera only if the room is out of sight.
6. **Дети** (panels.js, hud.js, actions.js, pictures.js). From this step on the interface uses `accept`; steps 1 and 6 go out in the same release. *Tests:* first 1A in two clicks; 17 or more classes: tabs fold like today's shelf pages.
7. **Evening** (panels.js): new children, somebody who left.
8. **World and sim** (sim.js, src/world): the queue at the fence, the accepted child, the liked thing. Also here: the wall ledge in front of the blackboard in the preview, which is a drawing fault and not part of this flow. *Test:* speed with 5 more children and parents as in version 5.

After step 6: one play-through from bare ground with the counts of section 7, and a fresh playtester who is told nothing.

### Built: what changed in the hand (steps 2 to 7, 31 December)

- **The draft board is one line.** Name and size stand over the reason; «Построить» and the cross stand beside them. A hanging button covered the upper corners of the draft, so they could not be pulled.
- **The next task is offered where the reward was taken.** After «Забрать» on a board or in a room, the yellow button there is the next task, one press. Nothing moves by itself.
- **«Нужен ещё один» comes three seconds after hiring**, so that quick clicks on the same spot cannot hire a second person.
- **A pull that begins beside the floor moves the garden**, also with a room in the hand. A pull that begins inside a room of the same type makes it larger; from outside it is «Место занято».
- **Enter builds** the draft.
- **The yellow line lies on the walls of the open room.** On the floor a low wall hid half of it, and the floor of a class is yellow.
- **«Окно» is the first card of «На стены».** The dot of the next needed thing stands left, the number right.
- **A narrow room board** (clock of a day, 1024 wide) keeps the reward, the children and the cross. It gives up faces first, then «План», then «Размер».
- **The evening** has a button «Новые в очереди: 4» with faces, which leads to «Дети». A child who left: «Лео теперь в другой школе» (no ending to choose for a boy or a girl).

Counted with a real mouse at 1366x768 and 1024x768: bare ground to 1A with four children and all rewards 41; a second class 17; the missing board 2; one cleaner 3.

## 10. Open questions

1. May «Принять 4» take the first of the queue in one press, or must every child be chosen by hand? You asked for no automatic furnishing and no automatic plan. Built as proposed: both ways.
2. May a child who waited long go to another school when the queue is full? Built as proposed: yes, without any loss.

## After the first playtest (version 7)

- **No room for a room.** Board, dot and «Показать» all say «Сначала построй ещё пол» and lead to the floor tool. When there is floor, the same button leads back to the room.
- **A needed thing fits nowhere:** the board says «Мало места. Увеличь комнату», yellow button «Размер».
- **The board and the dot name the same thing.** Inside a room the task speaks only when that room can do it; else the first missing thing speaks. After the needed things comes food in the canteen.
- **Things with a fixed place** (bus stop, parking) take the camera there; what was placed out of sight is shown.
- **The shelf:** «×» puts it away with one press, also with a tool in the hand. «‹» and «›» only turn pages.
- **The plan** gives «Готово» only when the morning has nothing to say about it; else the reason stands under the six lessons.
- **«Отменить»** says what it took away and offers «Вернуть».
- **The round turning arrow** lives with its thing: gone with every other menu, storey or day, or when the thing is out of sight.
- **A second quick click** never presses a button that has just come to the same place.

## After the second playtest (version 9)

- **«5 звёзд за учёбу»** says the one next useful thing for the class that is nearest (`L.smartHint()`), and «Показать» goes to exactly that. In the plan the place is chosen, the board says «Поменяй место 6: Рисование», the subject has the dot. The evening advice comes the same way.
- **«Отменить» always answers.** Undoing and redoing both offer the way back while there is one; at the end stands «Дальше нельзя».
- **What a new floor takes away stands on the board before building:** «Уберу: окно».
- **«Сначала подними все стены»** puts the walls in the hand and takes camera and hand to the gap. After the last wall the stairs or the storey are offered again.
- **«Показать» changes the storey first**, then the hand and the words come. The buttons say «2 этаж».
- **Firing** asks with «3 урока останутся без учителя», then offers «Вернуть».
- **A press counts where the mouse went down**, also when the camera moves. The hand for doors and wall things only points at a free place of the open room.
- **The evening waits** while something is in the hand or a shelf, board or draft is open. A dark button «Вечер» opens it at once; the day button is not there until it was seen.
- **The task board becomes one small line** eight seconds after it said something new.
- **Behind the back wall** a thing stands a little further away, and the camera goes up until it is whole.
- **Easier words:** «Мусорка», «Цветы», «Комната учителей», «Город просит», «дал город», «взрослым», «Что нужно?».
- **A finished room nobody can walk to** asks for one more door («Дверь 1 из 2»), and the hand points to the wall that leads to the way, also when that is the wall of the next room. If a thing stands there: «Сначала убери вещи», with the hand on it. «Позвать детей» comes only when the way is free.
- **A room on new floor without walls:** the walls come into the hand first, then the room again.
- **Stairs where nobody can walk yet:** «Сначала сделай сюда дверь», and «Показать» leads to that door; then the stairs come back. A break on a storey below is said in the room upstairs: «Нужна дверь у лестницы».
- **The basin (version 10):** in an old canteen the advice leads to its furniture tab with the basin in the hand. When the canteen is too full, it leads to «Размер»; after «Готово» the basin is in the hand. The evening shows «Чистые руки» with a star under the photo, only when somebody washed. A child in or beside the toilet cloud does not answer a press, and a bubble opened on the way ends there.
- **The canteen speaks for itself:** advice about basins stands on the board of the canteen with «Показать», also when the evening says something else. A thing before a basin: the hand points at it.
- **The hand points only where a press surely works,** also when it lands a little beside. It waits until board and shelf have their new size before it moves the camera.

## Broken things (version 11)

- **One press, one meaning.** A press on a broken thing or its spanner sign calls the Мастер, everywhere: on a wall, in the yard, seen from outside. It never opens the room or picks the thing up; a real pull still carries the thing. With a tool in the hand only the sign counts, so the thing can still be erased or drawn over.
- First press: «Мастер бежит!». Again: only a sound. Nobody hired: «Нужен мастер» with «Нанять», which opens the hiring.
- After a called repair five coins and a star fly from the thing to the purse; from another storey they come out of its button. That button carries the same small sign while something is broken there.
- The task leads to the hiring first, then to the thing (`home: 'thing'` in go.js: only looked at and pressed, nothing goes into the hand).
- Evening: «Починили: 2» stands under the photo. A broken thing without a Мастер is the loud button, before lessons, after a missing door.
- **An entrance in the way of new floor:** the board says «Тут вход. Передвинь его», «Показать» lets the hand show the pull, and after it the same drawing is back.
