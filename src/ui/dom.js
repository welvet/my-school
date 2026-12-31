const p = (d, a = '') => `<path d="${d}" ${a}/>`, line = s => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const full = 'fill="currentColor"', STAR = 'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1.100 5.900L12 16.800l-5.300 2.900 1.100-5.900L3.500 9.700l5.900-.800z';
const star = c => `<svg class="ic star ${c}" viewBox="0 0 24 24"><path d="${STAR}"/></svg>`, go = [0, 1, 2].map(i => `M${2 + i * 7} 7.500l5 4.500-5 4.500z`);
const floorPic = (one, two) => `<svg class="ic wide" viewBox="0 0 48 32"><rect x="2" y="4" width="${two ? 21 : 26}" height="24" rx="5" fill="#dcb27a"/>${one}</svg>`, dots = c => `<rect x="${c ? 30 : 28}" y="5" width="16" height="22" rx="5" fill="none" stroke="var(--${c ? 'no' : 'yes'})" stroke-width="3" stroke-dasharray="5 4"/>`;
export const icon = {
  moon: '<svg class="ic sun" viewBox="0 0 24 24"><path d="M20 14.500A8.600 8.600 0 1 1 10 3.600a7 7 0 0 0 10 10.900z" fill="var(--sun)" stroke="var(--sun)" stroke-width="2" stroke-linejoin="round"/></svg>',
  sun: '<svg class="ic sun" viewBox="0 0 24 24"><g stroke="var(--sun)" stroke-width="3" stroke-linecap="round"><path d="M12 1.800v2.400M12 19.800v2.400M1.800 12h2.400M19.800 12h2.400M4.800 4.800l1.700 1.700M17.500 17.500l1.700 1.700M4.800 19.200l1.700-1.700M17.500 6.500l1.700-1.700"/></g><circle cx="12" cy="12" r="5.800" fill="var(--sun)"/></svg>',
  coin: '<i class="coin"></i>', star: star(''), nostar: star('no'),
  sound: line(p('M4 9.500v5h3.500L12 18V6L7.500 9.500z', full) + p('M16 9.500a4 4 0 0 1 0 5M18.700 7a8 8 0 0 1 0 10')), mute: line(p('M4 9.500v5h3.500L12 18V6L7.500 9.500z', full) + p('M16.500 9.500l4.500 5M21 9.500l-4.500 5')),
  pause: line(p('M8 6.500v11M16 6.500v11')), play: line(p('M8 6l9.500 6L8 18z', full)),
  speed: n => `<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" fill="currentColor">${go.map((d, i) => p(d, i < n ? '' : 'opacity=".25"')).join('')}</svg>`,
  menu: line(p('M5 7h14M5 12h14M5 17h14')), close: line(p('M6 6l12 12M18 6L6 18')), check: line(p('M5 13l5 5L19 7')), bang: line(p('M12 5v8M12 18.500v.200')),
  turn: line(p('M18.700 9A7.500 7.500 0 1 0 19.500 13.500M19.500 4v5h-5')), left: line(p('M14.500 5l-7 7 7 7')), right: line(p('M9.500 5l7 7-7 7')),
  grow: floorPic(dots(0) + p('M12 16h20m-6-6l6 6-6 6', 'fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"')), less: floorPic(dots(1) + p('M36 16H16m6-6l-6 6 6 6', 'fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"')),
  two: floorPic('<rect x="26" y="4" width="20" height="24" rx="5" fill="var(--yes)"/>', 1),
  cup: '<svg class="cup" viewBox="0 0 48 48"><path d="M12 11H6c0 8 4 11 8 12M36 11h6c0 8-4 11-8 12" fill="none" stroke="#c9922a" stroke-width="4.500" stroke-linecap="round"/><path d="M11 5h26c0 15-4 25-13 25S11 20 11 5z" fill="#f2c14e" stroke="#f2c14e" stroke-width="3" stroke-linejoin="round"/><path d="M21 29h6v8h-6z" fill="#c9922a"/><rect x="12" y="36" width="24" height="9" rx="4" fill="#b58a55"/><path d="M24 9.500l2.300 4.600 5 .700-3.600 3.500.900 5-4.600-2.400-4.600 2.400.900-5-3.600-3.500 5-.700z" fill="#fbf4e4"/></svg>',
  hand: '<svg viewBox="0 0 48 56"><path d="M17 30V8a4.500 4.500 0 0 1 9 0v16l12 2.500c4 .800 6 3 5.500 7L42 45c-.600 5-4 8-9 8h-7c-4 0-6.500-1.500-9-5L7 34c-2-3 2-7 5-4.500z" fill="#fbf4e4" stroke="#2f3b3a" stroke-width="3.500" stroke-linejoin="round"/></svg>',
};
export const $ = q => document.querySelector(q);
export const el = (cls, parent = $('#ui')) => { const d = document.createElement('div'); d.className = cls; parent.append(d); return d; };
export const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0'); // 18 342
export const coins = n => `<span class="money">${icon.coin}${num(n)}</span>`;
export const stars = (n, of = 5) => `<span class="stars">${Array.from({ length: of }, (_, i) => i < n ? icon.star : icon.nostar).join('')}</span>`;
export const mark = good => `<em class="mk ${good ? '' : 'bad'}">${good ? icon.check : icon.bang}</em>`;
// Writes html only when it changed: a button is never replaced under a pressed mouse without a reason.
export const put = (d, html) => { if (d._h !== html) { d._h = html; d.innerHTML = html; return true; } };
// The only kind of button. Classes: main (yellow, one on a screen), sky (start the day), yes (hire), round, hot (look here), off (may not now: it sways when clicked).
export const btn = (act, cls, html, off) => `<button class="piece ${cls || ''} ${off ? 'off' : ''}" data-do="${act}" ${off ? 'aria-disabled="true"' : ''}>${html}</button>`;
export const nudge = (e, cls = 'sway') => { if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); setTimeout(() => e.classList.remove(cls), 300); };
