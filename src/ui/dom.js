const p = (d, a = '') => `<path d="${d}" ${a}/>`, box = (s, v = 24) => `<svg class="ic" viewBox="0 0 ${v} ${v}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const full = 'fill="currentColor" stroke="none"';
export const icon = {
  coin: `<svg class="ic coin" viewBox="0 0 24 24"><circle cx="12" cy="12.6" r="10.6" fill="#b97a08"/><circle cx="12" cy="11.4" r="10.4" fill="#ffc72e"/><circle cx="12" cy="11.4" r="7.4" fill="none" stroke="#c98a10" stroke-width="1.8"/><path d="M12 7.4v8" stroke="#a86c05" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  star: `<svg class="ic" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z" fill="#ffb91d" stroke="#b97a08" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  nostar: `<svg class="ic" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z" fill="#e4dfd2" stroke="#b9b2a0" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  kids: box(p('M12 12.5a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM2.5 22c.6-5 4.6-7.6 9.5-7.6s8.900 2.600 9.500 7.600z', full)),
  say: box(p('M3 9v6h4l6 5V4L7 9z', full) + p('M16.500 8.500a5 5 0 0 1 0 7M19.200 5.500a9 9 0 0 1 0 13')),
  read: box(p('M3 4h18v12H11l-5 5v-5H3z') + p('M9.500 7.500v5L14.500 10z', full)),
  mute: box(p('M3 9v6h4l6 5V4L7 9z', full) + p('M17 9l5 6M22 9l-5 6')),
  pause: box(p('M6 4h4v16H6zM14 4h4v16h-4z', full)), play: box(p('M6 3.500v17L20.500 12z', full)),
  fast1: box(p('M6 3.500v17L20.500 12z', full)), fast2: box(p('M2 4.500v15L12.500 12zM12 4.500v15L22.500 12z', full)), fast4: box(p('M0 6v12l8-6zM8 6v12l8-6zM16 6v12l8-6z', full)),
  undo: box(p('M8 4L3 9l5 5M4 9h10a6 6 0 0 1 0 12h-4')), menu: box(p('M4 6h16M4 12h16M4 18h16')), plus: box(p('M12 4v16M4 12h16')), minus: box(p('M4 12h16')),
  close: box(p('M5 5l14 14M19 5L5 19')), check: box(p('M4 13l5.500 5.500L20 6'), 24), sun: box('<circle cx="12" cy="12" r="5" fill="currentColor"/>' + p('M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2 2M17.400 17.400l2 2M4.600 19.400l2-2M17.400 6.600l2-2')),
  house: box(p('M1.500 12L12 3l10.500 9z', full) + p('M4.500 12.500h15V21h-15z', full) + p('M10 21v-5h4v5', 'stroke="#fff" fill="#fff"')), wand: box(p('M4 20L15 9') + p('M18 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM8 3l.700 2 2 .700-2 .700L8 8.500l-.700-2.100-2-.700 2-.700z', full)),
  plan: `<svg class="ic" viewBox="0 0 48 48"><rect x="6" y="7" width="36" height="37" rx="4" fill="#fff" stroke="#2b3036" stroke-width="2.500"/><path d="M6 11a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v5H6z" fill="#c9372c" stroke="#2b3036" stroke-width="2.500"/><path d="M15 3v8M33 3v8" stroke="#2b3036" stroke-width="3.500" stroke-linecap="round"/><rect x="11" y="21" width="11" height="7" rx="1.500" fill="#4f8df0"/><rect x="26" y="21" width="11" height="7" rx="1.500" fill="#f2b632"/><rect x="11" y="32" width="11" height="7" rx="1.500" fill="#6cc04a"/><rect x="26" y="32" width="11" height="7" rx="1.500" fill="#e2574c"/></svg>`,
  can: `<svg class="ic" viewBox="0 0 24 24"><g transform="rotate(68 12 12)"><path d="M7 5h10v14H7z" fill="#d8402f"/><path d="M7 10h10v4H7z" fill="#fff"/><path d="M8 3h8l1 2v14l-1 2H8l-1-2V5z" fill="none" stroke="#5a2a22" stroke-width="1.4"/><path d="M8 3h8l1 2H7zM7 19h10l-1 2H8z" fill="#c3ccd2"/></g></svg>`,
  ball: `<svg class="ic" viewBox="0 0 24 24"><path d="M5 8l5-4 6 1 4 5-1 7-6 4-7-2-3-6z" fill="#fff" stroke="#76808a" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 4l1 6 9 0M11 10l-8 3M11 10l2 11M13 15l6 2" fill="none" stroke="#a9b2ba" stroke-width="1.3"/></svg>`,
  hand: `<svg viewBox="0 0 48 56"><path d="M17 30V8a4.500 4.500 0 0 1 9 0v16l12 2.500c4 .800 6 3 5.500 7L42 45c-.600 5-4 8-9 8h-7c-4 0-6.500-1.500-9-5L7 34c-2-3 2-7 5-4.500z" fill="#fff" stroke="#22303a" stroke-width="3" stroke-linejoin="round"/></svg>`,
};
export const $ = q => document.querySelector(q);
export const el = (cls, parent = $('#ui')) => { const d = document.createElement('div'); d.className = cls; parent.append(d); return d; };
export const coins = n => `<span class="money">${icon.coin}${Math.round(n)}</span>`;
export const stars = (n, of = 5) => `<span class="stars">${Array.from({ length: of }, (_, i) => i < n ? icon.star : icon.nostar).join('')}</span>`;
export const feel = h => h >= 75 ? '😄' : h >= 55 ? '🙂' : h >= 35 ? '😐' : '🙁';
// Writes html only when it changed: a button is never replaced under a pressed mouse without a reason.
export const put = (d, html) => { if (d._h !== html) { d._h = html; d.innerHTML = html; } };
export const btn = (act, cls, html, off) => `<button class="btn ${cls || ''}" data-do="${act}" ${off ? 'disabled' : ''}>${html}</button>`;
