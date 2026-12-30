// Real Chrome, hidden window. Each call builds the page itself, so agents never share a browser.
// node tools/shot.mjs <page> <out.png> [--size 1366x768] [--wait 1500] [--js "code run in the page"] [--steps file.mjs]
// The steps file exports default async (page, shot) => {}: page is a puppeteer page (real mouse and keys), shot('name') saves shots/name.png
import puppeteer from 'puppeteer-core'; import { page as build } from '../build.mjs'; import { writeFileSync, mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a.splice(i, 2)[1]; };
const [w, h] = opt('size', '1366x768').split('x').map(Number), wait = +opt('wait', 1500), js = opt('js'), steps = opt('steps'), [name = 'main', out] = a;
const dir = mkdtempSync(join(tmpdir(), 'school-')), f = join(dir, 'p.html'); writeFileSync(f, await build(name));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], protocolTimeout: 300000 });
try {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h });
  p.on('pageerror', e => { console.log('PAGE ERROR', e.stack || e.message); process.exitCode = 1; }); p.on('console', m => console.log(`[${m.type()}]`, m.text()));
  await p.goto(pathToFileURL(f).href); await new Promise(r => setTimeout(r, wait));
  if (js) console.log('js:', JSON.stringify(await p.evaluate(js)));
  if (steps) await (await import(pathToFileURL(resolve(steps)).href)).default(p, n => p.screenshot({ path: `shots/${n}.png` }));
  if (out) { await p.screenshot({ path: out }); console.log('saved', out); }
} finally { await b.close(); rmSync(dir, { recursive: true, force: true }); }
