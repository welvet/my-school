# Förskoleklass (version 6)

The wish: a förskoleklass. The details below are design choices and may change after play.

In Sweden this is the year before grade 1, six-year-olds, in the same school building. Schools call it F, the classes FA, FB. Learning by playing: a morning circle on the rug (samling), letters, counting, building, drawing, being outside.

## In the game
- **Its own room**, not a new number on an ordinary class: the game is designing the school, so there is a new kind of room to design. Room key `fklass`, name «Нулевой класс», about «Тут играют и учатся. Детям 6 лет», min 5 by 5 (the furniture it needs takes 18 cells), its own soft floor colour from the palette.
- **Needs:** a round rug for the circle (`ring`, «Круглый ковёр», 3 by 3), 2 low tables (`lowtable`, «Низкий стол», each seats 4), a toy box (`toybox`, «Ящик игрушек»). No desks, no teacher's desk. A blackboard may be hung there but is not needed.
- **Extra, for joy:** play kitchen («Игрушечная кухня»), building bricks («Кубики»), dressing-up chest («Сундук нарядов»), tent («Палатка»). All of them are used by the children.
- **Grade 0.** Sign on the door and everywhere in the menus: FA, FB, FC, FD (`className` is the only place that makes it). Never "0A".
- **8 children**, the smallest in the school, with the largest backpacks. They hold hands more, and a parent always brings and collects them.
- **The day** has the same six slots. Lessons with ordinary teachers: math, Swedish, nature, art, music, sport if somebody teaches them, always in their own room or in the yard, never in gym, music room or workshop. English, and what starts later, is not for them. Play counts more than for older ones: two games in the day are good for them, more than three lessons tire them (one short friendly hint, no punishment).
- **What a lesson looks like:** the teacher sits on the rug, the children sit round it in a ring facing each other. Halfway they go to the low tables to draw and build. If a board hangs there: first letters, counting to ten, a picture. Even simpler than grade 1.
- **Unlocks** together with «Начни первый день» (the unlock key `fklass` and the furniture), so a school that is already going has it at once. No new task in the list: tasks are saved by number, and the list must not shift. The evening may hint at it once.
- Growing up between grades does not exist in the game and is not added.

## Must stay true
Old saves (versions 1 to 5) open unchanged. `grade` 0 is a real value: look for every `grade ||`, `if (c.grade)`, `grade - 1`, `Math.max(1, grade)`. Nothing is filled in for the child. Few words, nothing read aloud. Speed as in version 5.

## Who does what (the lead decides how many at a time)
1. rules: data.js, logic.js, tests. decorations: the new things in src/things/ (one file each).
2. sim and people: ring on the rug, low tables, toys, board texts. interface: opening the class, plan, pictures.
3. lead: pictures, a play-through, tests, release 6.
