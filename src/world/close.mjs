// Close looks: zooms, tools in the hand, pop-in halfway. node tools/shot.mjs world-page --steps src/world/close.mjs
export default async (p, shot) => {
  const js = (f, ...a) => p.evaluate(f, ...a), rest = t => new Promise(r => setTimeout(r, t));
  await js(() => { show('three', 0); live(600); world.zoom(2, 683, 100); world.focus(15, 8); world.jump(); }); await rest(1800); await shot('close-class');
  await js(() => { world.focus(25, 10); }); await rest(900); await shot('close-stairs');
  await js(() => { world.setView(1); world.focus(26, 9); }); await rest(1400); await shot('close-stairs1');
  await js(() => { show('bare', 0); world.zoom(.2); world.focus(22, 15); world.jump(); }); await rest(900); await shot('far-bare');
  await js(() => { world.focus(8, 33); world.zoom(3); world.jump(); }); await rest(900); await shot('close-road');
  await js(() => { world.focus(22, 2); world.zoom(.62); world.jump(); }); await rest(900); await shot('north');
  await js(() => { show('bare', 0); world.zoom(1.6); world.focus(21, 13); world.jump(); }); await rest(500);
  const ghosts = [['floor', () => { world.ghost({ tool: 'floor', plan: L.floorPlan(0, 9, 5, 22, 13), f: 0 }); }], ['wall', () => { show('floor'); world.ghost({ tool: 'wall', plan: L.wallPlan(0, 20, 18), f: 0 }); }], ['door', () => { show('floor'); while (!L.wallsDone(0)) { const e = L.missingWalls(0)[0]; L.addWall(0, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); } world.ghost({ tool: 'door', plan: L.doorPlan(21.5, 18), f: 0 }); }],
    ['room', () => { show('walls'); world.ghost({ tool: 'room', key: 'class', plan: L.roomPlan('class', 0, 10, 5, 5, 5), f: 0 }); }], ['item', () => { show('full'); L.s.rooms.length; world.ghost({ tool: 'item', key: 'plant', plan: L.itemPlan('plant', 0, 17, 10), f: 0 }); }], ['swing', () => { world.ghost({ tool: 'out', key: 'swing', plan: L.outPlan('swing', 12, 20), f: 0 }); }], ['bad', () => { world.ghost({ tool: 'out', key: 'slide', plan: L.outPlan('slide', 20, 18), f: 0 }); }], ['erase', () => { const r = L.s.rooms[0]; world.ghost({ tool: 'erase', plan: { ok: true, what: 'room', r }, f: 0 }); }]];
  for (const [n, f] of ghosts) { await js(f); await rest(1500); await shot('ghost-' + n); await js(() => world.ghost(null)); }
  await js(() => { show('bare', 0); }); await rest(300); await js(() => { L.addFloor(0, 9, 5, 22, 13); for (let i = 0; i < 26; i++) { world.render(1 / 60, sim); } }); await shot('pop-floor');
  await js(() => { show('walls', 0); }); await rest(1500); await js(() => { const id = L.addRoom('class', 0, 10, 5, 6, 6).id; L.furnish(L.s.rooms.find(r => r.id === id)); for (let i = 0; i < 30; i++) world.render(1 / 60, sim); }); await shot('pop-room');
};
