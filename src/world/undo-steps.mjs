// Floor drawing and undo in pictures: node tools/shot.mjs world-page --steps src/world/undo-steps.mjs
export default async (p, shot) => { await p.setViewport({ width: 700, height: 560, deviceScaleFactor: 1 }); await p.evaluate(() => { show('full'); requestAnimationFrame = () => 0; world.look(12, 21, 16); window.go = ms => { for (let t = 0; t < ms; t += 8) world.render(.008, sim); }; go(3000); L.s.money = 1e5; });
  const film = async (name, js, times) => { console.log(name, JSON.stringify(await p.evaluate(new Function(js)))); let last = 0; for (const t of times) { await p.evaluate(ms => go(ms), t - last); last = t; await shot(`wu-${name}-${t}`); } };
  await film('floor', `const l = []; for (let x = 9; x < 15; x++) for (let z = 18; z < 22; z++) l.push([x, z]); return DRAW(l)`.replace('DRAW(l)', process.env.DRAW || 'L.addFloor(0, l)'), [60, 160, 280, 420, 700]);
  await film('floorback', `return L.undo()`, [80, 200, 400]);
  await film('put', `return L.addOut('slide', 11, 20)`, [80, 200, 600]); await film('putback', `return L.undo()`, [80, 200, 330, 450]); };
