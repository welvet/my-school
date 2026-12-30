# Shapes: round, fat and a little funny

What to do: build with the **comical** sizes, but keep walls and everything on the grid straight. Every thing is a *fat rectangle with round corners*, not a ball.

Pictures, in `shots/shape/`:
- `compare-game-camera.png`: now, soft and comical, from the game's camera
- `compare-close-up.jpg`: the same three, close (upper row room, lower row yard)
- `comical-room.png`, `comical-yard.png`: the recommended one, large
- `whole-game-kit-swap-only.png`: the real game, left now, right with only the kit changed

Code: `kit-proposal.js` (new bricks, notes at its end), `shape-samples.js` (the test models).

## Why it looks like CAD now

1. **The bevel is there but nobody can see it.** It is at most .025, and from the usual distance (36) one unit is about 56 pixels at 1080p. That makes 1.4 pixels. An edge must be about .05 (3 pixels) to be seen.
2. **Real thickness.** Legs of .02 and boards of .05 are true to life, and so they are thin lines on the screen.
3. **Flat shaded edges and pure white caps.** White is already as bright as it gets, so a round edge on it does not show.
4. **Square corners in the outline**: wall posts, floor slabs, doors, table tops. The outline is read before the edge.

**Rounding alone does not fix it.** With only the kit changed the whole game looks almost the same. Thickness, outline and proportions do the work.

## The rules

One cell is 1. Where there are two numbers they are soft / comical. Take the second.

### Edges and corners

| What | Now | Rule |
|---|---|---|
| Edge of a small thing (thinnest side under .1) | up to .025 | .4 to .47 of the thickness: nearly fully round |
| Edge of a middle thing (.1 to .4) | .025 | .05 to .1 |
| Edge of a big thing (car, roof) | .025 | .13 / .2 |
| Corner of a table top or seat, from above | about 0 | .09 / .16, about a third of the shorter side |
| Corner of a big thing, from above | 0 | .14 / .24 |
| Smallest bevel worth its triangles | | .03 on a thing seen close, .05 on others. Under that leave it crisp |

### Thickness

| What | Now | Soft / comical |
|---|---|---|
| Table top | .05 | .07 / .105 |
| Table leg, radius | about .02 | .034 / .05, spread outward .03 / .07, with a coloured rubber foot |
| Chair leg, radius | about .02 | .026 / .04 |
| Chair seat | thin | .06 / .09 thick; back .22 / .28 high |
| Shelf boards | thin | .075 / .11; top board 2 % / 8 % wider than the body |
| Books | many, thin | .075 / .1 wide and fewer of them |
| Wall | .15 | .16 / .22 |
| Wall cap | flat | .12 / .17 high, fully round, sticks out .02 / .045 |
| Door and window frame | thin | .09 / .13 |
| Door knob, radius | handle | .05 / .07 |
| Roof | thin | .2 / .32, five fat courses on each side and a round ridge .15 / .22 |

Walls at .22 take room from the cell. Check that desks and beds against a wall still fit before choosing it; .18 is a safe middle.

### Taper, bulge and lean

- Furniture gets narrower upward: .97 / .92. House walls get wider upward: 1 / 1.05. Chimneys 1 / 1.12.
- Legs spread outward. Tree trunks are twice as wide at the foot as at the top.
- Bulge: .01 to .02 on a body or a bin. More looks blown up.
- Lean: only loose and lonely things (a chimney .06 rad, one book in five .13 rad). Never walls, desks or shelves on the grid.

### House and ground

- **Wall corner:** a round post at every grid corner, under the same cap. Walls meet in it, so no mitre is needed.
- **Floor slab:** corner .14 / .24 from above, edge .06, sticks out past the wall.
- **Door:** corner .14, or a full arch of .40. The arch is the most cartoon-like single change in the test.
- **Hills:** wide soft mounds that overlap, never a cone or an edge. *From the references, not tested.*
- **Grass tuft:** three fat tongues, the middle one tallest, in place of sharp triangles.
- **Tree crown:** one core ball and seven lobes of .5 to .58 of the crown's radius, melted together. Light on top, darker below. Crown radius .52 / .64, short trunk of .17 / .25 at the foot. Without clear lobes it becomes a potato.

### People

| | Now | Soft / comical |
|---|---|---|
| Whole height | 1.05 | 1.05, so beds, chairs and doors still fit |
| Head | .23 to .25 | .31 / .38: a bit over a third of the height |
| Hand, radius | small | .048 / .062 |
| Shoe, wide by long | small | .12 x .19 / .15 x .22 |
| Head tilted back | 0 | .26 rad |

- The head is a rounded box, not a ball. Hair is one thick shell about 10 % outside it, with one or two big shapes (a quiff, two bunches), no strands.
- **The tilt matters most.** The camera looks down 52 degrees and otherwise sees only hair. With it the face shows.
- Eyes are tall dark ovals with one white dot, set wide and low. Cheeks, a small nose and a simple smile.

### Where to stay crisp

Soap is when *everything* is soft. Keep crisp: the joints between floor tiles, the line where a wall meets the floor, paper, glass, screens, letters, stripes on the road, the backs of things. Big faces stay **flat**; only the edge turns. One crisp small thing (paper, pencil) on a soft big thing (desk) makes both look better.

### Curves and normals

- **Over an edge** normals hide the steps: radius under .035 one step, under .16 two, under .5 three, else four.
- **Round a corner seen as an outline** every step shows: `ceil(8.2 * sqrt(radius))` steps in a quarter turn, at most 8. A radius of .09 gets 3, .24 gets 5, .4 gets 6. The error stays under half a pixel at the nearest zoom.
- Legs 8 to 10 sides, wheels 18, big round things 24.
- **Normals:** the flat face keeps its own normal and the bevel turns between faces. One or two steps then look fully round. Plain averaged normals make the big faces look dented.

### Material and shadow

- Matte, like painted wood or vinyl. We use Lambert, which has no roughness; `soften()` adds a soft highlight (.16) and a light rim (.14). In a standard material that would be about .6 to .75 roughness and no metal (a guess, not tested).
- Edges that look up are painted 7 % lighter. This costs nothing.
- White parts: warm off-white `#efe5d3`. Pure white hides the round edge.
- Contact shadow: a soft dark patch under each thing, about .34 strong, reaching .2 to .27 past it. Under trees use a weaker one; .34 looked heavy there.

## What it costs

Triangles for one thing:

| | Now | Soft | Comical |
|---|---|---|---|
| Desk and chair | 532 | 1664 | 2272 |
| Bookshelf | 1596 | 2638 | 2724 |
| Tree | 828 | 2772 | 2772 |
| Car | 952 | 4800 | 4876 |
| House | 4636 | 8828 | 10224 |
| Child | 1050 | 2252 | 2252 |
| Room corner with door | 324 | 3686 | 3966 |

Middle time for one frame at 2160 x 1350, waiting for the graphics card. Shadows are on. 60 frames a second leaves 16.7 ms:

| | RTX 5070 | Small AMD graphics inside the processor |
|---|---|---|
| Whole game, now | 1.4 ms | 9.9 ms |
| Whole game, only the kit changed | 1.5 ms | 10.2 ms |
| 300 things and 100 people, now | .8 ms | 11.9 ms |
| the same, soft | 1.0 ms | 14.8 ms (slow frames 18.5) |
| the same, comical | 1.0 ms | 16.7 ms (slow frames 17.4) |

The kit swap is nearly free. The full comical scene is **right at the limit** on the weak chip, with no time left for the game's own work. No real laptop was tested. The people stood still, and the 300 things were one merged mesh, which is kinder than the game may be.

So before it goes in, bring the numbers down. Aims: child 1500, car 2000, desk with chair 1500, tree 1500. First places to cut: undersides and backs nobody sees, wheels, feet, small pillows. If it is still slow, draw fewer pixels on dense screens.

## Why comical and not soft

From the game's camera "soft" is a tidier version of today. "Comical" is seen at once: arched door, thick caps, big faces, fat legs. Soft only wins close up, and the player is mostly far away. This is my own judgement from the pictures; no blind judge has seen them yet.

The car and the roof in the test are the weakest models: the car roof looks like a lid, and the house lost charm that today's has (ladder, roof window, flower boxes). Keep such details and make them fat.

## Mistakes to avoid

- Changing only the bevel and expecting a new look.
- Bevels under 3 pixels: they cost triangles and show nothing.
- Turning everything into balls and eggs. Rectangles with round corners are friendlier and easier to know.
- Thin parts beside fat ones: one thin leg spoils a fat table.
- Everything leaning. On a grid it looks broken.
- Few-sided outlines on big curves (arches, table corners): round shading does not hide a polygon.
- Slopes made of small boxes. Our stair rail looks like a saw because of this.
- Faces that look straight ahead.
- Contact shadows so dark that they look like holes.

## Where it comes from

**Pictures I looked at** (in `shots/ref-shape/`):
- **Bluey**, design sheets. Characters are rounded rectangles with corners of about 15 to 18 % of the width. A quiz about a kettle rejects the one that is too round, and those with thin handles or many slanting lines; the right one is chunky and even. The right chair is short with thick legs and a fat cushion.
- **Animal Crossing: New Horizons**, furniture sheet with a school desk and chair. Corners about a quarter of the width, thick spread legs, big coloured rubber feet.
- **Two Point Campus and Hospital.** Walls with a pale, flat, softly bevelled cap; trees that are plain fat eggs.
- **Zelda: Link's Awakening** (the remake). Nearly our camera. Rocks are pillows that still have flat faces, with dark gaps between them; heads are a third to a half of the body.
- **Fall Guys, Overcooked, Tiny Glade.** Blown-up tubes and pads; thick counters and big heads; bricks that are each a little uneven but keep a clear edge.
- **Aardman, Hilda, Puffin Rock.** Fat boots and hats; clean round outlines; hills as overlapping mounds with short fat tufts.
- [Shape language, Walt Disney Family Museum](https://waltdisney.org/sites/default/files/2020-04/T&T_ShapeLang_v9.pdf): round is friendly, square is solid, pointed is dangerous. Mix them.

**Texts:**
- Bluey's art director on friendly rounded rectangles and dollhouse proportions: [Goodsniff](https://goodsniff.substack.com/p/creating-bluey-tales-from-the-art-891), [It's Nice That](https://www.itsnicethat.com/features/how-we-built-bluey-s-world-cartoon-background-scenery-art-director-catriona-drummond-animation-090725)
- [Animal Crossing furniture](https://nintendoeverything.com/animal-crossing-new-horizons-dev-on-how-the-furniture-was-made/): made to fit grid boxes, character before realism
- [Fall Guys](https://blog.playstation.com/?p=224711): began from vinyl toys; check the outline from far away
- [Two Point](https://www.gamedeveloper.com/business/how-two-point-studios-carved-its-simulation-game-niche): simple, between a person and a plastic toy
- [Link's Awakening](https://zelda.nintendo.com/links-awakening/blog/director-yoshiki-haruhana): a small model world, with no detail finer than its scale
- [Dylan Mellott](https://80.lv/articles/001agt-stylized-3d-art-philosophy-from-dylan-mellott): outline first, control of bevels
- [Runevision](https://blog.runevision.com/2017/01/the-quest-for-automatic-smooth-edges.html): the trick with normals that we use
- [Robert Yang on bevels](https://www.blog.radiator.debacle.us/2017/07/bevels-in-video-games.html?m=1)
- [Space Station 3D guide](https://github.com/RE-SS3D/.gitbook/blob/main/Art%20Guide/3d/modeling/shape.md): bevel the large, skip the small
- Wallace & Gromit, read only as search extracts: [American Cinematographer](https://theasc.com/articles/wallace-gromit-vengeance-most-fowl), [Animation Magazine](https://animationmagazine.net/2024/12/a-grand-return-a-set-visit-to-wallace-gromit-vengeance-most-fowl)

**Only from memory, not checked:** Postman Pat, LEGO and wooden toys, Mario, and Pixar's habit of mixing big, middle and small shapes.

The numbers in the tables are ours: measured in the references where a percentage is given, otherwise tried in the test scene.
