// Lead only: node tools/release.mjs <number> [commit]  -> play/my-school-<number>.html
// Built from a commit, never from the working folder, so half-done work cannot get in. Shows its number in the corner.
import { execSync } from 'node:child_process'; import { mkdirSync, rmSync, cpSync, writeFileSync, existsSync } from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), [n, rev = 'HEAD'] = process.argv.slice(2); if (!/^\d+$/.test(n || '')) throw Error('which number?');
const out = `${root}play/my-school-${n}.html`; if (existsSync(out)) throw Error('this version exists already');
const dir = `${root}build/release-${n}/`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); mkdirSync(root + 'play', { recursive: true });
execSync(`git archive ${rev} | tar -x -C "build/release-${n}"`, { cwd: root, shell: 'C:/Program Files/Git/bin/bash.exe' });
cpSync(root + 'node_modules/@fontsource', dir + 'node_modules/@fontsource', { recursive: true });
if (existsSync(dir + 'tools/things.mjs')) execSync('node tools/things.mjs', { cwd: dir });
const html = await (await import(pathToFileURL(dir + 'build.mjs').href)).page('main', { music: true });
writeFileSync(out, html.replace('<title>Моя школа</title>', `<title>Моя школа ${n}</title>`).replace('<div id="ui">', `<div style="position:fixed;left:10px;bottom:8px;z-index:0;pointer-events:none;font:700 18px Nunito,sans-serif;color:#fff;text-shadow:0 1px 3px #000">Версия ${n}</div><div id="ui">`));
rmSync(dir, { recursive: true, force: true }); console.log(out, execSync(`git log -1 --format="%h %s" ${rev}`, { cwd: root }).toString().trim());
