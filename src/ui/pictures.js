// Pictures for the shelf and the board: the game's own models and people. An emoji of the rules becomes a thing of the school.
import { thumb, face } from './parts.js';
import { G } from './game.js';
import { icon } from './dom.js';
const gap = {}; // how much air is under a picture, so that every thing really stands on the shelf
export const pic = k => `<img src="${thumb(k)}" alt="" draggable="false" style="--gap:${gap[k] || 0}%">`;
export async function measure(urls) {
  const n = 48, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = n;
  await Promise.all(Object.entries(urls).map(async ([k, u]) => { const i = new Image(); i.src = u; await i.decode(); x.clearRect(0, 0, n, n); x.drawImage(i, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; let y = n - 1; for (; y > n / 3; y--) { let full = 0; for (let q = 0; q < n; q++) if (d[(y * n + q) * 4 + 3] > 40) full++; if (full > 1) break; } gap[k] = Math.round((n - 1 - y) / n * 100); }));
}
export const who = (look, mood = 80) => `<span class="face">${face(look, mood)}</span>`;
export const adult = (t, mood = 80) => `<span class="face">${face(t.look, mood, t.role || 'teacher')}</span>`; // a teacher or a helper of this school
// A helper by the work: the one who is hired, else the one who would come. coming: the one who would come, also when there is one already.
export const helper = (role, coming) => adult(!coming && G.L.s.workers.find(w => w.role === role) || G.L.nextWorker(role));
const plate = s => `<svg class="food" viewBox="0 0 64 48"><ellipse cx="32" cy="35" rx="29" ry="11" fill="#cdb688"/><ellipse cx="32" cy="32" rx="29" ry="11" fill="#fffaf0"/><ellipse cx="32" cy="31" rx="21" ry="7" fill="#ecdcb9"/>${s}</svg>`;
export const DISH = {
  soup: `<svg class="food" viewBox="0 0 64 48"><path d="M6 20h52c0 14-9 24-26 24S6 34 6 20z" fill="#4f8a86"/><path d="M8 27h48" stroke="#fbf4e4" stroke-width="3"/><ellipse cx="32" cy="20" rx="26" ry="8.500" fill="#3f716e"/><ellipse cx="32" cy="20.500" rx="22" ry="6.300" fill="#dd9a4a"/><g fill="#6f9e58"><circle cx="24" cy="20" r="2"/><circle cx="42" cy="22" r="2"/><circle cx="34" cy="17.500" r="1.700"/></g><g fill="#c9594a"><circle cx="29" cy="23" r="2.300"/><circle cx="38" cy="19" r="2.300"/></g></svg>`,
  pasta: plate('<g fill="none" stroke="#e8c364" stroke-width="3" stroke-linecap="round"><path d="M16 31c4-9 28-9 32 0M19 33c5-7 21-7 26 0M23 27c3 4 14 5 19 0"/></g><g fill="#8a5a3c"><circle cx="26" cy="24" r="5.500"/><circle cx="37" cy="25" r="5.500"/><circle cx="31.500" cy="18" r="5.500"/></g><g fill="#a87350"><circle cx="24.500" cy="22" r="1.700"/><circle cx="35.500" cy="23" r="1.700"/><circle cx="30" cy="16" r="1.700"/></g>'),
  fish: plate('<path d="M13 28c7-11 23-11 31-1l8-6c1.500 5 1.500 9 0 13l-8-5c-8 8-24 8-31-1z" fill="#6f9fb0"/><path d="M16 29c7 6 20 6 27 0" fill="none" stroke="#d6e4e4" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="26" r="1.800" fill="#2f3b3a"/><path d="M27 23c2 3 2 6 0 9" fill="none" stroke="#4e7c8c" stroke-width="2" stroke-linecap="round"/>'),
  pancake: plate('<g><ellipse cx="32" cy="30" rx="18" ry="5.500" fill="#b87a3c"/><ellipse cx="32" cy="27.500" rx="18" ry="5.500" fill="#e6b566"/><ellipse cx="32" cy="24" rx="17.500" ry="5.300" fill="#b87a3c"/><ellipse cx="32" cy="21.500" rx="17.500" ry="5.300" fill="#edc47c"/></g><path d="M22 20c5-4 16-4 20 0 2 3-2 3-2 6s-4 2-4-1-6 0-8-1-7-1-6-4z" fill="#b9483f"/><circle cx="32" cy="17" r="3.200" fill="#fffaf0"/>'),
  pizza: plate('<path d="M12 31C12 12 48 10 53 29c-3 5-36 7-41 2z" fill="#6f9e58"/><g fill="#c9594a"><circle cx="24" cy="18" r="3.500"/><circle cx="37" cy="16" r="3.500"/><circle cx="47" cy="22" r="3"/></g><path d="M11 33c0-18 32-22 41-1-6 4-36 6-41 1z" fill="#e6b566"/><g fill="#cf9a48"><circle cx="24" cy="28" r="1.500"/><circle cx="34" cy="25" r="1.500"/><circle cx="42" cy="30" r="1.500"/><circle cx="30" cy="32" r="1.300"/></g>'),
};
export const planPic = `<svg class="plan" viewBox="2 10 76 61"><rect x="4" y="16" width="72" height="54" rx="10" fill="var(--frame-side)"/><rect x="4" y="12" width="72" height="54" rx="10" fill="var(--frame)"/><rect x="10" y="18" width="60" height="42" rx="5" fill="var(--board)"/><rect x="15" y="23" width="14" height="14" rx="3.500" fill="var(--paper)"/><rect x="33" y="23" width="14" height="14" rx="3.500" fill="var(--sun)"/><rect x="51" y="23" width="14" height="14" rx="3.500" fill="var(--paper)"/><rect x="15" y="41" width="14" height="14" rx="3.500" fill="#d98a73"/><rect x="33" y="41" width="14" height="14" rx="3.500" fill="var(--paper)"/></svg>`;
const back = 'M30 20L14 36l16 16M16 36h30a15 15 0 0 1 0 30h-8';
export const undoPic = `<svg class="undo" viewBox="6 8 66 72"><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="11"><path d="${back}" stroke="#8d9b8e" transform="translate(0 5)"/><path d="${back}" stroke="#5f7468"/></g></svg>`;
const SUBJ_PIC = { read: 'letters', nature: 'volcano', art: 'pic:paints', eng: 'worldmap', music: 'piano', sport: 'hoop', work: 'bench' }; export const ACT_PIC = { lunch: 'pic:lunch', play: 'slide', free: 'sofa' };
// Somebody who comes tomorrow: only the shape, nobody to press yet.
export const shade = i => `<svg class="shade" viewBox="0 0 60 72"><g fill="var(--deep)"><path d="M6 72c0-17 8-25 24-25s24 8 24 25z"/><circle cx="30" cy="28" r="16"/>${['<path d="M12 30C10 8 24 6 32 7c14 1 18 10 16 23-8-8-26-8-36 0z"/>', '<path d="M11 46c-3-24 2-38 19-38s22 14 19 38c-8 5-30 5-38 0z"/>', '<circle cx="30" cy="8" r="8"/>'][i % 3]}</g></svg>`;
// Numbers have no thing of their own: a small board with a sum.
const sum = `<svg class="sum" viewBox="0 0 84 60"><rect x="2" y="5" width="80" height="54" rx="9" fill="var(--frame-side)"/><rect x="2" y="1" width="80" height="54" rx="9" fill="var(--frame)"/><rect x="8" y="7" width="68" height="42" rx="5" fill="var(--board)"/><text x="42" y="37" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="25" fill="var(--chalk)">2+3</text></svg>`;
export const subj = k => k === 'math' ? sum : pic(SUBJ_PIC[k]);
// The same sign as over a broken thing in the world.
export const spanner = '<svg class="spanner" viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="var(--frame)"/><circle cx="24" cy="24" r="18" fill="var(--paper)"/><g transform="rotate(45 24 24)"><path d="M24 14v20" stroke="#3876be" stroke-width="5.500"/><circle cx="24" cy="14.500" r="6" fill="#3876be"/><circle cx="24" cy="33.500" r="6" fill="#3876be"/><path d="M24 7v7" stroke="var(--paper)" stroke-width="4.600"/><circle cx="24" cy="33.500" r="2.500" fill="var(--paper)"/></g></svg>';
const MEANS = { '🛝': 'slide', '🎠': 'carousel', '🍽️': 'table', '🥪': 'picnic', '🪑': 'chair', '📚': 'pic:book', '🥱': 'sofa', '😌': 'sofa', '🚽': 'toilet', '🌷': 'flowers', '🖼️': 'drawings', '🪟': 'window', '🗑️': 'obin', '🚪': 'door', '🚚': 'truck', '🏫': 'room:class', '🧸': 'room:fklass',
  '📖': 'pic:book', '🌱': 'volcano', '🎨': 'pic:paints', '💬': 'worldmap', '🎵': 'piano', '⚽': 'hoop', '🔨': 'bench', '🍳': 'room:kitchen', '☕': 'room:staff', '🏀': 'room:gym', '🪜': 'room:stairs',
  '🌨️': 'snowman', '⛄': 'snowman', '📦': 'lostbox', '🧁': 'picnic', '😋': 'picnic', '🐕': 'dog', '🎾': 'balls', '🏠': 'dog', '🫎': 'elk', '👀': 'elk', '✏️': 'pic:paints', '🕯️': 'lucia', '🎶': 'lucia' };
const FOODS = { '🍲': 'soup', '🍝': 'pasta', '🐟': 'fish', '🥞': 'pancake', '🌮': 'pizza' }, PEOPLE = { '🧹': 'cleaner', '🧼': 'washer', '👨‍🍳': 'cook', '👔': 'rektor' };
export const known = i => !!(i === '🔧' || MEANS[i] || FOODS[i] || PEOPLE[i]);
// Any picture sign of the rules, drawn with our own things.
export function art(i, key) {
  if (key === 'basin') return pic('basin'); // 🧼 alone is the one who washes the dishes
  if (MEANS[i]) return pic(MEANS[i]); if (FOODS[i]) return DISH[FOODS[i]]; if (PEOPLE[i]) return helper(PEOPLE[i]);
  if (i === '🔧') return spanner; if (i === '📅') return planPic; if (i === '➕') return sum; if (i === '🪙') return icon.coin; if (i === '🧑‍🏫') { const t = G.L.s.cands[0] || G.L.s.teachers[0]; return t ? adult(t) : helper('rektor'); }
  return icon.star;
}
