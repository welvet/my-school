// Background music for "Моя школа". Nothing happens on import: the AudioContext is made by the first start().
//   import { STEMS } from "./stems.js"; import { createMusic } from "./music.js";
//   const music = createMusic({ stems: STEMS, volume: 0.5, mood: "building" });
//   music.start();              // from a click or key press
//   music.setMood("day");       // "building" | "day" | "evening", crosses over by itself
//   music.star();  music.setVolume(0.3);  music.stop();

export const BEAT = { building: 60 / 84, day: 60 / 105, evening: 60 / 72 };   // seconds
const ROWS = ["path", "garden", "window"], BEATS = 32;                        // one section = 8 bars of 4
// Chances per section. rest = seconds of silence now and then, every so many sections.
export const RULES = {
  building: { pad: 0.85, comp: [["a", 0.4], ["b", 0.35], [null, 0.25]], tune: 0.5,  tick: 0,    rest: [6, 14], restEvery: [4, 7] },
  day:      { pad: 0.7,  comp: [["a", 0.5], ["b", 0.5]],                tune: 0.62, tick: 0.65, rest: null },
  evening:  { pad: 1,    comp: [["a", 0.45], ["b", 0.3], [null, 0.25]], tune: 0.45, tick: 0,    rest: [5, 12], restEvery: [4, 6] },
};
const FORMS = [["whole", 0.5], ["first half", 0.25], ["second half", 0.25]];

// Decides what plays. Every tune is heard before any repeats; a tune changes instrument only after its first voice was heard.
export function createPlanner(random = Math.random) {
  const between = ([a, b]) => a + random() * (b - a);
  const pick = (list) => { let r = random(); for (const [value, chance] of list) if ((r -= chance) < 0) return value; return list[0][0]; };
  const shuffle = (list) => { const a = [...list]; for (let i = a.length; i-- > 1;) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const memory = {}; let lastRow = null, quiet = 0;
  return (mood) => {
    const rule = RULES[mood], m = (memory[mood] ??= { tunes: [], heard: new Set(), count: 0, restAt: rule.rest ? Math.round(between(rule.restEvery)) : Infinity });
    const layers = [], add = (stem, more = {}) => layers.push({ stem, gain: 0.85 + random() * 0.2, fadeIn: 0.02, fadeOut: 0.02, ...more });
    let row = shuffle(ROWS.filter((r) => r !== lastRow))[0];
    if ((quiet && random() < 0.35) || quiet >= 2 || random() < rule.tune) {
      const fits = (t) => !t.startsWith(lastRow) && t !== m.last;
      if (!m.tunes.some(fits)) m.tunes.push(...shuffle(ROWS.flatMap((r) => ["a", "b", "c"].map((t) => `${r}_tune_${t}`))));
      const tune = (m.last = m.tunes.find(fits)); m.tunes.splice(m.tunes.indexOf(tune), 1); row = tune.split("_")[0]; quiet = 0;
      const other = m.heard.has(tune) && random() < 0.55; m.heard.add(tune);
      add(`${mood}_${tune}${other ? "2" : ""}`, { form: pick(FORMS) });
    } else quiet++;
    lastRow = row;
    const comp = pick(rule.comp), pad = random() < rule.pad || !comp;
    if (pad) add(`${mood}_${row}_pad`, { fadeIn: between([0.5, 6]), fadeOut: between([0.5, 4]) });
    if (comp) add(`${mood}_${row}_comp_${comp}`, { fadeIn: random() < 0.5 ? 0.02 : between([2, 9]), fadeOut: random() < 0.6 ? 0.02 : between([2, 7]) });
    if (random() < rule.tick) add(`day_tick_${pick([["a", 0.4], ["b", 0.3], ["c", 0.3]])}`, { fadeIn: between([0.05, 8]), fadeOut: between([0.05, 5]) });
    let rest = 0; if (++m.count >= m.restAt) { rest = Math.round(between(rule.rest)); m.count = 0; m.restAt = Math.round(between(rule.restEvery)); }
    return { mood, row, layers, seconds: BEATS * BEAT[mood], rest };
  };
}

// One gentle compressor and a safety limiter glue all layers into one small band.
export function createBus(ctx) {
  const input = new DynamicsCompressorNode(ctx, { threshold: -26, knee: 14, ratio: 2, attack: 0.03, release: 0.5 });
  const limit = new DynamicsCompressorNode(ctx, { threshold: -5, knee: 2, ratio: 16, attack: 0.002, release: 0.15 });
  const trim = new GainNode(ctx, { gain: 0.9 }), output = new GainNode(ctx);
  input.connect(trim).connect(limit).connect(output); return { input, output };
}

export async function decode(ctx, stems, name) {
  if (!stems[name]) throw new Error("no such stem: " + name);
  return ctx.decodeAudioData(Uint8Array.from(atob(stems[name]), (c) => c.charCodeAt(0)).buffer);
}
export async function loadSection(ctx, stems, section) {
  const buffers = await Promise.all(section.layers.map((l) => decode(ctx, stems, l.stem).catch((e) => (console.warn("music:", e), null))));
  return { ...section, buffers };
}

const ramp = (up) => Float32Array.from({ length: 33 }, (_, i) => Math.sin((Math.PI / 2) * (up ? i / 32 : 1 - i / 32)));
export function playSection(ctx, bus, { layers, buffers, seconds, mood }, at) {
  const group = new GainNode(ctx); group.connect(bus.input); let left = 0; const sources = [];
  layers.forEach((l, i) => {
    if (!buffers[i]) return;
    const half = 16 * BEAT[mood], from = l.form === "second half" ? half : 0, to = l.form === "first half" ? half : buffers[i].duration;
    const source = new AudioBufferSourceNode(ctx, { buffer: buffers[i] }), shape = new GainNode(ctx, { gain: 0 }), level = new GainNode(ctx, { gain: l.gain });
    const start = at + from, end = at + to, out = l.form === "first half" ? 0.4 : l.fadeOut;
    shape.gain.setValueCurveAtTime(ramp(true), start, l.fadeIn);
    // Fades end with the bars; without one, the last notes ring on into the next section.
    if (l.form === "first half") shape.gain.setValueCurveAtTime(ramp(false), end - out, out);
    else if (l.fadeOut > 0.02) shape.gain.setValueCurveAtTime(ramp(false), at + seconds - l.fadeOut, l.fadeOut + 1);
    source.connect(shape).connect(level).connect(group); source.start(start, from); source.stop(end); sources.push(source); left++;
    source.onended = () => { source.disconnect(); if (!--left) group.disconnect(); };
  });
  return { at, until: at + seconds, group, sources };
}

export function createMusic({ stems, volume = 0.5, mood = "building", onSection = () => {} } = {}) {
  let ctx = null, bus = null, plan = null, timer = null, resting = null, on = false, run = 0, busy = false, next = 0, playing = [], beatZero = 0, playingMood = mood, starBuffers = {};
  const hidden = () => typeof document !== "undefined" && document.hidden;
  const glide = (to, seconds) => { const g = bus.output.gain, now = ctx.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + seconds); };
  const drop = (seconds) => {                                       // fade out everything that sounds or is waiting
    const now = ctx.currentTime;
    for (const p of playing) { p.group.gain.setValueAtTime(1, now); p.group.gain.linearRampToValueAtTime(0, now + seconds); for (const s of p.sources) s.stop(now + seconds); }
    playing = [];
  };
  async function tick() {
    if (!on || busy) return;
    const now = ctx.currentTime, change = playingMood !== mood; playing = playing.filter((p) => p.until + 4 > now);
    if (!change && next - now > 5) return;
    busy = true; const mine = run, wanted = mood;
    try {
      const section = await loadSection(ctx, stems, plan(wanted));
      if (mine !== run || wanted !== mood) return;                   // stopped or changed again meanwhile
      let at = Math.max(next, ctx.currentTime + 0.15);
      if (change) { const b = BEAT[playingMood]; at = beatZero + Math.ceil((ctx.currentTime + 0.15 - beatZero) / b) * b; drop(3); }   // on the old music's next beat
      playing.push(playSection(ctx, bus, section, at)); beatZero = at; playingMood = wanted; next = at + section.seconds + section.rest;
      onSection({ at, mood: wanted, rest: section.rest, layers: section.layers });
    } finally { busy = false; if (on && playingMood !== mood) setTimeout(tick, 0); }
  }
  const wake = () => { clearTimeout(resting); if (on && !hidden()) { ctx.resume(); glide(volume, 0.6); } };
  const sleep = (seconds) => { clearTimeout(resting); glide(0, seconds); resting = setTimeout(() => ctx.suspend(), seconds * 1000 + 50); };
  const onVisibility = () => { if (on) hidden() ? sleep(0.2) : wake(); };
  return {
    start() {
      if (on) return; on = true; run++;
      if (!ctx) { ctx = new AudioContext(); bus = createBus(ctx); bus.output.gain.value = 0; bus.output.connect(ctx.destination); plan = createPlanner(); document.addEventListener("visibilitychange", onVisibility); }
      drop(0.05); next = 0; playingMood = mood; wake(); timer = setInterval(tick, 250); tick();
    },
    stop() { if (!on) return; on = false; run++; clearInterval(timer); sleep(1); },
    setVolume(v) { volume = Math.min(1, Math.max(0, v)); if (on && !hidden()) glide(volume, 0.1); },
    setMood(name) { if (!RULES[name]) throw new Error("no such mood: " + name); mood = name; if (on) tick(); },
    async star() {
      if (!on || hidden()) return; const names = Object.keys(stems).filter((n) => n.startsWith("star")), name = names[Math.floor(Math.random() * names.length)];
      const buffer = (starBuffers[name] ??= await decode(ctx, stems, name)); if (!on) return;
      const half = BEAT[playingMood] / 2, now = ctx.currentTime + 0.02, source = new AudioBufferSourceNode(ctx, { buffer });
      source.connect(bus.input); source.start(beatZero > now ? now : beatZero + Math.ceil((now - beatZero) / half) * half); source.onended = () => source.disconnect();
    },
    get state() { return { on, mood, context: ctx ? ctx.state : "none", time: ctx ? ctx.currentTime : 0, sounding: playing.length }; },
  };
}
