// Draws the plugin in pixel art, at 1x on a 400 x 225 grid, from a theme (themes.js).
// Every shape is whole pixels from the theme's palette: no smoothing, no gradients, no blur.
// The page scales the canvas by a whole number with `image-rendering: pixelated`.
// The pieces (knob, button, key, meter) are separate functions, so export-skin.js can draw each
// one on its own for the skin pack.
(function () {
  const { W, H, LAYOUT: L, KEYS, displayText, hex, fmt, noteName } = Bassline;
  const F = PixelFont;

  // ---- colours: role -> palette swatch, with fallbacks so a theme only names what it changes ----
  const FALLBACK = {
    panel: "bg", panelHi: "panel", panelLo: "ink", line: "inkDim", accent: "ink",
    accent2: "accent", accent3: "accent", accent4: "accent", header: "ink", headerInk: "bg",
    screen: "panelLo", screenInk: "ink", screenDim: "inkDim", knob: "panel", knobHi: "panelHi",
    knobLo: "ink", pointer: "ink", osc: "knob", filter: "knob", amp: "knob", keyWhite: "panelHi",
    keyBlack: "ink", keyDown: "accent", keyLine: "ink", keyLabel: "inkDim", meterLo: "accent",
    meterMid: "accent", meterHi: "accent", meterOff: "panelLo", shadow: "ink", groupLabel: "ink",
    groupLine: "line",
  };
  function colours(theme) {
    const out = {}, pal = theme.palette, roles = theme.roles;
    const get = (role, depth = 0) => {
      if (roles[role]) return pal[roles[role]] || roles[role];
      if (depth > 8 || !FALLBACK[role]) return "#ff00ff";
      return get(FALLBACK[role], depth + 1);
    };
    for (const r of new Set([...Object.keys(FALLBACK), ...Object.keys(roles), "bg", "ink", "inkDim"])) out[r] = get(r);
    return out;
  }

  // ---- pixel primitives ----
  const rect = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const frame = (ctx, x, y, w, h, c) => { rect(ctx, x, y, w, 1, c); rect(ctx, x, y + h - 1, w, 1, c); rect(ctx, x, y, 1, h, c); rect(ctx, x + w - 1, y, 1, h, c); };
  // A box with its corner pixels cut off: the one "rounded" corner pixel art has.
  function box(ctx, x, y, w, h, fill, line) {
    if (fill) { rect(ctx, x + 1, y, w - 2, h, fill); rect(ctx, x, y + 1, w, h - 2, fill); }
    if (line) { rect(ctx, x + 1, y, w - 2, 1, line); rect(ctx, x + 1, y + h - 1, w - 2, 1, line); rect(ctx, x, y + 1, 1, h - 2, line); rect(ctx, x + w - 1, y + 1, 1, h - 2, line); }
  }
  function bevel(ctx, x, y, w, h, face, hi, lo, inset) {
    rect(ctx, x, y, w, h, face);
    const a = inset ? lo : hi, b = inset ? hi : lo;
    rect(ctx, x, y, w, 1, a); rect(ctx, x, y, 1, h, a);
    rect(ctx, x, y + h - 1, w, 1, b); rect(ctx, x + w - 1, y, 1, h, b);
  }
  const half = (r, y) => Math.round(Math.sqrt(Math.max(0, (r + 0.5) * (r + 0.5) - y * y)) - 0.5);
  function disc(ctx, cx, cy, r, c) {
    ctx.fillStyle = c;
    for (let y = -r; y <= r; y++) { const h = half(r, y); ctx.fillRect(cx - h, cy + y, 2 * h + 1, 1); }
  }
  function ring(ctx, cx, cy, r, c) {
    ctx.fillStyle = c;
    for (let y = -r; y <= r; y++) {
      const o = half(r, y);
      if (Math.abs(y) > r - 1) { ctx.fillRect(cx - o, cy + y, 2 * o + 1, 1); continue; }
      const i = half(r - 1, y);
      ctx.fillRect(cx - o, cy + y, o - i, 1);
      ctx.fillRect(cx + i + 1, cy + y, o - i, 1);
    }
  }
  function line(ctx, x0, y0, x1, y1, c) {
    ctx.fillStyle = c;
    let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
    for (;;) {
      ctx.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  // A point on the knob's travel: value 0 is 135° left of straight up, value 1 is 135° right.
  const at = (cx, cy, d, v) => {
    const a = ((-135 + 270 * v) * Math.PI) / 180;
    return [cx + Math.round(Math.sin(a) * d), cy - Math.round(Math.cos(a) * d)];
  };

  // ---- pieces ----
  function knob(ctx, th, c, k, v, { active = false } = {}) {
    const { cx, cy, r } = k, st = th.style;
    const body = st.groupColours ? c[k.group] : c.knob;
    switch (st.knob) {
      case "dot": {
        if (active) ring(ctx, cx, cy, r + 2, c.accent);
        disc(ctx, cx, cy, r, c.knobLo);
        disc(ctx, cx, cy, r - 1, c.knobHi);
        disc(ctx, cx + 1, cy + 1, r - 2, body);
        for (const end of [0, 1]) { const [x, y] = at(cx, cy, r + 3, end); rect(ctx, x, y, 1, 1, c.inkDim); }
        const [x, y] = at(cx, cy, r - 5, v);
        rect(ctx, x - 1, y - 1, 3, 3, c.pointer);
        break;
      }
      case "dial": {
        for (let i = 0; i <= 10; i++) {
          const [x, y] = at(cx, cy, r + 3, i / 10);
          rect(ctx, x, y, 1, 1, i / 10 <= v + 1e-6 ? c.accent : c.inkDim);
        }
        disc(ctx, cx, cy, r, c.knobLo);
        disc(ctx, cx, cy, r - 1, body);
        ring(ctx, cx, cy, r - 1, c.knobHi);
        const [x0, y0] = at(cx, cy, 3, v), [x1, y1] = at(cx, cy, r - 2, v);
        line(ctx, x0, y0, x1, y1, active ? c.accent : c.pointer);
        break;
      }
      case "arc": {
        const n = 18;
        for (let i = 0; i < n; i++) {
          const [x, y] = at(cx, cy, r, i / (n - 1));
          const lit = i / (n - 1) <= v + 1e-6;
          rect(ctx, x - 1, y - 1, 2, 2, lit ? (i < n / 2 ? c.accent2 : c.accent) : c.knobHi);
        }
        disc(ctx, cx, cy, r - 5, active ? c.accent : c.knobHi);
        disc(ctx, cx, cy, r - 6, body);
        const [x1, y1] = at(cx, cy, r - 7, v);
        line(ctx, cx, cy, x1, y1, c.pointer);
        break;
      }
      case "bar": {
        const x = cx - 18, y = cy - 10;
        rect(ctx, x, y, 36, 20, c.screen);
        frame(ctx, x, y, 36, 20, active ? c.accent : c.line);
        F.drawCentred(ctx, hex(v), cx, y + 3, c.screenInk, "regular");
        const segs = 8, lit = Math.round(v * segs);
        for (let i = 0; i < segs; i++) rect(ctx, x + 3 + i * 4, y + 13, 3, 4, i < lit ? c.accent : c.panelLo === c.screen ? c.line : c.panelLo);
        break;
      }
      case "cap": {
        disc(ctx, cx + 1, cy + 2, r, c.shadow);
        disc(ctx, cx, cy, r, c.knobLo);
        disc(ctx, cx, cy, r - 1, body);
        if (active) ring(ctx, cx, cy, r - 1, c.knobHi);
        for (const a of [-0.08, 0.0, 0.08]) { const [x, y] = at(cx, cy, r - 3, 0.22 + a); rect(ctx, x, y, 1, 1, c.knobHi); }
        const [x0, y0] = at(cx, cy, 3, v), [x1, y1] = at(cx, cy, r - 2, v);
        line(ctx, x0, y0, x1, y1, c.pointer);
        line(ctx, x0 + 1, y0, x1 + 1, y1, c.pointer);
        break;
      }
    }
  }

  function waveIcon(ctx, i, x, y, col) {
    if (i === 3) {
      const pts = [[0, 7], [4, 0], [8, 7], [12, 0], [16, 7]];
      for (let p = 0; p < pts.length - 1; p++) line(ctx, x + pts[p][0], y + pts[p][1], x + pts[p + 1][0], y + pts[p + 1][1], col);
      return;
    }
    const high = [4, 2, 1][i];
    let prev = null;
    for (let px = 0; px <= 16; px++) {
      const up = px % 8 < high;
      rect(ctx, x + px, y + (up ? 0 : 7), 1, 1, col);
      if (prev !== null && prev !== up) rect(ctx, x + px, y, 1, 8, col);
      prev = up;
    }
  }

  function button(ctx, th, c, b, on, draw) {
    const st = th.style.buttons;
    let fg;
    if (st === "bevel") {
      bevel(ctx, b.x, b.y, b.w, b.h, on ? c.panelLo : c.panel, c.panelHi, c.panelLo === c.panel ? c.ink : c.panelLo, on);
      if (on) frame(ctx, b.x, b.y, b.w, b.h, c.ink);
      fg = on ? c.panelHi : c.ink;
      if (on) rect(ctx, b.x + 2, b.y + 2, 2, 2, c.accent);
    } else if (st === "flat") {
      rect(ctx, b.x, b.y, b.w, b.h, on ? c.accent : c.panelLo);
      fg = on ? c.panelLo : c.inkDim;
    } else {
      box(ctx, b.x, b.y, b.w, b.h, on ? c.accent : c.panel, on ? (th.style.panel === "outline" ? c.ink : c.accent) : c.line);
      fg = on ? (c.buttonOnInk || c.bg) : c.ink;
    }
    draw(fg);
  }

  function waveButton(ctx, th, c, b, on) {
    button(ctx, th, c, b, on, (fg) => waveIcon(ctx, b.i, b.x + Math.floor((b.w - 17) / 2), b.y + Math.floor((b.h - 8) / 2), fg));
  }
  function octButton(ctx, th, c, b, on) {
    button(ctx, th, c, b, on, (fg) => F.drawCentred(ctx, b.text, b.x + b.w / 2 + 0.5, b.y + Math.floor((b.h - 7) / 2), fg, "regular"));
  }

  function whiteKey(ctx, c, k, down, label) {
    rect(ctx, k.x, k.y, k.w - 1, k.h, down ? c.keyDown : c.keyWhite);
    if (label) F.drawCentred(ctx, label, k.x + k.w / 2, k.y + k.h - 11, c.keyLabel, "regular");
  }
  function blackKey(ctx, th, c, k, down) {
    rect(ctx, k.x, k.y, k.w, k.h, down ? c.keyDown : c.keyBlack);
    if (th.style.keys === "outline") frame(ctx, k.x, k.y, k.w, k.h, c.keyLine);
    else if (!down) rect(ctx, k.x + 2, k.y, 1, k.h - 4, c.keyBlackHi || c.keyBlack);
  }

  function meterBox(ctx, c) {
    const m = L.meter;
    box(ctx, m.x, m.y, m.w, m.h, c.screen, c.line);
    F.drawCentred(ctx, "OUT", m.x + m.w / 2 + 0.5, m.y + 4, c.screenDim, "regular");
  }
  function meterBars(ctx, c, level, x, y) {
    const n = L.meter.segs, lit = Math.round(level * n);
    for (let i = 0; i < n; i++) {
      const col = i >= lit ? c.meterOff : i < 5 ? c.meterLo : i < 7 ? c.meterMid : c.meterHi;
      rect(ctx, x + i * 4, y, 3, 11, col);
    }
  }

  // ---- the background: everything that doesn't move ----
  function background(ctx, th, c, t = 0) {
    const st = th.style;
    rect(ctx, 0, 0, W, H, c.bg);
    // sections
    for (const b of [L.topBox, L.knobBox]) {
      if (st.panel === "bevel") bevel(ctx, b.x, b.y, b.w, b.h, c.panel, c.panelHi, c.panelLo, true);
      else if (st.panel === "outline") { box(ctx, b.x + 2, b.y + 2, b.w, b.h, c.shadow); box(ctx, b.x, b.y, b.w, b.h, c.panel, c.line); }
      else { rect(ctx, b.x, b.y, b.w, b.h, c.panel); frame(ctx, b.x, b.y, b.w, b.h, c.line); }
    }
    if (st.panel === "bevel") { rect(ctx, 0, 0, W, 1, c.panelHi); rect(ctx, 0, 0, 1, H, c.panelHi); rect(ctx, 0, H - 1, W, 1, c.panelLo); rect(ctx, W - 1, 0, 1, H, c.panelLo); }
    header(ctx, th, c, t);
    // labels
    F.draw(ctx, L.waveLabel.text, L.waveLabel.x, L.waveLabel.y, c.ink, st.labelFont);
    F.draw(ctx, L.octLabel.text, L.octLabel.x, L.octLabel.y, c.ink, st.labelFont);
    for (const g of L.groups) {
      const x0 = g.from - 20, x1 = g.to + 20, tw = F.width(g.label, st.labelFont), tx = Math.round((x0 + x1 - tw) / 2), y = L.groupY;
      const lc = st.groupColours ? c[g.id] : c.groupLine, lw = st.groupColours ? 2 : 1;
      rect(ctx, x0, y + 3, tx - 3 - x0, lw, lc); rect(ctx, tx + tw + 3, y + 3, x1 - tx - tw - 3, lw, lc);
      rect(ctx, x0, y + 3, lw, 4, lc); rect(ctx, x1 - lw, y + 3, lw, 4, lc);
      F.draw(ctx, g.label, tx, y, c.groupLabel, st.labelFont);
    }
    for (const k of L.knobs) F.drawCentred(ctx, k.label, k.cx + 0.5, L.labelY, c.ink, st.labelFont);
    // display and preset boxes, empty
    box(ctx, L.display.x, L.display.y, L.display.w, L.display.h, c.screen, c.line);
    meterBox(ctx, c);
    const p = L.preset;
    box(ctx, p.x, p.y, p.w, p.h, c.screen, st.header === "bar" || st.header === "marquee" ? c.screen : c.line);
    F.draw(ctx, "<", p.x + 5, p.y + 4, c.screenInk); F.draw(ctx, ">", p.x + p.w - 10, p.y + 4, c.screenInk);
    // keyboard bed
    rect(ctx, L.keys.x - 1, L.keys.y - 1, L.keys.w + 1, L.keys.h + 2, c.keyLine);
  }

  function header(ctx, th, c, t) {
    const st = th.style, h = L.header;
    if (st.header === "bar" || st.header === "marquee") rect(ctx, h.x, h.y, h.w, h.h, c.header);
    if (st.header === "marquee") {
      const phase = Math.floor(t / 180) % 2;
      for (let x = 0; x < W; x += 2) {
        rect(ctx, x, 0, 1, 1, (x / 2 + phase) % 2 ? c.accent : c.accent3);
        rect(ctx, x, h.h - 1, 1, 1, (x / 2 + phase + 1) % 2 ? c.accent : c.accent3);
      }
      F.draw(ctx, L.title.text, L.title.x + 1, L.title.y + 1, c.accent2, st.titleFont);
    }
    if (st.headerRule) rect(ctx, 0, h.h - 2, W, 2, c.accent);
    F.draw(ctx, L.title.text, L.title.x, L.title.y, st.header === "bar" || st.header === "marquee" ? c.headerInk : c.ink, st.titleFont);
    const tx = L.title.x + F.width(L.title.text, st.titleFont) + 8;
    if (st.header === "stripe") {
      const bands = [c.accent, c.accent2, c.accent4, c.accent3];
      bands.forEach((b, i) => rect(ctx, tx, 5 + i * 3, L.preset.x - 8 - tx, 2, b));
      rect(ctx, 0, h.h - 1, W, 1, c.line);
    }
    if (st.header === "plain") {
      F.draw(ctx, "V1.0", tx, L.title.y + 7, c.inkDim);
      rect(ctx, 0, h.h - 1, W, 1, c.line);
    }
  }

  // ---- the whole plugin ----
  function render(ctx, theme, s) {
    const c = colours(theme), st = theme.style, t = s.t || 0;
    ctx.imageSmoothingEnabled = false;
    background(ctx, theme, c, t);
    const p = L.preset, name = String(s.preset + 1).padStart(2, "0") + " " + Bassline.PRESETS[s.preset].name;
    F.drawCentred(ctx, name, p.x + p.w / 2 + 0.5, p.y + 4, c.screenInk);
    for (const b of L.wave) waveButton(ctx, theme, c, b, s.wave === b.i);
    for (const b of L.oct) octButton(ctx, theme, c, b, s.oct === b.o);
    const d = displayText(s, { hexValues: st.hex }), D = L.display;
    F.draw(ctx, d.name, D.x + 6, D.y + 5, c.screenDim);
    F.draw(ctx, d.value, D.x + 6, D.y + 17, c.screenInk);
    if (st.hex && Math.floor(t / 500) % 2) rect(ctx, D.x + 6 + F.width(d.value) + 2, D.y + 17, 5, 7, c.accent);
    meterBars(ctx, c, s.level, L.meter.x + 3, L.meter.y + 15);
    for (const k of L.knobs) {
      const v = s.params[k.id];
      knob(ctx, theme, c, k, v, { active: s.active === k.id });
      if (st.showValues) F.drawCentred(ctx, fmt(k.id, v), k.cx + 0.5, L.valueY, c.inkDim);
    }
    for (const k of KEYS.filter((k) => !k.black)) whiteKey(ctx, c, k, s.keys.has(k.midi), k.midi % 12 === 0 ? noteName(k.midi + s.oct * 12) : "");
    for (const k of KEYS.filter((k) => k.black)) blackKey(ctx, theme, c, k, s.keys.has(k.midi));
  }

  window.Skin = { render, colours, background, knob, waveButton, octButton, whiteKey, blackKey, meterBars, rect, box, frame };
})();
