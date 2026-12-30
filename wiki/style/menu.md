# Menus and touch: the shelf and the board

A proposal from the menu researcher. Nothing here is in the game yet. Colours are placeholders: the colour page decides the values, this page decides how many there are and what each one means.

- Try it: open `wiki/style/menu-mock.html` (screens by address: `#play #furniture #plan #people #evening #states #done #day`) and `wiki/style/touch-mock.html` (click the desk, R or right button turns).
- Pictures: `shots/menu/before-after.png`, `shots/menu/*-3.png`, `shots/menu/touch-2.png`.
- Remake: `node wiki/style/menu-shots.mjs 4 play plan`; `node wiki/style/touch-build.mjs <folder for frames>` builds the touch page from `touch-src.js`.

## The idea

**Things stand on a shelf. Words hang on a board.**

Everything a child builds with stands on one shelf at the bottom, name and price on the shelf's front lip, as in a shop. Everything the school says (task, plan, hiring, evening) hangs on one green board that comes down from the top. There are no other windows. A thing you choose leaves the shelf, because it is in your hand: its grey shape stays behind.

Why it fits: Swedish classrooms hang the day as picture cards on the board, and take them down or tick them off as the day goes. Our plan is exactly that. Our board already works well. And one gesture, take and put down, works for a desk, a lesson and a teacher.

Two others, and why not:

| Idea | For | Against |
|---|---|---|
| Cut paper | Beautiful, close to school craft | Flat. The world is becoming round and thick, and paper has no weight to pick up. Paper Mario owns the look |
| Sketchbook with tape | "A child who designs" | The scrapbook look is everywhere, tape and scribbles are clutter, and texture behind letters makes reading harder |

Felt and wooden toys were dropped sooner: both feel younger than eight.

Keep it from becoming a cliché: no wood grain, no chalk dust, no handwriting font, no tape, no brackets. Shelf and board are only colour, thickness and place.

## What I found

**Read as text** (web pages, mostly through a summarising reader):

- Children notice what is made for younger ones and dislike it; 6 to 8 is its own group; they skip long instructions. [NN/g, usability](https://nngroup.com/articles/childrens-websites-usability-issues)
- Every child in the test used the eraser; undo and redo were unfamiliar. So the eraser needs no teaching and undo needs a visible effect. [NN/g, thinking](https://www.nngroup.com/articles/kids-cognition/)
- Targets of at least 2 x 2 cm on touch; exact dragging is hard; a small miss must not lose the thing; offer click as well as drag. [NN/g, hands](https://www.nngroup.com/articles/children-ux-physical-development/)
- About 100 ms for a simple answer, 200 to 300 for a panel, never 500. Leaving is shorter than arriving. [NN/g, durations](https://www.nngroup.com/articles/animation-duration/)
- The most frequent action must feel best, and nothing may disturb the calm. [Dorfromantik](https://www.gamedeveloper.com/disciplines/sparking-joy-through-tile-placement-in-idyllic-village-builder-i-dorfromantik-i-)
- Good touch took five or six rounds per feature. [Tiny Glade](https://80.lv/articles/exclusive-tiny-glade-developers-discuss-bevy-proceduralism-publishers-cozy-games)
- No Photoshop-like menus or abstract icons for children. [Toca Builders](https://joanganzcooneycenter.org/?p=10255)
- Few colours, sounds recorded from real household objects. [Pok Pok](https://developer.apple.com/news/?id=5bcex7xf)
- Move what matters; too much annoys. [Juice](https://www.gamedeveloper.com/design/squeezing-more-juice-out-of-your-game-design-)
- Picture schedules in Swedish schools. [Karlstad](https://skola.karlstad.se/wp-content/uploads/2020/02/Instruktioner-bildschema-inprint.pdf)

**Seen by eye** (pictures in `shots/ref-menu/`, overview in `sheet-a.jpg` to `sheet-e.jpg`): Dorfromantik shows its stock as a real stack of tiles. Tiny Glade has one strip of about ten small muted tools. Townscaper and Monument Valley show almost nothing. Goose Game shows a need as a white blob with a picture. Toca Boca World stands furniture on a plain cream sheet with no frames. Animal Crossing puts brown-grey text on a cream blob with one coloured name tag.

**Not seen, only snippets or memory**: Two Point Campus menus (its shop pictures show none; reviews say menus pile up), Animal Crossing's catalogue, the Goose Game list, most of Paper Mario's menus. Two Animal Crossing articles refused to open.

**Our screens today**: about 18 separate things on the play screen; nine loud blocks in seven hues; up to three yellow things asking at once; four red crosses on a plan with no mistakes in it; the open tray and toolbar cover about 45% of the height; the evening has seven boxes and four buttons.

## Rules

Sizes are in rem. 1 rem is 16 px at 1366x768 and grows to 26 px, as in the game today.

**Colour.** At most five interface colours on a screen: cream, ink, board green, frame wood, yellow. Pictures of things are not counted.

| Colour | Only means |
|---|---|
| Yellow | Do this now. One yellow button per screen at most; coins, stars and the "look here" rim or dot may be yellow too |
| Green mark | May land; went well |
| Red mark | May not; will be erased; a problem. Never a plain close cross |
| Ink pill | Chosen |
| Subject colour | A .5 rem band at the bottom of a lesson card, nothing larger |

**Type.** Nunito 900 for names, buttons and numbers, 700 for second lines. Four sizes: 2.2 title, 1.5 button and task, 1.2 name under a thing, 1.1 smallest (18 px at 1366x768). At most four words on a button or task, one line, no full stop. Text at least 4.5:1, marks at least 3:1.

**Shape.** Three radii: .75 small marks, 1.25 pieces and cards, 2 board and shelf. A round button is a full circle. Inner radius = outer minus the gap.

**Thickness.** Everything you can press has a side below it: .4, main button .5. Things you cannot press have none. This is how a child tells them apart.

**Shadow.** One light, from above. One soft shadow under each piece, tinted green-brown, never black. No glow, no outline, no gradient.

**Space.** 1 rem from the screen edge, .8 between pieces, 1.6 between groups on the shelf (groups are parted by space, not lines). Press area at least 3.5 rem; the small cross is 2.3 to the eye and 3.5 to the mouse. On a tablet enlarge everything so that is 2 cm.

**Amount.** At most eight things on the shelf plus the back button; no scrolling. More things means a tab or a page. The board covers at most 60% of the height.

**Button states**

| State | Look | Time |
|---|---|---|
| Rest | side .4, soft shadow | |
| Hover | up .15, side .55; a thing on the shelf rises .45, tilts 2.5 degrees, grows 6% | 140 ms, small overshoot |
| Press | down .28, side .12, 1.5% wider and flatter | 50 ms, on pressing, not on release |
| Chosen | grey shape on the shelf, name in an ink pill; how many are still needed in a round badge | 120 ms |
| Off | grey cream, side .12, no hover, name still readable; a click sways it and the price or missing thing hops | 240 ms |

**Icons.** Draw the thing itself, from the game's own models. Line icons only for the few that are not things: speaker, menu, back, cross, tick, fast forward. Stroke 3 of 24, round ends. No emoji: their gloss fights the models.

**Opening and closing**

| What | How | In | Out |
|---|---|---|---|
| Board | slides down from the top; the task board itself grows into the plan | 320 ms, ease-out | 220 ms, ease-in |
| Shelf changes its things | old things sink behind the lip, new ones rise, 25 ms apart | 250 ms | 120 ms |
| Evening | the light turns to evening, then the board comes down; the only time the world dims | 320 ms | 220 ms |

Panels do not bounce. Escape, the cross and a click on the world all close. Reduced motion: a 100 ms fade instead.

## The touch table

One cell is one unit. The study's numbers live in `T` at the top of `touch-src.js`. "In study" means built and looked at; the rest is a proposal.

| Moment | The thing | Time and curve | Sound | Neighbours | In study |
|---|---|---|---|---|---|
| Hover | up .07, 3% larger, open hand | 120 ms, ease-out | none, or a very quiet tick | nothing | yes |
| Pick up | dips to 90% height, then jumps to .6 and stretches 8% | 60 + 200 ms, overshoot | soft "pok", rising | nothing | yes |
| Carry | follows the mouse 90 ms late, pulled 70% to the cell, tilts up to 9 degrees with speed | continuous | none | children look at it | yes, no children |
| May land | rounded green pad with a cream rim; a small nose shows the front | pad pops in 160 ms | none | nothing | yes, no nose |
| May not | pad turns red with a cross, thing rises .12, hangs crooked, both things blush | 40 ms | none until clicked | the blocker blushes | yes |
| Click where it may not | sways twice, stays in the hand | 260 ms | two low wooden knocks | blocker hops | yes |
| Land | falls faster and faster, hits at 82% height and 109% width, settles | 110 + 60 + 240 ms | knock by material: wood, metal, soft, glass | within 2.2 cells hop .11, 35 ms later per cell; seven puffs, 320 ms | yes |
| Turn | quarter turn, lifts .12, goes a little too far and back | 220 ms, overshoot | short tick | nothing | yes |
| Erase | blushes under the eraser, flattens, becomes crumbs | 260 ms, ease-in | rubber on paper | hop .05 | no |
| Undo | the thing flies back the way it came; an erased one pops up from crumbs | 320 ms, arc | "pok" backwards | nothing | no |
| Paint a floor | tiles pop up one after another | 25 ms apart, 400 at most | one rising run, not a sound per tile | nothing | no |
| Card into the plan | flies from shelf to slot, lands flat | 220 ms, ease-out | card on board, a click | the next empty slot gets the yellow rim | no |

- The game never waits for a movement: the next click counts at once.
- Click-click and press-drag-release both work. A release within half a cell of a free place lands there. A release over a bad place keeps the thing in the hand.
- After landing, the next one of the same kind is in the hand while the task still needs it. Escape or a click on the shelf puts it back.
- Vary pitch by 4% each time. Of many landings at once, play three.

## Take away

| Today | Becomes |
|---|---|
| Zoom + and - | gone; wheel, trackpad and the + - keys |
| Children count, face and stars chip | gone from play; stars live in the evening and on the class sign |
| "На стены" as its own tool | a tab "На стену" in "Вещи" |
| Seven tool colours | gone; the picture is enough |
| White tiles round every thing | gone; things stand on the shelf |
| Tray above the toolbar | the same shelf with other things and a back button |
| Speak button | the whole task board reads itself aloud; the speaker is only a sign |
| "Забрать" beside the task, "Начать день" also yellow | the reward replaces the task, and only it is yellow |
| Four red crosses in the plan | quiet cream crosses, still always visible; red on hover |
| White plan window over the world | the board, with lessons on the shelf |
| Evening: "Новое" list, teachers' news | a photo of the school that day; the news is in "Люди" |
| Two pieces of advice, two buttons | one, and the whole note is the button |
| Money in three boxes | three numbers: пришло, ушло, стало |
| "Снести" | "Ластик": it is what the picture shows |
| Emoji | pictures of our own things |

Kept, because they work well: the cross that empties a slot, undo, the board, reading aloud, choosing the teacher in the plan, the flag, limited hiring. Nothing here fills a plan or a room by itself.

With many classes the evening shows three rows at most: a new star, the best, the one that needs help. The rest are small signs.

## Mistakes to avoid

- Yellow for "chosen". It then fights the one thing to do now.
- Good or bad by colour alone. Add the tick, the cross, the crooked hang.
- Bounce on panels, text or money. Only things in the world are soft.
- Hiding the pad when the thing falls. In round one the place vanished 110 ms too early and the eye lost it.
- Tall things over the name on the lip. The picture box is 5.6 rem and the thing scales to fit.
- Cream on cream. A name needs the darker lip or ink behind it.
- A sound for every tile, every hover and every coin.

## How sure this is

- Checked by script in Chrome: no page errors; furniture and plan at 1024x768, 1280x720 and 1920x1080; a real mouse picks up, carries, turns and lands the desk. At 1024 wide the furniture shelf fills the whole width, so show one thing fewer there.
- Contrast, placeholder colours: ink on cream 10.6, on lip 8.6, on yellow 6.9; chalk on board 7.0; off button 4.9; numbers in empty slots 4.9; white tick on green 3.3 (a mark, not text).
- The mock-ups still use ten letter sizes; the rule of four is the target for the game.
- Not checked: any child, any tablet. The study's sounds are simple tones that nobody has listened to; replace them with recorded ones.
- The world behind the menus is an old picture of the game with its colours softened by a filter, and the things on the shelf are today's models. Both will change with the colour and shape pages.
