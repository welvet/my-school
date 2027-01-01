// The guest of a class: comes through the gate in time for the first lesson of the class (L.visits().slot), which is then always in the
// class's own room, because thing and sign hang there. Ready: a show for most of the lesson. Not ready: a wave at the board, then the lesson.
// X: what sim.js lends, see there. Every visit of today is a V: { cls, guest, slot, ready, a, step, S: who stands where }.
import * as L from './logic.js'; import { guestLook } from './art/face.js'; import { GUESTS, SIGN } from './data.js'; import { THINGS } from './things/index.js'; import { centre } from './spots.js';
// the poses of src/art/people.js, without its graphics; a test holds the two together
export const SHOW = { doctor: 'heart', firefighter: 'hose', writer: 'read', scientist: 'pour', musician: 'drum', vet: 'stroke', ranger: 'horn', astronaut: 'space' };
const PI = Math.PI, turn = d => Math.atan2(Math.sin(d), Math.cos(d)), SPEED = 2.6;
// words of the guest: hello, in the middle, the joke at the end; what the teacher says to it
const SAY = {
  doctor: ['Кто первый?', 'Дыши глубоко!', ['🐸', 'Там лягушка!'], ['😅', 'Ква?']], firefighter: ['Включаю воду!', 'Ещё воды?', ['💦', 'Ой, учитель!'], ['💦', 'Я мокрый!']],
  writer: ['Жил-был дракон...', 'Рррр!', ['🐉', 'Он съел портфель!'], ['🎒', 'Мой портфель!']], scientist: ['Сейчас бахнет!', 'Ещё разок!', ['🌈', 'Теперь все вместе!'], ['🤧', 'Апчхи!']],
  musician: ['Раз, два, три!', 'Хлопаем!', ['🥁', 'Теперь танцуем!'], ['🙉', 'Мои уши!']], vet: ['Это Тузик!', 'Он любит вас!', ['🩴', 'Он украл тапок!'], ['🩴', 'Это мой тапок!']],
  ranger: ['Слушайте лес!', 'Теперь вы!', ['🫎', 'Лось ответил!'], ['🫎', 'Он в коридоре?']], astronaut: ['Три, два, один!', 'Мы в космосе!', ['🛸', 'Учитель улетел!'], ['😵', 'Где пол?']],
};
const ICON = Object.fromEntries(GUESTS.map(g => [g.id, g.icon])), THING = Object.fromEntries(GUESTS.map(g => [g.id, g.thing]));

export function createVisits(X) {
  const { clock, agents, go, emit, pick, rand, chance, shuffle, home, put, inRoom, besideDoor, setJob, release, tillBell } = X; let list = [], look = 0;
  const fx = (icon, a, text) => { if (text) a.words = text; X.fx(icon, a, text); }; // the words are shown to whoever presses the person
  const classOf = V => L.s.classes.find(c => c.id === V.cls), live = V => V.step !== 'over', busy = V => live(V) && V.a && !['way', 'door'].includes(V.step);
  const at = (c, i) => list.find(V => V.cls === c?.id && V.slot === i); // the visit of this class in lesson i, also when it is over

  function plan() { list = clock.kind === 'school' ? L.visits().filter(v => !v.in && !v.over).map(v => ({ cls: v.cls, guest: v.guest, slot: v.slot, ready: v.ready, a: null, step: 'way', S: null, told: false })) : []; }
  // seconds until lesson i begins
  function until(i) { if (clock.slot < 0) return (X.FIRST - clock.min) * .9 + (i > 0 ? X.long(0) + (i > 1 ? 99 : 0) : 0); return i <= clock.slot ? 0 : tillBell() + (i > clock.slot + 1 ? X.long(clock.slot + 1) + (i > clock.slot + 2 ? 99 : 0) : 0); }
  function tick(dt) {
    if ((look -= dt) > 0 || !list.length) return; look = .25;
    for (const V of list) if (!V.a && live(V)) {
      const c = classOf(V), r = c && home(c), v = c && L.visitOf(c.id); if (!v || !r) { V.step = 'over'; continue; } V.ready = v.ready; if (v.slot >= clock.slot && v.slot !== V.slot) V.slot = v.slot; // the plan was changed
      if (clock.slot > V.slot || clock.slot === V.slot && tillBell() < 9) { V.step = 'over'; continue; }
      if (L.linked(r) && until(V.slot) < X.far(X.PAVE, X.doorCell(r)) / SPEED + 3.5) come(V);
    }
  }
  function come(V, here) {
    const g = GUESTS.find(g => g.id === V.guest), a = X.guest({ id: 4e5 + X.nextId(), role: V.guest, name: g.name, look: guestLook(V.guest) }); Object.assign(a, { size: 1.12, mood: 95, visit: V, gone: false, outside: false, left: V.cls % 2 === 0 }); V.a = a;
    if (here) { const S = stage(V), q = S?.at || besideDoor(home(classOf(V))); put(a, q.x, q.z, home(classOf(V)).f); } else { put(a, a.left ? -1.5 : L.GX + 1.5, L.GZ + .5); a.rot = a.face = a.left ? PI / 2 : -PI / 2; } a.hidden = false; return a;
  }
  // Loaded in the middle of the day: a guest whose lesson it is stands there already.
  function resume() { for (const V of list) if (V.slot === clock.slot && tillBell() > 9) { const r = home(classOf(V)); if (r && L.linked(r)) come(V, true); } else if (V.slot <= clock.slot) V.step = 'over'; }

  /* Who stands where: the guest beside their thing, with free floor in front; the children in half rings before them, the teacher aside. */
  function stage(V) {
    const c = classOf(V), r = c && home(c); if (!r) return null; if (V.S && V.S.room === r.id && V.S.v === L.version) return V.S;
    const W = X.waysOf(r), I = X.G.info.get(r.id), T = I.items.find(i => i.t === THING[V.guest]) || inRoom(r, 'board')[0]?.thing, old = V.S;
    if (old && old.room === r.id && old.thing === T?.id && [old.at, ...old.spots].every(p => W.free(p.x, p.z))) { old.v = L.version; return old; }
    const door = (x, z) => I.doors.some(d => Math.hypot(x - d.x - .5, z - d.z - .5) < .8), P = []; for (let z = r.z + .25; z < r.z + r.h; z += .25) for (let x = r.x + .25; x < r.x + r.w; x += .25) if (W.free(x, z) && !door(x, z)) P.push({ x, z });
    const m = T ? centre(T) : { x: r.x + r.w / 2, z: r.z + r.h / 2 }, cand = P.map(p => ({ p, d: Math.hypot(p.x - m.x, p.z - m.z) })).filter(q => q.d < 2.6 && q.d > .6).sort((a, b) => a.d - b.d).slice(0, 70); let best = null, bs = -1e9;
    for (const { p, d } of cand) {
      const near = P.filter(q => { const e = Math.hypot(q.x - p.x, q.z - p.z); return e > 1.15 && e < 3.1; }).map(q => Math.atan2(q.x - p.x, q.z - p.z));
      for (let k = 0; k < 8; k++) { const q = k * PI / 4, s = Math.sin(q), e = Math.cos(q); if (![.55, .85].every(f => W.free(p.x + s * f, p.z + e * f))) continue; const n = near.reduce((n, a) => n + (Math.abs(turn(a - q)) < 1.45), 0), v = Math.min(n, 70) - Math.max(0, d - 1.1) * 30 + e * 9 - (W.free(p.x + s * 1.3, p.z + e * 1.3) ? 0 : 8); if (v > bs) { bs = v; best = { p, q }; } } // best with the face to us
    }
    if (!best) { const p = P.length ? cand[0]?.p || P[0] : null; if (!p) return V.S = null; best = { p, q: 0 }; }
    const { p, q } = best, cell = o => ({ x: o.x, z: o.z, y: r.f * X.FH, cell: X.cellAt(r.f, o.x, o.z), rot: Math.atan2(p.x - o.x, p.z - o.z) }), front = (d, side = 0) => ({ x: p.x + Math.sin(q) * d + Math.cos(q) * side, z: p.z + Math.cos(q) * d - Math.sin(q) * side }), goal = W.node(p.x, p.z), ways = o => W.far(o.x, o.z, goal) < 1e8;
    const all = P.map(o => { const d = Math.hypot(o.x - p.x, o.z - p.z), b = Math.abs(turn(Math.atan2(o.x - p.x, o.z - p.z) - q)); return { o, d, b, v: Math.abs(d - 1.45 - Math.max(0, Math.round((d - 1.45) / .72)) * .72) * 2 + d + b * .35 }; }).filter(e => e.d > 1.3 && e.d < 4.4 && e.b < 1.75 && ways(e.o)).sort((a, b) => a.v - b.v), spots = [];
    const wide = V.guest === 'astronaut' ? .8 : .64; for (const gap of [wide, .56]) for (const { o } of all) if (spots.length < c.kids.length && spots.every(s => Math.hypot(s.x - o.x, s.z - o.z) >= gap)) spots.push(cell(o));
    const aside = P.filter(o => { const d = Math.hypot(o.x - p.x, o.z - p.z); return d > .85 && spots.every(s => Math.hypot(s.x - o.x, s.z - o.z) > .6) && Math.hypot(o.x - front(.7).x, o.z - front(.7).z) > .7 && ways(o); }).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
    return V.S = { v: L.version, room: r.id, thing: T?.id, at: { ...cell(p), rot: q }, rot: q, spots, front: (d, s) => { const o = front(d, s); return W.free(o.x, o.z) ? cell(o) : cell(front(.55)); }, aside: aside ? cell(aside) : null };
  }
  const attending = V => agents.filter(a => a.kind === 'kid' && a.cls === V.cls && a.say === 'guest' && a.wait?.t !== undefined), teacher = V => agents.find(a => a.kind === 'teacher' && a.say === 'host' && a.visit === V && a.wait?.t !== undefined);
  function to(V, step) { V.step = step; for (const a of [...attending(V), teacher(V)]) if (a) a.wait.t = Math.min(a.wait.t, rand(0, .3)); }

  /* ---------- the guest ---------- */
  // Waits, and steps to a new place when the room was changed.
  function* beat(a, V, s) { while (s > 0) { const S = stage(V); if (S && S !== a.S) { a.S = S; const was = a.anim; yield go(a, S.at, 2); a.anim = was; a.face = S.rot; } const d = Math.min(s, .3); yield d; s -= d; } }
  function* guest(a) {
    const V = a.visit, c = classOf(V), r = c && home(c), ok = () => classOf(V) && home(classOf(V)) && clock.on && clock.slot < 6; a.say = 'guest'; a.room = 0; V.step = V.step === 'way' ? 'way' : V.step;
    if (!r || V.step === 'over' || V.step === 'bye') return yield* leave(a, V);
    if (clock.slot < V.slot) { if (!(yield go(a, besideDoor(r), SPEED + .3))) { yield .5; return; } V.step = 'door'; a.anim = 'wave'; while (clock.slot < V.slot && ok()) yield .2; if (clock.slot === V.slot) yield .5; if (!ok()) return yield* leave(a, V); }
    V.ready = !!L.visitOf(V.cls)?.ready; const S = V.ready && stage(V);
    if (!S || !S.spots.length) { yield* short(a, V, r); return yield* leave(a, V); }
    a.S = S; if (!(yield go(a, S.at, 2.5))) { a.lost = (a.lost || 0) + 1; if (a.lost > 5) return yield* leave(a, V); yield .5; return; }
    a.face = S.rot; for (let n = 0; n < 12 && attending(V).filter(k => X.G.room[k.cell] === r.id).length < S.spots.length * .7; n++) { a.anim = n % 3 ? 'idle' : 'wave'; yield .5; } // until most are there
    V.step = 'hello'; emit('visit', { cls: V.cls, guest: V.guest, on: true, ready: true }); for (const k of agents) if (k.cls === V.cls && k.kind === 'kid' && k.say === 'lesson' && k.listen) setJob(k, null); // those who sat down already
    const say = SAY[V.guest]; a.face = S.rot; a.anim = 'wave'; fx(ICON[V.guest], a, 'Привет!'); to(V, 'hello'); yield 1.5; a.anim = 'teach'; fx(ICON[V.guest], a, say[0]); yield 1.3; // teach: speaks
    const end = tillBell() - 1.2 - X.aheadOf(c, V.slot + 1), main = Math.max(4, end - 5.2); yield* show(a, V, main, say);
    if (!ok()) return yield* leave(a, V); fx(say[2][0], a, say[2][1]); const T = teacher(V); to(V, 'joke'); if (V.guest === 'firefighter' && T) { a.face = Math.atan2(T.x - a.x, T.z - a.z); a.anim = 'hose'; } else a.anim = V.guest === 'astronaut' ? 'space' : V.guest === 'scientist' ? 'pour' : V.guest === 'musician' ? 'drum' : 'cheer';
    yield 1.1; if (T) { fx(say[3][0], T, say[3][1]); } yield 2.1; a.face = a.S.rot; a.anim = 'wave'; fx('👋', a, 'Пока!'); to(V, 'bye'); yield 1.5; over(V); yield* leave(a, V);
  }
  function over(V) { if (V.told) return; V.told = true; const e = L.visited(V.cls); V.step = 'over'; emit('visit', { cls: V.cls, guest: V.guest, on: false, ready: !!e.ready, coins: e.coins || 0 }); if (e.ready && V.a) { emit('fx', { icon: '🪙', x: V.a.x, y: V.a.y + 1.3, z: V.a.z, f: V.a.f }); } }
  function* show(a, V, t, say) {
    const id = V.guest, pose = SHOW[id], t0 = X.time(), left = () => t - (X.time() - t0), kids = () => attending(V).filter(k => k.place === null && !k.turned), S = () => a.S; a.anim = pose; to(V, 'show'); for (const k of agents) if (k.cls === V.cls) k.turned = false;
    if (id === 'doctor' || id === 'vet' || id === 'firefighter') { // one after another, the vet has room for two at the puppy
      let n = 0; if (id === 'firefighter') yield* beat(a, V, 1.2); while (left() > 2) {
        const l = kids().sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)).slice(0, id === 'doctor' ? 1 : 2); if (!l.length) { yield* beat(a, V, 1); if (attending(V).some(k => k.turned)) for (const k of attending(V)) k.turned = false; continue; }
        V.done = false; V.there = 0; l.forEach((k, i) => { k.turned = true; release(k); setJob(k, comes(k, V, id === 'doctor' ? S().front(.55) : id === 'vet' ? S().front(1.2, l.length > 1 ? i ? .36 : -.36 : 0) : S().front(i ? 1.55 : 1.1, l.length > 1 ? i ? .3 : -.3 : 0))); });
        for (let w = 0; w < 8 && V.there < l.length; w++) yield .2; yield* beat(a, V, id === 'doctor' ? 1.1 : 1.5); if (n++ === 1) fx(ICON[id], a, say[1]); V.done = true; yield .45;
      } V.done = true;
    } else if (id === 'scientist' || id === 'ranger') { // round after round, the last one together with the children
      const len = id === 'ranger' ? 3.4 : 4, puff = id === 'ranger' ? .6 : 2.2, N = Math.max(1, Math.floor((left() + .3) / len)); for (let n = 0; n < N; n++) { if (n && n === N - 1) { a.anim = pose; fx(ICON[id], a, say[1]); to(V, 'all'); } else if (n) V.step = 'show'; yield* beat(a, V, puff); if (n < N - 1 || N === 1) { to(V, 'puff'); fx(id === 'ranger' ? '🎵' : '💨', a); } yield* beat(a, V, len - puff); }
    } else { const half = left() / 2; yield* beat(a, V, half); fx(ICON[id], a, say[1]); to(V, id === 'writer' ? 'puff' : 'all'); yield* beat(a, V, Math.max(.5, left())); }
  }
  function* short(a, V, r) { // nothing was put up: a wave at the board
    const b = inRoom(r, 'board')[1], g = b ? { ...b, key: 'g' + a.id } : X.standIn(r, { rot: 0 }); V.step = 'short'; if (g && (yield go(a, g, 2.5))) {
      emit('visit', { cls: V.cls, guest: V.guest, on: true, ready: false }); const k = X.lessons.get(V.cls), all = what => X.pupils(classOf(V) || {}, r).forEach(o => X.cue(o, what)); if (k && !k.guest) k.guest = a; a.face = b ? b.rot + PI : 0; a.anim = 'wave'; fx(ICON[V.guest], a, 'Привет!'); yield .7; all('cheer'); yield 1.4; a.anim = 'teach'; all('raise'); yield 2; a.anim = 'bow'; yield 1; a.anim = 'wave'; fx('👋', a, 'Пока!'); all('clap'); yield 1.2; if (k?.guest === a) k.guest = null;
    } over(V);
  }
  function* leave(a, V) {
    a.hold = undefined; if (live(V)) V.step = 'bye'; const c = classOf(V); if (c && L.visitOf(c.id) && clock.on) over(V); V.step = 'over'; a.say = 'bye'; for (let i = 0; i < 5; i++) if (yield go(a, X.spot(X.ci(0, a.left ? 0 : L.GX - 1, L.GZ)), 2.5)) break; else yield .5;
    a.anim = 'wave'; a.face = PI; yield 1; yield dt => { a.x += (a.left ? -1 : 1) * dt * 2.3; a.face = a.left ? -PI / 2 : PI / 2; a.anim = 'walk'; return a.x < -1.6 || a.x > L.GX + 1.6; }; a.hidden = a.dead = true; for (;;) yield 60;
  }

  /* ---------- the class ---------- */
  function* attend(a, V) {
    const c = a.c, S = stage(V), r = home(c); a.say = 'guest'; a.bag = false; a.room = r.id; a.subj = undefined; a.listen = false; if (!S) { yield .6; return; } const g = S.spots[a.n], ill = X.G.room[a.cell] !== r.id; if (g) release(a); // the seat is free, it is theirs again afterwards
    yield a.line ? a.line.at : rand(0, .5); const p = g || X.seat(a, r, X.sitsAt(c)); if (!p || !(yield go(a, p, ill ? X.swift(a) : Math.max(a.pace, 2.3)))) { yield .6; return; }
    const o = () => V.a && !V.a.hidden && X.G.room[V.a.cell] === r.id ? V.a : null, sits = !g, id = V.guest; let was = '', n = 0;
    while (live(V) && !(V.step === 'short')) {
      if (stage(V) !== S) return; const s = V.step, w = o(); if (sits && w) X.aside(a, p, w); else if (!sits) a.face = w ? Math.atan2(w.x - a.x, w.z - a.z) : p.rot; if (s !== was) { was = s; n = 0; } n++;
      const [anim, t, icon, text] = does(a, V, s, n, id); if (!sits) a.floor = id === 'writer' && ['show', 'hello'].includes(s); a.anim = sits && ['idle', 'jump', 'star', 'space', 'pour', 'horn', 'listen'].includes(anim) ? n % 2 ? 'sit' : 'cheer' : anim; a.hold = !sits && a.anim === 'pour' ? 'flask' : undefined; if (icon) fx(icon, a, text); yield t;
    }
    a.floor = false; a.hold = undefined; a.mood = Math.min(100, a.mood + 8);
  }
  const words = V => THINGS[THING[V.guest]]?.use?.say || ['Ого!'];
  function does(a, V, s, n, id) { // [anim, seconds, icon, words]
    if (s === 'way' || s === 'door') return [pick(['idle', 'idle', 'whisper', 'jump', 'point']), rand(.8, 1.6), chance(.12) ? pick(['😃', '🤫', ICON[id]]) : 0];
    if (s === 'hello') return n === 1 ? ['wave', 1.3, chance(.3) ? '👋' : 0] : [id === 'writer' ? 'sit' : pick(['idle', 'clap']), 1];
    if (s === 'joke') return n === 1 ? [pick(['jump', 'cheer', 'sway']), rand(.8, 1.3), chance(.45) ? pick(['😄', '🤣', '😂']) : 0] : id === 'scientist' ? ['star', 1] : id === 'musician' ? [pick(['star', 'sway']), .9] : ['sway', rand(.8, 1.3), chance(.3) ? '😄' : 0];
    if (s === 'bye') return ['wave', 1.6, chance(.25) ? '👋' : 0];
    const word = (k = .1) => chance(k) ? [ICON[id], pick(words(V))] : [];
    if (id === 'writer') return s === 'puff' ? n === 1 ? [pick(['jump', 'star']), .9, pick(['😱', '😮', 0])] : n === 2 ? ['sway', 1.1, chance(.4) ? '😄' : 0] : ['cheer', rand(.9, 1.4), ...word(.15)] : [pick(['sit', 'sit', 'sit', 'raise', 'cheer']), rand(1.4, 2.4), ...word()];
    if (id === 'scientist') return s === 'all' ? ['pour', n === 1 ? 2.3 : 1.7, n === 2 ? '💥' : 0] : s === 'puff' ? n === 1 ? [pick(['jump', 'star']), .9, pick(['😮', '🤩', 0])] : ['clap', 1, ...word(.15)] : [pick(['idle', 'point', 'whisper', 'listen']), rand(.8, 1.4), ...word()];
    if (id === 'ranger') return s === 'all' ? ['horn', 2.2, n === 1 ? '🎵' : 0] : s === 'puff' ? ['listen', 1.5] : [pick(['cheer', 'point', 'jump']), rand(.9, 1.5), ...word(.15)];
    if (id === 'astronaut') return ['space', 2, ...word()];
    if (id === 'musician') return s === 'all' ? [pick(['star', 'sway', 'star', 'jump']), rand(1, 1.7), chance(.15) ? '🎵' : 0] : ['clap', 1.4, ...word()];
    if (id === 'firefighter') return [pick(['jump', 'cheer', 'star', 'clap']), rand(.9, 1.5), ...chance(.1) ? ['💦'] : word()];
    return [pick(['idle', 'idle', 'point', 'whisper', 'clap', 'jump']), rand(1, 1.8), ...word()];
  }
  // A turn at the guest: the heart is heard, the puppy stroked, the water caught.
  function* comes(a, V, g) {
    a.say = 'guest'; a.room = home(a.c)?.id; if (!(yield go(a, g, 2.9))) return; V.there++; const w = V.a; a.face = Math.atan2(w.x - a.x, w.z - a.z); const id = V.guest;
    a.anim = id === 'doctor' ? 'straight' : id === 'vet' ? 'wash' : 'star'; for (let n = 0; n < 9 && !V.done && live(V); n++) { if (n === 2 && chance(.5)) fx(pick(id === 'doctor' ? ['❤️', '💓'] : id === 'vet' ? ['🐶', '🥰'] : ['💦', '😆']), a); yield .25; }
    a.anim = 'jump'; if (chance(.6)) fx(id === 'doctor' ? '💪' : id === 'vet' ? '😍' : '🤩', a); yield .35;
  }
  // The teacher steps aside and enjoys it.
  function* host(a, V) {
    a.say = 'host'; a.visit = V; a.subj = undefined; const S = stage(V); if (!S) { yield .5; return; } const g = S.aside || besideDoor(home(classOf(V))); if (!(yield go(a, { ...g, key: 'h' + a.id }, 2.4))) { yield .5; return; }
    while (live(V) && V.step !== 'short') { if (stage(V) !== S) return; const w = V.a && X.G.room[V.a.cell] === S.room ? V.a : null, s = V.step, id = V.guest; a.face = w ? Math.atan2(w.x - a.x, w.z - a.z) : S.at.rot; a.anim = s === 'joke' ? id === 'astronaut' ? 'space' : id === 'musician' ? 'sway' : 'jump' : s === 'hello' || s === 'bye' ? 'wave' : id === 'musician' || s === 'puff' ? 'clap' : pick(['idle', 'idle', 'clap', 'listen']); yield s === 'joke' ? 1.6 : rand(1, 2); }
  }
  return { plan, tick, resume, guest, attend, host, here: at,
    on: (c, i) => { const V = at(c, i); return V && live(V) && V.ready && V.step !== 'short' && (V.a || until(V.slot) < 9) ? V : null; }, // the class gathers round the guest
    get list() { return list; }, clear() { list = []; } };
}
