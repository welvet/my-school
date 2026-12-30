let ac, on = true; try { on = localStorage.getItem('my-school-sound') !== '0'; } catch {}
export const soundOn = () => on;
export function toggleSound() { on = !on; try { localStorage.setItem('my-school-sound', on ? '1' : '0'); } catch {} if (!on) speechSynthesis?.cancel(); }
function tone(f, at, len, vol = .12, type = 'triangle', to = f) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
}
function knock(at, vol = .3, freq = 900, len = .07) {
  const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = freq; g.gain.value = vol; s.connect(q).connect(g).connect(ac.destination); s.start(ac.currentTime + at);
}
const S = {
  click() { tone(520, 0, .06, .07); }, build() { knock(0, .6, 700); knock(.07, .5, 950); tone(330, .05, .12, .08, 'triangle', 500); }, put() { knock(0, .6, 500); tone(260, 0, .09, .1, 'sine', 180); },
  erase() { tone(500, 0, .14, .08, 'triangle', 200); knock(0, .3, 1600); }, no() { tone(190, 0, .11, .1, 'square', 170); tone(150, .1, .15, .08, 'square', 130); },
  coin() { tone(1180, 0, .08, .07, 'square'); tone(1570, .08, .3, .07, 'square'); }, bell() { for (let i = 0; i < 9; i++) { tone(1900, i * .075, .1, .05, 'square'); tone(2350, i * .075 + .035, .1, .03, 'square'); } },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .11, i === 5 ? .6 : .16, .13)); }, party() { [523, 523, 523, 659, 784, 659, 784, 1047, 1047, 988, 1047, 1319].forEach((f, i) => { tone(f, i * .17, .3, .12); tone(f / 2, i * .17, .3, .07, 'square'); }); },
  hop() { tone(420, 0, .16, .1, 'sine', 900); }, pick() { tone(700, 0, .08, .09, 'sine', 1100); knock(.02, .3, 2400); },
};
export function play(name) { if (!on) return; try { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); S[name]?.(); } catch {} }
const voice = () => window.speechSynthesis?.getVoices().find(v => v.lang.toLowerCase().startsWith('ru'));
export const canSpeak = () => !!voice();
// told(true) when the voice starts, told(false) when it ends.
export function speak(text, told) { const u = new SpeechSynthesisUtterance(text); u.voice = voice(); u.lang = 'ru-RU'; u.rate = .95; told(true); u.onend = u.onerror = () => told(false); speechSynthesis.cancel(); speechSynthesis.speak(u); }
