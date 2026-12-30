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
