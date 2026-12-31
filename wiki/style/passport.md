# Design passport

The one page that decides the look and feel. Written by the lead from the three studies (colour.md, shape.md, menu.md); where they differ, this page wins.

## In one breath
A warm toy school you want to touch. Quiet ground, plump things, one bright spot at a time. Things stand on a shelf, words hang on a board.

## Menus and touch: decided
menu.md is accepted, with these changes:
- "На стены" stays a tool of its own on the shelf: windows, doors and pictures are the heart of designing in this game.
- Four letter sizes, as the rule says, not the ten of the mock-ups.
- Everything decided earlier stays: the cross on a filled slot, choosing teachers, limited hiring, undo, no autofill. Nothing is ever read aloud: the child practises reading, so text is big, short and easy.
- The + and - buttons go only if wheel, trackpad pinch and the + - keys all work.
- People always have faces: cook, cleaner, washer and head teacher too, drawn from the game's own figures.
- The evening photo is a real picture of the child's school taken that day.

Added after the third judge (31 December):
- **Chosen** is a thick yellow frame round the whole card and a green tick, never only a dark word. A card that is not chosen never tilts or lifts.
- **Two questions** never stand in one row. Each has a ground of its own, the question on the left, the answers on the right.
- **A button is raised** and has a side: cream, yellow, sky or green. Beige (the lip of the shelf) is never a button. Closed tabs are board green, the open one is cream.
- **One loud thing on a screen.** Yellow: the next step. If a reward waits, "Забрать" is loud and "Начать день" is cream. Otherwise "Начать день" is sky blue as soon as there is a class. Its sun is always yellow. Green: hire, the same on every card.
- **A finished task looks finished**: tick, what was done in at most four words ("Пол школы готов!", `done` in the task data), "Забрать 50".
- **Nothing looks like a button that is not one.** No toys without names, no empty dashed boxes: teachers who come tomorrow are dark shapes on the board. No signs from the day hang over the evening board.
- **The title** shows a living school: the child's own, or one that could be built (src/ui/promise.js). It is never saved. The board is small, the button is half as big again.
- **A picture says what its word says**: lessons are an open book, drawing is paints, lunch is a plate with food. These live in WORDS in src/art/thumbs.js.
- **Tools are not goods**: eraser and undo have a small shelf of their own. All names stand on one line, prices are as heavy as names.
- **Every board has a short title and at most one line of what to do** . In the plan the question stands on the shelf where the answer is: "Что будет пятым?" Faces stand beside pictures, never on them.
- **What takes something away waits behind a tap**: a hired person opens a small card with the face, the name, the work, "Уволить" and "Оставить". The cross on the plan stays: a lesson is put back with one click.
- Money in the evening is a true sum: было 18 342 + 400 − 160 = стало 18 582, a coin at each number.
- **Evening**: if there is advice to follow, it is the yellow button and "Дальше" is cream beside it. Without advice "Дальше" is yellow. The veil is blue above and warm grey below, so floors stay cream.
- **Tabs stand over their own shelf only.** The shelf of the eraser is smaller than the shelf of goods.
- **Ask before much goes.** The eraser on a room with things or a class asks first; the big yellow answer keeps it. An empty room goes at once.
- **The arrow is one press**: it puts away what is in the hand and goes back. A quick second press in the same place does nothing.
- **A card opens the right tab**: the one of that room, with the thing on it. A dot on a tab counts only what its own rooms miss.
- **The child leads the camera**: the interface moves it only to show a thing or to keep a room free of board and shelf. Afterwards it goes back to where the child last looked by their own hand, else to the whole school. The morning does not fly to the road.
- **A picture is a promise**: the helper on the card is the one who comes. No flags in signs, Windows draws letters instead.
- **The room for six-year-olds** says so by its picture (flower rug, low table, toys), its mint floor and three words: «Детям 6 лет». Its shelf in the plan holds only what they may have.
- A board is as wide as what is on it.

Added with the user flow (wiki/flow.md decides which way leads where):
- **A room has one line at the top and its shelf below**: «Нужно», «Мебель», «На стены», in the canteen also «Обед». The room itself stays free to see. No food on the board any more.
- **Yellow round something is always "chosen"**: a card, the walls of the open room, the four corners of a draft.
- **Building is a draft first**: milk-glass walls, green, or red with the reason in words. Only «Построить» builds and pays.
- **The task board has a button «Показать»**; the reward is «Забрать» and moves nothing else.
- **«Дети» stands beside «Взрослые»** («Люди» before). A place in a class is a desk: with a face, or empty. Beside each waiting child stands the thing it likes.
- **A mark over a room says what it wants**: picture and «Что нужно?», or yellow «Позвать детей».
- **A board that has said its words becomes small** after eight seconds, one line; a new word makes it large again.
- **What will be lost is said in yellow before the press**: «Уберу: окно», «3 урока останутся без учителя».
- **Evening is the dark button with a moon** in the place of the blue day button. It never covers what the child is doing.

## Colour: decided
Palette **B, "Summer morning"** from colour.md, with its lamps, shade and no tone mapping.
- Quiet ground, loud toys: the larger the area, the calmer the colour. One bright spot at a time.
- Lawn soft and varied, broken up by flowers, paths and tree shade, never one bare plane.
- Red is tomato, big roofs a dull tile red, yellow is honey, green is mixed. All must be easy to name.
- Shade is violet indoors and sea-green on grass, never grey or black.
- Every room keeps a floor of its own, easy to tell apart. No beige: walls and floors light, six hues in small things.
- All colours live in src/art/palette.js (C, ROOM_FLOOR, LOOK, SHIRT, PANTS, CARS, UI). Models use names. `calm(hex)` is a bridge for old hand-typed colours.
## Shape: decided
shape.md is accepted, strength **comical**, with these choices:
- Walls are .2 thick with a fat round cap (.17 high, sticks out .045) and a round post at every corner. Furniture against a wall must not sink into it.
- Every door is an arch. Windows get fat frames with round corners.
- Every thing is a fat rectangle with round corners, never a ball. Big faces stay flat; one small crisp thing on a soft big one.
- Heads are .38, tilted back so faces show from our camera. Hair is one smooth shell with one or two big shapes.
- Nothing thin: no stick under .04 radius on anything a child looks at, nets and strings excepted.
- Charm stays: what made a model lovely (ladder, roof window, flower boxes, balcony, apple on the desk) stays and becomes fat.
- Cloned things differ a little: books, papers and plants vary by place, never two identical rooms.
- Budgets in triangles: child 1500, adult 1700, desk with chair 1500, shelf 1800, tree 1500, car 2000, house 9000, other furniture 1500, a decoration 2000 with 3000 as the limit.
- Edges the camera sees are at least .05. Grass is round tufts and flowers, ground patches have round soft edges, roads have smooth kerbs.
- Off-white is #efe5d3 or what the palette says, never pure white.
- Shadows are soft and tinted, with a soft dark patch under every thing.

## Who builds what (31 December, night)
kit.js, models.js, thumbs.js, town.js: art. src/things: decorations. people.js, face.js: people. src/world.js, src/world/, ground.js: world. src/ui, main.js: interface. sim.js, chalk.js: sim. palette.js and the colours in data.js, logic.js and sim.js: colour. Colours always through the palette names in palette.js, never a new hex in a model: the palette is replaced later tonight.

## Order of work this night
How many subagents at a time: no fixed number, the lead decides from the plan limits and checks again at least every 20 minutes (rule in the `AGENTS.md` of the folder above this repo). Judges count too.
1. now: world (#28), interface (#24)
2. next, one by one as places get free: art (#25, thumbnails and town half done), sim (small jobs after #23: winter, stand(i), faces, lure, lookAt; blank boards seen in the middle of a lesson, find out why), surprises (#30, cat and triangles left), colour (#29, checks on the real build)
3. then judges on pairs of pictures, repairs, a playtest from bare ground, release 5.
