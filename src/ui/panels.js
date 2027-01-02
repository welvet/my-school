// The board: it comes only when something is drawn, asked or told. Otherwise the top of the screen is empty.
import { ROOMS, SUBJ, ACT, WORKERS } from '../data.js';
import { G, saved, floorNow, rem } from './game.js'; import { sheet as kidSheet, tabName } from './kids.js';
import { el, put, btn, coins, num, icon, stars, mark, $ } from './dom.js';
import { spanner, pic, who, adult, helper, art, subj, shade, ACT_PIC } from './pictures.js';
import { setup, asking } from './actions.js'; import { words, touched, entranceIn } from './draft.js'; import { drawn, typeOf } from './tools.js';
import { play, hasMusic, soundLevel, musicLevel } from './sound.js'; import { seasonSheet, visitNote, boxNote, feastEvening, restEvening, moodPic } from './year.js'; import { lock } from './lock.js'; import { newOn } from './tabs.js';
const L = G.L; let board, inner, hang, dusk, was = null, size = '';
export const initPanels = () => { dusk = el('dusk'); board = el('board'); board.innerHTML = '<div class="hold"><div class="in"></div></div><div class="hang"></div>'; inner = board.querySelector('.in'); hang = board.querySelector('.hang'); };
const close = btn('close', 'round', icon.close), head = (t, more = '', todo = '') => `<header><h2>${t}</h2>${todo ? `<b class="told">${todo}</b>` : ''}<span class="room"></span>${more}${close}</header>`;
const louds = (k, t, now) => `<h3>${t}</h3>${['Нет', 'Тихо', 'Средне', 'Громко'].map((q, i) => btn(k + ':' + i, 'tab ' + (now === i ? 'on' : ''), q)).join('')}`;
const picture = day => `<div class="photo"><i class="magnet"></i><img src="${G.photo || ''}" alt=""><b>День ${day}</b></div>`;
const back = l => l?.length ? `<p>${l.length < 3 ? l.map(k => k.name).join(' и ') : 'Детей: ' + l.length} снова в очереди: нет парты</p>` : '';
const card = (act, c, art, name, sub = '', more = '') => `<button class="card ${c}" data-do="${act}"><span class="art">${art}</span><b>${name}</b>${sub}${more}${/\bon\b/.test(c) ? mark(1) : ''}</button>`; // the chosen one: a yellow frame and a tick
// Said while none of the rooms is there that a helper works in (WORKERS).
const HOUSE = { washer: 'Сначала кухня', cook: 'Сначала большая кухня', rektor: 'Сначала кабинет' };
const CHOICES = [['all', 'Что можно строить', [['', 'Открывается само', () => pic('tree')], ['1', 'Сразу всё', () => `<span class="heap">${pic('tool:floor')}${pic('swing')}${pic('piano')}</span>`]]],
  ['money', 'Монеты', [['5000', '5 000', () => purse(1)], ['20000', '20 000', () => purse(2)], ['100000', '100 000', () => purse(3)]]],
  ['litter', 'Мусор', [['grow', 'Немного', () => pic('pic:paper')], ['none', 'Нет', () => icon.star], ['lots', 'Много', () => `<span class="heap">${pic('litter:peel')}${pic('pic:paper')}${pic('litter:can')}</span>`]]],
  ['breaks', 'Поломки', [['1', 'Есть', () => spanner], ['', 'Нет', () => icon.star]]]], purse = n => `<span class="pile">${icon.coin.repeat(n)}</span>`;
// The number buttons of the lock.
const pad = () => `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => btn('digit:' + d, '', d)).join('')}${btn('wipe', '', icon.left)}${btn('digit:0', '', 0)}</div>`;
// Each gives { h: what is written, go: the button on the lower edge }
const sheets = {
  // Something is being drawn: its name, its size, what to do; below the only button that pays.
  draft() {
    const T = G.tool, d = G.draft; if (!d) return { h: `<div class="task draft"><span class="what"><h2>${T.tool === 'floor' ? 'Пол' : ROOMS[typeOf(T)].name}</h2><b class="say">${T.key === 'stairs' ? 'Нажми на пол' : T.tool === 'floor' && !floorNow() ? 'Нарисуй на земле' : 'Нарисуй на полу'}</b></span>${btn('cancel', 'round', icon.close)}</div>` };
    const w = words(d), aside = w.bad && !d.sides && entranceIn(d), n = w.cost, sum = d.sides ? !touched(d) ? '' : n > 0 ? coins(n) : '' : coins(n);
    return { h: `<div class="task draft"><span class="what"><h2>${w.name} ${w.size}</h2><b class="say ${w.bad ? 'bad' : w.loud ? 'warn' : ''}">${aside ? 'Тут вход. Передвинь его' : w.say}</b></span>${btn('build', 'main sure ' + (w.can ? '' : 'off'), (d.sides ? 'Готово' : 'Построить') + sum)}${btn('cancel', 'round', icon.close)}</div>` };
  },
  start: () => ({ h: `<h1>Моя школа</h1>${saved() ? btn('options', '', 'Новая школа') : ''}`, go: saved() ? btn('resume', 'main big huge', 'Играть дальше') : btn('options', 'main big huge', 'Новая школа') }),
  // All is chosen already, so that «Начать» works at once.
  options: () => ({ h: `<header>${btn('start', 'round', icon.left)}<h2>Новая школа</h2></header><div class="asks">${CHOICES.map(([k, name, l]) => `<div><h3>${name}</h3><div class="cards">${l.map(([v, n, p]) => card(`set:${k}:${v}`, 'pick ' + (setup[k] === v ? 'on' : ''), p(), n)).join('')}</div></div>`).join('')}</div>`, go: btn('new_game', 'main big', 'Начать') }),
  menu: () => ({ h: `${head('Моя школа')}<div class="louds">${louds('sounds', 'Звуки', soundLevel())}${hasMusic() ? louds('music', 'Музыка', musicLevel()) : ''}</div><div class="mid">${btn('options', '', 'Новая школа')}<p>Игра сохраняется сама</p></div>`, go: btn('close', 'main big', 'Играть') + `<button class="key-hole" data-do="lock" aria-label="">${icon.lock}</button>` }),
  lock() { const q = lock(), sum = q.step === 'sum'; return { h: `<header><h2>${sum ? q.ask + ' = ?' : 'Сколько монет добавить?'}</h2><span class="room"></span>${btn('unlock', 'round', icon.close)}</header><div class="typed">${q.text ? num(q.text) : ''}</div>${pad()}`, go: btn('enter', 'big', sum ? 'Ответить' : 'Добавить') }; },
  ask() { const a = asking(); return { h: `<div class="mid ask">${a.art || ''}<div><h2>${a.text}</h2>${a.sub ? `<b>${a.sub}</b>` : ''}${a.pay ? `<span class="pay">${coins(a.pay)} в день</span>` : ''}${a.left ? `<b class="left">${a.left}</b>` : ''}</div>${a.like ? `<span class="liked">${a.like}</span>` : ''}</div><div class="mid">${btn('yes', '', a.yes)}</div>`, go: btn('no', 'main big', a.no || 'Оставить') }; },
  season: seasonSheet,
  kids: kidSheet,
  // Who is hired keeps the card, with a tick, until the board is closed: nothing slides, so a second click meets nothing.
  people() {
    const s = L.s, jobs = Object.entries(WORKERS).filter(([k]) => L.unlocked(k)), side = G.side === 'jobs' && jobs.length, pay = n => `<span class="pay">${coins(n)} в день</span>`;
    const one = (c, f, name, line, more, end) => `<div class="card hire ${c}">${f}<b>${name}</b><span class="line">${line}</span><span class="line">${more}</span>${end}</div>`, yes = act => btn(act, 'yes', 'Нанять'), does = t => `<span class="does">${mark(1)}<b>${t}</b></span>`;
    const teach = t => { const has = s.teachers.includes(t); return one(has ? 'flat' : '', adult(t), t.name, subj(t.subj) + SUBJ[t.subj].name, stars(t.skill, 3) + pay(t.pay), has ? does('Уже в школе') : yes('hire:' + t.id)); };
    const help = ([k, W]) => { const all = s.workers.filter(w => w.role === k), n = all.length, want = L.helpersWanted(k), shut = W.room && ![].concat(W.room).some(L.count), more = n < want && !(G.just?.[k] > performance.now()), last = all.at(-1);
      if (shut) return one('', n ? adult(last) : helper(k), W.name, W.about, pay(W.pay), `<span class="does"><b>${HOUSE[k]}</b></span>`);
      if (more) return one('', helper(k, 1), W.name, n ? 'Нужен ещё один' : W.about, pay(W.pay), yes('work:' + k));
      if (!n) return one('flat', helper(k), W.name, W.about, '', '<span class="does"><b>Пока всё цело</b></span>');
      return one('flat', adult(last), W.name, W.about, pay(W.pay), does(n > want && want ? `Работают ${n}. Хватит ${want}` : n > 1 ? 'Работают ' + n : last.name + ' работает')); };
    const list = side ? jobs.map(help) : [...(G.wait ||= [...s.cands]).filter(t => s.cands.includes(t) || s.teachers.includes(t)), ...s.cands.filter(t => !G.wait.includes(t))].map(teach), few = side ? 0 : 4 - list.length;
    if (few > 0) list.push(`<div class="coming"><span>${[0, 1, 2].slice(0, few).map(shade).join('')}</span><b>${few > 1 ? 'Новые учителя придут завтра' : 'Придёт завтра'}</b></div>`);
    return { h: `<header><h2>Взрослые</h2>${jobs.length ? [['', 'Учителя'], ['jobs', 'Помощники']].map(([k, n]) => btn('side:' + k, `tab ${(side ? 'jobs' : '') === k ? 'on' : ''}`, n + (k && !side && newOn('people').length ? '<em class="new"></em>' : ''))).join('') : '<b class="told">Выбери учителя</b>'}<span class="room"></span><span class="pay">${coins(s.money)}</span>${close}</header><div class="hires" style="grid-template-columns:repeat(${list.length},minmax(0,17rem))">${list.join('')}</div>` };
  },
  plan() {
    const c = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0]; if (!c) return { h: head('Сначала открой класс') };
    const slot = (p, i) => { const T = p?.k === 'lesson' && L.teacherById(p.t), S = T ? SUBJ[T.subj] : ACT[p?.k]; return `<div class="slot ${G.slot === i ? 'on' : ''}" data-do="slot:${i}"><em>${i + 1}</em>${S ? `<div class="lesson" style="--c:${S.color}"><i class="no">${i + 1}</i><span class="art">${T ? adult(T) + subj(T.subj) : pic(ACT_PIC[p.k])}</span><b>${S.name}</b></div><button class="x" data-do="clear:${i}">${icon.close}</button>` : ''}</div>`; };
    const n = L.s.classes.length, ready = L.planReady(c);
    return { h: `<header>${n < 11 ? '<h2>План</h2>' : ''}${L.s.classes.map(k => btn('tab:' + k.id, `tab ${k === c ? 'on' : ''}`, tabName(k))).join('')}<span class="room"></span>${close}</header><div class="slots">${c.plan.map(slot).join('')}</div>${!L.s.teachers.length ? '<div class="mid"><span class="kind"><b>Сначала найми учителя</b></span></div>' : !ready.ok && c.plan.some(Boolean) ? `<div class="mid"><span class="kind"><b>${ready.msg}</b></span></div>` : L.planHint(c) ? `<div class="mid"><span class="kind">${pic('sofa')}<b>${L.planHint(c)}</b></span></div>` : ''}` };
  },
  event() {
    const e = G.event, r = G.said, plus = (n, a, t) => n ? `<span class="gain">${a}<b>${t} ${n > 0 ? 'больше' : 'меньше'}</b>${mark(n > 0)}</span>` : '';
    if (r) return { h: `<div class="mid"><span class="scene">${art(r.icon)}</span><h2>${r.text}</h2></div><div class="mid">${plus(r.happy, who(L.s.classes[0]?.kids[0]?.look, r.happy > 0 ? 90 : 10), 'Радости')}${plus(r.smart, icon.star, 'Знаний')}${r.money ? `<span class="gain">${coins(Math.abs(r.money))}<b>${r.money > 0 ? 'пришло' : 'ушло'}</b></span>` : ''}</div>`, go: btn('morning', 'sky big', icon.sun + 'Начать день') };
    return { h: `<div class="mid"><span class="scene">${art(e.icon)}</span><h2>${e.text}</h2></div><div class="cards">${e.choices.map((c, i) => card('answer:' + i, 'wide ' + (c.ok ? '' : 'off'), art(c.icon), c.text, `<span class="count">${c.money ? (c.money > 0 ? '+ ' : '') + coins(Math.abs(c.money)) : 'даром'}</span>`)).join('')}</div>` };
  },
  // A photo of the school that day, how the classes are, the money, one advice.
  evening() {
    const e = G.arg, rows = [...e.rows], name = q => `<b class="name">${L.className(q.c)}</b>`, feast = e.feast?.coins || 0, guests = (e.visits || []).reduce((n, v) => n + v.coins, 0), plus = e.state + e.bonus, minus = e.pay + e.food, sum = (s, n, t) => `<div><b>${s ? `<i>${s}</i>` : ''}${coins(n)}</b><span>${t}</span></div>`;
    const why = (q, n) => [...q.mood].sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, n).map(m => `<div class="why"><span class="art">${moodPic(m, e, q) || art(m.icon)}</span>${m.text}${mark(m.d > 0)}</div>`).join(''), kid = q => who(q.c.kids[0]?.look, q.c.happy), line = q => `${name(q)}${kid(q)}${stars(L.stars(q.c))}`;
    let h; if (e.kind === 'feast') h = feastEvening(e); else if (e.kind === 'holiday') h = restEvening(e); else if (rows.length === 1) h = `<div class="cls">${line(rows[0])}</div><div class="whys">${why(rows[0], 3)}</div>`;
    else { const best = [...rows].sort((a, b) => L.stars(b.c) - L.stars(a.c)), show = [...new Set([rows.find(q => q.more > 0), best.at(-1), best[0], ...best])].filter(Boolean).slice(0, 3).sort((a, b) => rows.indexOf(a) - rows.indexOf(b)), rest = rows.filter(q => !show.includes(q)); h = show.map(q => `<div class="cls small ${q.more > 0 ? 'up' : ''}">${line(q)}${why(q, 1)}</div>`).join('') + (rest.length ? `<div class="signs">${rest.map(q => `<span>${L.className(q.c)}${icon.star}${L.stars(q.c)}</span>`).join('')}</div>` : ''); }
    const off = e.kind && e.kind !== 'school', idea = e.hint || (off ? null : L.advice().find(a => a.point[0] !== 'day')), note = idea ? `<div class="note flat"><span class="art">${art(idea.icon, idea.key)}</span><b>${idea.text}</b></div>` : ''; // one quiet line, no button
    const come = (e.joined?.length ? `<div class="note come flat"><span class="faces">${e.joined.slice(0, 4).map(k => who(k.look)).join('')}</span><b>Новые в очереди: ${e.joined.length}</b></div>` : '') + (e.left || []).slice(0, 2).map(k => `<p>${k.name} теперь в другой школе</p>`).join('') + back(e.back);
    return { h: `<div class="eve"><div class="shot">${picture(L.s.day - 1)}${e.hands ? `<div class="clean"><span class="art">${pic('basin')}</span><b>${e.hands.text}</b>${e.hands.star ? icon.star : ''}</div>` : ''}${e.mended ? `<div class="clean"><span class="art">${spanner}</span><b>${e.mended.text}</b></div>` : ''}</div><div class="told">${h && (off || rows.length) ? h : '<h2>Пока нет классов</h2>'}${visitNote(e.visits)}${off ? '' : boxNote(e.boxed)}${come}${off || e.visits?.length || e.joined?.length ? '' : note}</div><div class="sums">${sum('', L.s.money - plus - feast - guests + minus, 'было')}${sum('+', plus, 'дал город')}${feast ? sum('+', feast, 'за праздник') : ''}${guests ? sum('+', guests, 'за гостей') : ''}${e.kind === 'holiday' ? '' : sum('−', minus, e.food ? 'взрослым и за еду' : 'взрослым')}${sum('=', L.s.money, 'стало')}</div></div>`,
      go: btn('next', 'main big', 'Дальше') };
  },
};
export function updatePanels() {
  const p = G.panel || (G.started && drawn(G.tool) ? 'draft' : ''); dusk.classList.toggle('on', p === 'evening'); if (!p) { if (was) board.className = 'board gone'; was = null; G.top = 0; return; }
  const { h, go = '' } = sheets[p]();
  const fresh = p !== was; if (fresh) { was = p; board.className = 'board p-' + p; size = ''; if (p === 'evening') { board.classList.add('later'); setTimeout(() => { board.classList.remove('later'); if (G.arg?.rows.some(q => q.more > 0)) play('star'); }, 750); } }
  const a = put(inner, h), b = put(hang, go); if (fresh) { inner.classList.remove('in2'); void inner.offsetWidth; inner.classList.add('in2'); }
  fit(p, a || b || fresh);
}
// The board is as big as what is written on it. The line while drawing keeps clear of the purse and of the day.
function fit(p, changed) {
  const W = innerWidth, line = p === 'draft', l = $('.stats')?.offsetWidth || 0, r = $('.right')?.offsetWidth || 0, sig = [W, innerHeight, l, r, inner.offsetWidth, inner.offsetHeight].join(); if (!changed && sig === size) return; size = sig;
  const u = rem(), edge = 1.6 * u; let x0 = u, x1 = W - u; if (line) { x0 += l + u; x1 -= r + u; } inner.style.maxWidth = Math.min(x1 - x0 - edge, (line ? 62 : 74) * u) + 'px';
  const w = inner.offsetWidth + edge, h = inner.offsetHeight + .8 * u, c = Math.max(x0 + w / 2, Math.min(W / 2, x1 - w / 2)); board.style.cssText = `width:${w}px;height:${h}px;left:${c - w / 2}px`; G.top = h;
}
// Who was hired goes from the card down to the shelf.
export function toShelf(face) {
  const a = face?.getBoundingClientRect(); if (a) requestAnimationFrame(() => requestAnimationFrame(() => { const e = [...document.querySelectorAll('.tray .plank:not(.kit) .thing .face')].at(-1), b = e?.getBoundingClientRect(); if (!b?.width) return;
    e.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' }); }));
}
// A card flies from the shelf to its place in the plan and lands flat.
export function fly(from, i) { requestAnimationFrame(() => { const e = board.querySelectorAll('.slot')[i]?.querySelector('.lesson'); if (!from || !e?.animate) return; const t = e.getBoundingClientRect(); e.animate([{ transform: `translate(${from.left + from.width / 2 - t.left - t.width / 2}px,${from.top + from.height / 2 - t.top - t.height / 2}px) scale(.7) rotate(-6deg)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' }); }); }
