// node build.mjs                      -> build/dev.html (work in progress; versions for the player are made by the lead with tools/release.mjs)
// node build.mjs --page art --out x   -> bundles src/<page>.js the same way (test pages for one module)
// node build.mjs --serve 4340         -> rebuilds on every page load
import { build } from 'esbuild'; import { writeIndex } from './tools/things.mjs'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'; import http from 'node:http'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url)), opt = k => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1]; };
export async function page(name = 'main', { music = false } = {}) { // music: 23 MB of stems in a script block of their own, after the game, so the game opens first
  writeIndex(); // a new file in src/things is picked up by itself
  const r = await build({ entryPoints: [`${root}src/${name}.js`], bundle: true, format: 'iife', minify: name === 'main', write: false, outdir: root + 'build', loader: { '.woff2': 'dataurl', '.svg': 'text' }, target: 'es2022', logLevel: 'silent' });
  const get = e => r.outputFiles.find(f => f.path.endsWith(e))?.text || '';
  const stems = music ? `<script>window.STEMS=${readFileSync(root + 'src/music/stems.js', 'utf8').split('export const STEMS =')[1].trim().replace(/;$/, '')}</script>\n` : '';
  return readFileSync(root + 'index.html', 'utf8').replace('</body>', () => stems + '</body>').replace('/*CSS*/', () => get('.css')).replace('/*JS*/', () => get('.js').replaceAll('</script', '<\\/script'));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = opt('serve'), name = opt('page') || 'main';
  if (port) http.createServer(async (q, a) => { const n = q.url.split('?')[0].slice(1) || name; if (!/^[\w-]+$/.test(n) || !existsSync(`${root}src/${n}.js`)) { a.writeHead(404); return a.end(); }
    try { a.setHeader('content-type', 'text/html; charset=utf-8'); a.end(await page(n)); } catch (e) { a.statusCode = 500; a.end('<pre>' + String(e.message).replaceAll('<', '&lt;')); } }).listen(+port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
  else { mkdirSync(root + 'build', { recursive: true }); const f = opt('out') || root + `build/${name === 'main' ? 'dev' : name}.html`; writeFileSync(f, await page(name, { music: name === 'main' })); console.log(f); }
}
