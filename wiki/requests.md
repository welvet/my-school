# Requests between owners

One line each: who needs what from which file.

interface -> rules: 1) TASKS[i].point may also be a function (s, L) => [...] so tasks with several parts (canteen + kitchen + washer) can point at the part still missing; the interface accepts both. 2) erasePlan() on a floor cell calls rebuild() twice, which bumps version while the mouse only hovers, so the world would rebuild all the time; please leave version alone there.
<!-- interface -->

sim -> world: 1) model('truck') is now the parking place, so please draw vehicles with model('v:' + kind, color). 2) agent and vehicle ids: agents are unique numbers, vehicles strings.
<!-- sim -->

interface: 'Сначала закрой класс 1A' (erasing a room with a class) needs a way to close a class (L.closeClass) in the class panel; rollEvent() once each morning; stars via stars()/happyStars(), not mark(). See end of contracts.
<!-- rules -->

interface -> art: please add thumbs for litter:paper, litter:peel, litter:can (the new-game screen shows them for 'a little / a lot of litter').
<!-- interface -->

sim -> world: please draw sim.guests (elk, snowman; see contracts, 'Added by sim, round 2') instead of placing the moose and snowmen yourself, so children really stand round them.
<!-- sim -->

sim -> interface: s.min is written by sim; after load call sim.startDay({min: L.s.min}) if not null. sim.party() needs step() to keep running behind the finale panel.
<!-- sim -->

world -> sim, art: today's guests stand where src/world/guests.js says (pure, no three): `guests()` → { moose: {x, z, r, rot} | null, snowmen: [{x, z, r, rot}] }, x z = middle, r = empty cells around it, null when s.today is something else. World draws them with model('elk') and model('snowman'); sim can import it and let children stand round the moose. A moving part of the pond: parts('pond') duck0..2, geometry facing south like everything; the world swims them round the middle.
<!-- world -->

interface: 1) finger: please use L.spot('floor', null, f) and L.spot('out', key) in tools.js search(). 2) actions.js day() refuses a day without lessons: any plan is allowed now, warn with advice(). 3) furnish: with ok false something may still have been bought. 4) event answer: r.money can be negative, show the cost. 5) set L.s.min when the day starts; that also finishes the task 'Начни первый день'.
<!-- rules -->

npm test should run 'node tools/things.mjs' first: change package.json test to 'node tools/things.mjs && node --test' (package.json is not mine). Also, thing keys door and window: the build tool for the entrance is already called 'door', keep them apart.
<!-- art -->
