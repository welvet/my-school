// Which tab of a shelf is meant. No page needed, so it is tested in test/tabs.test.js. A tab: [name, things, type of room, picture], a thing: [tool, key, ...].
// key: the thing that is wanted, room: the type of the room it is for. A sink stands on three tabs, the room decides. -1 when it is on none.
export function tabOf(tabs, key, room) {
  const has = t => t[1].some(q => q[1] === key), own = room ? tabs.findIndex(t => t[2] === room && has(t)) : -1;
  return own >= 0 ? own : tabs.findIndex(has);
}
