// Lead only: node tools/serve.mjs <file.html> <address of this computer> [port]: gives this one file to that network only, nothing else on the disk.
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib';
const [file, host = '127.0.0.1', port = 8321] = process.argv.slice(2), html = readFileSync(file), small = gzipSync(html);
createServer((q, r) => {
  if (q.method !== 'GET' && q.method !== 'HEAD' || (q.url !== '/' && !q.url.startsWith('/?'))) { r.writeHead(404); return r.end(); }
  const zip = /\bgzip\b/.test(q.headers['accept-encoding'] || ''), body = zip ? small : html;
  r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-length': body.length, 'cache-control': 'no-cache', ...(zip ? { 'content-encoding': 'gzip' } : {}) }); r.end(q.method === 'HEAD' ? undefined : body);
}).listen(+port, host, () => console.log('serving', file, `http://${host}:${port}/`, (small.length / 1e6).toFixed(1) + ' MB'));
