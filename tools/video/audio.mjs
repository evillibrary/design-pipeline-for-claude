// Sound made in code: chip-style voices, drums, small sound effects, mixing and WAV writing.
// No samples, nothing downloaded. Everything is deterministic (the noise has a fixed seed), so a
// rebuild gives the same file.
import { writeFileSync } from "node:fs";

export const SR = 48000;

// ---- notes ----
export const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// "D2", "Bb3", "F#4" -> MIDI number
export function midi(name) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) throw new Error("Not a note: " + name);
  return 12 * (+m[3] + 1) + NAMES[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}

// ---- a repeatable random number generator, for noise ----
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967296) * 2 - 1; };
}

// Smooths the corners of a square wave so it doesn't alias (sound harsh and buzzy).
function blep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}

// ---- one voice: a single note or sound ----
// opts: wave ("pulse" | "square" | "tri" | "sine" | "noise"), freq (Hz, or a function of seconds),
// dur (seconds the note is held), duty (pulse width, 0.125 / 0.25 / 0.5), a, d, s, r (envelope,
// seconds and sustain level), vol, vibrato ({ rate, depth } in Hz and semitones, after a delay),
// noiseRate (Hz: how often the noise changes; lower is more "chip"), seed.
export function voice(opts) {
  const { wave = "pulse", dur = 0.2, duty = 0.5, a = 0.002, d = 0.05, s = 0.7, r = 0.05, vol = 0.5, vibrato = null, noiseRate = 12000, seed = 7 } = opts;
  const freq = typeof opts.freq === "function" ? opts.freq : () => opts.freq || 440;
  const n = Math.ceil((dur + r) * SR), out = new Float32Array(n);
  const rand = rng(seed);
  let phase = 0, held = 0, nphase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let f = freq(t);
    if (vibrato && t > (vibrato.delay || 0.15)) f *= Math.pow(2, (vibrato.depth * Math.sin(2 * Math.PI * vibrato.rate * t)) / 12);
    const dt = f / SR;
    let x;
    if (wave === "noise") {
      nphase += noiseRate / SR;
      if (nphase >= 1 || i === 0) { nphase %= 1; held = rand(); }
      x = held;
    } else if (wave === "tri") {
      x = 1 - 4 * Math.abs(Math.round(phase - 0.25) - (phase - 0.25));
    } else if (wave === "sine") {
      x = Math.sin(2 * Math.PI * phase);
    } else {
      const w = wave === "square" ? 0.5 : duty;
      x = (phase < w ? 1 : -1) + blep(phase, dt) - blep((phase - w + 1) % 1, dt);
      x -= 2 * w - 1;   // keep it centred on zero
    }
    phase = (phase + dt) % 1;
    // envelope
    let e;
    if (t < a) e = t / a;
    else if (t < a + d) e = 1 - (1 - s) * ((t - a) / d);
    else if (t < dur) e = s;
    else e = s * Math.max(0, 1 - (t - dur) / r);
    if (t >= dur && t < a + d) e = Math.min(e, s);
    out[i] = x * e * vol;
  }
  return out;
}

// ---- filters (one-pole: gentle, cheap) ----
export function lowpass(buf, cutoff) {
  const k = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
  let y = 0;
  for (let i = 0; i < buf.length; i++) { y += k * (buf[i] - y); buf[i] = y; }
  return buf;
}
export function highpass(buf, cutoff) {
  const k = Math.exp((-2 * Math.PI * cutoff) / SR);
  let x1 = 0, y = 0;
  for (let i = 0; i < buf.length; i++) { y = k * (y + buf[i] - x1); x1 = buf[i]; buf[i] = y; }
  return buf;
}
export function gain(buf, g) { for (let i = 0; i < buf.length; i++) buf[i] *= g; return buf; }

// ---- drums ----
export const drums = {
  kick: (vol = 0.9) => voice({ wave: "sine", freq: (t) => 45 + 110 * Math.exp(-t * 28), dur: 0.12, a: 0.001, d: 0.12, s: 0.25, r: 0.08, vol }),
  snare: (vol = 0.4) => {
    const n = lowpass(voice({ wave: "noise", noiseRate: 9000, dur: 0.06, a: 0.001, d: 0.06, s: 0.2, r: 0.08, vol, seed: 3 }), 7000);
    const b = voice({ wave: "tri", freq: (t) => 190 - 60 * t, dur: 0.04, a: 0.001, d: 0.04, s: 0.2, r: 0.04, vol: vol * 0.7 });
    return mixInto(n, b, 0);
  },
  hat: (vol = 0.18, open = false) => highpass(voice({ wave: "noise", noiseRate: 22000, dur: open ? 0.08 : 0.012, a: 0.001, d: open ? 0.1 : 0.02, s: 0.15, r: open ? 0.08 : 0.02, vol, seed: 11 }), 6000),
  crash: (vol = 0.25) => highpass(voice({ wave: "noise", noiseRate: 18000, dur: 0.05, a: 0.001, d: 1.2, s: 0, r: 0.4, vol, seed: 5 }), 3000),
};

// ---- sound effects, named so a scene's cues can call them ----
export const sfx = {
  // A short, bright click: values ticking over.
  tick: (o = {}) => highpass(voice({ wave: "square", freq: o.freq || 2400, dur: 0.012, a: 0.0005, d: 0.02, s: 0, r: 0.01, vol: o.vol ?? 0.35 }), 800),
  // A tiny, quiet tick for counting up or down fast.
  count: (o = {}) => highpass(voice({ wave: "pulse", duty: 0.25, freq: o.freq || 3200, dur: 0.008, a: 0.0005, d: 0.012, s: 0, r: 0.006, vol: o.vol ?? 0.18 }), 1200),
  // A soft pop: something appears (a comment bubble).
  pop: (o = {}) => voice({ wave: "sine", freq: (t) => 380 + 520 * Math.exp(-t * 40), dur: 0.05, a: 0.002, d: 0.05, s: 0.3, r: 0.06, vol: o.vol ?? 0.55 }),
  // A quick swish: flicking from one design to the next.
  flick: (o = {}) => {
    const n = voice({ wave: "noise", noiseRate: 16000, dur: 0.09, a: 0.02, d: 0.07, s: 0.2, r: 0.05, vol: o.vol ?? 0.45, seed: 21 });
    return highpass(lowpass(n, 5200), 900);
  },
  // A rising blip: a problem circled.
  mark: (o = {}) => voice({ wave: "pulse", duty: 0.25, freq: (t) => (o.freq || 660) * (1 + t * 3), dur: 0.08, a: 0.002, d: 0.05, s: 0.5, r: 0.05, vol: o.vol ?? 0.28 }),
  // A pen-on-paper scratch, for drawing a circle (length in seconds).
  scribble: (o = {}) => {
    const len = o.len || 0.35, n = voice({ wave: "noise", noiseRate: 7000, dur: len, a: 0.03, d: 0.05, s: 0.6, r: 0.06, vol: o.vol ?? 0.2, seed: 33 });
    for (let i = 0; i < n.length; i++) n[i] *= 0.6 + 0.4 * Math.sin((i / SR) * 2 * Math.PI * 9);
    return highpass(lowpass(n, 3500), 600);
  },
  // A short slide up or down: a slider moving.
  zip: (o = {}) => voice({ wave: "pulse", duty: 0.125, freq: (t) => (o.from || 500) * Math.pow((o.to || 1200) / (o.from || 500), Math.min(1, t / (o.len || 0.25))), dur: o.len || 0.25, a: 0.01, d: 0.05, s: 0.6, r: 0.04, vol: o.vol ?? 0.12 }),
  // Two bright notes: something done.
  chime: (o = {}) => {
    const base = o.midi || 84, a = voice({ wave: "tri", freq: hz(base), dur: 0.08, d: 0.2, s: 0.3, r: 0.3, vol: o.vol ?? 0.4 });
    const b = voice({ wave: "tri", freq: hz(base + 7), dur: 0.3, d: 0.3, s: 0.3, r: 0.4, vol: o.vol ?? 0.4 });
    return mixInto(a, b, Math.round(0.09 * SR));
  },
  // A low, soft thump: a scene settling.
  thud: (o = {}) => drums.kick(o.vol ?? 0.5),
  whoosh: (o = {}) => {
    const len = o.len || 0.4, n = voice({ wave: "noise", noiseRate: 20000, dur: len, a: len * 0.6, d: len * 0.4, s: 0, r: 0.05, vol: o.vol ?? 0.3, seed: 44 });
    return highpass(lowpass(n, 4000), 400);
  },
};

// Adds buffer b into a (growing a if needed) at sample offset; returns the result.
function mixInto(a, b, at) {
  const out = a.length >= at + b.length ? a : (() => { const o = new Float32Array(at + b.length); o.set(a); return o; })();
  for (let i = 0; i < b.length; i++) out[at + i] += b[i];
  return out;
}

// ---- a stereo mix of a fixed length ----
export class Mix {
  constructor(seconds) {
    this.seconds = seconds;
    this.n = Math.ceil(seconds * SR);
    this.L = new Float32Array(this.n);
    this.R = new Float32Array(this.n);
  }
  // Adds a mono buffer at `at` seconds, with gain and pan (-1 left, 0 centre, 1 right).
  add(buf, at, { gain: g = 1, pan = 0 } = {}) {
    const start = Math.round(at * SR), lg = g * Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2, rg = g * Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
    for (let i = 0; i < buf.length; i++) {
      const j = start + i;
      if (j < 0) continue;
      if (j >= this.n) break;
      this.L[j] += buf[i] * lg; this.R[j] += buf[i] * rg;
    }
    return this;
  }
  // Adds another Mix (a bus) at the given gain, optionally with a gain curve over time (seconds -> 0..1).
  addMix(m, { gain: g = 1, curve = null } = {}) {
    for (let i = 0; i < Math.min(this.n, m.n); i++) {
      const c = curve ? g * curve(i / SR) : g;
      this.L[i] += m.L[i] * c; this.R[i] += m.R[i] * c;
    }
    return this;
  }
  // A simple echo on the whole mix (for a lead line's bus).
  echo(delay = 0.375, feedback = 0.3, mix = 0.25, spread = 0.4) {
    const d = Math.round(delay * SR);
    for (let i = d; i < this.n; i++) {
      this.L[i] += (this.R[i - d] * feedback + this.L[i - d] * feedback * (1 - spread)) * mix;
      this.R[i] += (this.L[i - d] * feedback * spread + this.R[i - d] * feedback * (1 - spread)) * mix;
    }
    return this;
  }
  // Fades the start and end (seconds).
  fades(fin = 0.02, fout = 0.5) {
    for (let i = 0; i < this.n; i++) {
      const t = i / SR, g = Math.min(1, t / fin, (this.seconds - t) / fout);
      this.L[i] *= Math.max(0, g); this.R[i] *= Math.max(0, g);
    }
    return this;
  }
  // Keeps peaks under `ceiling` (0..1) with a soft knee, so nothing clips.
  limit(ceiling = 0.89) {
    const knee = ceiling * 0.8;
    const soft = (x) => { const a = Math.abs(x); if (a <= knee) return x; const over = a - knee, room = ceiling - knee; return Math.sign(x) * (knee + room * Math.tanh(over / room)); };
    for (let i = 0; i < this.n; i++) { this.L[i] = soft(this.L[i]); this.R[i] = soft(this.R[i]); }
    return this;
  }
  peak() { let p = 0; for (let i = 0; i < this.n; i++) p = Math.max(p, Math.abs(this.L[i]), Math.abs(this.R[i])); return p; }
  // 16-bit stereo WAV.
  write(path) {
    const n = this.n, buf = Buffer.alloc(44 + n * 4);
    buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
    buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
    buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
    const s = (x) => Math.max(-32768, Math.min(32767, Math.round(x * 32767)));
    for (let i = 0; i < n; i++) { buf.writeInt16LE(s(this.L[i]), 44 + i * 4); buf.writeInt16LE(s(this.R[i]), 46 + i * 4); }
    writeFileSync(path, buf);
  }
}

// Places a scene's sound-effect cues: [{ at, sound, gain, pan, ...options }], times in seconds.
export function placeCues(mix, cues, { gain: g = 1 } = {}) {
  for (const c of cues) {
    const make = sfx[c.sound];
    if (!make) { console.warn("No such sound effect: " + c.sound); continue; }
    mix.add(make(c), c.at, { gain: g * (c.gain ?? 1), pan: c.pan || 0 });
  }
  return mix;
}
