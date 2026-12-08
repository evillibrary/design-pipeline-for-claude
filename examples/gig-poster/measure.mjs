// Measures one rendered design: every piece of text, its size, its contrast against what is
// actually behind it (sampled from a render with the text hidden), words, fonts, colours, and
// whether the text stays inside the format's safe area. Used by shoot.mjs and shoot-before.mjs.
//
// measure(page, { width, height, safe, unitPerMm, root })
//   page: a playwright page showing the design at 1 CSS px = 1 design unit, top-left at 0,0
//   safe: { top, right, bottom, left } in design units: text must stay inside
//   unitPerMm: for the poster, design units per printed mm (sizes are then also given in mm)

const FACT_WORDS = {
  band: { test: (s) => /paraffin/i.test(s) && /moths/i.test(s) }, // may be set on two lines
  date: /13\s*march|13\s*mar\b|13\.03|13\/03/i,
  day: /sat(urday)?\b/i,
  venue: /old\s*salt\s*store/i,
  town: /wrenmouth/i,
  doors: /19[:.h]30|7[:.]30\s*pm/i,
  tickets: /R\s?120/i,
};

export async function measure(page, { width, height, safe = { top: 0, right: 0, bottom: 0, left: 0 }, unitPerMm = null, root = "svg" } = {}) {
  // 1. The text, as the browser lays it out.
  const texts = await page.evaluate((root) => {
    const out = [];
    const els = [...document.querySelectorAll(`${root} text, ${root} .t`)].filter((t) => !t.closest("text text"));
    for (const t of els) {
      if (t.closest("defs, symbol, [data-measure=skip]")) continue;
      const cs = getComputedStyle(t);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      const str = t.textContent.replace(/\s+/g, " ").trim();
      if (!str) continue;
      // Effective opacity through ancestors.
      let op = 1;
      for (let n = t; n && n.nodeType === 1; n = n.parentNode) {
        const s = getComputedStyle(n);
        op *= +s.opacity;
        if (n.getAttribute && n.getAttribute("fill-opacity") && n === t) op *= +n.getAttribute("fill-opacity");
      }
      const r = t.getBoundingClientRect();
      // Font size in screen px, taking transforms into account: ratio of the box height to the
      // element's own (untransformed) bbox height.
      let size = parseFloat(cs.fontSize);
      if (t.getBBox) {
        const b = t.getBBox();
        const m = t.getScreenCTM();
        if (m) size = size * Math.hypot(m.a, m.b);
      }
      // Cap height in screen px, measured from the glyphs: draw "H" in the same font.
      const c = new OffscreenCanvas(10, 10).getContext("2d");
      c.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
      const mH = c.measureText("H");
      const capRatio = (mH.actualBoundingBoxAscent || 70) / 100;
      // The letters' own outline, not the font's taller box: how far the actual glyphs of this
      // string reach above and below compared with the font's line box.
      c.fontStretch = { "62.5%": "extra-condensed", "75%": "condensed", "87.5%": "semi-condensed" }[cs.fontStretch] || "normal";
      const mS = c.measureText(str), k = size / 100;
      const gTop = r.y + Math.max(0, (mS.fontBoundingBoxAscent - mS.actualBoundingBoxAscent) * k);
      const gBot = r.y + r.height - Math.max(0, (mS.fontBoundingBoxDescent - mS.actualBoundingBoxDescent) * k);
      out.push({
        text: str, x: r.x, y: gTop, w: r.width, h: Math.max(1, gBot - gTop), size, cap: size * capRatio,
        fill: cs.fill && cs.fill !== "none" ? cs.fill : cs.color, opacity: op,
        font: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
        // What the browser really used: the first family in the list that is available.
        used: (() => {
          // The first family in the list that this computer really has: a family is there if
          // text set in it measures differently from both fallbacks.
          const w = (f) => { c.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${f}`; return c.measureText("Paraffin Moths 1930").width; };
          for (const f of cs.fontFamily.split(",")) {
            const n = f.trim().replace(/["']/g, "");
            if (["serif", "sans-serif", "monospace"].includes(n)) return n;
            if (w(`"${n}", monospace`) !== w("monospace") || w(`"${n}", serif`) !== w("serif")) return n;
          }
          return "?";
        })(),
      });
    }
    return out;
  }, root);

  // 2. What is behind the text: render with all text hidden and sample each box.
  const hide = (on) => page.evaluate(({ root, on }) => {
    for (const t of document.querySelectorAll(`${root} text, ${root} .t`)) {
      if (on) { t.dataset.vis = t.style.visibility; t.style.visibility = "hidden"; } else t.style.visibility = t.dataset.vis || "";
    }
  }, { root, on });
  const withText = await page.screenshot({ clip: { x: 0, y: 0, width, height } });
  await hide(true);
  const shot = await page.screenshot({ clip: { x: 0, y: 0, width, height } });
  await hide(false);
  // For each box: pixel pairs (with the text, without it). The text's own colour is read from
  // the printed pixels (grain, ink texture and all), not from the colour the code asked for.
  const samples = await page.evaluate(async ({ a64, b64, boxes, width }) => {
    const load = async (s) => { const img = await createImageBitmap(await (await fetch("data:image/png;base64," + s)).blob()); const cv = new OffscreenCanvas(img.width, img.height); const cx = cv.getContext("2d"); cx.drawImage(img, 0, 0); return { cx, w: img.width, h: img.height }; };
    const A = await load(a64), B = await load(b64);
    const k = B.w / width;
    return boxes.map((b) => {
      const x0 = Math.max(0, Math.floor(b.x * k)), y0 = Math.max(0, Math.floor(b.y * k));
      const x1 = Math.min(B.w, Math.ceil((b.x + b.w) * k)), y1 = Math.min(B.h, Math.ceil((b.y + b.h) * k));
      if (x1 <= x0 || y1 <= y0) return null;
      const da = A.cx.getImageData(x0, y0, x1 - x0, y1 - y0).data, db = B.cx.getImageData(x0, y0, x1 - x0, y1 - y0).data, px = [];
      const step = Math.max(1, Math.floor(Math.sqrt((x1 - x0) * (y1 - y0) / 6000)));
      for (let y = 0; y < y1 - y0; y += step) for (let x = 0; x < x1 - x0; x += step) { const i = ((y * (x1 - x0)) + x) * 4; px.push([[da[i], da[i + 1], da[i + 2]], [db[i], db[i + 1], db[i + 2]]]); }
      return px;
    });
  }, { a64: withText.toString("base64"), b64: shot.toString("base64"), boxes: texts, width });

  const rel = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [h, l] = [Math.max(a, b), Math.min(a, b)]; return (h + 0.05) / (l + 0.05); };
  const parse = (c) => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);

  const items = texts.map((t, i) => {
    const px = samples[i] || [[[0, 0, 0], [0, 0, 0]]];
    // Text pixels: where adding the text changed the pixel most. Their median is the ink as printed.
    const diffs = px.map(([a, b]) => Math.abs(rel(a) - rel(b)));
    const maxd = Math.max(...diffs);
    const inked = px.filter((_, j) => diffs[j] >= maxd * 0.6).map(([a]) => rel(a)).sort((x, y) => x - y);
    const fgL = inked.length ? inked[Math.floor(inked.length / 2)] : rel(parse(t.fill));
    // What's behind: the average light coming off the paper and ink behind the letters (the eye
    // averages grain and halftone dots at reading distance), and contrast against it.
    const bgs = px.map(([, bg]) => rel(bg));
    const bgL = bgs.reduce((a, b) => a + b, 0) / bgs.length;
    const contrast = ratio(fgL, bgL);
    const dbg = { fgL: +fgL.toFixed(3), bgL: +bgL.toFixed(3), inked: inked.length, n: px.length };
    const over = Math.max(safe.left - t.x, safe.top - t.y, t.x + t.w - (width - safe.right), t.y + t.h - (height - safe.bottom));
    const inside = over <= 1;
    return { ...t, contrast: +contrast.toFixed(2), inside, over: Math.round(over), dbg };
  });

  const all = items.map((t) => t.text).join(" ");
  const words = all.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const facts = Object.fromEntries(Object.entries(FACT_WORDS).map(([k, re]) => [k, re.test(all)]));
  const smallest = items.reduce((a, t) => (t.size < a.size ? t : a), items[0] || { size: 0 });
  const weakest = items.reduce((a, t) => (t.contrast < a.contrast ? t : a), items[0] || { contrast: 0 });
  const fontsUsed = [...new Set(items.map((t) => t.used))];
  const r1 = (n) => Math.round(n * 10) / 10;
  return {
    words,
    facts: Object.values(facts).filter(Boolean).length + "/" + Object.keys(facts).length,
    missing: Object.entries(facts).filter(([, v]) => !v).map(([k]) => k),
    smallest: { text: smallest.text, px: r1(smallest.size), mm: unitPerMm ? r1(smallest.size / unitPerMm) : undefined, pt: unitPerMm ? r1(smallest.size / unitPerMm / 0.3528) : undefined },
    weakest: { text: weakest.text, contrast: weakest.contrast },
    outsideSafe: items.filter((t) => !t.inside).map((t) => `${t.text} (${t.over} over)`),
    fonts: fontsUsed,
    items: items.map((t) => ({ text: t.text, size: r1(t.size), cap: r1(t.cap), capMm: unitPerMm ? r1(t.cap / unitPerMm) : undefined, contrast: t.contrast, inside: t.inside, over: t.over, font: t.used })),
  };
}

// Colours in a PNG region, counted after rounding each channel to 16 levels (so grain and
// anti-aliasing don't count as new colours); colours under 0.2% of the area are ignored.
export async function colours(page, png, minShare = 0.002) {
  return page.evaluate(async ({ b64, minShare }) => {
    const img = await createImageBitmap(await (await fetch("data:image/png;base64," + b64)).blob());
    const s = Math.min(1, 600 / img.width);
    const cv = new OffscreenCanvas(Math.round(img.width * s), Math.round(img.height * s));
    const cx = cv.getContext("2d"); cx.drawImage(img, 0, 0, cv.width, cv.height);
    const d = cx.getImageData(0, 0, cv.width, cv.height).data, n = {};
    for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 4) + "," + (d[i + 1] >> 4) + "," + (d[i + 2] >> 4); n[k] = (n[k] || 0) + 1; }
    const total = d.length / 4;
    return Object.values(n).filter((c) => c / total >= minShare).length;
  }, { b64: png.toString("base64"), minShare });
}
