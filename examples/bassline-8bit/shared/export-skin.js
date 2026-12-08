// Draws each piece of the current theme on its own, for the skin pack (export.mjs runs this
// through plugin.html?theme=<id>&export). Returns every file as base64 PNG or text.
(function () {
  const { W, H, LAYOUT: L, KEYS } = Bassline;
  const SCALES = [1, 2, 3, 4];
  const KNOB_FRAMES = 64, KNOB_BOX = 40;

  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; return [c, x]; };
  const up = (src, n) => { const [c, x] = canvas(src.width * n, src.height * n); x.drawImage(src, 0, 0, c.width, c.height); return c; };
  const png = (c) => c.toDataURL("image/png").split(",")[1];

  // A vertical strip of frames, each w x h, drawn by draw(ctx, i) with the frame's top-left at 0,0.
  function strip(w, h, frames, draw) {
    const [c, x] = canvas(w, h * frames);
    for (let i = 0; i < frames; i++) { x.save(); x.translate(0, i * h); draw(x, i); x.restore(); }
    return c;
  }

  window.exportSkin = function () {
    const theme = window.theme, c = Skin.colours(theme), st = theme.style;
    const pieces = {}, skin = { art: { width: W, height: H }, scales: { "1x": "art pixels", "2x": "100%", "3x": "150%", "4x": "200%" }, pieces: {} };

    // background: panel, header, labels, empty display and preset boxes, keyboard bed
    { const [bg, x] = canvas(W, H); Skin.background(x, theme, c, 0); pieces["background"] = bg;
      skin.pieces.background = { file: "background.png", x: 0, y: 0, w: W, h: H }; }

    // knobs: one strip per look (a strip per group when the groups have their own colours)
    const looks = st.groupColours ? [...new Set(L.knobs.map((k) => k.group))] : ["all"];
    for (const g of looks) {
      const name = g === "all" ? "knob" : "knob-" + g, sample = L.knobs.find((k) => g === "all" || k.group === g);
      pieces[name] = strip(KNOB_BOX, KNOB_BOX, KNOB_FRAMES, (x, i) =>
        Skin.knob(x, theme, c, { ...sample, cx: KNOB_BOX / 2, cy: KNOB_BOX / 2 }, i / (KNOB_FRAMES - 1)));
    }
    skin.pieces.knobs = L.knobs.map((k) => ({
      id: k.id, label: k.label, file: (st.groupColours ? "knob-" + k.group : "knob") + ".png",
      x: k.cx - KNOB_BOX / 2, y: k.cy - KNOB_BOX / 2, w: KNOB_BOX, h: KNOB_BOX, frames: KNOB_FRAMES,
      frameFor: "round(value * " + (KNOB_FRAMES - 1) + "), value 0..1, frames stacked top to bottom",
    }));

    // buttons: two frames each, off then on
    for (const b of L.wave) pieces["wave-" + b.i] = strip(b.w, b.h, 2, (x, i) => Skin.waveButton(x, theme, c, { ...b, x: 0, y: 0 }, i === 1));
    skin.pieces.waveButtons = L.wave.map((b) => ({ file: `wave-${b.i}.png`, wave: Bassline.WAVES[b.i], x: b.x, y: b.y, w: b.w, h: b.h, frames: 2, frameFor: "0 off, 1 on" }));
    for (const b of L.oct) { const n = "oct-" + (b.o < 0 ? "minus1" : b.o > 0 ? "plus1" : "0"); pieces[n] = strip(b.w, b.h, 2, (x, i) => Skin.octButton(x, theme, c, { ...b, x: 0, y: 0 }, i === 1)); }
    skin.pieces.octaveButtons = L.oct.map((b) => ({ file: `oct-${b.o < 0 ? "minus1" : b.o > 0 ? "plus1" : "0"}.png`, octave: b.o, x: b.x, y: b.y, w: b.w, h: b.h, frames: 2, frameFor: "0 off, 1 on" }));

    // keys: up and down, without note names (draw those with the font, as the stand-in does)
    const wk = KEYS.find((k) => !k.black), bk = KEYS.find((k) => k.black);
    pieces["key-white"] = strip(wk.w, wk.h, 2, (x, i) => Skin.whiteKey(x, c, { ...wk, x: 0, y: 0 }, i === 1, ""));
    pieces["key-black"] = strip(bk.w, bk.h, 2, (x, i) => Skin.blackKey(x, theme, c, { ...bk, x: 0, y: 0 }, i === 1));
    skin.pieces.keys = KEYS.map((k) => ({ midi: k.midi, file: k.black ? "key-black.png" : "key-white.png", x: k.x, y: k.y, w: k.w, h: k.h, frames: 2, frameFor: "0 up, 1 down" }));

    // meter: 9 frames, 0 to 8 segments lit
    const segs = L.meter.segs, mw = segs * 4 - 1;
    pieces["meter"] = strip(mw, 11, segs + 1, (x, i) => Skin.meterBars(x, c, i / segs, 0, 0));
    skin.pieces.meter = { file: "meter.png", x: L.meter.x + 3, y: L.meter.y + 15, w: mw, h: 11, frames: segs + 1, frameFor: "round(level * " + segs + "), level 0..1" };

    // text the plugin writes itself, with the font sheet
    skin.text = {
      font: "font.png (white, so it can be tinted), map in font.json; 5 x 7 letters, 6 apart",
      display: { name: { x: L.display.x + 6, y: L.display.y + 5, colour: c.screenDim }, value: { x: L.display.x + 6, y: L.display.y + 17, colour: c.screenInk } },
      preset: { centreX: L.preset.x + L.preset.w / 2, y: L.preset.y + 4, colour: c.screenInk },
      keyNames: { colour: c.keyLabel, y: "key top + key height - 11, centred on the key" },
      valueUnderKnob: st.showValues ? { y: L.valueY, colour: c.inkDim, centredOn: "knob centre" } : null,
    };

    // font sheet: 16 letters a row, 6 x 8 cells, white
    const chars = PixelFont.chars, cols = 16, rows = Math.ceil(chars.length / cols);
    const [fc, fx] = canvas(cols * 6, rows * 8);
    const fontMap = { cell: { w: 6, h: 8 }, glyph: { w: 5, h: 7 }, chars: {} };
    [...chars].forEach((ch, i) => {
      const gx = (i % cols) * 6, gy = Math.floor(i / cols) * 8;
      PixelFont.draw(fx, ch, gx, gy, "#ffffff");
      fontMap.chars[ch] = { x: gx, y: gy };
    });
    pieces["font"] = fc;

    // files
    const files = [];
    for (const n of SCALES) for (const [name, cv] of Object.entries(pieces)) files.push({ path: `${n}x/${name}.png`, base64: png(n === 1 ? cv : up(cv, n)) });
    files.push({ path: "font.json", text: JSON.stringify(fontMap, null, 2) });
    files.push({ path: "skin.json", text: JSON.stringify(skin, null, 2) });
    const used = Object.entries(theme.palette);
    files.push({ path: "palette.json", text: JSON.stringify({ palette: theme.palette, parts: Object.fromEntries(Object.keys(c).sort().map((k) => [k, c[k]])) }, null, 2) });
    files.push({ path: "palette.css", text: ":root {\n" + used.map(([k, v]) => `  --${k}: ${v};`).join("\n") + "\n}\n" });
    files.push({ path: "palette.gpl", text: `GIMP Palette\nName: ${theme.name}\nColumns: ${used.length}\n#\n` + used.map(([k, v]) => { const n = parseInt(v.slice(1), 16); return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}\t${k}`; }).join("\n") + "\n" });
    return { name: theme.name, files };
  };
})();
