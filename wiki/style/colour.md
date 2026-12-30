# Colour

Research for the style round, 31 December 2026. **Pick: palette B, "Summer morning".** This research changed nothing in src.
See `shots/colour-b/compare-now-a-b-c.png`: now, A, B, C side by side. Single pictures are in `shots/colour-a/`, `-b/`, `-c/`, the references in `shots/ref-colour/` (for study only, never ship them).

## What is wrong now
The accents are not the main problem. The **lawn** is: one green with chroma 0.15 over half to two thirds of the picture. In the references we measured, that much chroma belongs to a red scarf or a toy. Room floors do the same indoors (0.12). When the ground shouts, red and yellow must shout louder.

Chroma and lightness are OKLCH: C 0 is grey, 0.05 quiet, 0.10 clear, 0.15 loud, 0.20 poster red.

| Picture | mean C | share over 0.12 | share over 0.15 | green L / C / hue | red C |
|---|---|---|---|---|---|
| **Ours now**: school | .107 | 57% | 36% | .71 / .151 / 134 | .19 |
| yard | .125 | 69% | 65% | .72 / .153 / 134 | .19 |
| street | .097 | 49% | 21% | .69 / .147 / 134 | .15 |
| classroom | .086 | 24% | 15% | .71 / .151 / 133 | .19 |
| Larsson, 4 pictures | .03-.05 | 0-4% | 0-2% | .40-.66 / .04-.05 / 106-118 | .11-.14 |
| Totoro, grass in day (002, 021) | .055, .078 | 3%, 10% | 0-1% | .51-.53 / .085-.092 / 136-142 | .12-.135 (pinks) |
| Bluey, painted background (3) | .061 | 2% | 0% | mostly cream | .115 |
| Townscaper, 3 | .054-.065 | 4-11% | 1-4% | small areas only | .14 |
| Tiny Glade, day (1) | .052 | 2% | 0% | .49 / .057 / 137 | .12 |
| Dorfromantik, 3 | .044-.075 | 1-9% | 1-4% | .47-.51 / .075 / 116 | .14 |
| Animal Crossing, day (1, 3) | .097, .081 | 35%, 21% | 19%, 6% | .68-.77 / .13-.15 / 128-143 | .12-.16 |
| Mary Blair: Baby's House | .033 | 6% | 5% | .83 / .076 / 109 | .16 |
| Mary Blair: I Can Fly | .094 | 52% | 38% | almost none | .21 |
| **A** school / yard | .060 / .071 | 1% / 2% | 0% | .78 / .078 / 120 | .15 |
| **B** school / yard | .068 / .080 | 2% / 3% | 1% | .79 / .09 / 130 | .165 |
| **C** school / yard | .062 / .071 | 2% / 3% | 1% | .76 / .077 / 136 | .18 |

The table is by our own script on about 40,000 points per picture. Reds are the pixels with C over 0.10 and hue 350-45. Screenshots, scans and old paper shift colours, so read these as "about".

## Principles
1. **Quiet ground, loud toys.** Aim: over 0.12 at most 5% of a yard or room picture, 10% on the street; mean C .06-.08. Two of our references break this. *I Can Fly* is half loud yellow, but has only one loud field and much white. Animal Crossing's grass is as strong as ours, but its key picture breaks it up with sand, sea and trees; our lawn is one bare plane, so it must be calmer.
2. **Size decides chroma.** Over a third of the picture: C under .09. A room floor: .06-.08. Furniture: .08-.12. Hand-sized things (book, ball, swing post, flag): .13-.18. Never the same red on a roof and on a book.
3. **Light ground, dark small things.** Lawn L about .80, floors .83-.92, walls .95, furniture .55-.80, ink .39 and never black. Check in grey: people and furniture must still stand out from the floor.
4. **Grass is a mixed green.** Not pure green (hue 134-142 at full strength), but the same family with half the chroma and more light. It wanders: hollows cooler (hue 144), sunny tops yellower (123), chroma equal. Gurney's post on greens describes the same: vary hue and chroma inside simple tonal areas, no high-chroma mixtures. Below hue 118 at L .70 it turned to army olive in our first try; at hue 150 and more it looked like plastic mint.
5. **Red stays red by hue and company, not by chroma.** Hue 27-30, L .57-.62, C .15-.17, next to cream and soft green. Below about .13 it reads as brick; that is right for roofs and Falu walls. Yellow is honey: hue 82-88, L .81-.86, C .115-.13. Lemon (hue over 95) looks cheap and greenish.
6. **No grey shadows.** A shadow is the sky's colour on the thing. The Bluey art director's rule is to avoid neutral shadow tones and push them cooler or warmer than the object. Ours turn soft violet on floors, sea-green on grass. About .17 darker in L than the lit side, not black holes.
7. **Warm light plus cool shade must add up to white.** If only the shade is made violet, the whole floor goes pink (our first try did). Choose how white paper looks in the sun and in the shade, then calculate the lamps from that. This was the biggest single gain.
8. **One family.** Cream in all whites, blue-violet in all darks and metals, one sun. That ties the picture together better than a filter on top.
9. **Joy is light and variety, not chroma.** Beige comes from low lightness and one hue. Keep walls and floors light, keep six hues present in small things, keep real white. A is close to the limit here.

## Where it comes from
Colours sampled by us from real pictures (saved in `shots/ref-colour/`):
- **Carl Larsson**, *A Home*: the kitchen is pale floor and ochre wall, then one red chair. The museum calls the real dining room [red, green, yellow with no muted tones](https://carllarsson.se/en/lilla-hyttnas/the-rooms/), yet the paintings are quiet: bold things in much pale paper. Also crayfishing, the girls' room and hide-and-seek, via [Wikipedia](https://en.wikipedia.org/wiki/Carl_Larsson).
- **Kazuo Oga / *My Neighbor Totoro***: [official stills](https://www.ghibli.jp/works/totoro/). Miyazaki asked for ["subdued but beautiful" colours](https://animationobsessive.substack.com/p/defining-the-world-of-my-neighbor) made of many hues; "happy" meant warm and soft, not harsh primaries. Clothes are the only strong spots on the greens.
- **Bluey**: [It's Nice That on the backgrounds](https://www.itsnicethat.com/features/how-we-built-bluey-s-world-cartoon-background-scenery-art-director-catriona-drummond-animation-090725) and [the art director's own text](https://goodsniff.substack.com/p/creating-bluey-tales-from-the-art-891): coloured light, no neutral shadows, no black lines. [ACMAG](https://acmag.com.au/2021/09/01/bluey/): each place gets its own palette, one per mood.
- **Mary Blair**: pictures from [WBUR](https://www.wbur.org/artery/2016/02/15/mary-blair). Her loudest colours sit against white, cream or near-black, not against each other.
- **Townscaper**: [Steam pictures](https://store.steampowered.com/app/1291340/). A [rainbow palette plus greys and white](https://www.mcvuk.com/business-news/when-we-made-townscaper/) works because sea and sky are one quiet grey-teal: about 70% of the picture we sampled is grey-teal.
- **Tiny Glade**, **Dorfromantik**, **Monument Valley**: Steam pictures ([1](https://store.steampowered.com/app/2198150/), [2](https://store.steampowered.com/app/1455840/), [3](https://store.steampowered.com/app/1927720/)). Greens are olive and low, warm accents carry the picture. Monument Valley's palettes came from [free tweaking, late in the work](https://creativebloq.com/computer-arts/making-monument-valley-71412213): keep colours in one file so that they are easy to turn.
- **Animal Crossing: New Horizons**: press pictures through [Nintendo Life](https://www.nintendolife.com/games/nintendo-switch/animal_crossing_new_horizons/screenshots). The happy upper limit for us.
- **James Gurney**: [modulating greens](https://gurneyjourney.blogspot.com/2014/09/modulating-greens-in-watercolor.html).

Thin evidence, one picture each: Klaus ([SIGGRAPH](https://blog.siggraph.org/?p=8714); almost colourless with one warm light), Hilda ([Toon Boom](https://www.toonboom.com/mercury-filmworks-on-the-craft-and-magic-behind-hilda)), Elsa Beskow (a willow print, mean C .03). Not viewed and not used: Wikland, Nordqvist, Šašek, Puffin Rock. Web pages were read through a summariser, so check wording before quoting anyone.

## The three palettes, ranked
1. **B, Summer morning.** Fresh soft lawn, honey yellow, tomato red, violet shade. Cheerful and calm; still clearly a children's picture. The pick: it keeps red, yellow and green easiest to name while cutting the loud share of the school view from 57% to 2%.
2. **C, Poster.** Cooler sage lawn, navy ink, strongest red and marigold, darker blue shade. Most graphic, best contrast. Risk: a little cold, and the big school roof is still loud (28% of that picture over .12).
3. **A, Sundborn.** Dry watercolour lawn, brick red, ochre. Most Swedish and most grown-up. Risk: an 8-year-old may find it old. Good for an autumn day.

This ranking is one pair of eyes plus the numbers. Let the blind judge see B and C.

### Hooking it up
Each block replaces the top of `src/art/palette.js`. Complete files, with `traits` and `calm`, are `shots/colour-a/palette.js.txt`, `-b/`, `-c/`. The edits that make the game read them are in `shots/colour-b/hook-up.mjs.txt` (tried on a copy; the 48 tests passed there). In short:
- `calm(hex)` goes where colours enter: `Kit.add` in kit.js, `col` and `shade` in world/mesh.js, `lin` in people.js. It leads the several hundred hand-typed colours into the palette. White, skin and palette colours pass untouched. It is a bridge: when a model is remade, use `C` keys instead.
- It is called `calm` because the new kit.js already has a shape function `soft`. That kit also adds highlights, which our test pictures did not have: check that cream walls and white frames do not burn out, and lower `power` a little if they do.
- place.js and building.js have private colours (GRASS, LAWN, ASPHALT, own `C`): point them to `LOOK` and `C`.
- world.js: lamps, background, fog from `LOOK`. logic.js and sim.js: SHIRT, PANTS, CAR_COLORS, bus and truck.
- models.js: the ground under swing, slide and carousel is a hard `#c9a56b`; use `C.sand`.
- `power` and `fill` belong together with `sun` and `shade`: never change one alone. They are the old 2.5 and 1.55 in `light()`; keep the rise to noon at 1.12.
- **Tone mapping: none**, as now, exposure 1. We tried Neutral (makes red and dark green stronger again) and AgX (washes everything to grey-beige). With the lamps above only small white parts reach the limit.
- Saved games keep their old shirt colours; `calm` calms those too.

### B: Summer morning (pick; the living version is src/art/palette.js, with stronger small things and darker ink after the judge)
```js
// Summer morning. Every colour of the world in one place.
export const C = {
  grass: '#9bc286', grassDark: '#70a073', soil: '#9b785b', path: '#e6d5bb', asphalt: '#7c7f8e', pavement: '#d4cdc3', line: '#f1eee6', sand: '#eed9a6', sky: '#bee6f3',
  water: '#6bbbd2', falu: '#a9443c', faluDark: '#89312f', white: '#f9f6f2', yellow: '#f4c761', cream: '#f6e7bf', brick: '#ca7f68', roof: '#595d6e', roofRed: '#b46752',
  flagBlue: '#346aac', flagYellow: '#f9cf55', red: '#d7564d', blue: '#4f86c3', teal: '#45939f', orange: '#f0995b', green: '#53a066', wood: '#d5ac7c', woodLight: '#ebd4af',
  woodDark: '#9b6b4d', metal: '#b2b7c3', metalDark: '#7a8090', dark: '#3f4458', rubber: '#373949', board: '#366652', glass: '#b1dff7', glassDark: '#536c82', porcelain: '#faf8f4',
  leaf: '#679c5b', leafLight: '#abbf68', pine: '#44795f', birch: '#f3eee6', rock: '#aaa9b3', floor: '#e8d8c2', wallIn: '#f6eee9', skirting: '#faf8f5', good: '#52ab69',
  bad: '#d84e46',
};
export const ROOM_FLOOR = {
  class: '#f5ddab', wc: '#a4d6ee', canteen: '#f5b6a3', dish: '#cfe3e0', kitchen: '#bfdfb8', staff: '#d1c1e1',
  gym: '#e8c196', music: '#eebac9', work: '#cdb69c', stairs: '#c6cad8', rektor: '#adbee0', corridor: '#f0e4d5',
};
export const SKIN = '#f6c39a';
export const SHIRT = ['#e77467', '#67a1d6', '#f4cc64', '#76bb80', '#af92d1', '#f3a9bc', '#6abbb8', '#f4a76a'], PANTS = ['#4b5f8b', '#535368', '#966d52', '#4a8380'];
export const CARS = ['#d35a51', '#5b91c3', '#f3cc6a', '#f2eee6', '#69a275', '#696e7e', '#ea9d61', '#8bc5d8'];
const BAGS = ['#d7564d', '#4f86c3', '#f4c761', '#53a066', '#f0995b', '#8e70b0', '#509b98'];
const COATS = ['#41597c', '#a7463e', '#cdab7b', '#5e7a61', '#786285', '#e8c773', '#6d717e', '#4e8d8c', '#e2dac9', '#9b6049'];
const SHOES = [C.white, C.dark, C.red, C.blue];
// Light, air and ground.
export const LOOK = {
  lawn: ['#abd297', '#8fc08e', '#c7dd9c'], grass: ['#98be86', '#71a076', '#b6cd8d'], tuft: ['#c7de93', '#78ab72'], // each: main, hollow, sunny top
  facade: '#f6cf78', facade2: '#edc06b', plinth: '#b08779', glass2: '#94c9e8', waterLight: '#a8dbe6', stones: ['#e0d6c8', '#d7ccbf', '#e7e1d4', '#e0d1c7'],
  back: '#bee6f3', fog: '#cbecf0', sun: '#fff0ac', sunEarly: '#fde8c6', sunLate: '#fdcda0', night: '#6371cc',
  shade: '#e3e2ff', bounce: '#f3e1d0', power: 2.18, fill: 1.98, tone: 'none', exposure: 1, // shade: the sky light, so also the colour of every shadow
};
```
### C: Poster
```js
// Poster. Every colour of the world in one place.
export const C = {
  grass: '#8db88d', grassDark: '#649375', soil: '#896a5c', path: '#e7d8c5', asphalt: '#5a6475', pavement: '#d0c9c2', line: '#f1eee6', sand: '#edd4ab', sky: '#c2dedf',
  water: '#63a4b3', falu: '#a43b38', faluDark: '#7f282a', white: '#f8f4ef', yellow: '#f4be4f', cream: '#f5e2c0', brick: '#c37363', roof: '#364053', roofRed: '#aa5342',
  flagBlue: '#315c92', flagYellow: '#faca4b', red: '#d6483e', blue: '#436f9e', teal: '#307480', orange: '#ec8c4d', green: '#3a8165', wood: '#d29f73', woodLight: '#ead0ad',
  woodDark: '#82533e', metal: '#a8b3b9', metalDark: '#5e6a77', dark: '#263045', rubber: '#202638', board: '#1f514b', glass: '#aed9e9', glassDark: '#365163', porcelain: '#faf8f4',
  leaf: '#488365', leafLight: '#b5bb6e', pine: '#2a5d52', birch: '#f3ede6', rock: '#9ea6ae', floor: '#e8dccc', wallIn: '#f8f0ec', skirting: '#faf8f5', good: '#429a6c',
  bad: '#db423c',
};
export const ROOM_FLOOR = {
  class: '#f2d397', wc: '#97cbda', canteen: '#eea699', dish: '#cddfdb', kitchen: '#b2d8c3', staff: '#b3afd3',
  gym: '#e0ab7c', music: '#ebb8c0', work: '#c3ac97', stairs: '#b4bfca', rektor: '#96aec7', corridor: '#ede3d6',
};
export const SKIN = '#f6c39a';
export const SHIRT = ['#e86154', '#5b8abb', '#f8c655', '#66a586', '#9381b6', '#f5a3b5', '#529da1', '#f0995b'], PANTS = ['#364868', '#3b3b4f', '#835744', '#316467'];
export const CARS = ['#d24d42', '#4975a1', '#f4c358', '#f3eee6', '#468369', '#434d61', '#e78f54', '#88bbc4'];
const BAGS = ['#d6483e', '#436f9e', '#f4be4f', '#3a8165', '#ec8c4d', '#7b649d', '#32787c'];
const COATS = ['#324260', '#9f3a35', '#cba277', '#3f6359', '#624f71', '#eec066', '#505966', '#357478', '#e4d9c9', '#8f503c'];
const SHOES = [C.white, C.dark, C.red, C.blue];
// Light, air and ground.
export const LOOK = {
  lawn: ['#9dc698', '#82b48f', '#bdd59a'], grass: ['#88b38a', '#619074', '#abc591'], tuft: ['#c7da9c', '#699d7e'], // each: main, hollow, sunny top
  facade: '#f8c562', facade2: '#f0b557', plinth: '#8d5951', glass2: '#88bace', waterLight: '#98c8cd', stones: ['#e6dcd0', '#decec1', '#ebe4d8', '#e5cfc5'],
  back: '#c2dedf', fog: '#cde4de', sun: '#ffe8b7', sunEarly: '#ffe7c8', sunLate: '#fecca4', night: '#6369c5',
  shade: '#d4e1ff', bounce: '#f0d9ca', power: 2.67, fill: 1.76, tone: 'none', exposure: 1, // shade: the sky light, so also the colour of every shadow
};
```
### A: Sundborn
```js
// Sundborn. Every colour of the world in one place.
export const C = {
  grass: '#a5be87', grassDark: '#7c9d70', soil: '#896f55', path: '#d9ccb5', asphalt: '#767a83', pavement: '#c9c3ba', line: '#f1eee6', sand: '#e3cfa5', sky: '#cde2eb',
  water: '#77aec3', falu: '#903d32', faluDark: '#742e28', white: '#f6f3ee', yellow: '#e6ba65', cream: '#efe0bc', brick: '#b2745f', roof: '#505560', roofRed: '#aa6854',
  flagBlue: '#326397', flagYellow: '#f0c45e', red: '#be4f43', blue: '#4975a1', teal: '#497f85', orange: '#d78958', green: '#53855b', wood: '#c7a47a', woodLight: '#e3ceab',
  woodDark: '#896247', metal: '#a4acb4', metalDark: '#6e757f', dark: '#39404d', rubber: '#313540', board: '#375b4c', glass: '#b8d8ea', glassDark: '#4b616f', porcelain: '#faf8f4',
  leaf: '#648652', leafLight: '#9fad6b', pine: '#446750', birch: '#efebe2', rock: '#a19e98', floor: '#ddcfb8', wallIn: '#f3ebe5', skirting: '#faf8f5', good: '#54985f',
  bad: '#c4483e',
};
export const ROOM_FLOOR = {
  class: '#e5ca9a', wc: '#a2cbe0', canteen: '#e5afa1', dish: '#cbdcd9', kitchen: '#bdd2b2', staff: '#c3b3d1',
  gym: '#d6b48e', music: '#deb4bc', work: '#bdab92', stairs: '#b9bec8', rektor: '#a3b2cd', corridor: '#e5dbcb',
};
export const SKIN = '#f6c39a';
export const SHIRT = ['#d06f60', '#6491bb', '#e6be6d', '#77a678', '#9d87b8', '#e2a4b1', '#6ba4a2', '#dc9a6c'], PANTS = ['#445574', '#4b4b5b', '#82614a', '#45726f'];
export const CARS = ['#b75549', '#537fa4', '#e3bf76', '#ebe7df', '#638c69', '#5d646e', '#cf8d60', '#8cb6c5'];
const BAGS = ['#be4f43', '#4975a1', '#e6ba65', '#53855b', '#d78958', '#796394', '#4a807c'];
const COATS = ['#3a4e68', '#8e3f34', '#bd9f77', '#556a55', '#67566f', '#d9b979', '#5e646c', '#497c7b', '#d8d0bf', '#875441'];
const SHOES = [C.white, C.dark, C.red, C.blue];
// Light, air and ground.
export const LOOK = {
  lawn: ['#b6cc94', '#9ebe8a', '#d0d79c'], grass: ['#a2bd88', '#7ea176', '#bfcc92'], tuft: ['#d1dba3', '#87aa7b'], // each: main, hollow, sunny top
  facade: '#e6bd79', facade2: '#daaf70', plinth: '#977968', glass2: '#96bed6', waterLight: '#a4ccd8', stones: ['#d8d0c3', '#ccc3b5', '#e0dace', '#d5c8b9'],
  back: '#cce3e7', fog: '#cee3e1', sun: '#ffedab', sunEarly: '#ffe3bf', sunLate: '#ffc894', night: '#6073c7',
  shade: '#e8e9ff', bounce: '#f2e6d9', power: 1.86, fill: 2.09, tone: 'none', exposure: 1, // shade: the sky light, so also the colour of every shadow
};
```
### calm, the bridge (after the block above, with B's bands)
```js
// Colours typed by hand in the models are led into the palette: hue -> [chroma allowed, turn of the hue]. Palette colours, white and skin pass untouched.
const BAND = [[0,0.12,2],[30,0.165,-3],[55,0.13,0],[85,0.13,2],[110,0.115,8],[142,0.11,-4],[165,0.08,0],[195,0.078,0],[225,0.085,-5],[252,0.11,0],[285,0.1,10],[310,0.1,0],[340,0.11,8]], KEEP = new Set(), done = new Map();
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
export function calm(c) {
  if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return c; c = c.toLowerCase(); if (KEEP.has(c)) return c; if (done.has(c)) return done.get(c);
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(c.slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b);
  let L = .2105 * l + .7936 * m - .0041 * s, A = 1.978 * l - 2.4286 * m + .4506 * s, B = .0259 * l + .7828 * m - .8087 * s, k = Math.hypot(A, B), h = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360;
  let i = BAND.findIndex(q => q[0] > h); if (i < 0) i = BAND.length; const p = BAND[i - 1], n = BAND[i] || [360, BAND[0][1], BAND[0][2]], t = (h - p[0]) / (n[0] - p[0]), top = p[1] + (n[1] - p[1]) * t, turn = p[2] + (n[2] - p[2]) * t;
  if (k > top * .6) k = top * (.6 + .4 * (1 - Math.exp(-(k - top * .6) / (top * .4)))); L = Math.max(L, .27 + L * .12); h = (h + turn) * Math.PI / 180; A = k * Math.cos(h); B = k * Math.sin(h);
  const x = (L + .3963 * A + .2158 * B) ** 3, y = (L - .1056 * A - .0639 * B) ** 3, z = (L - .0895 * A - 1.2915 * B) ** 3, out = '#' + [4.0767 * x - 3.3077 * y + .231 * z, -1.2684 * x + 2.6098 * y - .3413 * z, -.0042 * x - .7034 * y + 1.7076 * z].map(v => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('');
  done.set(c, out); return out;
}
for (const l of [C, ROOM_FLOOR, SHIRT, PANTS, CARS, BAGS, COATS, LOOK, LOOK.lawn, LOOK.grass, LOOK.tuft, LOOK.stones, ['#ffffff', '#ffd9b8', '#f6c39a', '#e0a878', '#b97f55', '#8d5a3b']]) for (const v of Object.values(l)) if (typeof v === 'string') KEEP.add(v);
```
For the others only the first line changes:
```js
const BAND = [[0,0.13,8],[30,0.18,-2],[55,0.14,0],[85,0.14,-2],[110,0.1,5],[142,0.08,16],[165,0.07,10],[195,0.07,5],[225,0.07,-8],[252,0.09,0],[285,0.085,8],[310,0.085,-5],[340,0.11,12]], // C
const BAND = [[0,0.1,5],[30,0.145,0],[55,0.115,0],[82,0.115,0],[110,0.09,5],[142,0.085,-8],[165,0.055,5],[195,0.058,0],[225,0.065,-3],[252,0.085,0],[285,0.08,10],[310,0.08,5],[340,0.09,10]], // A
```

## Interface
The world's red, green, blue and orange are too light for white words (B: red 3.9, green 3.2, blue 3.8, orange 2.2). Buttons use a darker step of the same hue. Contrast is WCAG; 4.5 is the aim for all text. Today's green button with white has only 3.5.

| | ink | paper | line | green | red | blue | yellow | board |
|---|---|---|---|---|---|---|---|---|
| **B** | `#343950` | `#fcf8f0` | `#e1d6c6` | `#36804a` | `#c2423b` | `#386dac` | `#f4cc64` | `#2e5d4a` |
| lower edge | | | | `#14592b` | `#901f1d` | `#19487e` | `#c68f3f` | |
| contrast | on paper 10.7 | | | white 4.8 | white 5.1 | white 5.3 | ink 7.4 | white 7.6, yellow 4.9 |
| **C** | `#202b42` | `#fcf6ed` | `#dfd2c3` | `#2c7657` | `#c73930` | `#356298` | `#f5c252` | `#1c4f49` |
| lower edge | | | | `#064f36` | `#931211` | `#163e6b` | `#c68630` | |
| contrast | on paper 13.2 | | | white 5.5 | white 5.2 | white 6.3 | ink 8.6 | white 9.3, yellow 5.6 |
| **A** | `#303848` | `#faf6ee` | `#d9d0c1` | `#467a4e` | `#b04337` | `#3a6999` | `#ebc16b` | `#315646` |
| lower edge | | | | `#26532e` | `#7f2119` | `#1b446c` | `#bb8646` | |
| contrast | on paper 10.9 | | | white 5.1 | white 5.7 | white 5.7 | ink 6.9 | white 8.2, yellow 4.9 |

Never white words on yellow or orange (1.6-2.8). Red and green buttons are almost equally dark, so a colour-blind child needs the icon as well. One loud button per screen; the rest paper with ink. `src/ui/ui.css` has its own colours, and data.js has room and subject colours: move them to this set too, so that menu and world match.

## Mistakes to avoid
- Lowering everything by one filter. Red dies first and the lawn is still too much. Lower by size.
- Tinting only the shadow lamp: pink floors. Making the sun yellow to balance it: lemon walls. Both happened to us.
- Room floors too alike. Canteen and gym, WC and dish room became one colour when calmed; they are now kept apart by hue and lightness. Check the closest pair after every change.
- One red for post, roof and wall. Big roofs need their own dull tile red.
- Pure `#000` or `#fff` in models, black outlines, grey metal without tint.
- A bright blue sky or water beside bright green grass.
- Judging one close picture. The lawn problem shows in the wide view, the shadow problem in the classroom.

## Still open
- The villa roof across the street keeps C .14 in all three: it is `TILE = '#b9532f'` in `src/art/town.js`, which `calm` only turns down a little. Change it to `C.roofRed` (not tried).
- The large lawn is calm but bare. Paths, flower patches and tree shade would do more now than any further colour change.
- Seen: morning and midday for all, afternoon for B. Not seen: snow, evening and fireworks, floors 2-5, the real menus with these colours. No colour-blindness simulation was run.
- When shapes get rounder, more surfaces face the sun; look at the whites again.
