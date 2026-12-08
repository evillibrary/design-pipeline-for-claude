// The stand-in plugin, "Bassline": its controls, where they sit, its presets, and what happens when
// you drag, click or play. The look is drawn by a renderer (skin.js for the pixel skins, now.html's
// own for "Now"); this file is the same for every version.
// Positions are in art pixels on a 400 x 225 grid. On screen the grid is scaled by a whole number:
// 2 at 100% (800 x 450), 3 at 150%, 4 at 200%.
(function () {
  const W = 400, H = 225;

  const KNOBS = [
    { id: "glide",  label: "GLIDE",  group: "osc",    cx: 30,  def: 0.1 },
    { id: "cutoff", label: "CUTOFF", group: "filter", cx: 96,  def: 0.45 },
    { id: "reso",   label: "RESO",   group: "filter", cx: 146, def: 0.3 },
    { id: "drive",  label: "DRIVE",  group: "filter", cx: 196, def: 0.2 },
    { id: "attack", label: "ATTACK", group: "amp",    cx: 266, def: 0.02 },
    { id: "decay",  label: "DECAY",  group: "amp",    cx: 316, def: 0.4 },
    { id: "volume", label: "VOLUME", group: "amp",    cx: 366, def: 0.75 },
  ];

  const LAYOUT = {
    W, H,
    header: { x: 0, y: 0, w: W, h: 22 },
    title: { x: 8, y: 4, text: "BASSLINE" },
    preset: { x: 224, y: 4, w: 168, h: 14 },
    topBox: { x: 4, y: 24, w: 392, h: 38 },
    knobBox: { x: 4, y: 64, w: 392, h: 64 },
    waveLabel: { x: 10, y: 28, text: "WAVE" },
    wave: [0, 1, 2, 3].map((i) => ({ i, x: 10 + i * 30, y: 38, w: 27, h: 20 })),
    octLabel: { x: 134, y: 28, text: "OCTAVE" },
    oct: [-1, 0, 1].map((o, i) => ({ o, x: 134 + i * 26, y: 38, w: 23, h: 20, text: o > 0 ? "+1" : String(o) })),
    display: { x: 220, y: 28, w: 130, h: 30 },
    meter: { x: 356, y: 28, w: 36, h: 30, segs: 8 },
    groups: [
      { id: "osc", label: "OSC", from: 30, to: 30 },
      { id: "filter", label: "FILTER", from: 96, to: 196 },
      { id: "amp", label: "AMP", from: 266, to: 366 },
    ],
    groupY: 67,
    knobs: KNOBS.map((k) => ({ ...k, cy: 92, r: 12 })),
    labelY: 108,
    valueY: 117,
    keys: { x: 5, y: 132, w: 390, h: 88, white: 15, whiteW: 26, blackW: 16, blackH: 52, lowest: 36 },
  };

  // The keyboard's keys, white first: { midi, black, x, y, w, h }
  const KEYS = (() => {
    const k = LAYOUT.keys, out = [];
    const whiteSteps = [0, 2, 4, 5, 7, 9, 11];
    for (let i = 0; i < k.white; i++) {
      const midi = k.lowest + Math.floor(i / 7) * 12 + whiteSteps[i % 7];
      out.push({ midi, black: false, x: k.x + i * k.whiteW, y: k.y, w: k.whiteW, h: k.h });
    }
    for (let i = 0; i < k.white - 1; i++) {
      const step = whiteSteps[i % 7];
      if (step === 4 || step === 11) continue;   // no black key after E or B
      const midi = k.lowest + Math.floor(i / 7) * 12 + step + 1;
      out.push({ midi, black: true, x: k.x + (i + 1) * k.whiteW - k.blackW / 2, y: k.y, w: k.blackW, h: k.blackH });
    }
    return out;
  })();

  const WAVES = ["SQUARE", "PULSE 25%", "PULSE 12%", "TRIANGLE"];
  const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const noteName = (m) => NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1);

  function fmt(id, v) {
    switch (id) {
      case "glide": return Math.round(v * 500) + "MS";
      case "cutoff": {
        const hz = Synth.cutoffHz(v);
        return hz < 1000 ? Math.round(hz) + "HZ" : (hz / 1000).toFixed(1) + "KHZ";
      }
      case "attack": { const s = Synth.attackS(v); return s < 1 ? Math.round(s * 1000) + "MS" : s.toFixed(1) + "S"; }
      case "decay": { const s = Synth.decayS(v); return s < 1 ? Math.round(s * 1000) + "MS" : s.toFixed(1) + "S"; }
      case "volume": return v <= 0.001 ? "-INF" : (40 * Math.log10(v)).toFixed(1) + "DB";
      default: return Math.round(v * 100) + "%";
    }
  }
  const hex = (v) => Math.round(v * 255).toString(16).toUpperCase().padStart(2, "0");

  const PRESETS = [
    { name: "ROOT BASS", wave: 0, oct: 0, glide: 0.1, cutoff: 0.45, reso: 0.3, drive: 0.2, attack: 0.02, decay: 0.4, volume: 0.75 },
    { name: "ACID LINE", wave: 0, oct: 0, glide: 0.35, cutoff: 0.38, reso: 0.82, drive: 0.55, attack: 0.02, decay: 0.25, volume: 0.7 },
    { name: "SUB PULSE", wave: 1, oct: -1, glide: 0.05, cutoff: 0.3, reso: 0.1, drive: 0.1, attack: 0.05, decay: 0.7, volume: 0.85 },
    { name: "THIN PLUCK", wave: 2, oct: 0, glide: 0, cutoff: 0.6, reso: 0.4, drive: 0.3, attack: 0.01, decay: 0.15, volume: 0.7 },
    { name: "SOFT TRI", wave: 3, oct: 0, glide: 0.2, cutoff: 0.75, reso: 0.05, drive: 0, attack: 0.15, decay: 0.8, volume: 0.8 },
  ];

  // Computer keys that play notes, from the lowest C: A W S E D F T G Y H U J K O L P ;
  const COMPUTER_KEYS = "awsedftgyhujkolp;";

  const inside = (b, x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;

  function hitTest(x, y) {
    for (const k of LAYOUT.knobs) if (x >= k.cx - 22 && x < k.cx + 22 && y >= k.cy - 18 && y < LAYOUT.valueY + 8) return { kind: "knob", id: k.id };
    for (const b of LAYOUT.wave) if (inside(b, x, y)) return { kind: "wave", i: b.i };
    for (const b of LAYOUT.oct) if (inside(b, x, y)) return { kind: "oct", o: b.o };
    const p = LAYOUT.preset;
    if (inside({ x: p.x, y: p.y, w: 20, h: p.h }, x, y)) return { kind: "preset", step: -1 };
    if (inside({ x: p.x + p.w - 20, y: p.y, w: 20, h: p.h }, x, y)) return { kind: "preset", step: 1 };
    for (const k of KEYS.filter((k) => k.black)) if (inside(k, x, y)) return { kind: "key", midi: k.midi };
    for (const k of KEYS.filter((k) => !k.black)) if (inside(k, x, y)) return { kind: "key", midi: k.midi };
    return null;
  }

  // Wires an element (the canvas) to the synth. render(state) is called every frame.
  class Controller {
    constructor(el, render, { demo = false } = {}) {
      this.el = el;
      this.render = render;
      this.synth = new Synth();
      this.state = { preset: 0, params: {}, wave: 0, oct: 0, active: null, hover: null, shown: null, shownAt: 0, keys: new Set(), level: 0, demo };
      this.load(0);
      if (demo) this.demoState();
      else this.listen();
      const frame = (t) => {
        const s = this.state;
        if (!s.demo) s.level = Math.max(this.synth.level(), s.level * 0.9);
        s.t = t;
        this.render(s);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }

    // A fixed state for screenshots: a preset, cutoff being turned, one note down, the meter lit.
    demoState() {
      const s = this.state;
      s.active = "cutoff"; s.shown = "cutoff"; s.shownAt = Infinity;
      s.keys = new Set([43]); s.level = 0.62; s.t = 0;
    }

    load(i) {
      const p = PRESETS[(i + PRESETS.length) % PRESETS.length], s = this.state;
      s.preset = PRESETS.indexOf(p);
      for (const k of KNOBS) s.params[k.id] = p[k.id];
      s.wave = p.wave; s.oct = p.oct;
      this.push();
    }

    push() {
      this.synth.apply({ ...this.state.params, wave: this.state.wave });
    }

    show(id) { this.state.shown = id; this.state.shownAt = performance.now(); }

    toArt(e) {
      const r = this.el.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }

    setKnob(id, v) {
      this.state.params[id] = Math.min(1, Math.max(0, v));
      this.show(id);
      this.push();
    }

    listen() {
      const s = this.state, el = this.el;
      let drag = null;
      el.addEventListener("pointerdown", (e) => {
        const { x, y } = this.toArt(e), hit = hitTest(x, y);
        if (!hit) return;
        el.setPointerCapture(e.pointerId);
        this.synth.ensure();
        if (hit.kind === "knob") {
          drag = { id: hit.id, y: e.clientY, v: s.params[hit.id] };
          s.active = hit.id; this.show(hit.id);
        } else if (hit.kind === "wave") { s.wave = hit.i; this.show("wave"); this.push(); }
        else if (hit.kind === "oct") { s.oct = hit.o; this.show("oct"); }
        else if (hit.kind === "preset") { this.load(s.preset + hit.step); this.show("preset"); }
        else if (hit.kind === "key") { drag = { key: hit.midi }; this.press(hit.midi); }
      });
      el.addEventListener("pointermove", (e) => {
        const { x, y } = this.toArt(e), hit = hitTest(x, y);
        s.hover = hit && hit.kind === "knob" ? hit.id : null;
        el.style.cursor = hit ? (hit.kind === "knob" ? "ns-resize" : "pointer") : "default";
        if (!drag) return;
        if (drag.id) {
          const scale = this.el.getBoundingClientRect().height / H;   // screen px per art px
          const fine = e.shiftKey ? 0.2 : 1;
          this.setKnob(drag.id, drag.v + ((drag.y - e.clientY) / (75 * scale)) * fine);
        } else if (drag.key && hit && hit.kind === "key" && hit.midi !== drag.key) {
          this.release(drag.key); drag.key = hit.midi; this.press(hit.midi);
        }
      });
      const end = () => {
        if (drag && drag.key) this.release(drag.key);
        drag = null; s.active = null;
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
      el.addEventListener("pointerleave", () => { s.hover = null; });
      el.addEventListener("dblclick", (e) => {
        const { x, y } = this.toArt(e), hit = hitTest(x, y);
        if (hit && hit.kind === "knob") this.setKnob(hit.id, PRESETS[s.preset][hit.id]);
      });
      el.addEventListener("wheel", (e) => {
        const { x, y } = this.toArt(e), hit = hitTest(x, y);
        if (!hit || hit.kind !== "knob") return;
        e.preventDefault();
        this.setKnob(hit.id, s.params[hit.id] - Math.sign(e.deltaY) * 0.02);
      }, { passive: false });
      const keyMidi = (e) => {
        if (e.target && e.target.closest && e.target.closest("input, select, textarea")) return null;
        const i = COMPUTER_KEYS.indexOf(e.key.toLowerCase());
        return i < 0 || e.ctrlKey || e.metaKey || e.altKey ? null : LAYOUT.keys.lowest + i;
      };
      window.addEventListener("keydown", (e) => {
        const m = keyMidi(e);
        if (m === null || e.repeat) return;
        this.press(m);
      });
      window.addEventListener("keyup", (e) => { const m = keyMidi(e); if (m !== null) this.release(m); });
      window.addEventListener("blur", () => { for (const m of [...s.keys]) this.release(m); });
    }

    press(midi) { this.state.keys.add(midi); this.state.lastNote = midi; this.synth.noteOn(midi + this.state.oct * 12); }
    release(midi) { this.state.keys.delete(midi); this.synth.noteOff(midi + this.state.oct * 12); }
  }

  // What the display shows: { name, value } for whatever was touched last (for 2 s), else the preset.
  function displayText(s, { hexValues = false } = {}) {
    const recent = s.shown && (s.active || performance.now() - s.shownAt < 2000 || s.shownAt === Infinity);
    if (recent) {
      if (s.shown === "wave") return { name: "WAVE", value: WAVES[s.wave] };
      if (s.shown === "oct") return { name: "OCTAVE", value: s.oct > 0 ? "+1" : String(s.oct) };
      if (s.shown !== "preset") {
        const k = KNOBS.find((k) => k.id === s.shown), v = s.params[s.shown];
        return { name: k.label, value: fmt(k.id, v) + (hexValues ? "  " + hex(v) : "") };
      }
    }
    if (s.keys.size) return { name: "NOTE", value: noteName([...s.keys].pop() + s.oct * 12) };
    return { name: "READY", value: "PLAY A KEY" };
  }

  window.Bassline = { W, H, LAYOUT, KNOBS, KEYS, WAVES, PRESETS, fmt, hex, noteName, hitTest, Controller, displayText };
})();
