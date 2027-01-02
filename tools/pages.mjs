// Lead only, after a release is checked: node tools/pages.mjs <number>  -> https://welvet.github.io/my-school/
// Puts play/my-school-<number>.html alone on the branch gh-pages, asks search engines to leave it out, waits until the address serves exactly this file.
import { execFileSync } from 'node:child_process'; import { readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), n = process.argv[2], url = 'https://welvet.github.io/my-school/'; if (!/^\d+$/.test(n || '')) throw Error('which number?');
const charset = '<meta charset="utf-8">', page = readFileSync(`${root}play/my-school-${n}.html`, 'utf8'), at = page.indexOf(charset); if (at < 0 || at > 200) throw Error('no <meta charset> at the top of the page');
const html = page.slice(0, at + charset.length) + '<meta name="robots" content="noindex, nofollow">' + page.slice(at + charset.length);
const git = (cwd, ...a) => execFileSync('git', a, { cwd }).toString().trim(), mail = git(root, 'config', 'user.email'); if (!mail.endsWith('@users.noreply.github.com')) throw Error('git user.email is not the noreply address');
const dir = `${root}build/pages/`; rmSync(dir, { recursive: true, force: true }); mkdirSync(root + 'build', { recursive: true });
git(root, '-c', 'core.autocrlf=false', 'clone', '-q', '--depth', '1', '--branch', 'gh-pages', git(root, 'remote', 'get-url', 'origin'), dir);
for (const [k, v] of [['core.autocrlf', 'false'], ['user.name', git(root, 'config', 'user.name')], ['user.email', mail]]) git(dir, 'config', k, v);
writeFileSync(dir + 'index.html', html); git(dir, 'add', 'index.html');
if (git(dir, 'status', '--porcelain')) { git(dir, 'commit', '-q', '-m', `The game, version ${n}`); git(dir, 'push', '-q', 'origin', 'gh-pages'); console.log('sent version', n); } else console.log('version', n, 'is there already');
rmSync(dir, { recursive: true, force: true });
for (let i = 0; i < 40; i++) { const r = await fetch(`${url}?${Date.now()}`, { cache: 'no-store' }); if (r.ok && await r.text() === html) { console.log('online:', url, 'version', n); process.exit(0); } await new Promise(q => setTimeout(q, 15000)); }
throw Error('after ten minutes the address still serves another file');
