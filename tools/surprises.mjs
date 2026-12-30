// node tools/surprises.mjs   writes src/surprises/index.js from the files in src/surprises (run it after adding a file; the test tells you when you forgot)
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('../src/surprises/', import.meta.url)), file = dir + 'index.js';
export const keys = () => readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'index.js').map(f => f.slice(0, -3)).sort();
export const text = () => `// Written by tools/surprises.mjs. Do not edit: add a file next to this one instead.\n${keys().map(k => `import ${k}_ from './${k}.js';`).join('\n')}\nexport const SURPRISES = { ${keys().map(k => `${k}: ${k}_`).join(', ')} };\n`;
export function writeSurprises() { if (!existsSync(file) || readFileSync(file, 'utf8') !== text()) writeFileSync(file, text()); return keys(); }
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log(writeSurprises().length, 'surprises');
