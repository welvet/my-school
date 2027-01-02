# Flow: which action is reached through which menu

What holds since version 17, the game without tasks ([free-play.md](free-play.md)). Tested in test/go.test.js and test/tabs.test.js. Older steps are in the history of this file. The pictures `shots/flow/m*.png` and `flow.html` show the first design, with the task board that is gone.

## 1. The rule above all
**Every element waits for the player, none wants something.** Nothing points, blinks or jumps into another menu. Yellow is only for what one has chosen, and for the one button of a board that the player opened.

## 2. Rules
1. **One home for every job.** Each function of the rules that builds, hires, accepts or plans is called from one place in src/ui.
2. **Choose, see, confirm.** What can be carried afterwards is placed with one click. What cannot (floor, room, stairs, a new size) is a draft with «Построить».
3. **Nothing moves by itself.** Shelf, tab, room, storey and the thing in the hand change only after a press that says so.
4. **Why not is said where it was tried:** at most five words in a dark strip that goes away alone. `cannot()` in go.js knows it for rooms.
5. **On the shelf stands what you can take, on the board is where it goes** («План», «Дети»).
6. **Back is one step towards the school:** draft, hand, shelf or board, nothing. Escape, right click and cross.

## 3. The map
| What | Where | When |
|---|---|---|
| Top of the screen | empty | a board only while a floor or room is drawn or changed: name, size, «Построить» with the price, cross |
| Main shelf | Стройка, Комнаты, На стены, Мебель, Улица, Дети, Взрослые, План, Ластик, Отменить | always. Before a festival also «Праздник» |
| Open room | its shelf with tabs; above it, small: name, «8 из 8» (Дети), «План» or «Позвать детей», «Размер» (`roomLine` in hud.js) | after a press on a room, Мебель or На стены. What is still needed says «0 из 4» on its card |
| «Начать день» | right corner | what is not ready is said, beside it «Всё равно начать» |
| «Дальше» | under it, beside the storeys (src/ui/next.js) | until all is open. A press folds it to one picture, the browser keeps that. On a narrow screen it is away while something is in the hand |
| «Открылось!» | top, 5 seconds, lets every press through | asks `L.open()` only while no board and no draft is open, so several come one after the other. «Пришла зима!» uses the same sign |
| Green dot | on the shelf, tab and card of what is new | until its page was open and was left (`newOn` in tabs.js, `L.seen`). A thing for one kind of room gets a dot only where such a room stands |
| Evening | board, one button «Дальше» | what was good, the sum, one quiet line of advice without a button |
| Settings of a new school | `CHOICES` in panels.js | on «Новая школа» |
| Lock | grey picture in the corner of the menu only (src/ui/lock.js) | its keys never reach the game |

## 4. Building a room in two steps

| | What is on the screen | What the child does |
|---|---|---|
| 1 | Комнаты open. Nothing is chosen in the world. Lip of the card: «8 за клетку» | presses «Класс» |
| 2 | Board: «Класс · Нарисуй на полу». Only the *one* cell under the mouse is lit. | pulls over the floor, or simply clicks |
| 3 | On release the draft stays: green floor, glassy low walls, four round yellow corners. Board: «Класс 6 × 5 · Тяни за углы», below it yellow «Построить 240» and a round cross (`m2`) | looks |
| 4 | A corner changes the size, the middle moves the whole draft, the floor under it does not move. Size and price change at once | pulls as often as wanted |
| 5 | «Построить»: walls rise, coins fly. The board and the draft are gone, the hand is empty, the shelf is still there | whatever comes to mind |

- **A click without a pull** gives a draft of a sensible size, not the smallest: new field `good` in ROOMS (class 6 × 5, others their minimum plus one or as fitting). If it does not fit there, the largest that does, down to `min`.
- **Too small:** the corner stops at `min`. No red, no message.
- **Wrong place:** the draft turns red but stays where it is. The board says why («Тут стена. Подвинь», «Место занято», «Нужен коридор»), «Построить» is grey and sways when pressed (`m3`). A draft never jumps to another place.
- **Not enough coins:** «Не хватает 40 монет», grey button, green draft.
- **Escape, right click, cross:** the draft and the tool go together and the board is gone; once more puts the shelf away. Nothing has been paid, so nothing is asked.
- **The draft is only an interface thing.** The rules are asked with `roomPlan`, and `addRoom` is called once, on «Построить».
- **Floor:** the same, «Пол 14 × 11 · Построить 770»; a click gives 14 × 10. **Stairs:** the same without corners.
- **Size of a room («Размер»):** the room itself becomes the draft. Pulling a side out adds that strip, pulling it in takes it off; for a room that is not a rectangle the strip is as long as the outermost cells of that side. Yellow button «Готово 48», or «Готово + 48» when coins come back. Joining an L-shape stays as now: start the pull inside the room with the room tool. The two buttons «Больше» and «Меньше» and the tool behind «Меньше» go away.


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
- A room is missing: only the words «Сначала кухня» or «Сначала кабинет».

**Teachers:** a hired card also stays in its place, beige with a tick, until the board is closed. Nothing slides. The shelf shows only the people of the open tab.

**Letting go:** as now, press the person on the shelf; card with face, «Уволить» and yellow «Оставить». The new sentence there: «40 в день», so the child sees what is saved.

**Old saves with too many:** nobody is dismissed. The card says «Работают 3. Хватит 1».

## 6. Pupils

**The idea.** Children who live nearby want to come to this school. They stand in a queue. The player gives them places.

**Home: the board «Дети»** (`m7`, `m8`, `m9`). It is built like the plan, so there is nothing new to learn.
- **Tabs:** the classes, 1A, 1B, 2A, FA. One more tab, for the next letter, appears when a furnished empty room is there or when all classes of that grade are full and somebody waits.
- **On the board: the places.** One for each desk: a face with a name, or an empty desk. After them one raised card «+ Парта» while the class has fewer than 8: a door to the room.
- **On the shelf: the queue** for that grade, first come first: face, name, and a picture of one thing the child likes. Above it «Хотят в 1 класс: 6».
- **Press a child:** the face flies to an empty desk. **«Принять 4»** takes the first ones for all free places.
- **No free place:** the children sway, «В 1A мест нет».
- **Press a child in the class:** a card with the face, the name and the like, «Вернуть в очередь» and yellow «Оставить». The last child of a class cannot be sent back, only the class closed.
- Small, at the end of the board: «Закрыть класс», which asks first: «Дети вернутся в очередь».

**A class opens when its first child is accepted.** «Кто тут учится?» disappears: choosing the tab 1B or 2A for an empty room is the same choice.

**Free places** = seats (desks, or 4 at a low table), at most 8 as now, minus the children in the class. Nothing ever fills by itself.

**How the queue grows**
- A new game begins with **8 first-graders** waiting.
- Every evening: **as many new children as the school has stars for joy.** 4 stars, 4 children. One number, seen on the same board: faces and «Новые в очереди: 4». School size has no part of its own in it, so that the child can explain the number.
- When a grade becomes available, 6 children of it stand there at once (older brothers and sisters). In a game «Сразу всё» every grade begins with 4, grade 1 with 8.
- New ones go to the available grade with the shortest queue. At most 8 wait in one grade, which is exactly one new class. A grade whose four classes are full gets nobody.
- At least 4 of one grade always wait, so one more class can always be opened.

**Waiting long, gently.** Nobody leaves while there is room in the queue. When the queue of a grade is full and a new child comes, the one who has waited longest, and at least 4 days, goes to another school. One line in the evening: «Лео пошёл в другую школу». No stars or coins are lost.

**A desk is taken away under a child:** at the end of the day that child stands first in the queue again; undo before the evening brings the desk back.

**What the child sees in the world (last step, for joy):** the first five of the queue stand with a parent at the fence by the entrance and wave. An accepted one jumps. In a break a pupil first runs to the thing they like. No number is attached to the like.

**Friends** are left out: a second fact for every child means reading eight sentences. May come later.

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

## 7. In the hand
- **A pull that begins beside the floor moves the garden**, also with a room in the hand. A pull that begins inside a room of the same type makes it larger; from outside it is «Место занято».
- **Enter builds** the draft.
- **The yellow line lies on the walls of the open room.** On the floor a low wall hid half of it, and the floor of a class is yellow.
- **«Окно» is the first card of «На стены».**
- **What a new floor takes away stands on the board before building:** «Уберу: окно».
- **An entrance in the way of new floor:** «Тут вход. Передвинь его». The entrance is pulled like any thing.
- **«Отменить» always answers** and offers «Вернуть» while there is a way back.
- **A second quick click** never presses a button that has just come to the same place.
- **The evening waits** while something is in the hand or a shelf or board is open. «Вечер» opens it at once.
- **A finished room nobody can walk to** needs one more door («1 из 2»); what a door cannot mend stands beside the name of the room.
- **Stairs where nobody can walk yet:** «Сначала нужна ещё дверь».
- **Firing** asks with «3 урока останутся без учителя», then offers «Вернуть».

## 8. Broken things
- **One press, one meaning.** A press on a broken thing or its spanner sign calls the Мастер, everywhere. It never opens the room or picks the thing up; a real pull still carries the thing.
- First press: «Мастер бежит!». Again: only a sound. Nobody hired: «Нужен мастер» with «Нанять».
- After a called repair five coins and a star fly to the purse; from another storey they come out of its button, which carries a small spanner while something is broken there.
- Evening: «Починили: 2» stands under the photo.
