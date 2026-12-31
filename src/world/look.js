// Every number for light, air and ground colour that the world uses. The colours come from src/art/palette.js; what it does not have yet stands here.
import * as P from '../art/palette.js';
export const C = P.C, calm = P.calm || (c => c);
const own = {
  lawn: ['#abd297', '#8fc08e', '#c7dd9c'], grass: ['#98be86', '#71a076', '#b6cd8d'], tuft: ['#c7de93', '#78ab72'], // each: main, hollow, sunny top
  facade: '#f6cf78', facade2: '#edc06b', plinth: '#b08779', glass2: '#94c9e8', waterLight: '#a8dbe6', stones: ['#e0d6c8', '#d7ccbf', '#e7e1d4', '#e0d1c7'],
  back: '#bee6f3', fog: '#cbecf0', sun: '#fff0ac', sunEarly: '#fde8c6', sunLate: '#fdcda0', night: '#8b92e7', snow: '#ebf5fe',
  shade: '#e3e2ff', bounce: '#f3e1d0', power: 2.18, fill: 1.98,
};
export const LOOK = { ...own, ...P.LOOK };
export const LIGHT = {
  dawn: 1.22, noon: 1.07,  // strength of the sun when it is low and when it is high: a low sun reaches the floor less, so it burns more
  low: .72, high: .96,     // height of the sun, radians
  east: .95, west: -1.05,  // where it stands in the morning and in the afternoon
  shadow: 2048, blur: 4.5, // shadow picture and how soft its edge is
  dark: .78,               // how dark a shadow is
  shine: .1, rim: .1,      // soft highlight and light on turned-away edges, see soften() in kit.js
  patch: .3, reach: .24,   // dark patch under things: how dark, how far past the thing
  duskSun: .42, duskFill: 0, // how much weaker sun and sky are in the evening
  wallPatch: .2,           // the same along the foot of a wall
};
