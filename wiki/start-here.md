# Start here

"Моя школа": the player, about eight years old, builds and runs a school in Täby, Sweden. Three.js, one HTML file, mouse and arrow keys. `the-idea` holds the wishes the game is built on: when in doubt, do what stands there.

**What good looks like.** The child opens it alone, knows what to do next without asking a grown-up, laughs at something on the screen, and wants to build one more room.

## How to work
1. Read `the-idea`, `words`, `look`, `contracts`. All are short.
2. `node tools/board.js show <id>`, then `claim <id> --as <you>`.
3. Write only in the files your task owns. Others are working at the same time: a file you do not own may be missing or change under you. Need a change in it? `node tools/board.js append requests "..." --as <you>` and work around it.
4. Code against `contracts`. If you must add to your side of it, append to that page. Never change what is there.
5. Look at what you make. `node tools/shot.mjs <page> shots/x.png` renders src/<page>.js in a hidden real Chrome; open the png with Read and judge it as an art director would. `--steps` gives a real mouse. Do not use the shared browser pane. No dev server is needed.
6. Do not commit; the lead does. Kill only processes you started.
7. Finish with `node tools/board.js done <id> --as <you> "<what works, how you checked, what is weak>"`. Your last message to the lead: the same, under 15 lines.

Keep code small and plain. Do not spawn further agents.
