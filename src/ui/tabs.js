// What stands on which shelf. No page needed, so it is tested in test/tabs.test.js and test/go.test.js. A thing: [tool, key, how many are there, how many are needed].
import { ROOMS, ITEMS, OUT, WORKERS, FESTIVE } from '../data.js';
import * as L from '../logic.js';
import { noDoor, toolOf } from './go.js';
// The yard by kinds, each fits on one page. A new thing without a kind goes to the games, the roads or the garden.
export const YARD = [['Игры', 'swing', 'sandbox swing slide carousel trampoline hopscotch bigchess'], ['Спорт', 'basket', 'stadium rink climb balls basket goal'], ['Сад', 'tree', 'tree flowers vegbed pond fountain seat obin'],
  ['Звери', 'dog', 'dog hedgehog beehotel birdbath moose'], ['Праздник', 'icecream', 'picnic icecream maypole flagpole snowlantern gnome'], ['Дороги', 'busstop', 'path busstop truck cars bikerack postbox']];
export const kindOf = k => (YARD.find(q => q[2].split(' ').includes(k)) || YARD[OUT[k].road ? 5 : OUT[k].play ? 0 : 2])[0];
export const SHELF = { build: [['floor', 'floor'], ['wall', 'wall'], ['door', 'door'], ['room', 'stairs']], rooms: Object.keys(ROOMS).filter(k => k !== 'stairs').map(k => ['room', k]), out: Object.keys(OUT).filter(k => !FESTIVE[k]).map(k => ['out', k]) }; // the things of a festival: L.feastShelf()
// The shelf of a room by tabs: { key: [things] }. Without a room only what fits everywhere. A thing is on one tab, only the door is on two. guest: what the class puts up for the guest who is announced.
export function roomTabs(r) {
  const V = r && L.visits().find(v => v.room === r.id && !v.over && v.needs.length), need = r ? L.needs(r) : {}, wall = k => ITEMS[k].place === 'wall', tool = k => wall(k) ? 'hang' : 'item', fits = k => !need[k] && (k === 'door' || L.unlocked(k)) && (!ITEMS[k].rooms || r && ITEMS[k].rooms.includes(r.type)), all = Object.keys(ITEMS).filter(fits), own = k => r && ITEMS[k].rooms?.length < 2 ? 1 : 0;
  return { ...(r ? { need: [['hang', 'door', ...(noDoor(r) ? [L.doorsOf(r).length, L.doorsOf(r).length + 1] : [1, 1])], ...Object.entries(need).map(([k, n]) => [tool(k), k, L.have(r, k), n])] } : {}),
    ...(V ? { guest: V.needs.map(n => [toolOf(n.t), n.t, n.done ? 1 : 0, 1]) } : {}),
    items: all.filter(k => !wall(k)).sort((a, b) => own(b) - own(a)).map(k => ['item', k]), walls: all.filter(wall).sort((a, b) => (b === 'window') - (a === 'window')).map(k => ['hang', k]), ...(r?.type === 'canteen' ? { food: [] } : {}) };
}
// The kind on the lowest shelf where a key has its home.
export const homeOf = k => ROOMS[k] ? k === 'stairs' ? 'build' : 'rooms' : WORKERS[k] ? 'people' : OUT[k] ? 'out' : ITEMS[k] ? ITEMS[k].place === 'wall' ? 'walls' : 'items' : /^g\d$/.test(k) ? 'kids' : null;
// What has opened, was not looked at, and can be found behind this button just now: in a room only when such a room stands on storey f.
export function newOn(home, f) {
  const l = Object.keys(L.s.fresh).filter(k => homeOf(k) === home && !FESTIVE[k]); if (!l.length || home !== 'items' && home !== 'walls') return l;
  const has = new Set([null, ...L.s.rooms.filter(r => r.f === f && r.type !== 'stairs')].flatMap(r => roomTabs(r)[home].map(t => t[1]))); return l.filter(k => has.has(k));
}
export const tabOf = (tabs, key) => tabs.findIndex(t => t[1].some(q => q[1] === key));
