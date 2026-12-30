// Pictures of touching things: node tools/shot.mjs world-page --steps src/world/touch-steps.mjs   ONE=lift,land,...
export default async (p, shot) => { const one = process.env.ONE?.split(','); await p.setViewport({ width: 700, height: 560, deviceScaleFactor: 1 });
  await p.evaluate(() => { show('full'); requestAnimationFrame = () => 0; world.look(12, 8, 13); window.go = ms => { for (let t = 0; t < ms; t += 8) world.render(.008, sim); }; go(3000);
    window.aim = (tool, key, x, z, id, rot) => { const c = world.toScreen(x, .02, z), g = world.ground(c.px, c.py), [w, d] = L.dims(key, rot || 0), X = Math.round(x - w / 2), Z = Math.round(z - d / 2), D = OUTK(key); const plan = id != null ? L.movePlan(id, 0, X, Z, rot) : D ? L.outPlan(key, X, Z, false, rot) : L.itemPlan(key, 0, X, Z, false, rot); world.ghost({ tool, key, plan: { ...plan }, f: 0, id }); return plan; }; window.OUTK = k => !!L.s.out.find(o => o.t === k) && !L.s.items.find(o => o.t === k); });
  const film = async (name, js, times) => { if (one && !one.includes(name)) return; await p.evaluate(new Function(js)); let last = 0; for (const t of times) { await p.evaluate(ms => go(ms), t - last); last = t; await shot(`wt-${name}-${t}`); } };
  await film('lift', `const d = window.d = L.s.items.find(i => i.t === 'desk' && i.x > 10); console.log(JSON.stringify(d)); window.X = d.x + .5; window.Z = d.z + .5; aim('move', 'desk', X, Z, d.id)`, [16, 64, 140, 260]);
  await film('carry', `aim('move', 'desk', X + 1, Z + .1, d.id); go(60); aim('move', 'desk', X + 2, Z + .1, d.id)`, [48, 300]);
  await film('bad', `const o = L.s.items.find(i => i.t === 'desk' && i.id !== d.id && i.x < 14); aim('move', 'desk', o.x + .5, o.z + .5, d.id); go(400); world.nope()`, [8, 72, 200]);
  await film('land', `const q = L.spot ? null : null; let P; for (const [x, z] of [[10.5, 9.5], [11.5, 9.5], [11.5, 6.5], [12.5, 8.5], [10.5, 8.5]]) { P = L.movePlan(d.id, 0, Math.floor(x), Math.floor(z)); if (P.ok) { aim('move', 'desk', P.x + .5, P.z + .5, d.id); break; } } go(400); console.log(JSON.stringify(P), JSON.stringify(L.moveThing(d.id, 0, P.x, P.z))); world.ghost(null)`, [56, 120, 176, 240, 340, 700]);
  await film('undo', `L.undo()`, [40, 160, 260, 420]);
  await film('turn', `const i = L.s.items.find(i => i.t === 'tdesk'); console.log(JSON.stringify(L.moveThing(i.id, 0, i.x, i.z, 1)))`, [40, 120, 200, 400]);
  await film('erase', `const i = L.s.items.find(i => i.t === 'desk' && i.x < 14); world.ghost({ tool: 'erase', plan: L.erasePlan(0, i.x, i.z), f: 0, x: i.x, z: i.z }); go(300); window.i0 = i`, [16]);
  await film('gone', `L.erase(0, i0.x, i0.z); world.ghost(null)`, [80, 200, 300, 420]);
  await film('back', `L.undo()`, [80, 200, 400]);
  await film('hover', `world.hover({ id: L.s.items.find(i => i.t === 'shelf').id })`, [300]);
};
