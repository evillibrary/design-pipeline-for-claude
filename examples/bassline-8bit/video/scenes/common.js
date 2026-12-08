// Helpers shared by the Bassline video's scenes. Loaded after the example's own shared scripts
// (font.js, synth.js, plugin.js, themes.js, skin.js) and the video's music.js, so every plugin on
// screen is drawn live by the same code as the example's pages.
(function () {
  // The plugin's own scripts are only needed by scenes that draw a plugin.
  const B = () => window.Bassline;

  // A plugin state: preset 1, with anything overridden.
  function state(o = {}) {
    const p = B().PRESETS[0], params = {};
    for (const k of B().KNOBS) params[k.id] = p[k.id];
    return { preset: 0, params, wave: p.wave, oct: p.oct, active: null, hover: null, shown: null, shownAt: 0, keys: new Set(), level: 0, t: 0, ...o, params: { ...params, ...(o.params || {}) } };
  }
  // The demo state the example's renders use: cutoff being turned, G2 down, the meter lit.
  const demo = () => state({ active: "cutoff", shown: "cutoff", shownAt: Infinity, keys: new Set([43]), level: 0.62 });

  // The state at a moment of the whole video: the keys play the music's bass line, the meter
  // follows it, and the cutoff knob sweeps slowly, its value in the display.
  function playing(globalSeconds, { sweep = true } = {}) {
    const { keys, level } = MUSIC.keysAt(globalSeconds);
    const s = state({ keys, level, t: globalSeconds * 1000 });
    if (sweep) {
      s.params.cutoff = 0.45 + 0.22 * Math.sin(globalSeconds * 1.3);
      s.active = "cutoff"; s.shown = "cutoff"; s.shownAt = Infinity;
    }
    return s;
  }

  // Pixel art at a size that isn't a whole multiple (880 wide is 2.2 screen pixels per art
  // pixel): each screen pixel takes the average of the art it covers, so every art pixel is the
  // same size and edges stay sharp, where plain nearest-pixel scaling would make some pixels 2
  // wide and some 3. Scanlines and the LCD grid are drawn in the same way.
  function upscaler(width) {
    const { W, H } = B(), sc = width / W, ow = Math.round(W * sc), oh = Math.round(H * sc);
    const axis = (n, outN) => {
      const w = [];
      for (let o = 0; o < outN; o++) {
        const a = o / sc, b = (o + 1) / sc, i0 = Math.floor(a), i1 = Math.min(n - 1, Math.floor(b - 1e-9));
        if (i0 === i1 || i1 >= n) w.push([i0, 1, i0, 0]);
        else { const f = (i1 - a) * sc; w.push([i0, f, i1, 1 - f]); }
      }
      return w;
    };
    // How much of each screen row (or column) a 1-pixel line at the bottom of every art row covers.
    const lines = (n, outN) => {
      const c = new Float32Array(outN);
      for (let r = 0; r < n; r++) {
        const a = r * sc + sc - 1, b = a + 1;
        for (let j = Math.floor(a); j < Math.ceil(b) && j < outN; j++) c[j] += Math.max(0, Math.min(b, j + 1) - Math.max(a, j));
      }
      return c;
    };
    const wx = axis(W, ow), wy = axis(H, oh), lx = lines(W, ow), ly = lines(H, oh);
    const out = document.createElement("canvas");
    out.width = ow; out.height = oh;
    const octx = out.getContext("2d"), img = octx.createImageData(ow, oh), d = img.data;
    return {
      canvas: out, sc,
      blit(src, { scanlines = 0, grid = 0 } = {}) {
        const s = src.getContext("2d").getImageData(0, 0, W, H).data;
        let k = 0;
        for (let y = 0; y < oh; y++) {
          const [y0, fy0, y1, fy1] = wy[y], r0 = y0 * W * 4, r1 = y1 * W * 4;
          const dark = 1 - scanlines * ly[y], gy = grid * ly[y];
          for (let x = 0; x < ow; x++, k += 4) {
            const [x0, fx0, x1, fx1] = wx[x], a = r0 + x0 * 4, b = r0 + x1 * 4, c = r1 + x0 * 4, e = r1 + x1 * 4;
            const w00 = fy0 * fx0, w01 = fy0 * fx1, w10 = fy1 * fx0, w11 = fy1 * fx1;
            const g = Math.min(1, gy + grid * lx[x]);
            for (let ch = 0; ch < 3; ch++) {
              let v = s[a + ch] * w00 + s[b + ch] * w01 + s[c + ch] * w10 + s[e + ch] * w11;
              v *= dark;
              d[k + ch] = v + (255 - v) * g;
            }
            d[k + 3] = 255;
          }
        }
        octx.putImageData(img, 0, 0);
      },
    };
  }

  // A live plugin: a 400 x 225 canvas, shown at a whole-number scale (2 = the plugin at 100%),
  // or at any width (880 fills the safe area) through the upscaler. Screen effects (scanlines,
  // LCD grid) are drawn over it as plugin.html does.
  function plugin(parent, { scale = 2, width = 0, theme = "final" } = {}) {
    const wrap = document.createElement("div");
    wrap.className = "plugin abs";
    const { W, H } = B(), canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H; canvas.className = "pixel";
    const up = width ? upscaler(width) : null;
    const overlay = document.createElement("div");
    overlay.className = "fx";
    if (up) wrap.append(up.canvas); else wrap.append(canvas, overlay);
    parent.append(wrap);
    const ctx = canvas.getContext("2d");
    const size = (sc) => { canvas.style.width = W * sc + "px"; canvas.style.height = H * sc + "px"; };
    if (!up) size(scale);
    const p = {
      el: wrap, canvas, scale: up ? up.sc : scale,
      theme: typeof theme === "string" ? JSON.parse(JSON.stringify(THEMES[theme])) : theme,
      draw(s) {
        Skin.render(ctx, p.theme, s);
        const st = p.theme.style, sc = p.scale;
        if (up) { up.blit(canvas, { scanlines: st.scanlines || 0, grid: st.grid || 0 }); return; }
        const layers = [];
        if (st.scanlines > 0) layers.push(`repeating-linear-gradient(to bottom, transparent 0 ${sc - 1}px, rgb(0 0 0 / ${st.scanlines}) ${sc - 1}px ${sc}px)`);
        if (st.grid > 0) {
          layers.push(`repeating-linear-gradient(to bottom, transparent 0 ${sc - 1}px, rgb(255 255 255 / ${st.grid}) ${sc - 1}px ${sc}px)`);
          layers.push(`repeating-linear-gradient(to right, transparent 0 ${sc - 1}px, rgb(255 255 255 / ${st.grid}) ${sc - 1}px ${sc}px)`);
        }
        overlay.style.background = layers.join(", ") || "none";
      },
      setScale(sc) { p.scale = sc; size(sc); },
      at(x, y) { wrap.style.left = x + "px"; wrap.style.top = y + "px"; return p; },
    };
    return p;
  }

  // A screenshot of the plugin at 100% (2 screen pixels per art pixel), redrawn at any width
  // through the upscaler. The build waits for it to load.
  function picture(parent, src, { width = 880 } = {}) {
    const { W, H } = B(), up = upscaler(width), art = document.createElement("canvas");
    art.width = W; art.height = H;
    up.canvas.className = "abs frame";
    parent.append(up.canvas);
    const pic = {
      el: up.canvas,
      at(x, y) { up.canvas.style.left = x + "px"; up.canvas.style.top = y + "px"; return pic; },
      // Stage position of an art pixel.
      x: (ax) => parseFloat(up.canvas.style.left) + ax * up.sc,
      y: (ay) => parseFloat(up.canvas.style.top) + ay * up.sc,
      sc: up.sc,
    };
    Scene.wait(new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => {
        const c = art.getContext("2d");
        c.imageSmoothingEnabled = false;
        c.drawImage(im, 0, 0, W, H);
        up.blit(art);
        resolve();
      };
      im.onerror = () => reject(new Error("Can't load " + src));
      im.src = src;
    }));
    return pic;
  }

  // Text in the example's own 5 x 7 pixel font, as a canvas scaled up by `scale`.
  function pixelText(text, { scale = 6, colour = "#f4f1ea", style = "regular" } = {}) {
    const F = PixelFont, w = F.width(text, style), h = F.height(style);
    const c = document.createElement("canvas");
    c.width = w; c.height = h; c.className = "pixel";
    c.style.width = w * scale + "px"; c.style.height = h * scale + "px";
    F.draw(c.getContext("2d"), text, 0, 0, colour, style);
    return c;
  }

  // A hand-drawn ring round a box (a rounded rectangle that wobbles a little and overshoots its
  // start), drawn on over time. Coordinates are on the stage; the line sits just outside the box.
  function ring(parent, { x, y, w, h, colour = "var(--mark)", width = 7, seed = 1, radius = 26 }) {
    const ns = "http://www.w3.org/2000/svg", pad = 30;
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "abs ring");
    svg.setAttribute("width", w + pad * 2); svg.setAttribute("height", h + pad * 2);
    svg.style.left = x - pad + "px"; svg.style.top = y - pad + "px"; svg.style.overflow = "visible";
    let r = seed * 9301 + 49297;
    const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280 - 0.5; };
    const rad = Math.min(radius, h / 2, w / 2), straightW = w - 2 * rad, straightH = h - 2 * rad;
    const perim = 2 * (straightW + straightH) + 2 * Math.PI * rad;
    // A point d along the rounded rectangle's edge, clockwise from the middle of the top.
    const at = (d) => {
      d = ((d % perim) + perim) % perim;
      const segs = [[straightW / 2, "t1"], [Math.PI * rad / 2, "c1"], [straightH, "r"], [Math.PI * rad / 2, "c2"], [straightW, "b"], [Math.PI * rad / 2, "c3"], [straightH, "l"], [Math.PI * rad / 2, "c4"], [straightW / 2, "t2"]];
      for (const [len, k] of segs) {
        if (d > len) { d -= len; continue; }
        const L = pad, T = pad, R = pad + w, B = pad + h, a = d / rad;
        switch (k) {
          case "t1": return [L + rad + straightW / 2 + d, T];
          case "c1": return [R - rad + Math.sin(a) * rad, T + rad - Math.cos(a) * rad];
          case "r": return [R, T + rad + d];
          case "c2": return [R - rad + Math.cos(a) * rad, B - rad + Math.sin(a) * rad];
          case "b": return [R - rad - d, B];
          case "c3": return [L + rad - Math.sin(a) * rad, B - rad + Math.cos(a) * rad];
          case "l": return [L, B - rad - d];
          case "c4": return [L + rad - Math.cos(a) * rad, T + rad - Math.sin(a) * rad];
          default: return [L + rad + d, T];
        }
      }
      return [pad + w / 2, pad];
    };
    const steps = 90, start = perim * 0.62, over = 1.1, pts = [];
    for (let i = 0; i <= steps; i++) {
      const [px, py] = at(start + (i / steps) * perim * over), drift = (i / steps) * 7;
      pts.push([px + rnd() * 3 + drift * 0.4, py + rnd() * 3 - drift]);
    }
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L"));
    path.setAttribute("fill", "none"); path.setAttribute("stroke", colour); path.setAttribute("stroke-width", width);
    path.setAttribute("stroke-linecap", "round"); path.setAttribute("stroke-linejoin", "round");
    svg.append(path);
    parent.append(svg);
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    return {
      svg,
      // Drawn on between t0 and t0 + dur.
      draw(t, t0, dur = 0.45) {
        const p = Scene.range(t, t0, t0 + dur, Scene.ease.inOut);
        path.style.strokeDashoffset = len * (1 - p);
        svg.style.visibility = p > 0 ? "visible" : "hidden";
      },
      opacity(o) { svg.style.opacity = o; },
    };
  }

  // The method's stages, as the progress bar names them (the skill's steps 1, 2, 5, 6, 8 and 11).
  const STAGES = ["Understand", "References", "Round 1", "Round 2", "Tweaks", "Final check"];
  const bar = (parent) => Chat.stages(parent, STAGES, { top: 176 });

  // Crossfade from the chat to the design at `at`: [chat opacity, design progress].
  const swap = (t, at, len = 0.3) => [1 - Scene.range(t, at, at + len * 0.8, Scene.ease.linear), Scene.range(t, at + len * 0.4, at + len + 0.1)];

  window.BL = { STAGES, bar, swap, state, demo, playing, upscaler, plugin, picture, pixelText, ring };
})();
