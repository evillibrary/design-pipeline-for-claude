// The stage every round's page uses: the four formats, and a page that draws one design at its
// exact size. A round's page lists its directions in window.DIRECTIONS (id -> { name, blurb,
// fixes, draw(fmt, kit) }); open it with ?v=<id>&f=<format> to see one design at full size.
//
// Sizes are in design units: the poster in tenths of a millimetre (A3 with 3 mm bleed all round),
// the social sizes in pixels.
window.FORMATS = {
  poster: { w: 3030, h: 4260, unit: 10, bleed: 30, safe: { top: 80, right: 80, bottom: 80, left: 80 }, label: "A3 poster", note: "297 × 420 mm, plus 3 mm bleed" },
  feed: { w: 1080, h: 1350, unit: 3.2, bleed: 0, safe: { top: 40, right: 68, bottom: 40, left: 68 }, label: "Feed post", note: "1080 × 1350, 4:5" },
  story: { w: 1080, h: 1920, unit: 3.2, bleed: 0, safe: { top: 250, right: 60, bottom: 340, left: 60 }, label: "Story", note: "1080 × 1920, 9:16" },
  square: { w: 1080, h: 1080, unit: 3.2, bleed: 0, safe: { top: 40, right: 40, bottom: 40, left: 40 }, label: "Square", note: "1080 × 1080, exported at 3000" },
};

window.STAGE = (() => {
  const q = new URLSearchParams(location.search);
  const NS = "http://www.w3.org/2000/svg";
  let svg;

  // Text helpers. A text style is an object: { family, size, weight, stretch, spacing, style }.
  const css = (t) => `font-family:'${t.family}';font-weight:${t.weight || 400};font-stretch:${t.stretch || "100%"};font-style:${t.style || "normal"};letter-spacing:${t.spacing || 0}em${t.extra ? ";" + t.extra : ""}`;
  function width(str, t, size = 100) {
    const el = document.createElementNS(NS, "text");
    el.setAttribute("style", css(t) + `;font-size:${size}px`);
    el.textContent = str;
    svg.appendChild(el);
    const w = el.getComputedTextLength();
    el.remove();
    // getComputedTextLength counts the letter-spacing after the last letter too; take it off.
    return w - (t.spacing || 0) * size;
  }
  // The size at which `str` is exactly `w` wide (letters keep their own shapes: no stretching).
  const fit = (str, t, w) => (100 * w) / width(str, t, 100);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // A line of text. anchor: start | middle | end. Extra attributes in `attrs`.
  const text = (str, x, y, t, size, fill, anchor = "start", attrs = "") =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" fill="${fill}" style="${css(t)};font-size:${size.toFixed(1)}px" ${attrs}>${esc(str)}</text>`;
  // Cap height of a style, as a share of its size (measured from the font itself).
  function capOf(t) {
    const c = new OffscreenCanvas(10, 10).getContext("2d");
    c.font = `${t.style || "normal"} ${t.weight || 400} 200px '${t.family}'`;
    return c.measureText("H").actualBoundingBoxAscent / 200;
  }

  async function run() {
    const D = window.DIRECTIONS, ids = Object.keys(D);
    const v = D[q.get("v")] ? q.get("v") : ids[0];
    const f = FORMATS[q.get("f")] ? q.get("f") : "poster";
    const F = { ...FORMATS[f], id: f };
    document.title = `${D[v].name} · ${F.label}`;
    document.body.style.margin = "0";
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", F.w); svg.setAttribute("height", F.h);
    svg.setAttribute("viewBox", `0 0 ${F.w} ${F.h}`);
    svg.style.display = "block";
    document.body.appendChild(svg);
    // Fit to the window unless ?full (the render check uses ?full).
    if (!q.has("full")) {
      const s = Math.min(1, (innerWidth - 0) / F.w, (innerHeight - 0) / F.h);
      svg.style.width = F.w * s + "px"; svg.style.height = F.h * s + "px";
      document.body.style.background = "#555";
    }
    await document.fonts.ready;
    // Make sure every font is really loaded before measuring.
    await Promise.all([...document.fonts].map((ff) => ff.load().catch(() => null)));
    const kit = { F, PRINT, ART, FACTS, fit, width, text, css, capOf, esc, tweak: window.TWEAK || {} };
    const draw = () => { kit.tweak = window.TWEAK || {}; svg.innerHTML = D[v].draw(F, kit); document.body.dataset.drawn = (+document.body.dataset.drawn || 0) + 1; };
    draw();
    document.body.dataset.ready = "1";
    // The tweaks page sends new values; redraw with the newest, skipping any that arrive mid-draw.
    let pending = null, busy = false;
    addEventListener("message", (e) => {
      if (!e.data || !e.data.tweak) return;
      pending = e.data.tweak;
      if (busy) return;
      busy = true;
      const next = () => { if (!pending) { busy = false; return; } window.TWEAK = pending; pending = null; draw(); setTimeout(next, 0); };
      requestAnimationFrame(next);
    });
    parent !== window && parent.postMessage({ stageReady: F.id }, "*");
  }
  addEventListener("DOMContentLoaded", run);
  return { run };
})();
