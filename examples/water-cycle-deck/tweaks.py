"""Writes tweaks.html: the tweaks page for the picked look (Side panel). Three of its slides are
redrawn in the browser from the same measurements, words and values the PowerPoint builder uses,
with every size and colour on a live control (the kit in ../../kit). Run from this folder:

    python tweaks.py

It opens at the final's values (Claude's tuning after Stephen's review, tweaks/values.css) and draws
the final's slides: the landscape (recorded from deck/scene.py), the stage tracker, the buckets, the
narrow panel on text slides. Values tuned there come back through "Copy values" and are baked into
deck/looks.py (look "final").
"""
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "deck"))
import build  # noqa: E402
import content  # noqa: E402
import scene  # noqa: E402
from looks import LOOKS  # noqa: E402

L = LOOKS["final"]
TW = L["text_panel_w"]   # the panel on text slides (not a control here; see deck/looks.py)


# ---------------------------------------------------------------- the drawing, recorded
# The landscape is recorded from deck/scene.py itself, so the page draws exactly what the deck
# draws. It's drawn with a look whose tweakable colours are tokens ("@sea") and whose line and
# arrow widths are 1 and 100, so the page can swap in the controls' values.
TOKENS = {"panel": "@panel", "arrow": "@panel", "rain": "@panel", "accent": "@panel", "ink": "@ink",
          "land": "@land", "sea": "@sea", "highlight": "@highlight", "bg": "@paper",
          "badge_fill": "@ink", "badge_ink": "@paper", "line_pt": 1, "arrow_pt": 100}


def svg_d(cmds):
    out = []
    for c in cmds:
        if c[0] == "Z":
            out.append("Z")
        else:
            out.append(c[0] + " ".join(f"{v:.1f}".rstrip("0").rstrip(".") for v in c[1:]))
    return "".join(out)


def record(fn):
    """Run fn with scene.path_shape and scene.badge recording what they'd draw (grid units)."""
    shapes, badges = [], []
    real_ps, real_badge = scene.path_shape, scene.badge

    def ps(slide, X, paths, fill=None, line=None, line_pt=1.0, alpha=None, line_alpha=None, name=None,
           cap="rnd", head=None, tail=None, dash=None):
        if paths and isinstance(paths[0], tuple) and isinstance(paths[0][0], str):
            paths = [paths]
        subs = []
        for p in paths:
            cmds, opts = (p if isinstance(p, tuple) and len(p) == 2 and isinstance(p[1], dict) else (p, {}))
            subs.append([svg_d(cmds), opts.get("fill", True), opts.get("stroke", True)])
        width = None
        if line is not None:
            width = ["arrow", line_pt / 100] if line_pt >= 50 else ["line", line_pt]
        shapes.append(dict(name=name, paths=subs, fill=fill, line=line, width=width, alpha=alpha,
                           la=line_alpha, cap={"rnd": "round", "sq": "square"}.get(cap, "butt"),
                           tail=bool(tail)))

    def bd(slide, Lk, cx, cy, n, quiet=False, hi=False, d=None, name=None):
        badges.append([cx / 1000, cy / 1000, n, bool(quiet), bool(hi)])

    scene.path_shape, scene.badge = ps, bd
    try:
        fn()
    finally:
        scene.path_shape, scene.badge = real_ps, real_badge
    return shapes, badges


LT = dict(L, **TOKENS)
STAGE = content.stage(2)
SCENE, BADGES = record(lambda: scene.landscape(None, LT, 0, 0, scene.GW * 1000, mode="numbers",
                                                stage=STAGE["stage"], frame=False))
MOTIF, _ = record(lambda: scene.motif(None, 0, 0, scene.GW))

GEO = {"scene": SCENE, "badges": BADGES, "motif": MOTIF, "gw": scene.GW, "gh": scene.GH,
       "horizon": scene.HORIZON}
# The words as the deck sets them (a lone last word joined to the one before; text-slide titles
# left free to wrap in the narrow panel).
quiz = build.no_widows(content.QUIZ)
quiz["title"] = content.QUIZ["title"]
TEXT = {
    "stage": build.no_widows(STAGE),
    "water": build.no_widows(content.WATER),
    "quiz": quiz,
}
TEXT["water"]["parts"] = [
    [n, kind, build.no_widow(w.split(" ", 2)[2] if w.split(" ")[1] in ("are", "is") else w)]
    for n, kind, w in content.WATER["parts"]]

# The final's values, exactly as built (and as recorded in tweaks/values.css).
DEFAULTS = {
    "panel": L["panel"], "paper": L["bg"], "highlight": L["highlight"], "ink": L["ink"],
    "sea": L["sea"], "land": L["land"],
    "panel_w": L.get("panel_w", 5.7), "panel_inset": L.get("panel_inset", 0.55), "body_top": L["body_top"],
    "drawing_margin": L["drawing_margin"],
    "title_pt": L["title_pt"], "body_pt": L["body_pt"], "label_pt": L["label_pt"], "body_line": L["body_line"],
    "arrow_pt": L["arrow_pt"], "line_pt": L["line_pt"],
}
FIXED = {k: L[k] for k in ("sky", "ground", "sun", "cloud2", "muted", "muted_ink", "on_accent",
                           "on_panel", "on_panel_soft")}
FIXED["water_sea"], FIXED["water_ice"] = L["water"][0], L["water"][1]

PAGE = r"""<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 7 7'%3E%3Crect width='7' height='7' fill='%23111113'/%3E%3Cpath d='M1 1h3v1h1v3H4v1H1z' fill='%23f4b829'/%3E%3Cpath d='M2 2h2v3H2z' fill='%23111113'/%3E%3C/svg%3E">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tweaks: water cycle deck, the final</title>
<link rel="stylesheet" href="../../kit/tweaks.css">
<style>
  @font-face { font-family: "Lato"; src: url("fonts/lato/Lato-Regular.ttf"); font-weight: 400; }
  @font-face { font-family: "Lato"; src: url("fonts/lato/Lato-Bold.ttf"); font-weight: 700; }
  @font-face { font-family: "IBM Plex Serif"; src: url("fonts/ibm-plex-serif/IBMPlexSerif-Bold.ttf"); font-weight: 700; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 15px/1.45 system-ui, sans-serif; color: #222; background: #e8e6e1; }
  header { padding: 16px 24px 4px; max-width: 980px; }
  header h1 { font-size: 20px; margin: 0 0 6px; }
  header p { margin: 0 0 8px; }
  .deck { padding: 8px 24px 40px; display: grid; gap: 18px; }
  .frame { zoom: var(--z, 0.62); width: 13.333in; height: 7.5in; box-shadow: 0 1px 4px rgb(0 0 0 / .15); }
  .slide { position: relative; width: 13.333in; height: 7.5in; overflow: hidden; font-family: "Lato"; }
  .slide > * { position: absolute; margin: 0; }
  .ph { padding: 0.05in 0.1in; }
  .t { font-family: "IBM Plex Serif"; font-weight: 700; }
  .b p { margin: 0; }
  .b p + p { margin-top: 14pt; }
  .tb { padding: 0; }
  ol.b { list-style: none; padding: 0.05in 0.1in; }
  ol.b li { position: relative; padding-left: 0.7in; }
  ol.b li + li { margin-top: var(--gap, 14pt); }
  ol.b li::before { content: attr(data-n) "."; position: absolute; left: 0; color: var(--num, inherit); font-size: 1.15em; line-height: calc(var(--lh) / 1.15); }
  svg { position: absolute; overflow: visible; }
</style>
</head>
<body>
<header>
  <h1>Tweaks: the side panel</h1>
  <p>Three slides of the final, redrawn from the same measurements as the PowerPoint file: a stage on
  the landscape drawing, where Earth's water is, and the quiz. It opens at the final's values
  (Claude's tuning after Stephen's review). Change anything in the panel and they redraw. <b>Copy
  values</b> puts the values on the clipboard to paste into chat, and they're baked into the real
  deck. Each ↺ puts one value back; <b>Reset</b> puts them all back to the final's.</p>
  <p><a href="index.html">← back to the rounds</a></p>
</header>
<main class="deck" id="deck"></main>
<script>
const GEO = __GEO__, TEXT = __TEXT__, DEF = __DEF__, FIX = __FIX__;
const W = 13.333, H = 7.5;
const esc = (s) => String(s).replace(/[&<"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", '"': "&quot;" })[c]);
const LH_LATO = __LH_LATO__, LH_PLEX = __LH_PLEX__;   // a font's single line, as a share of its size

function geom(v) {
  const PW = v.panel_w, PX = v.panel_inset;
  return { PW, PX, PTW: PW - PX - 0.35 };
}
// A colour from the recorded drawing: "@sea" is a control's value, anything else is fixed.
const col = (v, c) => (c == null ? "none" : c[0] === "@" ? v[c.slice(1)] : "#" + c);

function disc(cx, cy, d, bg, fg, label, size, outline) {
  const b = outline ? `border:1.5pt solid ${outline};` : "";
  return `<div style="left:${cx - d / 2}in;top:${cy - d / 2}in;width:${d}in;height:${d}in;border-radius:50%;background:${bg};${b}color:${fg};display:grid;place-items:center;font:700 ${size}pt/1 Lato">${label}</div>`;
}

// The landscape, as deck/scene.py draws it (recorded from it): one stage picked out.
function landscape(v, x, y, w) {
  const gw = GEO.gw, gh = GEO.gh, u = (pt) => (pt / 72) * (gw / w);
  let defs = "", body = "", k = 0;
  for (const s of GEO.scene) {
    const fill = col(v, s.fill), line = col(v, s.line);
    const lw = !s.width ? 0 : u(s.width[0] === "arrow" ? s.width[1] * v.arrow_pt : s.width[1] * v.line_pt);
    let mk = "";
    if (s.tail) {
      k++;
      defs += `<marker id="tw-head${k}" markerUnits="strokeWidth" markerWidth="3" markerHeight="3" refX="2.6" refY="1.5" orient="auto"><path d="M0,0 L3,1.5 L0,3 z" fill="${line}"/></marker>`;
      mk = ` marker-end="url(#tw-head${k})"`;
    }
    for (const [d, f, st] of s.paths) {
      const stroke = st && s.line;
      body += `<path d="${d}" fill="${f ? fill : "none"}"${f && s.alpha != null ? ` fill-opacity="${s.alpha}"` : ""}`
        + ` stroke="${stroke ? line : "none"}" stroke-width="${lw}"${s.la != null ? ` stroke-opacity="${s.la}"` : ""}`
        + ` stroke-linecap="${s.cap}" stroke-linejoin="round"${stroke ? mk : ""}/>`;
    }
  }
  let out = `<svg viewBox="0 0 ${gw} ${gh}" style="left:${x}in;top:${y}in;width:${w}in;height:${(w * gh) / gw}in"><defs>${defs}</defs>${body}</svg>`;
  // Number discs: a fixed size in inches, whatever the drawing's size.
  for (const [bx, by, n, quiet, hi] of GEO.badges) {
    const [bf, bi] = quiet ? [FIX.muted, FIX.muted_ink] : hi ? [v.highlight, FIX.on_accent] : [v.ink, v.paper];
    out += disc(x + (bx * w) / gw, y + (by * w) / gw, 0.62, bf, bi, n, v.label_pt);
  }
  return out;
}

// The drawing's skyline, quiet, at the foot of a text slide's panel.
function motif(w) {
  const s = w / GEO.gw, top = 6.65 - GEO.horizon * s, gh = 1400;
  let body = "";
  for (const m of GEO.motif) for (const [d, f, st] of m.paths) {
    body += `<path d="${d}" fill="${f && m.fill ? col({}, m.fill) : "none"}"${m.alpha != null ? ` fill-opacity="${m.alpha}"` : ""}`
      + ` stroke="${st && m.line ? col({}, m.line) : "none"}" stroke-width="${m.width ? (m.width[1] / 72) / s : 0}"${m.la != null ? ` stroke-opacity="${m.la}"` : ""} stroke-linejoin="round"/>`;
  }
  return `<svg viewBox="0 0 ${GEO.gw} ${gh}" style="left:0;top:${top}in;width:${w}in;height:${gh * s}in">${body}</svg>`;
}

const panel = (v, w) => `<div style="left:0;top:0;width:${w}in;height:${H}in;background:${v.panel}"></div>`;
function title(v, x, w, text, h) {
  return `<h2 class="ph t" style="left:${x}in;top:0.7in;width:${w}in;height:${h}in;font-size:${v.title_pt}pt;line-height:${LH_PLEX * 0.95};color:${FIX.on_panel}">${esc(text)}</h2>`;
}
const bodyStyle = (v) => `font-size:${v.body_pt}pt;line-height:${LH_LATO * v.body_line / 100}`;

// Where this stage sits in the cycle: four discs along the foot of the panel.
function tracker(v, g, n) {
  const d = 0.62, gap = 0.42, cy = 6.55, x0 = g.PX + d / 2;
  const xs = [0, 1, 2, 3].map((i) => x0 + i * (d + gap));
  let s = `<div style="left:${xs[0]}in;top:calc(${cy}in - 0.75pt);width:${xs[3] - xs[0]}in;height:1.5pt;background:${FIX.on_panel_soft}"></div>`;
  xs.forEach((cx, i) => {
    const cur = i + 1 === n;
    s += disc(cx, cy, d, cur ? v.highlight : v.panel, cur ? FIX.on_accent : FIX.on_panel_soft, i + 1, v.label_pt,
      cur ? null : FIX.on_panel_soft);
  });
  return s;
}

function stageSlide(v) {
  const g = geom(v), T = TEXT.stage;
  const dw = W - g.PW - 2 * v.drawing_margin, dh = (dw * GEO.gh) / GEO.gw;
  return `<div class="slide" style="background:${v.paper}">
    ${panel(v, g.PW)}
    ${title(v, g.PX, g.PTW, T.title, 1.6)}
    <div class="ph b" style="left:${g.PX}in;top:${v.body_top}in;width:${g.PTW}in;height:${6.95 - v.body_top}in;${bodyStyle(v)};color:${FIX.on_panel}"><p>${esc(T.body)}</p></div>
    ${landscape(v, g.PW + v.drawing_margin, (H - dh) / 2, dw)}
    ${tracker(v, g, T.stage)}</div>`;
}

// A bucket in a 100 x 100 box: a pail, wider at the rim, and its handle.
const PAIL = "M14 34L86 34L78 84C77 90 72 92 66 92L34 92C28 92 23 90 22 84Z", HANDLE = "M20 36C22 2 78 2 80 36";
function waterSlide(v) {
  const g = geom(v), T = TEXT.water;
  const colour = { sea: FIX.water_sea, ice: FIX.water_ice, fresh: v.highlight };
  let key = "", yy = 3.8;
  const pitch = [0.9, 0.9, 1.5];
  T.parts.forEach(([n, kind, label], i) => {
    const c = colour[kind], d = 0.62;
    key += `<svg viewBox="0 0 100 100" style="left:${g.PX}in;top:${yy + 0.06}in;width:${d}in;height:${d}in"><path d="${PAIL}" fill="${c}"/><path d="${HANDLE}" fill="none" stroke="${c}" stroke-width="${(1.5 / 72) * (100 / d)}" stroke-linecap="round"/></svg>
      <div class="tb t" style="left:${g.PX + 0.85}in;top:${yy - 0.12}in;width:1.15in;height:0.9in;font-size:44pt;line-height:${LH_PLEX};color:${FIX.on_panel}">${n}</div>
      <div class="tb" style="left:${g.PX + 1.8}in;top:${yy + 0.06}in;width:${g.PTW - 1.8}in;font-size:${v.label_pt}pt;line-height:${LH_LATO};color:${FIX.on_panel}">${esc(label)}</div>`;
    yy += pitch[i];
  });
  const size = 6.1, wx = g.PW + (W - g.PW - size) / 2, wy = (H - size) / 2, sw = (1 / 72) * (1000 / size);
  let pails = "", k = 0;
  for (const [n, kind] of T.parts) for (let i = 0; i < n; i++, k++) {
    const r = Math.floor(k / 10), c = k % 10, edge = kind === "ice" ? v.ink : null;
    pails += `<g transform="translate(${c * 100} ${r * 100})"><path d="${PAIL}" fill="${colour[kind]}" stroke="${edge || "none"}" stroke-width="${sw}"/><path d="${HANDLE}" fill="none" stroke="${edge || v.ink}" stroke-width="${sw}" stroke-linecap="round"/></g>`;
  }
  return `<div class="slide" style="background:${v.paper}">
    ${panel(v, g.PW)}
    ${title(v, g.PX, g.PTW, T.title, 1.6)}
    <div class="ph b" style="left:${g.PX}in;top:2.3in;width:${g.PTW}in;height:1.3in;${bodyStyle(v)};color:${FIX.on_panel}"><p>${esc(T.lead)}</p></div>
    ${key}<svg viewBox="0 0 1000 1000" style="left:${wx}in;top:${wy}in;width:${size}in;height:${size}in">${pails}</svg></div>`;
}

// A text slide: the narrow panel with the title and the skyline, the words in a wide column.
function quizSlide(v) {
  const g = geom(v), T = TEXT.quiz, tw = FIX.tw, gap = T.items.length <= 4 ? 30 : 22;
  return `<div class="slide" style="background:${v.paper}">
    ${panel(v, tw)}${motif(tw)}
    ${title(v, g.PX, tw - g.PX - 0.35, T.title, 4.4)}
    <ol class="b" style="left:${tw + 0.6}in;top:0.74in;width:${W - tw - 1.2}in;height:6.1in;${bodyStyle(v)};color:${v.ink};--num:${v.panel};--gap:${gap}pt;--lh:${LH_LATO * v.body_line / 100}">
      ${T.items.map((q, i) => `<li data-n="${i + 1}">${esc(q)}</li>`).join("")}</ol></div>`;
}

const hex = (c) => (typeof c === "string" ? c : c.light);
function values(raw) {
  const v = {};
  for (const k of Object.keys(DEF)) v[k] = typeof DEF[k] === "string" ? hex(raw[k]).toUpperCase() : raw[k];
  for (const k of ["panel", "paper", "highlight", "ink", "sea", "land"]) v[k] = "#" + v[k].replace("#", "");
  return v;
}
window.drawSlides = (raw) => {
  const v = values(raw);
  document.getElementById("deck").innerHTML = [stageSlide(v), waterSlide(v), quizSlide(v)]
    .map((s, i) => `<div class="frame" data-slide="${["stage", "water", "quiz"][i]}">${s}</div>`).join("");
};

const C = (key, label) => ({ key, label, type: "colour", value: { light: "#" + DEF[key], dark: "#" + DEF[key] } });
const R = (key, label, min, max, step, unit) => ({ key, label, type: "range", min, max, step, unit, value: DEF[key] });
window.tweaksConfig = {
  base: "the final (Claude's tuning after Stephen's review)",
  store: "tweaks:water-cycle-deck:final",
  controls: [
    { section: "Colour" },
    C("panel", "Panel, arrows and numbers"), C("paper", "Paper"), C("highlight", "Stage being taught"),
    C("ink", "Ink and outlines"), C("sea", "Sea, river, lake and groundwater"), C("land", "Land"),
    { section: "Layout" },
    R("panel_w", "Panel width (stage and water slides)", 4.8, 6.8, 0.05, "in"),
    R("panel_inset", "Text inset in the panel", 0.35, 0.95, 0.05, "in"),
    R("body_top", "Words start at (stage slide)", 1.6, 3.2, 0.05, "in"),
    R("drawing_margin", "Space either side of the drawing", 0, 1.2, 0.025, "in"),
    { section: "Type" },
    R("title_pt", "Titles", 36, 54, 1, "pt"),
    R("body_pt", "Main text", 30, 44, 1, "pt"),
    R("label_pt", "Labels and numbers", 28, 36, 1, "pt"),
    R("body_line", "Line spacing", 95, 135, 5, "%"),
    { section: "Drawing" },
    R("arrow_pt", "Arrows", 2, 7, 0.25, "pt"),
    R("line_pt", "Outlines", 0.5, 3, 0.25, "pt"),
  ],
  css: (raw) => `/* side panel values: ${JSON.stringify(values(raw))} */`,
  afterApply: (raw) => window.drawSlides(raw),
};
</script>
<script src="../../kit/tweaks.js"></script>
</body>
</html>
"""


# PowerPoint's single line spacing, measured on its renders of these slides: 1.2 times the font
# size for both Lato and IBM Plex Serif (not the fonts' own line metrics, which a browser uses).
LINE = 1.2


out = (PAGE.replace("__GEO__", json.dumps(GEO))
       .replace("__TEXT__", json.dumps(TEXT, ensure_ascii=False))
       .replace("__DEF__", json.dumps(DEFAULTS))
       .replace("__FIX__", json.dumps({k: "#" + v for k, v in FIXED.items()} | {"tw": TW}))
       .replace("__LH_LATO__", str(LINE)).replace("__LH_PLEX__", str(LINE)))
open(os.path.join(HERE, "tweaks.html"), "w", encoding="utf-8").write(out)
print("Wrote tweaks.html")
