// The same pictures every round, so looks can be compared: node tools/gallery.mjs <folder> [world|menus|all]
// world: no interface, no text needed to understand them. menus: the real game with its panels.
import puppeteer from 'puppeteer-core'; import { page as build } from '../build.mjs'; import { writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { tmpdir } from 'node:os'; import { pathToFileURL } from 'node:url';
const [out = 'shots/gallery', what = 'all'] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'gallery-')), w = t => new Promise(r => setTimeout(r, t)); mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 120000, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async (name, width, height) => { const f = join(dir, name + '.html'); writeFileSync(f, await build(name)); const p = await b.newPage(); await p.setViewport({ width, height, deviceScaleFactor: 1.5 }); p.on('pageerror', e => { console.log('PAGE ERROR', e.message); process.exitCode = 1; }); await p.goto(pathToFileURL(f).href); await w(2500); return p; };
const save = (p, n) => p.screenshot({ path: resolve(out, n + '.png') });
async function world() {
  const p = await open('world-page', 1440, 900);
  const at = async (n, x, z, d, view) => { await p.evaluate((x, z, d, v) => { world.setView(v); world.look(x, z, d); for (let i = 0; i < 60; i++) world.render(.05, sim); }, x, z, d, view); await w(400); await save(p, n); };
  await p.evaluate(() => { show('full'); for (const [k, x, z] of [['dog', 34, 17], ['picnic', 3, 20], ['hopscotch', 37, 13], ['trampoline', 32, 20], ['gnome', 7, 18]]) L.addOut(k, x, z); for (const [k, x, z] of [['drawings', 11.5, 5.1], ['clock', 13.2, 5.1], ['worldmap', 16.5, 5.1]]) L.addWallThing(k, 0, x, z); live(610); for (let i = 0; i < 160; i++) world.render(.05, sim); });
  await at('classroom', 13, 8, 15, 0); await at('school', 20, 13, 38, 0); await at('outside', 20, 14, 34, 'out');
  await p.evaluate(() => { for (let i = 0; i < 9000 && sim.clock.min < 612 + 60; i++) sim.step(.05); for (let i = 0; i < 100; i++) world.render(.05, sim); }); await at('yard', 36, 9, 17, 0); await at('entrance', 21, 22, 19, 0); await at('street', 22, -4, 34, 0); await p.close();
}
async function menus() {
  const p = await open('main', 1366, 768);
  const click = async re => { const q = await p.evaluate(src => { const e = [...document.querySelectorAll('button')].filter(b => b.offsetParent).find(b => new RegExp(src, 'i').test(b.innerText)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, re); if (q) await p.mouse.click(...q); else console.log('no button', re); await w(1100); };
  await save(p, 'title'); await click('новая школа'); await save(p, 'start'); await click('сразу вс'); await click('^\\s*начать'); await w(1000);
  await p.evaluate(() => { const { L } = window.school; L.addFloor(0, 14, 8, 14, 10); for (let i = 0; i < 9 && !L.wallsDone(0); i++) { const e = L.missingWalls(0)[0]; L.addWall(0, e.x + .5 + e.dx / 2, e.z + .5 + e.dz / 2); } L.addDoor(21.5, 18); const r = L.addRoom('class', 0, 14, 8, 6, 6); L.addWallThing('door', 0, 17.5, 14); L.addWallThing('window', 0, 15.5, 8); L.addWallThing('window', 0, 14.5, 8);
    L.addItem('board', 0, 17, 8); L.addItem('tdesk', 0, 19, 8); for (const [x, z] of [[14, 11], [16, 11], [18, 11], [14, 12], [16, 12]]) L.addItem('desk', 0, x, z); L.addItem('globe', 0, 19, 12); L.hire(L.s.cands[0].id); L.hire(L.s.cands[0].id); const c = L.openClass(L.s.rooms.find(q => q.id === r.id), 1), T = L.s.teachers; c.plan = [{ k: 'lesson', t: T[0].id }, { k: 'lesson', t: T[1].id }, { k: 'play' }, { k: 'lunch' }, null, null]; L.addOut('swing', 31, 5); L.addOut('tree', 10, 12); });
  await w(2500); await save(p, 'play'); await click('^\\s*мебель'); await save(p, 'furniture'); await p.keyboard.press('Escape'); await w(500); await click('на стены'); await save(p, 'walls'); await p.keyboard.press('Escape'); await w(500); await click('^\\s*план'); await save(p, 'plan'); await p.keyboard.press('Escape'); await w(500); await click('^\\s*люди'); await save(p, 'people'); await p.keyboard.press('Escape'); await w(500);
  await click('начать день'); await click('всё равно'); await w(3000); await save(p, 'day'); await p.evaluate(() => { const { sim, L } = window.school, d = L.s.day; for (let i = 0; i < 12000 && L.s.day === d; i++) sim.step(.05); }); await w(1500); await save(p, 'evening'); await p.close();
}
try { await Promise.all([what !== 'menus' && world(), what !== 'world' && menus()]); } finally { await b.close(); rmSync(dir, { recursive: true, force: true }); }
console.log('saved in', out);
