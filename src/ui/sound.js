// Sounds are small synthesised knocks and tones. Nothing is ever read aloud: the child reads.
import { createMusic } from '../music/player.js';
// Loudness 0..3 for each: none, quiet, middle, loud. Music begins quiet, so that it sits behind reading.
const loud = { sounds: 2, music: 1 }, read = k => { try { return localStorage.getItem('my-school-' + k); } catch { return null; } };
if (read('sound') === '0') loud.sounds = 0; for (const k in loud) { const v = read(k); if (/^[0-3]$/.test(v)) loud[k] = +v; }
const keep = (k, n) => { loud[k] = n; try { localStorage.setItem('my-school-' + k, n); } catch {} };
const LOUD = [0, .6, 1.2, 2]; let ac, out;
export const soundLevel = () => loud.sounds;
export function setSounds(n) { keep('sounds', n); if (out) out.gain.value = LOUD[n]; }
function tone(f, at, len, vol = .12, type = 'triangle', to = f) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function knock(at, vol = .3, freq = 900, len = .07) {
  const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = freq; g.gain.value = vol; s.connect(q).connect(g).connect(out); s.start(ac.currentTime + at);
}
const S = {
  click() { tone(520, 0, .06, .07); }, build() { knock(0, .6, 700); knock(.07, .5, 950); tone(330, .05, .12, .08, 'triangle', 500); }, put() { knock(0, .6, 500); tone(260, 0, .09, .1, 'sine', 180); },
  erase() { tone(500, 0, .14, .08, 'triangle', 200); knock(0, .3, 1600); }, no() { tone(190, 0, .11, .1, 'square', 170); tone(150, .1, .15, .08, 'square', 130); },
  coin() { tone(1180, 0, .08, .07, 'square'); tone(1570, .08, .3, .07, 'square'); }, bell() { for (let i = 0; i < 9; i++) { tone(1900, i * .075, .1, .05, 'square'); tone(2350, i * .075 + .035, .1, .03, 'square'); } },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .11, i === 5 ? .6 : .16, .13)); }, party() { [523, 523, 523, 659, 784, 659, 784, 1047, 1047, 988, 1047, 1319].forEach((f, i) => { tone(f, i * .17, .3, .12); tone(f / 2, i * .17, .3, .07, 'square'); }); },
  star() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * .09, i === 3 ? .5 : .18, .1)); },
  hop() { tone(420, 0, .16, .1, 'sine', 900); }, pick() { tone(700, 0, .08, .09, 'sine', 1100); knock(.02, .3, 2400); },
};
export function play(name, notes) { // notes: a melody of its own, [[freq, at, length, loudness, type, to freq], ...]
  if (name === 'star') tune?.star().catch(() => {}); if (!loud.sounds) return; try { if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = LOUD[loud.sounds]; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); notes ? notes.forEach(n => tone(...n)) : S[name]?.(); } catch {} }
/* ---------- music: src/music/player.js, its own loudness, apart from the sounds ---------- */
// The stems (window.STEMS) arrive in a script block after the game; a page without them is silent and shows no music row.
let tune, mood = 'building'; const SOFT = [0, .16, .28, .45];
export const hasMusic = () => !!window.STEMS, musicLevel = () => loud.music;
export function startMusic() { // from a click: before the first one a browser plays nothing
  if (!hasMusic() || !loud.music) return;
  try { tune ||= createMusic({ stems: window.STEMS, mood }); tune.setVolume(SOFT[loud.music]); tune.start(); } catch (e) { console.warn('music:', e); }
}
export function setMusic(n) { keep('music', n); if (n) startMusic(); else tune?.stop(); }
export function setMood(name) { if (name !== mood) { mood = name; tune?.setMood(name); } } // building, day, evening
