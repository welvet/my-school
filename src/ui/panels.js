// White paper sheets: room, people, plan, evening, start.
import { ROOMS, ITEMS, SUBJ, ACT, FOOD, WORKERS } from '../data.js';
import { G, saved, aim, noDoor } from './game.js';
import { el, put, btn, coins, icon, stars, feel } from './dom.js';
import { face } from './parts.js';
import { pic } from './hud.js';
import { setup, asking } from './actions.js';
import { soundOn } from './sound.js';
const L = G.L; let box; export const initPanels = () => { box = el('panels'); };
const head = t => `<header><h2>${t}</h2>${btn('close', 'sq close', icon.close)}</header>`, who = (l, m = 70) => `<span class="face">${face(l, m)}</span>`;
const leadTo = t => 'lead:' + (t.room ? 'room:' + t.room : t.cls ? 'plan:' + t.cls : t.point.join(':'));
const sheets = {
  start: () => `<div class="full"><h1>Моя школа</h1><div class="row">${saved() ? btn('resume', 'huge green pulse', icon.play + 'Играть дальше') : ''}${btn('options', 'huge ' + (saved() ? 'blue' : 'green pulse'), icon.plus + 'Новая школа')}</div></div>`,
  options: () => `<div class="full"><div class="sheet opts"><h2>Мусор в школе</h2><div class="row">${[['none', 'Нет', 0], ['grow', 'Немного', 1], ['lots', 'Много', 6]].map(([k, n, c]) => btn('set:litter:' + k, 'choice ' + (setup.litter === k ? 'on' : ''), `<span class="mess">${c ? (c > 1 ? pic('litter:peel') + pic('litter:can') + pic('litter:paper') + pic('litter:can') : pic('litter:paper')) : icon.star}</span>${n}`)).join('')}</div>
    <h2>Что можно строить</h2><div class="row">${[['', 'По заданиям', pic('tool:floor')], ['1', 'Сразу всё', pic('tool:floor') + pic('swing') + pic('piano')]].map(([k, n, i]) => btn('set:all:' + k, 'choice wide ' + (setup.all === k ? 'on' : ''), `<span class="mess">${i}</span>${n}`)).join('')}</div><div class="row end">${btn('start', 'grey', 'Назад')}${btn('go', 'huge green', 'Начать')}</div></div></div>`,
  menu: () => `<div class="full dim"><div class="sheet"><h2>Моя школа</h2>${btn('close', 'huge green', icon.play + 'Играть')}${btn('options', 'huge blue', icon.plus + 'Новая школа')}${btn('mute', 'grey', (soundOn() ? icon.say : icon.mute) + (soundOn() ? 'Звук есть' : 'Звука нет'))}<p>Игра сохраняется сама.</p></div></div>`,
  ask: () => { const a = asking(); return `<div class="full dim"><div class="sheet"><h2>${a.text}</h2><div class="row">${btn('no', 'huge green', a.no || 'Оставить')}${btn('yes', 'huge red', a.yes)}</div></div></div>`; },
  room() {
    const r = L.s.rooms.find(q => q.id === G.arg); if (!r) { G.panel = null; return ''; }
    const R = ROOMS[r.type], c = L.classOf(r), ok = L.furnished(r), need = Object.entries(R.need), shut = noDoor(r);
    let h = head(c ? 'Класс ' + L.className(c) : R.name) + (ok && !shut && (c || r.type !== 'class') ? '' : `<div class="need">${shut ? `<div data-do="pick:hang:door">${pic('door')}<b>Дверь</b></div>` : ''}${need.map(([t, n]) => `<div class="${L.have(r, t) >= n ? 'ok' : ''}" ${L.have(r, t) >= n ? '' : `data-do="pick:item:${t}"`}>${pic(t)}<b>${L.have(r, t) >= n ? icon.check : `${L.have(r, t)} из ${n}`}</b></div>`).join('')}</div>`);
    if (r.type === 'class' && ok && !c && L.unlocked('open')) h += `<h3>Кто тут учится?</h3><div class="row">${L.grades().filter(g => L.nextLetter(g)).map(g => btn('open:' + g, 'green grade ' + (L.grades().length < 2 ? 'pulse' : ''), g + L.nextLetter(g))).join('')}</div>`;
    if (c) h += `<div class="kids">${c.kids.map(k => `<div>${who(k.look, c.happy)}<span>${k.name}</span></div>`).join('')}</div><div class="row mid"><i class="feel">${feel(L.happyStars(c), L.stars(c))}</i>${stars(L.stars(c))}</div><div class="row">${L.unlocked('c:plan') ? btn('toPlan:' + c.id, 'wide blue', 'План') : ''}</div>${btn('ask:closeClass:' + c.id, 'small grey', 'Закрыть класс')}`;
    if (['canteen', 'dish', 'kitchen'].includes(r.type)) {
      const has = (ok, k, t) => `<div class="${ok ? 'ok' : ''}">${k}<b>${ok ? icon.check : t}</b></div>`, k = L.kitchen(), big = L.ready('kitchen');
      if (!k) h += `<h3>Для обеда нужны</h3><div class="need">${has(L.ready('canteen'), pic('room:canteen'), 'Столовая')}${has(L.ready('dish') || big, pic('room:dish'), 'Кухня')}${has(L.outs(o => o.t === 'truck'), pic('truck'), 'Грузовик')}${has(L.s.workers.some(w => w.role === (big ? 'cook' : 'washer')) || L.s.workers.some(w => w.role === 'washer') && L.ready('dish'), `<i>${WORKERS[big ? 'cook' : 'washer'].icon}</i>`, big ? 'Повар' : 'Мойщик')}</div>`;
      h += `<h3>Что на обед?</h3><div class="foods">${Object.entries(FOOD).map(([q, F]) => btn('food:' + q, 'choice ' + (L.s.food === q ? 'on' : ''), `<i>${F.icon}</i><span>${F.name}</span>${coins(F.cost)}`)).join('')}</div>`;
    }
    if (r.type !== 'stairs') h += `<div class="row size">${btn(`bigger:${r.type}:${r.id}`, 'grey', icon.grow + 'Больше')}${btn('shrink:' + r.id, 'grey', icon.less + 'Меньше')}</div>`;
    return `<aside class="sheet">${h}</aside>`;
  },
  people() {
    const T = (t, b) => `<div class="person">${who(t.look)}<div><b>${t.name}</b><span class="sub" style="--c:${SUBJ[t.subj].color}"><i>${SUBJ[t.subj].icon}</i>${SUBJ[t.subj].name}</span>${stars(t.skill, 3)}${wage(t.pay)}</div>${b}</div>`, wage = n => `<span class="wage">${coins(n)} в день</span>`, hot = aim()[0] === 'people' && !aim()[1], job = aim()[1];
    const jobs = Object.entries(WORKERS).filter(([k]) => L.unlocked(k) && L.canHireWorker(k));
    return `<section class="sheet modal">${head('Люди')}<div class="scroll"><h3>Можно нанять</h3><div class="grid">${L.s.cands.map((t, i) => T(t, btn('hire:' + t.id, 'green ' + (hot && !i ? 'pulse' : ''), 'Нанять'))).join('')}${jobs.map(([k, W]) => `<div class="person"><span class="face job"><i>${W.icon}</i></span><div><b>${W.name}</b><span>${W.about}</span>${wage(W.pay)}</div>${btn('work:' + k, 'green ' + (job === k ? 'pulse' : ''), 'Нанять')}</div>`).join('')}</div>${L.s.cands.length < 4 ? `<p class="soon">${icon.sun}Завтра придут новые</p>` : ''}
      ${L.s.teachers.length + L.s.workers.length ? `<h3>Работают в школе</h3><div class="grid">${L.s.teachers.map(t => T(t, btn('ask:fire:' + t.id, 'sq grey', icon.close))).join('')}${L.s.workers.map(w => `<div class="person">${who(w.look)}<div><b>${w.name}</b><span>${WORKERS[w.role].name}</span>${wage(WORKERS[w.role].pay)}</div>${btn('ask:fire:' + w.id, 'sq grey', icon.close)}</div>`).join('')}</div>` : ''}</div></section>`;
  },
  plan() {
    const c = L.s.classes.find(k => k.id === G.cls) || L.s.classes[0]; if (!c) return `<section class="sheet modal small">${head('План')}<h3>Сначала открой класс</h3></section>`;
    const t = p => p?.k === 'lesson' && L.teacherById(p.t), cell = (p, i) => { const T = t(p), S = T ? SUBJ[T.subj] : ACT[p?.k]; return `<button class="slot ${G.slot === i ? 'on' : ''} ${p ? '' : 'none'}" data-do="slot:${i}" style="--c:${S?.color || '#fff'}"><small>${i + 1}</small>${S ? `<i>${S.icon}</i><b>${S.name}</b>${T ? who(T.look) : ''}` : '<i class="q">?</i>'}${p ? `<span class="wipe" data-do="clear:${i}">${icon.close}</span>` : ''}</button>`; };
    return `<section class="sheet modal"><header>${L.s.classes.map(k => btn('tab:' + k.id, 'tab ' + (k === c ? 'on' : '') , L.className(k) + (k.plan.some(p => !p) ? '<em class="dot">!</em>' : ''))).join('')}<span class="grow"></span>${btn('close', 'sq close', icon.close)}</header>
      <div class="slots6">${c.plan.map(cell).join('')}</div>${L.s.teachers.length ? '' : btn('lead:people', 'blue pulse', icon.kids + 'Найми учителя')}<div class="cards">${Object.entries(ACT).map(([k, A]) => `<button class="card" data-do="card:${k}" style="--c:${A.color}"><i class="big">${A.icon}</i><b>${A.name}</b></button>`).join('')}${L.s.teachers.map(T => [T, L.canTeach(c, G.slot, T)]).sort((a, b) => !!b[1].ok - !!a[1].ok).map(([T, ok]) => { const S = SUBJ[T.subj]; return `<button class="card ${ok.ok ? '' : 'off'}" data-do="card:lesson:${T.id}" style="--c:${S.color}">${who(T.look)}<span><i>${S.icon}</i><b>${S.name}</b></span><small>${ok.ok ? T.name : ok.msg}</small></button>`; }).join('')}</div></section>`;
  },
  event() {
    const e = G.event, r = G.said, plus = (n, i) => n ? `<span class="${n > 0 ? 'good' : 'badly'}">${i}${n > 0 ? '▲' : '▼'}</span>` : '';
    return `<div class="full dim"><div class="sheet event"><i class="scene">${r ? r.icon : e.icon}</i><h2>${r ? r.text : e.text}</h2>${r ? `<div class="row mid">${plus(r.happy, '😄')}${plus(r.smart, icon.star)}${r.money ? `<span class="${r.money > 0 ? 'good' : 'badly'}">${coins(Math.abs(r.money))}${r.money > 0 ? '▲' : '▼'}</span>` : ''}</div>${btn('morning', 'huge green pulse', icon.sun + 'Начать день')}`
      : `<div class="row mid">${e.choices.map((c, i) => btn('answer:' + i, 'choice', `<i>${c.icon}</i>${c.text}${c.money ? coins(Math.abs(c.money)).replace('<svg', (c.money > 0 ? '+' : '') + '<svg') : ''}`, !c.ok)).join('')}</div>`}</div></div>`;
  },
  warn() {
    const w = G.arg; return `<div class="full dim"><div class="sheet event"><i class="scene">${w.icon}</i><h2>${w.text}</h2><div class="row mid">${btn(leadTo(w), 'huge green', 'Исправить')}${btn('start_day', 'huge grey', 'Всё равно начать')}</div></div></div>`;
  },
  trophy() {
    return `<aside class="sheet trophy">${icon.cup}<h2>Школа готова</h2><div class="scroll">${L.s.classes.map(c => `<div class="day"><b class="name">${L.className(c)}</b>${stars(L.stars(c))}</div>`).join('')}</div><div class="row mid"><span class="chip">${icon.kids}<b>${L.kids()}</b></span><span class="chip">${icon.sun}<b>${L.s.day}</b></span></div>${btn('close', 'huge green', icon.play + 'Играть дальше')}</aside>`;
  },
  evening() {
    const e = G.arg, step = L.nextStep(), tip = (L.advice?.() || []).find(a => a.text !== step?.text), news = e.news || [], line = (t, n) => n ? `<div><span>${t}</span>${coins(n)}</div>` : '';
    return `<div class="full dim"><div class="sheet eve"><h2>Вечер. День ${L.s.day - 1}</h2>${step ? `<div class="tip step"><span class="next">${icon.star}<b>${step.star}</b></span><i>${step.icon}</i><b>${step.text}</b>${step.point && !step.soon ? btn(leadTo(step), 'green', 'Сделать') : ''}</div>` : ''}${tip ? `<div class="tip"><i>${tip.icon}</i><b>${tip.text}</b>${tip.point ? btn(leadTo(tip), 'blue', 'Исправить') : ''}</div>` : ''}<div class="scroll">${e.rows.map(({ c, mood, more }) => `<div class="day"><b class="name">${L.className(c)}</b><i class="feel">${feel(L.happyStars(c), L.stars(c))}</i>${stars(L.stars(c))}${more > 0 ? '<b class="up">Новая звезда!</b>' : ''}<div class="why">${[...mood].sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 4).map(m => `<span class="${m.d > 0 ? 'good' : 'badly'}"><i>${m.icon}</i>${m.text}</span>`).join('')}</div></div>`).join('')}${news.length ? `<div class="day new"><b>Новое:</b>${news.slice(0, 7).map(n => `<span>${pic(n.kind === 'room' ? 'room:' + n.key : n.key)}${n.n > 1 ? `<b>× ${n.n}</b>` : ''}</span>`).join('')}</div>` : ''}${e.came ? `<div class="day new">${icon.kids}<b>Пришли новые учителя</b></div>` : ''}</div>
      <div class="bill"><div><h3>Пришло</h3>${line('Коммуна', e.state)}${line('За оценки', e.bonus)}</div><div><h3>Ушло</h3>${line('Зарплата', e.pay)}${line('Еда', e.food)}</div><div class="sum"><h3>В кассе</h3>${coins(L.s.money)}</div></div>${btn('next', 'huge green', icon.check + 'Дальше')}</div></div>`;
  },
};
// The part of a sheet that goes on below the edge, if any. A yellow arrow says so.
export const scroller = () => [...box.querySelectorAll('.scroll,.cards,aside.sheet')].find(e => e.scrollHeight - e.clientHeight - e.scrollTop > 12);
let arrow; function showMore() {
  arrow ||= el('more'); const e = G.panel && scroller(); arrow.style.display = e ? 'block' : 'none'; if (!e) return; put(arrow, btn('more', 'reward', icon.down));
  const r = e.getBoundingClientRect(); arrow.style.left = r.left + r.width / 2 + 'px'; arrow.style.top = r.bottom - 6 + 'px';
}
export function updatePanels() { draw(); showMore(); }
function draw() { const st = box.querySelector('.scroll')?.scrollTop, p = G.panel, html = p ? sheets[p]() : '', same = box._p === p; if (box._h !== html) { put(box, html); box._p = p; box.className = 'panels ' + (p || '') + (same ? ' same' : ''); if (same && st) { const s = box.querySelector('.scroll'); if (s) s.scrollTop = st; } } }
