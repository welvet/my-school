// Every colour of the world in one place: "Summer morning". Why these: wiki/style/colour.md.
// The larger the area, the calmer its colour. Strong colours belong to things a child can carry.
export const C = {
  line: '#f1eee6', porcelain: '#faf8f4', skirting: '#f4efe9', grass: '#9bc286', grassDark: '#70a073', soil: '#9b785b', path: '#e6d5bb', asphalt: '#999491', pavement: '#d4cdc3',
  sand: '#efd8a4', sky: '#bee6f3', water: '#58bad6', falu: '#a9443c', faluDark: '#89312f', white: '#f6f3ee', yellow: '#f8c653', cream: '#f6e7bf', brick: '#ca7f68',
  roof: '#877e7c', roofRed: '#c46d55', flagBlue: '#346aac', flagYellow: '#f9cf55', red: '#dc4d42', blue: '#3e80c8', teal: '#29868f', orange: '#f4924c', green: '#459f5d',
  wood: '#d5ac7c', woodLight: '#ebd4af', woodDark: '#9b6b4d', metal: '#b2b7c3', metalDark: '#697284', dark: '#30374d', rubber: '#292c40', board: '#366652', glass: '#b1dff7',
  glassDark: '#536c82', leaf: '#609b53', leafLight: '#abbf68', pine: '#44795f', birch: '#f3eee6', rock: '#aaa9b3', floor: '#e8d8c2', wallIn: '#f6eee9', good: '#52ab69',
  bad: '#d9453e',
};
export const ROOM_FLOOR = {
  class: '#f5d596', wc: '#a4d6ee', canteen: '#f5b6a3', dish: '#cfe3e0', kitchen: '#bfdfb8', staff: '#d4c0e2',
  gym: '#e8ba8d', music: '#eebac9', work: '#cdb69c', stairs: '#d2d5e1', rektor: '#9fb5dd', fklass: '#a9dfc8', corridor: '#f0e4d5',
};
export const SKIN = '#f6c39a';
export const SHIRT = ['#ed695c', '#579adc', '#f9ca56', '#61b873', '#ac88d4', '#f7a1b8', '#50b7b7', '#f8a05b'], PANTS = ['#41598d', '#4d4d68', '#98684b', '#387e7e']; // logic.js holds the same two lists
export const CARS = ['#d7564d', '#4f8ac6', '#f3cc6a', '#f2eee6', '#5da16d', '#696e7e', '#ef9a59', '#8bc5d8'];
const BAGS = ['#dc4d42', '#3e80c8', '#f8c653', '#459f5d', '#f4924c', '#8e69b6', '#339797'];
const COATS = ['#41597c', '#a7463e', '#cdab7b', '#5e7a61', '#786285', '#e8c773', '#6d717e', '#4e8d8c', '#e2dac9', '#9b6049'];
const SHOES = [C.white, C.dark, C.red, C.blue];
// Ground, air and lamps. power belongs to sun and fill to shade: change them together. shade is also the colour of every shadow.
export const LOOK = {
  lawn: ['#aed28e', '#8bbe85', '#c9e294'], grass: ['#9bc080', '#6fa372', '#bbd289'], tuft: ['#c7de93', '#78ab72'], // main, hollow, sunny top
  facade: '#f6cf78', facade2: '#edc06b', plinth: '#b08779', glass2: '#94c9e8', waterLight: '#a8dbe6', stones: ['#e0d6c8', '#d7ccbf', '#e7e1d4', '#e0d1c7'],
  back: '#bee6f3', fog: '#cbecf0', sun: '#fff1c2', sunEarly: '#ffe2a0', sunLate: '#ffc585', night: '#8b92e7', moon: '#b9a8ee', snow: '#eef7ff', shade: '#e9e2f2', bounce: '#f6e0c4', power: 2.34, fill: 1.8,
};
// The four seasons outside (src/world/season.js). Snow is a clear, slightly blue white and a little darker than white clothes, so that they stand out against it.
export const SEASON = {
  snow: '#e6f0fb', snowLow: '#c3d6ee', ice: '#b4d9ea', window: '#f4b955', rime: '#c6d4e6', bare: '#a3907c', grassDry: '#b0c582', grassGold: '#c3bf7e', grassDead: '#bdb288', grassNew: '#a8d37c',
  leafYellow: '#f2c04c', leafOrange: '#e98b41', leafRed: '#cc5240', leafNew: '#9fcf62', blossom: '#fdeef1', blossomPink: '#f6b4c6', puddle: '#8fbfd6', puddleLight: '#b9deea', rain: '#dcecf7', drift: '#9db6d6',
  sunWinter: '#fff4e0', shadeWinter: '#dfe8fb', bounceWinter: '#dde8f6', backWinter: '#dbe8f4', fogWinter: '#dfeaf5', sunAutumn: '#ffe2a8', shadeAutumn: '#ece0e6', backAutumn: '#d3e3e2', fogAutumn: '#dfe3d8', backSpring: '#c3ebf1',
};
// The menus. Every key is a CSS variable in src/ui/ui.css. Chalk-coloured words only on board, yes, no and blue; ink on all the rest. -side: the lower edge.
export const UI = {
  ink: '#343950', paper: '#fcf8f0', side: '#dbcbb5', lip: '#f4e6ce', 'lip-light': '#faf0de', 'lip-side': '#cfb694',
  board: '#2e5d4a', deep: '#204938', chalk: '#fbf7ec', chalk2: '#c5dccf', frame: '#e0b580', 'frame-side': '#b48457',
  sun: '#f6cb64', 'sun-side': '#cb923f', 'sun-in': '#e6ae48', yes: '#33804a', 'yes-side': '#1d5b30', no: '#c2423b', 'no-side': '#902824', blue: '#356daf', 'blue-side': '#224a7f',
  off: '#e8e0d3', 'off-side': '#c8bcaa', 'off-ink': '#565a6c', shade: '44,46,72',
};
// Colours typed by hand in the models are led into the palette: hue -> [chroma allowed, turn of the hue]. Palette colours, white and skin pass untouched.
const BAND = [[0, .13, 2], [30, .18, -2], [55, .145, 0], [85, .142, 2], [110, .12, 8], [142, .125, 4], [165, .095, 0], [195, .09, 0], [225, .10, -5], [252, .13, 0], [285, .115, 10], [310, .11, 0], [340, .12, 8]], KEEP = new Set(), done = new Map();
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
export function calm(c) {
  if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return c; c = c.toLowerCase(); if (KEEP.has(c)) return c; if (done.has(c)) return done.get(c);
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(c.slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b);
  let L = .2105 * l + .7936 * m - .0041 * s, A = 1.978 * l - 2.4286 * m + .4506 * s, B = .0259 * l + .7828 * m - .8087 * s, k = Math.hypot(A, B), h = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
  let i = BAND.findIndex(q => q[0] > h); if (i < 0) i = BAND.length; const p = BAND[i - 1], n = BAND[i] || [360, BAND[0][1], BAND[0][2]], t = (h - p[0]) / (n[0] - p[0]), top = p[1] + (n[1] - p[1]) * t, turn = p[2] + (n[2] - p[2]) * t;
  if (k > top * .8) k = top * (.8 + .2 * (1 - Math.exp(-(k - top * .8) / (top * .2)))); L = Math.max(L, .27 + L * .12); h = (h + turn) * Math.PI / 180; A = k * Math.cos(h); B = k * Math.sin(h);
  const x = (L + .3963 * A + .2158 * B) ** 3, y = (L - .1056 * A - .0639 * B) ** 3, z = (L - .0895 * A - 1.2915 * B) ** 3, out = '#' + [4.0767 * x - 3.3077 * y + .231 * z, -1.2684 * x + 2.6098 * y - .3413 * z, -.0042 * x - .7034 * y + 1.7076 * z].map(v => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('');
  done.set(c, out); return out;
}
for (const l of [C, ROOM_FLOOR, SHIRT, PANTS, CARS, BAGS, COATS, UI, LOOK, LOOK.lawn, LOOK.grass, LOOK.tuft, LOOK.stones, SEASON, ['#ffffff', '#ffd9b8', '#f6c39a', '#e0a878', '#b97f55', '#8d5a3b']]) for (const v of Object.values(l)) if (typeof v === 'string') KEEP.add(v);
// Small personal details. They come from the look itself, so the card, the face and the 3D figure always agree.
export function traits(look) {
  let h = 7; for (const c of `${look.skin}${look.hair}${look.style}${look.shirt}${look.pants}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  return { coat: COATS[(h >>> 5) % COATS.length], beanie: (h >>> 9) % 3 === 0, scarf: (h >>> 15) % 2 === 0, warm: BAGS[(h >>> 17) % BAGS.length], glasses: h % 6 === 0, stripe: !look.hat && (h >>> 3) % 3 === 0, alt: (h >>> 6) % 2, bag: BAGS[(h >>> 8) % BAGS.length], shoe: SHOES[(h >>> 12) % 4] };
}
