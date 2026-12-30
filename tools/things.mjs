// node tools/things.mjs                    writes src/things/index.js from the files in src/things (build.mjs does it too)
// node tools/things.mjs new <key> [place]  starts a new thing: place is floor, wall or yard
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('../src/things/', import.meta.url));
export const keys = () => readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'index.js').map(f => f.slice(0, -3)).sort();
export function writeIndex() {
  const K = keys(), bad = K.find(k => !/^[a-z][a-z0-9]*$/.test(k)); if (bad) throw new Error(`src/things/${bad}.js: use only small latin letters and digits in the name of the file`);
  const text = `// Written by tools/things.mjs. Do not edit: add a file next to this one instead.\n${K.map(k => `import ${k}_ from './${k}.js';`).join('\n')}\nexport const THINGS = { ${K.map(k => `${k}: ${k}_`).join(', ')} };\n`;
  const file = dir + 'index.js'; if (!existsSync(file) || readFileSync(file, 'utf8') !== text) writeFileSync(file, text);
  return K;
}
const START = {
  floor: `  place: 'floor',\n  size: [1, 1],\n  back: true,\n  solid: true,\n  model: k => [\n    k.box(.8, .5, .5, 0, .25, -.2, k.C.wood),   // width, height, depth, x, y, z, colour\n    k.ball(.15, 0, .65, -.2, k.C.red),\n  ],`,
  wall: `  place: 'wall',\n  size: [1],\n  model: k => [\n    k.box(.7, .5, .04, 0, 1.1, .02, k.C.white),   // z 0 is the wall, bigger z comes into the room\n    k.disc(.15, 0, 1.1, .05, k.C.red),\n  ],`,
  yard: `  place: 'yard',\n  size: [1, 1],\n  solid: true,\n  model: k => [\n    k.cyl(.3, .4, .5, 0, .25, 0, k.C.rock),   // radius on top, radius below, height, x, y, z, colour\n    k.ball(.2, 0, .6, 0, k.C.leaf),\n  ],`,
};
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, key, place = 'floor'] = process.argv.slice(2);
  if (cmd === 'new') {
    const file = `${dir}${key}.js`; if (!/^[a-z][a-z0-9]*$/.test(key || '')) { console.log('Give it a name in small latin letters: node tools/things.mjs new lamp floor'); process.exit(1); }
    if (!START[place]) { console.log('The place is floor, wall or yard'); process.exit(1); } if (existsSync(file)) { console.log('There is already', file); process.exit(1); }
    writeFileSync(file, `export default {\n  name: 'Новое', cost: 30,\n${START[place]}\n};\n`); console.log('made', file, `\nnow: change it, then  node tools/check-thing.mjs ${key}`);
  } else console.log(writeIndex().length, 'things');
}
