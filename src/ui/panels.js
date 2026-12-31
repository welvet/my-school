// The board: everything the school says hangs on it. Small it shows the task; it grows for the plan, hiring, a room, the evening.
import { ROOMS, ITEMS, SUBJ, ACT, FOOD, WORKERS } from '../data.js';
import { G, saved, aim, noDoor, showRoom, roomBox, rem } from './game.js';
import { el, put, btn, coins, icon, stars, mark, $ } from './dom.js';
import { pic, who, adult, helper, art, planPic, DISH, subj, shade, ACT_PIC } from './pictures.js';
import { setup, asking } from './actions.js';
import { play, hasMusic, soundLevel, musicLevel } from './sound.js';
const L = G.L; let board, inner, hang, dusk, shot, was = null, size = '';
export const initPanels = () => { dusk = el('dusk'); board = el('board'); board.innerHTML = '<div class="hold"><div class="in"></div></div><div class="hang"></div>'; inner = board.querySelector('.in'); hang = board.querySelector('.hang'); };
const close = btn('close', 'round', icon.close), head = (t, more = '', todo = '') => `<header><h2>${t}</h2>${todo ? `<b class="told">${todo}</b>` : ''}<span class="room"></span>${more}${close}</header>`;
const louds = (k, t, now) => `<h3>${t}</h3>${['Нет', 'Тихо', 'Средне', 'Громко'].map((q, i) => btn(k + ':' + i, 'tab ' + (now === i ? 'on' : ''), q)).join('')}`;
const picture = day => `<div class="photo"><i class="magnet"></i><img src="${G.photo || ''}" alt=""><b>День ${day}</b></div>`;
const leadTo = t => 'lead:' + (t.room ? 'room:' + t.room : t.cls ? 'plan:' + t.cls : t.point.join(':'));
const prize = () => btn('reward', 'main big', 'Забрать' + coins(L.task().pay)), won = () => L.progress()?.done && G.had !== L.s.task ? prize() : '';
// How far the task is: up to eight small squares, else a bar.
const steps = p => p.b > 1 && p.b <= 8 ? `<span class="pips">${Array.from({ length: p.b }, (_, i) => `<i class="${i < p.a ? 'on' : ''}"></i>`).join('')}</span>` : p.b > 8 ? `<span class="bar"><u style="width:${p.a / p.b * 100}%"></u></span><span class="count">${p.a} из ${p.b}</span>` : '';
const card = (act, c, art, name, sub = '', more = '') => `<button class="card ${c}" data-do="${act}"><span class="art">${art}</span><b>${name}</b>${sub}${more}${/\bon\b/.test(c) ? mark(1) : ''}</button>`; // the chosen one: a yellow frame and a tick
// Each gives { h: what is written, go: the yellow button on the lower edge }
const sheets = {
  task() {
    const t = L.task(), p = L.progress(); if (!t) return { h: `<div class="task">${icon.cup}<b>Школа готова. Строй дальше</b></div>` };
    if (p.done) return { h: `<div class="task done">${mark(1)}<b>${t.done}</b>${btn('reward', 'main', 'Забрать' + coins(t.pay))}</div>` };
    const wait = G.sim.clock.on && /звёзд|чист|день/i.test(t.text); // counted only in the evening
    return { h: `<div class="task"><span class="what"><b>${t.text}</b>${wait || t.how ? `<span class="count">${wait ? 'Жди вечера' : t.how}</span>` : ''}</span><span class="goal">${steps(p)}<span class="pay">${coins(t.pay)}</span></span></div>` };
  },
  start: () => ({ h: `<h1>Моя школа</h1>${saved() ? btn('options', '', 'Новая школа') : ''}`, go: saved() ? btn('resume', 'main big huge', 'Играть дальше') : btn('options', 'main big huge', 'Новая школа') }),
  options: () => ({ h: `<header>${btn('start', 'round', icon.left)}<h2>Новая школа</h2></header><div class="asks"><div><h3>Мусор в школе</h3><div class="cards">${[['none', 'Нет', icon.star], ['grow', 'Немного', pic('pic:paper')], ['lots', 'Много', `<span class="heap">${pic('litter:peel')}${pic('pic:paper')}${pic('litter:can')}</span>`]].map(([k, n, i]) => card('set:litter:' + k, 'pick ' + (setup.litter === k ? 'on' : ''), i, n)).join('')}</div></div>
    <div><h3>Что можно строить</h3><div class="cards">${[['', 'По заданиям', icon.cup], ['1', 'Сразу всё', `<span class="heap">${pic('tool:floor')}${pic('swing')}${pic('piano')}</span>`]].map(([k, n, i]) => card('set:all:' + k, 'pick wide ' + (setup.all === k ? 'on' : ''), i, n)).join('')}</div></div></div>`, go: btn('go', 'main big', 'Начать') }),
  menu: () => ({ h: `${head('Моя школа')}<div class="louds">${louds('sounds', 'Звуки', soundLevel())}${hasMusic() ? louds('music', 'Музыка', musicLevel()) : ''}</div><div class="mid">${btn('options', '', 'Новая школа')}<p>Игра сохраняется сама</p></div>`, go: btn('close', 'main big', 'Играть') }),
  ask() { const a = asking(); return { h: `<div class="mid ask">${a.art || ''}<div><h2>${a.text}</h2>${a.sub ? `<b>${a.sub}</b>` : ''}</div></div><div class="mid">${btn('yes', '', a.yes)}</div>`, go: btn('no', 'main big', a.no || 'Оставить') }; },
  room() {
    const r = L.s.rooms.find(q => q.id === G.arg); if (!r) { G.panel = null; return sheets.task(); }
    const R = ROOMS[r.type], c = L.classOf(r), ok = L.furnished(r), shut = noDoor(r), ready = ok && !shut, tiny = r.type === 'fklass', need = (k, have, n, act) => { const full = have >= n; return `<${full ? 'div' : 'button'} class="card ${full ? 'flat' : ''}" ${full ? '' : `data-do="${act}"`}><span class="art">${pic(k)}</span><b>${ITEMS[k].name}</b><span class="count">${n > 1 || !full ? `${have} из ${n}` : 'есть'}</span>${full ? mark(1) : ''}</${full ? 'div' : 'button'}>`; };
    let h = head(c ? 'Класс ' + L.className(c) : R.name, c ? stars(L.stars(c)) : '', [tiny ? 'Детям 6 лет' : '', ready ? '' : shut ? 'Поставь дверь' : 'Поставь вещи'].filter(Boolean).join('. '));
    if (!ready) h += `<div class="cards">${shut ? need('door', 0, 1, 'pick:hang:door') : ''}${Object.entries(R.need).map(([t, n]) => need(t, L.have(r, t), n, 'pick:item:' + t)).join('')}</div>`;
    if (L.isHome(r) && ready && !c && L.unlocked('open')) {
      const l = L.grades(r).filter(g => L.nextLetter(g)), name = g => L.className({ grade: g, letter: L.nextLetter(g) });
      if (tiny) h += `<div class="mid grades">${l.length ? btn('open:0', 'main big', 'Открыть ' + name(0)) : '<h3>Нулевых классов уже четыре</h3>'}</div>`;
      else h += `<div class="mid grades"><h3>Кто тут учится?</h3>${l.map(g => btn('open:' + g, l.length < 2 ? 'main' : '', name(g))).join('')}</div>`;
    }
    if (c) h += `<div class="folk">${c.kids.map(k => `<div>${who(k.look, c.happy)}<span>${k.name}</span></div>`).join('')}</div>`;
    if (['canteen', 'dish', 'kitchen'].includes(r.type) && ready) {
      const big = L.ready('kitchen'), role = big ? 'cook' : 'washer', has = (yes, a, t) => `<div class="card flat"><span class="art">${a}</span><b>${t}</b>${mark(yes)}</div>`;
      if (!L.kitchen()) h += `<h3>Что нужно для обеда?</h3><div class="cards">${has(L.ready('canteen'), pic('room:canteen'), 'Столовая')}${has(L.ready('dish') || big, pic('room:dish'), 'Кухня')}${has(L.outs(o => o.t === 'truck'), pic('truck'), 'Грузовик')}${has(L.s.workers.some(w => w.role === role) || L.s.workers.some(w => w.role === 'washer') && L.ready('dish'), helper(role), big ? 'Повар' : 'Мойщик')}</div>`;
      else h += `<h3>Что на обед?</h3><div class="cards">${Object.entries(FOOD).map(([q, F]) => card('food:' + q, 'pick ' + (L.s.food === q ? 'on' : ''), DISH[q], F.name, coins(F.cost))).join('')}</div>`;
    }
    if (r.type !== 'stairs') h += `<div class="mid">${c && L.unlocked('c:plan') ? btn('toPlan:' + c.id, '', 'План') : ''}${btn(`bigger:${r.type}:${r.id}`, '', icon.grow + 'Больше')}${btn('shrink:' + r.id, '', icon.less + 'Меньше')}${c ? btn('ask:closeClass:' + c.id, '', 'Закрыть класс') : ''}</div>`;
    return { h, go: won() };
  },
  people() {
    const jobs = Object.entries(WORKERS).filter(([k]) => L.unlocked(k)), job = aim()[0] === 'people' && aim()[1], T = L.task(), hot = aim()[0] === 'people', side = G.side === 'jobs' && jobs.length, pay = n => `<span class="pay">${coins(n)} в день</span>`;
    const one = (act, c, f, name, line, more) => `<div class="card hire">${f}<b>${name}</b><span class="line">${line}</span><span class="line">${more}</span>${btn(act, 'yes ' + c, 'Нанять')}</div>`, few = 4 - L.s.cands.length;
    const list = side ? jobs.map(([k, W]) => L.canHireWorker(k) ? one('work:' + k, job === k ? 'hot' : '', helper(k, 1), W.name, W.about, pay(W.pay)) : `<div class="card hire flat">${helper(k)}<b>${W.name}</b><span class="line">Больше не нужно</span></div>`)
      : [...L.s.cands.map(t => one('hire:' + t.id, '', adult(t), t.name, subj(t.subj) + SUBJ[t.subj].name, stars(t.skill, 3) + pay(t.pay))), few > 0 ? `<div class="coming"><span>${[0, 1, 2].slice(0, few).map(shade).join('')}</span><b>${few > 1 ? 'Новые учителя придут завтра' : 'Придёт завтра'}</b></div>` : ''].filter(Boolean);
    return { h: `<header><h2>Люди</h2>${jobs.length ? [['', 'Учителя'], ['jobs', 'Помощники']].map(([k, n]) => btn('side:' + k, `tab ${(side ? 'jobs' : '') === k ? 'on' : ''} ${job && k && !side ? 'hot' : ''}`, n)).join('') : '<b class="told">Выбери учителя</b>'}${hot && T ? steps(L.progress()) : ''}<span class="room"></span><span class="pay">${coins(L.s.money)}</span>${close}</header><div class="hires" style="grid-template-columns:repeat(${list.length},minmax(0,17rem))">${list.join('')}</div>`, go: won() };
  },
  plan() {
    const c = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0]; if (!c) return { h: head('Сначала открой класс') };
    const slot = (p, i) => { const T = p?.k === 'lesson' && L.teacherById(p.t), S = T ? SUBJ[T.subj] : ACT[p?.k]; return `<div class="slot ${G.slot === i ? 'on' : ''}" data-do="slot:${i}"><em>${i + 1}</em>${S ? `<div class="lesson" style="--c:${S.color}"><i class="no">${i + 1}</i><span class="art">${T ? adult(T) + subj(T.subj) : pic(ACT_PIC[p.k])}</span><b>${S.name}</b></div><button class="x" data-do="clear:${i}">${icon.close}</button>` : ''}</div>`; };
    const n = L.s.classes.length, full = c.plan.every(Boolean), t = L.task(), hot = t && /План/.test(t.text);
    return { h: `<header>${n < 11 ? '<h2>План</h2>' : ''}${L.s.classes.map(k => btn('tab:' + k.id, `tab ${k === c ? 'on' : ''} ${k !== c && k.plan.some(p => !p) ? 'hot' : ''}`, L.className(k))).join('')}${hot && n < 7 ? steps(L.progress()) : ''}<span class="room"></span>${close}</header><div class="slots">${c.plan.map(slot).join('')}</div>${L.planHint(c) ? `<div class="mid"><span class="kind">${pic('sofa')}<b>${L.planHint(c)}</b></span></div>` : ''}`, go: won() || (L.s.teachers.length ? full ? btn('close', 'main big', 'Готово') : '' : btn('lead:people', 'main big', 'Найми учителя')) };
  },
  event() {
    const e = G.event, r = G.said, plus = (n, a, t) => n ? `<span class="gain">${a}<b>${t} ${n > 0 ? 'больше' : 'меньше'}</b>${mark(n > 0)}</span>` : '';
    if (r) return { h: `<div class="mid"><span class="scene">${art(r.icon)}</span><h2>${r.text}</h2></div><div class="mid">${plus(r.happy, who(L.s.classes[0]?.kids[0]?.look, r.happy > 0 ? 90 : 10), 'Радости')}${plus(r.smart, icon.star, 'Знаний')}${r.money ? `<span class="gain">${coins(Math.abs(r.money))}<b>${r.money > 0 ? 'пришло' : 'ушло'}</b></span>` : ''}</div>`, go: btn('morning', 'sky big', icon.sun + 'Начать день') };
    return { h: `<div class="mid"><span class="scene">${art(e.icon)}</span><h2>${e.text}</h2></div><div class="cards">${e.choices.map((c, i) => card('answer:' + i, 'wide ' + (c.ok ? '' : 'off'), art(c.icon), c.text, `<span class="count">${c.money ? (c.money > 0 ? '+ ' : '') + coins(Math.abs(c.money)) : 'даром'}</span>`)).join('')}</div>` };
  },
  warn() { const w = G.arg; return { h: `<div class="mid"><span class="scene">${art(w.icon)}</span><h2>${w.text}</h2></div><div class="mid">${btn('start_day', '', 'Всё равно начать')}</div>`, go: btn(leadTo(w), 'main big', 'Исправить') }; },
  trophy: () => ({ h: `<div class="eve">${picture(L.s.day)}<div class="told"><div class="won">${icon.cup}<h2>Школа готова!</h2></div><div class="signs">${L.s.classes.map(c => `<span>${L.className(c)}${L.s.classes.length > 6 ? icon.star + L.stars(c) : stars(L.stars(c))}</span>`).join('')}</div><p>Детей в школе: ${L.kids()}</p></div></div>`, go: btn('close', 'main big', 'Играть дальше') }),
  // A photo of the school that day, how the classes are, the money, one advice.
  evening() {
    const e = G.arg, rows = [...e.rows], name = q => `<b class="name">${L.className(q.c)}</b>`, plus = e.state + e.bonus, minus = e.pay + e.food, sum = (s, n, t) => `<div><b>${s ? `<i>${s}</i>` : ''}${coins(n)}</b><span>${t}</span></div>`;
    const why = (q, n) => [...q.mood].sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, n).map(m => `<div class="why"><span class="art">${art(m.icon)}</span>${m.text}${mark(m.d > 0)}</div>`).join(''), kid = q => who(q.c.kids[0]?.look, q.c.happy), line = q => `${name(q)}${kid(q)}${stars(L.stars(q.c))}`;
    let h; if (rows.length === 1) h = `<div class="cls">${line(rows[0])}</div><div class="whys">${why(rows[0], 3)}</div>`;
    else { const best = [...rows].sort((a, b) => L.stars(b.c) - L.stars(a.c)), show = [...new Set([rows.find(q => q.more > 0), best.at(-1), best[0], ...best])].filter(Boolean).slice(0, 3), rest = rows.filter(q => !show.includes(q)); h = show.map(q => `<div class="cls small ${q.more > 0 ? 'up' : ''}">${line(q)}${why(q, 1)}</div>`).join('') + (rest.length ? `<div class="signs">${rest.map(q => `<span>${L.className(q.c)}${icon.star}${L.stars(q.c)}</span>`).join('')}</div>` : ''); }
    const step = L.nextStep(), tip = (L.advice?.() || [])[0], n = tip && /door|lessons/.test(tip.key) ? tip : step && !step.soon ? step : tip?.point?.[0] !== 'day' && tip || step, can = n?.point && !n.soon;
    // Advice that can be followed now is the loud button; else it is only a line and "Дальше" is loud.
    const words = n && (n.key === 'lessons' ? 'Добавь уроки: ' + n.text.split(': ')[1] : n.text), note = n && !can ? `<div class="note flat"><span class="art">${art(n.icon)}</span><b>${words}</b></div>` : '', once = e.hint ? `<div class="note flat"><span class="art">${art(e.hint.icon)}</span><b>${e.hint.text}</b></div>` : ''; // said once in the life of a school, instead of advice that can wait
    return { h: `<div class="eve">${picture(L.s.day - 1)}<div class="told">${rows.length ? h : '<h2>Пока нет классов</h2>'}${once || note}</div><div class="sums">${sum('', L.s.money - plus + minus, 'было')}${sum('+', plus, 'от коммуны')}${sum('−', minus, e.food ? 'зарплата и еда' : 'на зарплату')}${sum('=', L.s.money, 'стало')}</div></div>`,
      go: can ? btn(leadTo(n), 'main big tip', `<span class="art">${art(n.icon)}</span>${words}`) + btn('next', 'big calm', 'Дальше') : btn('next', 'main big', 'Дальше') };
  },
};
export function updatePanels() {
  if (!G.started && !G.panel) return; let p = G.panel || 'task'; const { h, go = '' } = sheets[p](); if (p !== 'task' && !G.panel) p = 'task';
  const fresh = p !== was; if (fresh) { was = p; board.className = 'board p-' + p; size = ''; if (p === 'evening') { board.classList.add('later'); setTimeout(() => { board.classList.remove('later'); if (G.arg?.rows.some(q => q.more > 0)) play('star'); }, 750); } }
  dusk.classList.toggle('on', p === 'evening');
  const a = put(inner, h), b = put(hang, go); if (fresh) { inner.classList.remove('in2'); void inner.offsetWidth; inner.classList.add('in2'); }
  fit(p, a || b || fresh); if (p === 'room' && G.seek) { G.seek = false; if (!where) showRoom(L.s.rooms.find(r => r.id === G.arg)); }
}
// The board of a room hangs where it leaves the room free: in the middle, on the right or on the left. '' = nowhere, the camera has to move.
let where = '';
function beside(w, h, x0, x1) {
  const r = L.s.rooms.find(r => r.id === G.arg), b = r && G.world.view !== 'out' && roomBox(r), gap = rem(), low = $('.tray').offsetTop; if (!b || b.l < 0 || b.r > innerWidth || b.t < 0 || b.b > low + gap) return '';
  return b.t > h + gap ? 'mid' : b.r + gap < x1 - w ? 'right' : x0 + w + gap < b.l ? 'left' : '';
}
// The board is as big as what is written on it. The task keeps clear of the purse and of the day.
function fit(p, changed) {
  const W = innerWidth, l = $('.stats')?.offsetWidth || 0, r = $('.right')?.offsetWidth || 0, sig = [W, innerHeight, l, r, inner.offsetWidth, inner.offsetHeight].join(); if (!changed && !G.seek && sig === size) return; size = sig;
  const u = rem(), edge = 1.6 * u; let x0 = u, x1 = W - u - (p === 'room' && L.s.stairs ? 5.6 * u : 0); if (p === 'task') { x0 += l + u; x1 -= r + u; } inner.style.maxWidth = Math.min(x1 - x0 - edge, (p === 'task' ? 44 : 74) * u) + 'px';
  const w = inner.offsetWidth + edge, h = inner.offsetHeight + .8 * u, c = Math.max(x0 + w / 2, Math.min(W / 2, x1 - w / 2)); if (p !== 'room') where = ''; else if (G.seek) where = beside(w, h, x0, x1); const left = where === 'left' ? x0 : where === 'right' ? x1 - w : c - w / 2; board.style.cssText = `width:${w}px;height:${h}px;left:${left}px`; G.top = where === 'left' || where === 'right' ? u : h;
}
// A card flies from the shelf to its place in the plan and lands flat.
export function fly(from, i) { requestAnimationFrame(() => { const e = board.querySelectorAll('.slot')[i]?.querySelector('.lesson'); if (!from || !e?.animate) return; const t = e.getBoundingClientRect(); e.animate([{ transform: `translate(${from.left + from.width / 2 - t.left - t.width / 2}px,${from.top + from.height / 2 - t.top - t.height / 2}px) scale(.7) rotate(-6deg)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' }); }); }
