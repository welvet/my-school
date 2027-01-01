// The board: everything the school says hangs on it. Small it shows the task; it grows for the plan, hiring, a room, the evening.
import { ROOMS, ITEMS, SUBJ, ACT, WORKERS } from '../data.js';
import { G, saved, floorNow, aim, goal, homeRoom, rem } from './game.js'; import { roomTabs } from './tabs.js'; import { wantsHere, starTask, blocked, handsTip, firstBroken } from './go.js'; import { sheet as kidSheet, tabName } from './kids.js';
import { el, put, btn, coins, icon, stars, mark, $ } from './dom.js';
import { spanner, pic, who, adult, helper, art, subj, shade, ACT_PIC } from './pictures.js';
import { setup, asking, MORE } from './actions.js'; import { words, touched, entranceIn, firstFor } from './draft.js'; import { drawn, typeOf } from './tools.js';
import { play, hasMusic, soundLevel, musicLevel } from './sound.js'; import { seasonSheet, visitNote, boxNote, feastEvening, restEvening, moodPic } from './year.js';
const L = G.L; let board, inner, hang, dusk, shot, was = null, size = '';
export const initPanels = () => { dusk = el('dusk'); board = el('board'); board.innerHTML = '<div class="hold"><div class="in"></div></div><div class="hang"></div>'; inner = board.querySelector('.in'); hang = board.querySelector('.hang'); };
const close = btn('close', 'round', icon.close), head = (t, more = '', todo = '') => `<header><h2>${t}</h2>${todo ? `<b class="told">${todo}</b>` : ''}<span class="room"></span>${more}${close}</header>`;
const louds = (k, t, now) => `<h3>${t}</h3>${['Нет', 'Тихо', 'Средне', 'Громко'].map((q, i) => btn(k + ':' + i, 'tab ' + (now === i ? 'on' : ''), q)).join('')}`;
const picture = day => `<div class="photo"><i class="magnet"></i><img src="${G.photo || ''}" alt=""><b>День ${day}</b></div>`;
// Does the task want something in this very room? Then the board says the task, and the yellow dot stands on the same thing.
export const taskHere = r => !G.hint && wantsHere(r, goal(), floorNow(), G.near);
const leadTo = t => ['go', t.point[0], t.point[1] ?? '', t.room || '', t.cls || '', t.f ?? '', ...(t.slot != null ? [t.slot, t.text.split(': ').at(-1)] : [])].join(':');
// A board that has said its words becomes small, so that the school behind it is free.
let told = '', toldAt = 0;
const quiet = sig => { if (sig !== told) { told = sig; toldAt = performance.now(); } return performance.now() - toldAt > 8000; };
const back = l => l?.length ? `<p>${l.length < 3 ? l.map(k => k.name).join(' и ') : 'Детей: ' + l.length} снова в очереди: нет парты</p>` : '';
const prize = () => btn('reward', 'main big', 'Забрать' + coins(L.task().pay)), won = () => L.progress()?.done && G.had !== L.s.task ? prize() : G.claimed === L.s.task && L.task() ? btn('show', 'main big', L.task().text) : ''; // the next step is offered where the reward was taken
// How far the task is: up to eight small squares, else a bar.
const steps = p => p.b > 1 && p.b <= 8 ? `<span class="pips">${Array.from({ length: p.b }, (_, i) => `<i class="${i < p.a ? 'on' : ''}"></i>`).join('')}</span>` : p.b > 8 ? `<span class="bar"><u style="width:${p.a / p.b * 100}%"></u></span><span class="count">${p.a} из ${p.b}</span>` : '';
const card = (act, c, art, name, sub = '', more = '') => `<button class="card ${c}" data-do="${act}"><span class="art">${art}</span><b>${name}</b>${sub}${more}${/\bon\b/.test(c) ? mark(1) : ''}</button>`; // the chosen one: a yellow frame and a tick
// The room a helper works in, and the button that leads there.
const HOUSE = { washer: ['dish', 'Сначала кухня'], cook: ['kitchen', 'Сначала кухня'], rektor: ['rektor', 'Сначала кабинет'] };
// Each gives { h: what is written, go: the yellow button on the lower edge }
const sheets = {
  task() {
    if (G.move) return { h: `<div class="task"><span class="what"><b>Передвинь вход</b><span class="count">Тяни его в сторону</span></span><span class="goal">${btn('show', '', 'Показать')}${btn('stay', 'round', icon.close)}</span></div>` };
    const t = L.task(), p = L.progress(); if (!t) return { h: `<div class="task">${icon.cup}<b>Школа готова. Строй дальше</b></div>` };
    if (p.done) return { h: `<div class="task done">${mark(1)}<b>${t.done}</b>${btn('reward', 'main', 'Забрать' + coins(t.pay))}</div>` };
    const wait = G.sim.clock.on && /звёзд|чист|день/i.test(t.text); // counted only in the evening
    const why = goal()?.why || G.after && G.hint?.[1] === 'floor' && MORE; if (why) return { h: `<div class="task"><span class="what"><b>${why}</b><span class="count">${G.after ? 'Комнате нужно место' : t.text}</span></span><span class="goal">${btn('show', '', 'Показать')}</span></div>` };
    const run = firstBroken()?.called, star = starTask(), on = star && L.s.classes.find(c => c.id === star.of), hint = star ? (L.s.classes.length > 1 && on ? L.className(on) + '. ' : '') + star.msg : '', say = run ? G.sim.clock.on && G.sim.clock.kind !== 'school' ? 'Мастер придёт позже' : 'Мастер бежит!' : t.text, line = hint || (wait ? 'Жди вечера' : t.how || ''), go = star?.soon || run ? '' : btn('show', '', 'Показать');
    if (quiet([say, line, p.a].join())) return { h: `<div class="task quiet"><span class="what"><b>${hint || say}</b></span><span class="goal">${steps(p)}${go}</span></div>` };
    return { h: `<div class="task"><span class="what"><b>${say}</b>${line ? `<span class="count ${hint ? 'hint' : ''}">${line}</span>` : ''}</span><span class="goal">${steps(p)}${run ? '' : `<span class="pay">${coins(t.pay)}</span>`}${go}</span></div>` };
  },
  // Something is being drawn: its name, its size, what to do; below the only button that pays.
  draft() {
    const T = G.tool, d = G.draft; if (!d) return { h: `<div class="task draft"><span class="what"><h2>${T.tool === 'floor' ? 'Пол' : ROOMS[typeOf(T)].name}</h2><b class="say">${T.key === 'stairs' ? 'Нажми на пол' : T.tool === 'floor' && !floorNow() ? 'Нарисуй на земле' : 'Нарисуй на полу'}</b></span></div>` };
    const w = words(d), aside = w.bad && !d.sides && entranceIn(d), first = w.bad && firstFor(d), n = w.cost, sum = d.sides ? !touched(d) ? '' : n > 0 ? coins(n) : '' : coins(n);
    return { h: `<div class="task draft"><span class="what"><h2>${w.name} ${w.size}</h2><b class="say ${w.bad ? 'bad' : w.loud ? 'warn' : ''}">${aside ? 'Тут вход. Передвинь его' : w.say}</b></span>${aside || first ? btn(aside ? 'aside' : 'lead', 'main sure', 'Показать') : btn('build', 'main sure ' + (w.can ? '' : 'off'), (d.sides ? 'Готово' : 'Построить') + sum)}${btn('cancel', 'round', icon.close)}</div>` };
  },
  start: () => ({ h: `<h1>Моя школа</h1>${saved() ? btn('options', '', 'Новая школа') : ''}`, go: saved() ? btn('resume', 'main big huge', 'Играть дальше') : btn('options', 'main big huge', 'Новая школа') }),
  options: () => ({ h: `<header>${btn('start', 'round', icon.left)}<h2>Новая школа</h2></header><div class="asks"><div><h3>Мусор в школе</h3><div class="cards">${[['none', 'Нет', icon.star], ['grow', 'Немного', pic('pic:paper')], ['lots', 'Много', `<span class="heap">${pic('litter:peel')}${pic('pic:paper')}${pic('litter:can')}</span>`]].map(([k, n, i]) => card('set:litter:' + k, 'pick ' + (setup.litter === k ? 'on' : ''), i, n)).join('')}</div></div>
    <div><h3>Что можно строить</h3><div class="cards">${[['', 'По заданиям', icon.cup], ['1', 'Сразу всё', `<span class="heap">${pic('tool:floor')}${pic('swing')}${pic('piano')}</span>`]].map(([k, n, i]) => card('set:all:' + k, 'pick wide ' + (setup.all === k ? 'on' : ''), i, n)).join('')}</div></div></div>`, go: btn('new_game', 'main big', 'Начать') }),
  menu: () => ({ h: `${head('Моя школа')}<div class="louds">${louds('sounds', 'Звуки', soundLevel())}${hasMusic() ? louds('music', 'Музыка', musicLevel()) : ''}</div><div class="mid">${btn('options', '', 'Новая школа')}<p>Игра сохраняется сама</p></div>`, go: btn('close', 'main big', 'Играть') }),
  ask() { const a = asking(); return { h: `<div class="mid ask">${a.art || ''}<div><h2>${a.text}</h2>${a.sub ? `<b>${a.sub}</b>` : ''}${a.pay ? `<span class="pay">${coins(a.pay)} в день</span>` : ''}${a.left ? `<b class="left">${a.left}</b>` : ''}</div>${a.like ? `<span class="liked">${a.like}</span>` : ''}</div><div class="mid">${btn('yes', '', a.yes)}</div>`, go: btn('no', 'main big', a.no || 'Оставить') }; },
  // The line over an open room; its shelf is below, the room itself stays free. The yellow button: the reward, then the children, then the next task.
  room() {
    const r = homeRoom(), R = ROOMS[r.type], c = L.classOf(r), need = roomTabs(r).need.filter(t => t[2] < t[3]).length, t = L.task(), guest = G.tab === 'guest' && roomTabs(r).guest, left = guest && guest.find(t => t[2] < t[3]), done = !guest && L.progress()?.done, tight = !done && !guest && L.tooTight(r), inHand = !!G.tool?.key && G.tool.key === goal()?.point[1], claimed = !tight && !guest && t && !done && (G.claimed === L.s.task || taskHere(r)), hungry = !need && r.type === 'canteen' && !L.kitchen(), way = !need && !done && blocked(r), call = !way && L.isHome(r) && !need && !c && L.unlocked('open'), p = c && L.places(c), tip = !need && !done && !guest && !way && !claimed && !hungry && !tight && handsTip(r), here = tip?.key === 'tap' && G.tab === 'items'; // tip: the rules advise something about washing hands
    const say = guest ? left ? 'Поставь: ' + ITEMS[left[1]].name : 'Класс готов к гостю!' : done ? t.done : way ? way.msg : tight ? 'Мало места. Увеличь комнату' : claimed && !call ? t.text : tip && (!G.tool || G.tool.key === 'basin') ? G.tool ? 'Поставь умывальник' : tip.text : G.tab === 'food' || hungry ? L.kitchen() ? 'Что на обед?' : 'Что нужно для обеда?' : need ? 'Нужно ещё: ' + need : c ? '' : 'Всё готово';
    const go = done ? btn('reward', 'main', 'Забрать' + coins(t.pay)) : way ? way.to ? btn(['go', ...way.to.point, way.to.room || '', '', way.to.f].join(':'), 'main', 'Показать') : '' : call ? btn('kids:' + r.id, 'main', 'Позвать детей') : tight ? btn('size:' + r.id, 'main', icon.grow + 'Размер') : claimed ? inHand ? '' : btn('show', 'main', 'Показать') : hungry && G.tab !== 'food' ? btn('room_tab:food', 'main', 'Показать') : tip && !G.tool && !here ? btn(leadTo(tip), 'main', tip.point[0] === 'room' ? icon.grow + 'Размер' : 'Показать') : '';
    const lunch = ['dish', 'kitchen'].includes(r.type) && L.ready('canteen') ? btn('go:food', '', 'Обед') : '';
    return { h: `<div class="task homely"><span class="what"><h2>${c && L.isF(c) ? 'Нулевой класс ' + L.className(c) : c ? 'Класс ' + L.className(c) : R.name}</h2>${say ? `<b class="say ${guest || done || way || tight || (claimed || hungry) && !call ? 'loud' : ''}">${say}</b>` : stars(L.stars(c))}</span>${c && !(done || G.claimed === L.s.task) ? `<button class="piece kidsdoor" data-do="kids_of:${c.id}">${c.kids.slice(0, 3).map(k => who(k.look, c.happy)).join('')}<b>${c.kids.length} из ${p.have}</b></button>${L.unlocked('c:plan') && !(done || claimed || tight) ? btn('toPlan:' + c.id, '', 'План') : ''}` : ''}${lunch}${done || tight || claimed && !inHand || call || tip && tip.point[0] === 'room' && !G.tool ? '' : btn('size:' + r.id, '', icon.grow + 'Размер')}${go}${btn('shut', 'round', icon.close)}</div>` };
  },
  season: seasonSheet,
  kids: () => kidSheet(won()),
  // Who is hired keeps the card, with a tick, until the board is closed: nothing slides, so a second click meets nothing.
  people() {
    const s = L.s, jobs = Object.entries(WORKERS).filter(([k]) => L.unlocked(k)), job = aim()[0] === 'people' && aim()[1], hot = aim()[0] === 'people', side = G.side === 'jobs' && jobs.length, pay = n => `<span class="pay">${coins(n)} в день</span>`;
    const one = (c, f, name, line, more, end) => `<div class="card hire ${c}">${f}<b>${name}</b><span class="line">${line}</span><span class="line">${more}</span>${end}</div>`, yes = (act, c = '') => btn(act, 'yes ' + c, 'Нанять'), does = t => `<span class="does">${mark(1)}<b>${t}</b></span>`;
    const teach = t => { const has = s.teachers.includes(t); return one(has ? 'flat' : '', adult(t), t.name, subj(t.subj) + SUBJ[t.subj].name, stars(t.skill, 3) + pay(t.pay), has ? does('Уже в школе') : yes('hire:' + t.id)); };
    const help = ([k, W]) => { const all = s.workers.filter(w => w.role === k), n = all.length, want = L.helpersWanted(k), room = HOUSE[k], shut = room && !L.count(room[0]), more = n < want && !(G.just?.[k] > performance.now()), last = all.at(-1);
      if (shut) return one('', n ? adult(last) : helper(k), W.name, W.about, pay(W.pay), btn('go:rooms:' + room[0], '', room[1]));
      if (more) return one('', helper(k, 1), W.name, n ? 'Нужен ещё один' : W.about, pay(W.pay), yes('work:' + k, job === k ? 'hot' : ''));
      if (!n) return one('flat', helper(k), W.name, W.about, '', '<span class="does"><b>Пока всё цело</b></span>');
      return one('flat', adult(last), W.name, W.about, pay(W.pay), does(n > want && want ? `Работают ${n}. Хватит ${want}` : n > 1 ? 'Работают ' + n : last.name + ' работает')); };
    const list = side ? jobs.map(help) : [...(G.wait ||= [...s.cands]).filter(t => s.cands.includes(t) || s.teachers.includes(t)), ...s.cands.filter(t => !G.wait.includes(t))].map(teach), few = side ? 0 : 4 - list.length;
    if (few > 0) list.push(`<div class="coming"><span>${[0, 1, 2].slice(0, few).map(shade).join('')}</span><b>${few > 1 ? 'Новые учителя придут завтра' : 'Придёт завтра'}</b></div>`);
    return { h: `<header><h2>Взрослые</h2>${jobs.length ? [['', 'Учителя'], ['jobs', 'Помощники']].map(([k, n]) => btn('side:' + k, `tab ${(side ? 'jobs' : '') === k ? 'on' : ''} ${job && k && !side ? 'hot' : ''}`, n)).join('') : '<b class="told">Выбери учителя</b>'}${hot && L.task() ? steps(L.progress()) : ''}<span class="room"></span><span class="pay">${coins(s.money)}</span>${close}</header><div class="hires" style="grid-template-columns:repeat(${list.length},minmax(0,17rem))">${list.join('')}</div>`, go: won() };
  },
  plan() {
    const c = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0]; if (!c) return { h: head('Сначала открой класс') };
    const slot = (p, i) => { const T = p?.k === 'lesson' && L.teacherById(p.t), S = T ? SUBJ[T.subj] : ACT[p?.k]; return `<div class="slot ${G.slot === i ? 'on' : ''}" data-do="slot:${i}"><em>${i + 1}</em>${S ? `<div class="lesson" style="--c:${S.color}"><i class="no">${i + 1}</i><span class="art">${T ? adult(T) + subj(T.subj) : pic(ACT_PIC[p.k])}</span><b>${S.name}</b></div><button class="x" data-do="clear:${i}">${icon.close}</button>` : ''}</div>`; };
    const n = L.s.classes.length, ready = L.planReady(c), tip = G.tip?.cls === c.id && G.tip, t = L.task(), hot = t && /План/.test(t.text);
    return { h: `<header>${n < 11 ? '<h2>План</h2>' : ''}${L.s.classes.map(k => btn('tab:' + k.id, `tab ${k === c ? 'on' : ''} ${k !== c && !L.planReady(k).ok ? 'hot' : ''}`, tabName(k))).join('')}${hot && n < 7 ? steps(L.progress()) : ''}<span class="room"></span>${close}</header><div class="slots">${c.plan.map(slot).join('')}</div>${tip ? `<div class="mid"><span class="kind need-more"><b>${c.plan[tip.slot] ? 'Поменяй место' : 'Заполни место'} ${tip.slot + 1}: ${tip.name}</b></span></div>` : !ready.ok && c.plan.some(Boolean) ? `<div class="mid"><span class="kind need-more"><b>${ready.msg}</b></span></div>` : L.planHint(c) ? `<div class="mid"><span class="kind">${pic('sofa')}<b>${L.planHint(c)}</b></span></div>` : ''}`, go: won() || (L.s.teachers.length ? ready.ok && !tip ? btn('close', 'main big', 'Готово') : '' : btn('go:people', 'main big', 'Найми учителя')) };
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
    const e = G.arg, rows = [...e.rows], name = q => `<b class="name">${L.className(q.c)}</b>`, feast = e.feast?.coins || 0, guests = (e.visits || []).reduce((n, v) => n + v.coins, 0), plus = e.state + e.bonus, minus = e.pay + e.food, sum = (s, n, t) => `<div><b>${s ? `<i>${s}</i>` : ''}${coins(n)}</b><span>${t}</span></div>`;
    const why = (q, n) => [...q.mood].sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, n).map(m => `<div class="why"><span class="art">${moodPic(m, e, q) || art(m.icon)}</span>${m.text}${mark(m.d > 0)}</div>`).join(''), kid = q => who(q.c.kids[0]?.look, q.c.happy), line = q => `${name(q)}${kid(q)}${stars(L.stars(q.c))}`;
    let h; if (e.kind === 'feast') h = feastEvening(e); else if (e.kind === 'holiday') h = restEvening(e); else if (rows.length === 1) h = `<div class="cls">${line(rows[0])}</div><div class="whys">${why(rows[0], 3)}</div>`;
    else { const best = [...rows].sort((a, b) => L.stars(b.c) - L.stars(a.c)), show = [...new Set([rows.find(q => q.more > 0), best.at(-1), best[0], ...best])].filter(Boolean).slice(0, 3).sort((a, b) => rows.indexOf(a) - rows.indexOf(b)), rest = rows.filter(q => !show.includes(q)); h = show.map(q => `<div class="cls small ${q.more > 0 ? 'up' : ''}">${line(q)}${why(q, 1)}</div>`).join('') + (rest.length ? `<div class="signs">${rest.map(q => `<span>${L.className(q.c)}${icon.star}${L.stars(q.c)}</span>`).join('')}</div>` : ''); }
    const off = e.kind && e.kind !== 'school', step = off ? null : L.nextStep(), tip = off ? null : (L.advice?.() || []).filter(a => a.key !== 'far')[0], n = tip && (tip.key === 'door' || tip.key === 'lessons' && step?.key !== 'fix') ? tip : step && !step.soon ? step : tip?.point?.[0] !== 'day' && tip || step, can = n?.point && !n.soon;
    // Advice that can be followed now is the loud button; else it is only a line and "Дальше" is loud.
    const words = n && (n.key === 'lessons' ? 'Добавь уроки: ' + n.text.split(': ')[1] : n.text), note = n && !can ? `<div class="note flat"><span class="art">${art(n.icon, n.key)}</span><b>${words}</b></div>` : '', once = e.hint ? `<div class="note flat"><span class="art">${art(e.hint.icon)}</span><b>${e.hint.text}</b></div>` : ''; // said once in the life of a school, instead of advice that can wait
    const come = (e.joined?.length ? `<button class="note come" data-do="go:kids:"><span class="faces">${e.joined.slice(0, 4).map(k => who(k.look)).join('')}</span><b>Новые в очереди: ${e.joined.length}</b></button>` : '') + (e.left || []).slice(0, 2).map(k => `<p>${k.name} теперь в другой школе</p>`).join('') + back(e.back);
    return { h: `<div class="eve"><div class="shot">${picture(L.s.day - 1)}${e.hands ? `<div class="clean"><span class="art">${pic('basin')}</span><b>${e.hands.text}</b>${e.hands.star ? icon.star : ''}</div>` : ''}${e.mended ? `<div class="clean"><span class="art">${spanner}</span><b>${e.mended.text}</b></div>` : ''}</div><div class="told">${h && (off || rows.length) ? h : '<h2>Пока нет классов</h2>'}${visitNote(e.visits)}${off ? '' : boxNote(e.boxed)}${come}${off || e.visits?.length ? '' : e.far ? `<button class="note" data-do="${e.far.go}"><span class="art">${art(e.far.icon)}</span><b>${e.far.text}</b></button>` : e.joined?.length ? '' : once || note}</div><div class="sums">${sum('', L.s.money - plus - feast - guests + minus, 'было')}${sum('+', plus, 'дал город')}${feast ? sum('+', feast, 'за праздник') : ''}${guests ? sum('+', guests, 'за гостей') : ''}${e.kind === 'holiday' ? '' : sum('−', minus, e.food ? 'взрослым и за еду' : 'взрослым')}${sum('=', L.s.money, 'стало')}</div></div>`,
      go: can ? btn(leadTo(n), 'main big tip', `<span class="art">${art(n.icon, n.key)}</span>${words}`) + btn('next', 'big calm', 'Дальше') : btn('next', 'main big', 'Дальше') };
  },
};
export function updatePanels() {
  if (!G.started && !G.panel) return; let p = G.panel || (drawn(G.tool) ? 'draft' : homeRoom() ? 'room' : 'task'); const { h, go = '' } = sheets[p](); 
  const fresh = p !== was; if (fresh) { was = p; board.className = 'board p-' + p; size = ''; if (p === 'evening') { board.classList.add('later'); setTimeout(() => { board.classList.remove('later'); if (G.arg?.rows.some(q => q.more > 0)) play('star'); }, 750); } }
  dusk.classList.toggle('on', p === 'evening');
  const a = put(inner, h), b = put(hang, go); if (fresh) { inner.classList.remove('in2'); void inner.offsetWidth; inner.classList.add('in2'); }
  fit(p, a || b || fresh);
}
// The board is as big as what is written on it. The one-line boards keep clear of the purse and of the day.
const LINE = /^(task|draft|room)$/;
function fit(p, changed) {
  const W = innerWidth, line = LINE.test(p), l = $('.stats')?.offsetWidth || 0, r = $('.right')?.offsetWidth || 0, sig = [W, innerHeight, l, r, inner.offsetWidth, inner.offsetHeight].join(); if (!changed && sig === size) return; size = sig;
  const u = rem(), edge = 1.6 * u; let x0 = u, x1 = W - u; if (line) { x0 += l + u; x1 -= r + u; } inner.style.maxWidth = Math.min(x1 - x0 - edge, (line ? 62 : 74) * u) + 'px';
  const home = inner.querySelector('.homely'); for (let i = 0; home && i < 4; i++) { home.dataset.tight = i; if (home.scrollWidth <= home.clientWidth + 1) break; } // beside the clock of a day there is less room: one face, then no plan and no size
  const w = inner.offsetWidth + edge, h = inner.offsetHeight + .8 * u, c = Math.max(x0 + w / 2, Math.min(W / 2, x1 - w / 2)); board.style.cssText = `width:${w}px;height:${h}px;left:${c - w / 2}px`; G.top = h;
}
// Who was hired goes from the card down to the shelf.
export function toShelf(face) {
  const a = face?.getBoundingClientRect(); if (a) requestAnimationFrame(() => requestAnimationFrame(() => { const e = [...document.querySelectorAll('.tray .plank:not(.kit) .thing .face')].at(-1), b = e?.getBoundingClientRect(); if (!b?.width) return;
    e.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' }); }));
}
// A card flies from the shelf to its place in the plan and lands flat.
export function fly(from, i) { requestAnimationFrame(() => { const e = board.querySelectorAll('.slot')[i]?.querySelector('.lesson'); if (!from || !e?.animate) return; const t = e.getBoundingClientRect(); e.animate([{ transform: `translate(${from.left + from.width / 2 - t.left - t.width / 2}px,${from.top + from.height / 2 - t.top - t.height / 2}px) scale(.7) rotate(-6deg)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' }); }); }
