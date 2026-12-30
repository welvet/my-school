// Every colour of the world in one place. Clean and confident, never pastel.
export const C = {
  grass: '#69a846', grassDark: '#548f38', soil: '#8c6a45', path: '#d8c6a2', asphalt: '#59616b', pavement: '#b9bcbc', line: '#f4f1e6', sand: '#ecd08c',
  sky: '#cfe6f2', water: '#4fb3dc',
  falu: '#a5321f', faluDark: '#84261a', white: '#faf7ef', yellow: '#f2b92e', cream: '#f3dfa8', brick: '#bd6543', roof: '#4a4f59', roofRed: '#b5492f',
  flagBlue: '#1764ab', flagYellow: '#fdca1e', red: '#d63a2e', blue: '#2b74c6', teal: '#1f94a0', orange: '#ee7d22', green: '#3d9a4c',
  wood: '#d59f5d', woodLight: '#edca92', woodDark: '#96643a', metal: '#a3aebb', metalDark: '#66717f', dark: '#333b48', rubber: '#2a2e36',
  board: '#27694c', glass: '#a6d8ea', glassDark: '#38556b', porcelain: '#fbfbf8', leaf: '#4c9a3d', leafLight: '#83b944', pine: '#2f6d46', birch: '#f1eee4', rock: '#9a9c9c',
  floor: '#dcc9a5', wallIn: '#f7efdc', skirting: '#ffffff', good: '#4fbf5a', bad: '#e2483a',
};
export const ROOM_FLOOR = { class: '#efbd63', wc: '#86c8e6', canteen: '#f29a6b', dish: '#a9cbd6', kitchen: '#add39b', staff: '#ba9bd6', gym: '#dd8d47', music: '#e58fb4', work: '#b89a76', stairs: '#b4bbc6', rektor: '#8f9fd0', corridor: '#e2d2b0' };
export const SKIN = '#f6c39a';

const BAGS = ['#d63a2e', '#2b74c6', '#f2b92e', '#3d9a4c', '#ee7d22', '#7a4fb0', '#1f94a0'];
const COATS = ['#2f4a6b', '#a5321f', '#c79a5b', '#4b6b4a', '#6b4f7d', '#e0b04f', '#5b6068', '#1f7f86', '#d9d2c2', '#8a4a30'];
// Small personal details. They come from the look itself, so the card, the face and the 3D figure always agree.
export function traits(look) {
  let h = 7; for (const c of `${look.skin}${look.hair}${look.style}${look.shirt}${look.pants}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  return { coat: COATS[(h >>> 5) % COATS.length], beanie: (h >>> 9) % 3 === 0, scarf: (h >>> 15) % 2 === 0, warm: BAGS[(h >>> 17) % BAGS.length], glasses: h % 6 === 0, stripe: !look.hat && (h >>> 3) % 3 === 0, alt: (h >>> 6) % 2, bag: BAGS[(h >>> 8) % BAGS.length], shoe: ['#f4f1ea', '#333b48', '#d63a2e', '#2b74c6'][(h >>> 12) % 4] };
}
