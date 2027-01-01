// The scene of the title for a child who has no school yet: a school that could be built here, in the middle of a long break.
// It is only a picture. begin() in actions.js always loads the child's own state, and nothing is saved before that.
import * as L from '../logic.js';
import { SPEEDS } from './game.js';
const YARD = [['swing', 31, 6], ['slide', 35, 6], ['sandbox', 31, 11], ['carousel', 35, 11], ['hopscotch', 31, 16], ['tree', 7, 5], ['tree', 8, 13], ['tree', 39, 15], ['flowers', 16, 19], ['flowers', 25, 19], ['seat', 28, 19], ['bikerack', 11, 20], ['busstop', 12, 24], ['flagpole', 18, 20], ['tree', 27, 4], ['dog', 33, 19]];
const ROOMS = [['class', 11, 5, 6, 6], ['class', 17, 5, 6, 6], ['canteen', 23, 5, 5, 6], ['class', 11, 12, 6, 5], ['class', 23, 12, 5, 5]];
export function promise() {
  L.load(L.newState({ all: true, litter: 'none' })); L.s.money = 1e6; L.addFloor(0, 11, 5, 17, 12);
  for (let i = 0; i < 90 && !L.wallsDone(0); i++) { const m = L.missingWalls(0)[0]; L.addWall(0, m.x + .5 + m.dx / 2, m.z + .5 + m.dz / 2); } L.addDoor(20.5, 17);
  for (const [t, x, z, w, h] of ROOMS) {
    const q = L.addRoom(t, 0, x, z, w, h); if (!q.ok) continue; const r = L.s.rooms.find(r => r.id === q.id), up = z < 9; L.addWallThing('door', 0, t === 'canteen' ? x + w - .5 : up ? x + w / 2 : x + .5, up ? z + h - .1 : z + .1); for (const k of [1.5, w - 1.5]) L.addWallThing('window', 0, x + k, up ? z + .1 : z + h - .1);
    if (t === 'canteen') { L.addItem('basin', 0, x + 1, z); L.addItem('table', 0, x, z + 2); L.addItem('table', 0, x, z + 4); continue; }
    L.addItem('board', 0, x + 2, z); L.addItem('tdesk', 0, x + 4, z); for (const i of w > 5 ? [0, 2, 4] : [0, 2]) for (const j of [2, 3]) L.addItem('desk', 0, x + i, z + j);
    const c = L.openClass(r, 1 + L.s.classes.length); if (c) { c.plan = c.plan.map(() => ({ k: 'play' })); c.happy = 90; }
  }
  for (const [k, x, z] of YARD) L.addOut(k, x, z);
}
// The break never ends behind the title.
export function live(sim) { if (!sim.clock.on) { sim.startDay({ min: 602 }); sim.clock.speed = SPEEDS[0]; } else if (sim.clock.min > 625) sim.clock.min = 603; }
