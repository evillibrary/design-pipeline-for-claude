// Tweaks panel engine: every aesthetic decision on a page as a live control, plus Arrange
// (move, space and size the page's cards). Tune by eye, then "Copy values" puts a CSS block on
// the clipboard for the bake-in step. The panel is a working tool, not part of the design; it
// goes when the values are baked in.
//
// Each app supplies its own settings in window.tweaksConfig, loaded before this file. See
// kit/README.md for every field; examples/bassline-8bit/shared/tweaks.config.js is an example.
// Values are kept in this browser (localStorage) so a reload doesn't lose them.
(() => {
  const cfg = window.tweaksConfig;
  if (!cfg) { console.error("tweaks: no window.tweaksConfig; load the app's tweaks.config.js first"); return; }
  const CONTROLS = cfg.controls || [];
  const BASE = cfg.base || "the design";
  const STORE = cfg.store || "tweaks:v1";
  const A = cfg.arrange || {};
  // Column mode: cards move within and between columns (a page with a main and a side column).
  const CARDS = A.cards || {};
  const COLS = A.columns || null;
  const NARROW = A.narrow || null;              // media query where columns stop (cards can't move then)
  const WIDE = A.wide || null;                  // media query the space and height CSS is wrapped in
  const SCOPE = A.scope ? `${A.scope} ` : "";   // prefix for the space and height rules
  // Float mode: panels laid over the page (a map, a canvas) placed anywhere and sized.
  const FLOAT = (A.float && A.float.cards) || {};
  const FMEDIA = A.float && A.float.media;
  const GUTTER = (A.float && A.float.gutter) ?? 12;
  const hasCols = !!COLS && Object.keys(CARDS).length > 0;
  const hasFloat = Object.keys(FLOAT).length > 0;
  const hasArrange = CONTROLS.some((c) => c.type === "arrange");

  const cardEl = (k) => document.querySelector((CARDS[k] || FLOAT[k])[0]);
  const colEl = (c) => document.querySelector(COLS[c][0]);
  const keyOf = (node) => Object.keys(CARDS).find((k) => node.matches(CARDS[k][0]));
  const label = (k) => (CARDS[k] || FLOAT[k])[1];
  const readLayout = () => Object.fromEntries(Object.keys(COLS).map((c) => [c, [...colEl(c).children].map(keyOf).filter(Boolean)]));
  const validLayout = (l) => l && Object.keys(COLS).every((c) => Array.isArray(l[c]))
    && Object.keys(COLS).flatMap((c) => l[c]).sort().join() === Object.keys(CARDS).sort().join();
  const narrowNow = () => !!NARROW && matchMedia(NARROW).matches;

  const defaults = Object.fromEntries(CONTROLS.filter((c) => c.key).map((c) => [c.key, structuredClone(c.value)]));
  if (hasCols) {
    defaults.layout = readLayout();
    // Per card: { above: px of extra space above it, height: px minimum height }.
    defaults.size = {};
  }
  // Per floating panel: { left | right, top | bottom, width?, height? } in px from its container's edges.
  if (hasFloat) defaults.place = {};
  let v = structuredClone(defaults);
  try { Object.assign(v, JSON.parse(localStorage.getItem(STORE) || "{}")); } catch { /* fresh start */ }
  if (hasCols && !validLayout(v.layout)) v.layout = structuredClone(defaults.layout);
  if (hasCols && (!v.size || typeof v.size !== "object")) v.size = {};
  if (hasFloat && (!v.place || typeof v.place !== "object")) v.place = {};
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch { /* fine */ } };
  const isDark = () => {
    const t = document.documentElement.dataset.theme;
    return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  };
  // One colour set or two. Each colour is kept as { light, dark }, and normally the panel edits the
  // set for the computer's current mode. A design with no dark mode (a plugin skin, a deck, a
  // poster) reads one set only, so editing "dark" on a computer in dark mode would change nothing
  // you can see. So when the settings say colourSets: 1, or every colour starts the same in both
  // modes, the panel edits light and dark together, whatever mode the computer is in.
  const COLOURS = CONTROLS.filter((c) => c.type === "colour");
  const ONE_SET = cfg.colourSets ? cfg.colourSets === 1
    : COLOURS.length > 0 && COLOURS.every((c) => c.value.light === c.value.dark);
  if (ONE_SET) {
    // values saved before this rule may differ: keep the one the panel was showing
    for (const c of COLOURS) {
      const x = v[c.key];
      if (x && typeof x === "object" && x.light !== x.dark) {
        const shown = x[isDark() ? "dark" : "light"];
        v[c.key] = { light: shown, dark: shown };
      }
    }
  }

  // ---- the CSS the values produce ----
  function css() {
    const place = placeCss();
    return `${cfg.css(v)}
${sizeCss()}${place ? `\n${place}` : ""}`.replace(/\n{2,}/g, "\n");
  }
  // Space above and heights from Arrange's column mode, only where the columns exist.
  function sizeCss() {
    if (!hasCols) return "";
    const rules = Object.entries(v.size).filter(([k]) => CARDS[k]).map(([k, s]) => {
      const d = [s.above ? `margin-top: ${s.above}px;` : "", s.height ? `min-height: ${s.height}px;` : ""].join(" ").trim();
      return d ? `  ${SCOPE}${CARDS[k][0]} { ${d} }` : "";
    }).filter(Boolean);
    if (!rules.length) return "";
    return WIDE ? `@media ${WIDE} {\n${rules.join("\n")}\n}` : rules.map((r) => r.trim()).join("\n");
  }
  // Positions and sizes from float mode. "html body" lifts them over the app's own rules.
  function placeCss() {
    if (!hasFloat) return "";
    const rules = Object.entries(v.place).filter(([k]) => FLOAT[k]).map(([k, p]) => {
      const d = [];
      if (p.left != null) d.push(`left: ${p.left}px;${p.right == null ? " right: auto;" : ""}`);
      if (p.right != null) d.push(`right: ${p.right}px;${p.left == null ? " left: auto;" : ""}`);
      if (p.top != null) d.push(`top: ${p.top}px;${p.bottom == null ? " bottom: auto;" : ""}`);
      if (p.bottom != null) d.push(`bottom: ${p.bottom}px;${p.top == null ? " top: auto;" : ""}`);
      if (p.width) d.push(`width: ${p.width}px; max-width: none;`);
      if (p.height) d.push(`height: ${p.height}px; max-height: none;`);
      return d.length ? `  html body ${FLOAT[k][0]} { ${d.join(" ")} }` : "";
    }).filter(Boolean);
    if (!rules.length) return "";
    return FMEDIA ? `@media ${FMEDIA} {\n${rules.join("\n")}\n}` : rules.map((r) => r.trim()).join("\n");
  }
  const sheet = document.createElement("style");
  sheet.id = "tweak-css";
  document.head.append(sheet);
  function apply() { sheet.textContent = css(); cfg.afterApply?.(v); save(); }

  // ---- the panel ----
  const panel = document.createElement("aside");
  panel.className = "tw";
  panel.setAttribute("aria-label", "Tweaks");
  panel.innerHTML = `<div class="tw-head"><strong>Tweaks</strong>
      <span class="tw-theme"></span>
      <button type="button" class="tw-close" aria-label="Close tweaks">×</button></div>
    <div class="tw-body"></div>
    <div class="tw-foot">
      <button type="button" class="tw-copy">Copy values</button>
      <button type="button" class="tw-reset">Reset</button>
      <span class="tw-note" aria-live="polite"></span>
    </div>`;
  const toggle = document.createElement("button");
  toggle.type = "button"; toggle.className = "tw-toggle"; toggle.textContent = "Tweaks";
  toggle.setAttribute("aria-expanded", "false");
  document.body.append(panel, toggle);
  const body = panel.querySelector(".tw-body");

  // Getting the panel out of the way. While a slider is held, every other
  // part of the panel hides, so the page shows through as it changes; it returns on release. The ⇆
  // button moves the panel to the other side (left or right; top or bottom on a phone), remembered.
  const dock = document.createElement("button");
  dock.type = "button"; dock.className = "tw-dock"; dock.textContent = "⇆";
  dock.title = dock.ariaLabel = "Move the panel to the other side";
  panel.querySelector(".tw-close").before(dock);
  const DOCK = `${STORE}:dock`;
  try { panel.classList.toggle("tw-other", localStorage.getItem(DOCK) === "1"); } catch { /* fine */ }
  dock.addEventListener("click", () => {
    const other = panel.classList.toggle("tw-other");
    try { localStorage.setItem(DOCK, other ? "1" : "0"); } catch { /* fine */ }
  });
  body.addEventListener("pointerdown", (e) => {
    const input = e.target.closest('input[type="range"]');
    if (!input) return;
    const row = input.closest(".tw-row");
    panel.classList.add("tw-peek"); row.classList.add("tw-active");
    const end = () => {
      panel.classList.remove("tw-peek"); row.classList.remove("tw-active");
      removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
    };
    addEventListener("pointerup", end); addEventListener("pointercancel", end);
  });

  function build() {
    body.replaceChildren();
    const dark = isDark();
    panel.querySelector(".tw-theme").textContent = ONE_SET || !COLOURS.length ? "" : `colours for ${dark ? "dark" : "light"}`;
    let group;
    for (const c of CONTROLS) {
      if (c.section) {
        group = document.createElement("fieldset");
        group.innerHTML = `<legend>${c.section}</legend>`;
        body.append(group);
        continue;
      }
      const id = `tw-${c.key}`;
      const row = document.createElement("div");
      row.className = `tw-row tw-${c.type}`;
      const changedHook = () => cfg.onChange?.[c.key]?.(v[c.key], v);
      if (c.type === "range") {
        row.innerHTML = `<label for="${id}">${c.label}</label><output for="${id}"></output>
          <input id="${id}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${v[c.key]}">`;
        const input = row.querySelector("input"), out = row.querySelector("output");
        const show = () => { out.textContent = `${v[c.key]}${c.unit}`; };
        input.addEventListener("input", () => { v[c.key] = +input.value; show(); apply(); changedHook(); });
        show();
      } else if (c.type === "select") {
        row.innerHTML = `<label for="${id}">${c.label}</label><select id="${id}">${c.options.map((o) => `<option${o === v[c.key] ? " selected" : ""}>${o}</option>`).join("")}</select>`;
        row.querySelector("select").addEventListener("change", (e) => { v[c.key] = e.target.value; apply(); changedHook(); });
      } else if (c.type === "check") {
        row.innerHTML = `<label><input id="${id}" type="checkbox"${v[c.key] ? " checked" : ""}> ${c.label}</label>`;
        row.querySelector("input").addEventListener("change", (e) => { v[c.key] = e.target.checked; apply(); changedHook(); });
      } else if (c.type === "colour") {
        const which = dark ? "dark" : "light";
        row.innerHTML = `<label for="${id}">${c.label}</label><input id="${id}" type="color" value="${v[c.key][which]}"><code>${v[c.key][which]}</code>`;
        const input = row.querySelector("input"), code = row.querySelector("code");
        input.addEventListener("input", () => {
          v[c.key] = ONE_SET ? { light: input.value, dark: input.value } : { ...v[c.key], [which]: input.value };
          code.textContent = input.value; apply(); changedHook(); });
      } else if (c.type === "arrange") {
        arrangeRow(row);
      }
      if (c.key && c.type !== "arrange") undoButton(c, row);
      group.append(row);
    }
  }

  // A ↺ on each control puts just that one back to the design's value.
  // It shows only while the control differs from its default; Reset in the footer still does all.
  function undoButton(c, row) {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "tw-undo"; btn.textContent = "↺";
    const dflt = defaults[c.key];
    const shown = c.type === "colour" ? dflt[isDark() ? "dark" : "light"] : c.type === "range" ? `${dflt}${c.unit}` : String(dflt);
    btn.title = btn.ariaLabel = `Back to ${shown} (${c.label})`;
    const sync = () => btn.classList.toggle("same", JSON.stringify(v[c.key]) === JSON.stringify(dflt));
    btn.addEventListener("click", () => {
      v[c.key] = structuredClone(dflt);
      apply(); cfg.onChange?.[c.key]?.(v[c.key], v);
      const top = body.scrollTop;
      build(); body.scrollTop = top;
      document.getElementById(`tw-${c.key}`)?.focus();
    });
    row.addEventListener("input", sync); row.addEventListener("change", sync);
    const input = row.querySelector("input[type=range]");
    if (input) input.before(btn); else row.append(btn);
    sync();
  }

  function open(on) {
    panel.classList.toggle("open", on);
    toggle.setAttribute("aria-expanded", String(on));
    if (on) { build(); panel.querySelector("input, select")?.focus(); }
  }
  toggle.addEventListener("click", () => open(!panel.classList.contains("open")));
  panel.querySelector(".tw-close").addEventListener("click", () => { open(false); toggle.focus(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (arranging) arrange(false);
    else if (panel.classList.contains("open")) { open(false); toggle.focus(); }
  });

  // ---- arrange, column mode: move cards within and between the columns ----
  // Moves the real page blocks (the app keeps working), so what you see is the layout.
  function applyLayout() {
    if (!hasCols) return;
    for (const [c, keys] of Object.entries(v.layout)) {
      const col = colEl(c);
      for (const k of keys) cardEl(k) && col.append(cardEl(k));
      const last = A.keepLast && col.querySelector(`:scope > ${A.keepLast}`);
      if (last) col.append(last);
    }
  }
  const names = (keys) => keys.map(label).join(", ");
  const visible = (k) => { const r = cardEl(k)?.getBoundingClientRect(); return !!r && r.width > 0 && r.height > 0; };
  const note = (t) => { panel.querySelector(".tw-note").textContent = t; };
  const colOf = (k) => Object.keys(COLS).find((c) => v.layout[c].includes(k));

  // In the panel: the order as a list, with buttons (the keyboard way to move cards).
  function arrangeRow(row) {
    const narrow = narrowNow();
    const canDrag = hasFloat || (hasCols && !narrow);
    const hint = hasCols && !hasFloat
      ? (narrow ? A.narrowHint || "Cards move at wider widths only. Widen the window." : A.hint || "Drag cards on the page, or move them with the buttons.")
      : A.hint || "Drag panels on the page to place and size them, or clear them here.";
    row.innerHTML = `<p class="tw-hint">${hint}</p>
      <button type="button" class="tw-drag"${canDrag ? "" : " disabled"}>Drag on the page</button>
      <div class="tw-cards"></div>`;
    row.querySelector(".tw-drag").addEventListener("click", () => arrange(true));
    const box = row.querySelector(".tw-cards");
    const draw = (focus) => {
      box.replaceChildren();
      if (hasCols) for (const c of Object.keys(COLS)) {
        const others = Object.keys(COLS).filter((o) => o !== c);
        const ol = document.createElement("ol");
        ol.setAttribute("aria-label", COLS[c][1]);
        ol.innerHTML = `<li class="tw-col">${COLS[c][1]}</li>` + v.layout[c].map((k, i, all) => `<li data-k="${k}">
          <span>${label(k)}${visible(k) || narrow ? "" : ' <em>(hidden now)</em>'}</span>
          <button type="button" data-do="up" aria-label="Move ${label(k)} up"${i === 0 || narrow ? " disabled" : ""}>Up</button>
          <button type="button" data-do="down" aria-label="Move ${label(k)} down"${i === all.length - 1 || narrow ? " disabled" : ""}>Down</button>
          ${others.map((o) => `<button type="button" data-do="${o}" aria-label="Move ${label(k)} to the ${COLS[o][1].toLowerCase()}"${narrow ? " disabled" : ""}>To ${o}</button>`).join("")}
          ${v.size[k] ? `<small>${[v.size[k].above && `${v.size[k].above} px above`, v.size[k].height && `${v.size[k].height} px tall`].filter(Boolean).join(", ")}
            <button type="button" data-do="fit" aria-label="Clear the size of ${label(k)}">Clear</button></small>` : ""}</li>`).join("");
        box.append(ol);
      }
      if (hasFloat) {
        const ol = document.createElement("ol");
        ol.className = "tw-floats";
        ol.setAttribute("aria-label", "Floating panels");
        ol.innerHTML = `<li class="tw-col">Floating panels</li>` + Object.keys(FLOAT).map((k) => `<li data-k="${k}">
          <span>${label(k)}${visible(k) ? "" : ' <em>(hidden now)</em>'}</span>
          ${v.place[k] ? `<button type="button" data-do="unplace" aria-label="Put ${label(k)} back where the design had it">Clear</button>
            <small>${placeText(v.place[k])}</small>` : '<small>where the design puts it</small>'}</li>`).join("");
        box.append(ol);
      }
      if (focus) box.querySelector(`li[data-k="${focus[0]}"] [data-do="${focus[1]}"]:not(:disabled)`)?.focus()
        || box.querySelector(`li[data-k="${focus[0]}"] button:not(:disabled)`)?.focus();
    };
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-do]");
      if (!b) return;
      const k = b.closest("li").dataset.k, what = b.dataset.do;
      if (what === "unplace") { delete v.place[k]; apply(); draw([k, "unplace"]); note(`${label(k)}: back where the design had it`); return; }
      if (what === "fit") { delete v.size[k]; apply(); draw([k, "up"]); note(`${label(k)}: size cleared`); return; }
      const c = colOf(k), i = v.layout[c].indexOf(k);
      v.layout[c].splice(i, 1);
      if (what === "up") v.layout[c].splice(i - 1, 0, k);
      else if (what === "down") v.layout[c].splice(i + 1, 0, k);
      else v.layout[what].push(k);
      applyLayout(); save(); draw([k, what]);
      note(`${label(k)} moved`);
    });
    draw();
  }
  const placeText = (p) => [
    p.left != null ? `${p.left} px from left` : "", p.right != null ? `${p.right} px from right` : "",
    p.top != null ? `${p.top} px from top` : "", p.bottom != null ? `${p.bottom} px from bottom` : "",
    p.width ? `${p.width} wide` : "", p.height ? `${p.height} tall` : "",
  ].filter(Boolean).join(", ");

  // On the page: an outline over each card; drag one and the page moves it as you go.
  let arranging = false, frames = [], raf = 0, drag = null;
  const bar = document.createElement("div");
  bar.className = "tw-bar"; bar.hidden = true;
  const barText = [
    hasCols ? "Drag a card to move it. Drag its top or bottom bar to add space or height." : "",
    hasCols && COLS && A.split ? "Drag the bar between the columns to resize them." : "",
    hasFloat ? "Drag a panel to place it; drag its right, bottom or corner bar to size it." : "",
    "Alt: no snapping.",
  ].filter(Boolean).join(" ");
  bar.innerHTML = `<span>${barText}</span>
    <button type="button" class="tw-flip" aria-label="Move this bar to the other end of the screen">Move bar</button>
    <button type="button" class="tw-done">Done</button>`;
  const chip = document.createElement("div");
  chip.className = "tw-chip"; chip.hidden = true; chip.setAttribute("aria-hidden", "true");
  const live = document.createElement("div");
  live.className = "tw-live"; live.setAttribute("aria-live", "polite");
  document.body.append(bar, chip, live);
  bar.querySelector(".tw-done").addEventListener("click", () => arrange(false));
  // On a phone the bar can sit over a bottom sheet; this sends it to the top and back.
  bar.querySelector(".tw-flip").addEventListener("click", () => bar.classList.toggle("tw-bar-top"));

  function frameFor(k, float) {
    const f = document.createElement("div");
    f.className = `tw-frame${float ? " tw-float" : ""}`; f.dataset.k = k;
    if (float) {
      f.innerHTML = `<span>${label(k)}</span>
        <i class="tw-h right" title="Drag to change the width. Double-click to clear."></i>
        <i class="tw-h bottom" title="Drag to change the height. Double-click to clear."></i>
        <i class="tw-h corner" title="Drag to change the size. Double-click to clear."></i>`;
      f.addEventListener("pointerdown", (e) => startPlace(e, k, "move"));
      for (const edge of ["right", "bottom", "corner"]) {
        f.querySelector(`.${edge}`).addEventListener("pointerdown", (e) => startPlace(e, k, edge));
        f.querySelector(`.${edge}`).addEventListener("dblclick", () => clearSize(k, edge));
      }
    } else {
      f.innerHTML = `<span>${label(k)}</span>
        <i class="tw-h top" title="Drag down to add space above. Double-click to clear."></i>
        <i class="tw-h bottom" title="Drag to change the height. Double-click to clear."></i>`;
      f.addEventListener("pointerdown", (e) => startDrag(e, k));
      f.querySelector(".top").addEventListener("pointerdown", (e) => startEdge(e, k, "above"));
      f.querySelector(".bottom").addEventListener("pointerdown", (e) => startEdge(e, k, "height"));
      f.querySelector(".top").addEventListener("dblclick", () => setSize(k, "above", 0));
      f.querySelector(".bottom").addEventListener("dblclick", () => setSize(k, "height", 0));
    }
    document.body.append(f);
    return f;
  }
  function arrange(on) {
    if (on === arranging) return;
    arranging = on;
    document.body.classList.toggle("tw-arranging", on);
    bar.hidden = !on;
    if (on) {
      open(false); toggle.hidden = true;
      frames = [
        ...(hasCols && !narrowNow() ? Object.keys(CARDS).map((k) => frameFor(k, false)) : []),
        ...Object.keys(FLOAT).map((k) => frameFor(k, true)),
      ];
      split.hidden = !(hasCols && A.split && !narrowNow());
      track();
      bar.querySelector(".tw-done").focus();
      live.textContent = "Arranging. Drag a card to move it.";
    } else {
      cancelAnimationFrame(raf);
      frames.forEach((f) => f.remove()); frames = [];
      split.hidden = true;
      toggle.hidden = false; open(true);
      panel.querySelector(".tw-drag")?.focus();
    }
  }
  // Frames follow their cards every frame: cards re-render, columns can be sticky.
  function track() {
    for (const f of frames) {
      const r = cardEl(f.dataset.k)?.getBoundingClientRect();
      const show = !!r && r.width > 0 && r.height > 0;
      f.style.display = show ? "" : "none";
      if (show) Object.assign(f.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      f.classList.toggle("lifted", drag?.k === f.dataset.k);
    }
    if (!split.hidden) {   // the column split sits in the gap between the two columns
      const [a, b] = Object.keys(COLS);
      const m = colEl(a).getBoundingClientRect(), s = colEl(b).getBoundingClientRect();
      const top = Math.max(0, Math.min(m.top, s.top)), bottom = Math.min(innerHeight, Math.max(m.bottom, s.bottom));
      Object.assign(split.style, { left: `${(m.right + s.left) / 2 - 7}px`, top: `${top}px`, height: `${Math.max(0, bottom - top)}px` });
    }
    raf = requestAnimationFrame(track);
  }

  // ---- column mode edges: space above a card, a card's height, the column split ----
  const split = document.createElement("div");
  split.className = "tw-split"; split.hidden = true;
  split.title = A.split ? `Drag to change the ${(A.split.label || "column").toLowerCase()}'s width` : "";
  const guide = document.createElement("div");
  guide.className = "tw-guide"; guide.hidden = true;
  const vguide = document.createElement("div");
  vguide.className = "tw-guide tw-vguide"; vguide.hidden = true;
  document.body.append(split, guide, vguide);

  function setSize(k, what, px) {
    const s = { ...(v.size[k] || {}) };
    if (px > 0) s[what] = Math.round(px); else delete s[what];
    if (Object.keys(s).length) v.size[k] = s; else delete v.size[k];
    apply();
  }
  // Edges to snap to: cards and their parts in the other column (the dragged card's own column
  // moves with it, so its edges are no use as targets).
  function snapLines(k) {
    const own = cardEl(k).parentElement;
    const els = [...document.querySelectorAll(A.snapTo || Object.values(CARDS).map((c) => c[0]).join(", "))]
      .filter((e) => !own.contains(e) && e.getClientRects().length);
    return els.flatMap((e) => {
      const r = e.getBoundingClientRect();
      if (!r.height) return [];
      const ck = keyOf(e);
      const name = (A.snapName?.(e) || (ck && label(ck)) || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (!name) return [];
      return [{ y: r.top, edge: "top", name }, { y: r.bottom, edge: "bottom", name }];
    }).reduce((out, l) => {   // edges that coincide share one line: "top of done today and next 7 days"
      const same = out.find((o) => o.edge === l.edge && Math.abs(o.y - l.y) < 1);
      if (!same) out.push({ ...l });
      else if (!same.name.split(" and ").includes(l.name)) same.name += ` and ${l.name}`;
      return out;
    }, []).map((l) => ({ y: l.y, name: `${l.edge} of ${l.name}` }));
  }
  function startEdge(e, k, what) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const was = v.size[k]?.[what] || 0;
    if (what === "height") setSize(k, "height", 0);   // measure the card's own height first
    const r = cardEl(k).getBoundingClientRect();
    const natural = r.height, y0 = e.clientY, lines = snapLines(k), name = label(k);
    if (what === "height") setSize(k, "height", was);
    document.body.classList.add("tw-resizing");
    const move = (ev) => {
      const dy = ev.clientY - y0;
      let edge = what === "above" ? r.top + dy : r.top + Math.max(natural, was) + dy;
      const near = lines.map((l) => ({ ...l, d: Math.abs(l.y - edge) })).filter((l) => l.d <= 8 && !ev.altKey).sort((a, b) => a.d - b.d)[0];
      if (near) edge = near.y;
      let text;
      if (what === "above") {
        const px = Math.max(0, was + (edge - r.top));
        setSize(k, "above", px);
        text = `${name}: ${Math.round(px)} px above`;
      } else {
        const h = edge - r.top;
        setSize(k, "height", h > natural + 1 ? h : 0);
        text = h > natural + 1 ? `${name}: ${Math.round(h)} px tall` : `${name}: fits its content`;
      }
      guide.hidden = !near;
      if (near) { guide.style.top = `${near.y}px`; text += `, level with the ${near.name}`; }
      chip.hidden = false; chip.textContent = text; moveChip(ev);
    };
    const end = () => {
      removeEventListener("pointermove", move);
      document.body.classList.remove("tw-resizing");
      guide.hidden = true; chip.hidden = true;
      live.textContent = chip.textContent;
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", end, { once: true });
    addEventListener("pointercancel", end, { once: true });
  }
  split.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !A.split) return;
    e.preventDefault();
    const [a, b] = Object.keys(COLS);
    const cols = document.querySelector(A.split.container).getBoundingClientRect();
    const gap = colEl(b).getBoundingClientRect().left - colEl(a).getBoundingClientRect().right;
    const { key, min = 200, max = 600, step = 10 } = A.split;
    document.body.classList.add("tw-splitting");
    const move = (ev) => {
      v[key] = Math.round(Math.min(max, Math.max(min, cols.right - ev.clientX - gap / 2)) / step) * step;
      apply();
      chip.hidden = false; chip.textContent = `${A.split.label || "Column"}: ${v[key]} px`; moveChip(ev);
    };
    const end = () => {
      removeEventListener("pointermove", move);
      document.body.classList.remove("tw-splitting");
      chip.hidden = true; live.textContent = `${A.split.label || "Column"} ${v[key]} px`;
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", end, { once: true });
    addEventListener("pointercancel", end, { once: true });
  });
  function startDrag(e, k) {
    if (e.button !== 0) return;
    e.preventDefault();
    drag = { k };
    chip.textContent = label(k); chip.hidden = false; moveChip(e);
    document.body.classList.add("tw-dragging");
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", endDrag, { once: true });
    addEventListener("pointercancel", endDrag, { once: true });
  }
  function moveChip(e) {
    const w = chip.offsetWidth, x = e.clientX + 14 + w > innerWidth - 8 ? e.clientX - 14 - w : e.clientX + 14;
    chip.style.transform = `translate(${Math.max(8, x)}px, ${e.clientY + 14}px)`;
  }
  // Which column the pointer is over (or nearest), and the card it is above the middle of.
  function dropTarget(x, y) {
    const cols = Object.keys(COLS).map((c) => ({ c, r: colEl(c).getBoundingClientRect() }));
    const gap = (o) => (x < o.r.left ? o.r.left - x : x > o.r.right ? x - o.r.right : 0);
    const hit = cols.reduce((a, b) => (gap(b) < gap(a) ? b : a));
    const others = [...colEl(hit.c).children].map(keyOf).filter((k) => k && k !== drag.k && visible(k));
    const before = others.find((k) => { const r = cardEl(k).getBoundingClientRect(); return y < r.top + r.height / 2; });
    return { c: hit.c, before };
  }
  function onMove(e) {
    moveChip(e);
    const { c, before } = dropTarget(e.clientX, e.clientY);
    const col = colEl(c), card = cardEl(drag.k);
    const ref = before ? cardEl(before) : (A.keepLast && col.querySelector(`:scope > ${A.keepLast}`));
    if (card.parentElement === col && card.nextElementSibling === ref) return;
    col.insertBefore(card, ref);
  }
  function endDrag() {
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerup", endDrag);
    removeEventListener("pointercancel", endDrag);
    if (!drag) return;
    const k = drag.k;
    drag = null; chip.hidden = true;
    document.body.classList.remove("tw-dragging");
    v.layout = readLayout(); save();
    const c = colOf(k);
    live.textContent = `${label(k)}: ${COLS[c][1].toLowerCase()}, position ${v.layout[c].indexOf(k) + 1}`;
  }

  // ---- float mode: place and size panels laid over the page ----
  // A panel's box is measured against what it is positioned in (its offset parent, or the
  // window for position: fixed). It is anchored to the nearer edge on each axis, so it stays put
  // relative to that edge when the screen size changes.
  function containerOf(el) {
    const fixed = getComputedStyle(el).position === "fixed";
    const op = !fixed && el.offsetParent;
    if (!op || op === document.body || op === document.documentElement) return { left: 0, top: 0, right: innerWidth, bottom: innerHeight, width: innerWidth, height: innerHeight };
    const r = op.getBoundingClientRect();
    return { left: r.left + op.clientLeft, top: r.top + op.clientTop, right: r.left + op.clientLeft + op.clientWidth,
             bottom: r.top + op.clientTop + op.clientHeight, width: op.clientWidth, height: op.clientHeight };
  }
  // A panel the design stretches between two edges (left and right both set, say) keeps both
  // edges when it moves, so it still stretches; it only gets a fixed size once it is resized.
  function stretched(el) {
    const out = {};
    for (const [axis, side, dim] of [["x", "right", "width"], ["y", "bottom", "height"]]) {
      const before = el.getBoundingClientRect()[dim], was = el.style[side];
      el.style[side] = "auto";
      out[axis] = Math.abs(el.getBoundingClientRect()[dim] - before) > 1;
      el.style[side] = was;
    }
    return out;
  }
  function placeFrom(rect, c, keep, stretch = {}) {
    const p = {};
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    if (stretch.x && !keep.width) { p.left = Math.round(rect.left - c.left); p.right = Math.round(c.right - rect.right); }
    else if (cx <= c.left + c.width / 2) p.left = Math.round(rect.left - c.left); else p.right = Math.round(c.right - rect.right);
    if (stretch.y && !keep.height) { p.top = Math.round(rect.top - c.top); p.bottom = Math.round(c.bottom - rect.bottom); }
    else if (cy <= c.top + c.height / 2) p.top = Math.round(rect.top - c.top); else p.bottom = Math.round(c.bottom - rect.bottom);
    if (keep.width) p.width = Math.round(rect.width);
    if (keep.height) p.height = Math.round(rect.height);
    return p;
  }
  // Lines a floating panel snaps to: its container's edges (inset by the gutter) and centre, and
  // the edges of the other floating panels.
  function floatLines(k, c) {
    const xs = [{ at: c.left + GUTTER, name: "the left edge" }, { at: c.right - GUTTER, name: "the right edge" },
                { at: c.left + c.width / 2, name: "the centre" }];
    const ys = [{ at: c.top + GUTTER, name: "the top edge" }, { at: c.bottom - GUTTER, name: "the bottom edge" },
                { at: c.top + c.height / 2, name: "the middle" }];
    for (const o of Object.keys(FLOAT)) {
      if (o === k || !visible(o)) continue;
      const r = cardEl(o).getBoundingClientRect(), n = label(o).toLowerCase();
      xs.push({ at: r.left, name: `the left of ${n}` }, { at: r.right, name: `the right of ${n}` },
              { at: r.left - GUTTER, name: `beside ${n}` }, { at: r.right + GUTTER, name: `beside ${n}` });
      ys.push({ at: r.top, name: `the top of ${n}` }, { at: r.bottom, name: `the bottom of ${n}` },
              { at: r.top - GUTTER, name: `above ${n}` }, { at: r.bottom + GUTTER, name: `below ${n}` });
    }
    return { xs, ys };
  }
  // Nearest line within 8 px to any of the given edges; returns the shift and what it met.
  function snap(edges, lines, alt) {
    if (alt) return null;
    let best = null;
    for (const e of edges) for (const l of lines) {
      const d = l.at - e;
      if (Math.abs(d) <= 8 && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, l };
    }
    return best;
  }
  function startPlace(e, k, how) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const el = cardEl(k), r0 = el.getBoundingClientRect(), c = containerOf(el);
    const lines = floatLines(k, c), was = { ...(v.place[k] || {}) }, stretch = stretched(el);
    const x0 = e.clientX, y0 = e.clientY;
    drag = { k };
    document.body.classList.add(how === "move" ? "tw-dragging" : "tw-resizing");
    const move = (ev) => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      let { left, top, width, height } = r0;
      if (how === "move") { left += dx; top += dy; }
      if (how === "right" || how === "corner") width = Math.max(40, width + dx);
      if (how === "bottom" || how === "corner") height = Math.max(24, height + dy);
      // snap: moving tries all three vertical lines of the panel; resizing only the edge being pulled
      const sx = how === "bottom" ? null
        : snap(how === "move" ? [left, left + width / 2, left + width] : [left + width], lines.xs, ev.altKey);
      const sy = how === "right" ? null
        : snap(how === "move" ? [top, top + height / 2, top + height] : [top + height], lines.ys, ev.altKey);
      if (sx) { if (how === "move") left += sx.d; else width += sx.d; }
      if (sy) { if (how === "move") top += sy.d; else height += sy.d; }
      const rect = { left, top, width, height, right: left + width, bottom: top + height };
      v.place[k] = placeFrom(rect, c, {
        width: was.width || how === "right" || how === "corner",
        height: was.height || how === "bottom" || how === "corner",
      }, stretch);
      apply();
      vguide.hidden = !sx; guide.hidden = !sy;
      if (sx) vguide.style.left = `${sx.l.at}px`;
      if (sy) guide.style.top = `${sy.l.at}px`;
      const met = [sx && sx.l.name, sy && sy.l.name].filter(Boolean);
      chip.hidden = false;
      chip.textContent = `${label(k)}: ${placeText(v.place[k])}${met.length ? `, lined up with ${met.join(" and ")}` : ""}`;
      moveChip(ev);
    };
    const end = () => {
      removeEventListener("pointermove", move);
      document.body.classList.remove("tw-dragging", "tw-resizing");
      guide.hidden = true; vguide.hidden = true; chip.hidden = true; drag = null;
      live.textContent = v.place[k] ? `${label(k)}: ${placeText(v.place[k])}` : label(k);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", end, { once: true });
    addEventListener("pointercancel", end, { once: true });
  }
  function clearSize(k, edge) {
    const p = { ...(v.place[k] || {}) };
    if (edge !== "bottom") delete p.width;
    if (edge !== "right") delete p.height;
    if (Object.keys(p).length) v.place[k] = p; else delete v.place[k];
    apply();
  }
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => panel.classList.contains("open") && build());

  // ---- export ----
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
    const ta = document.createElement("textarea");
    ta.value = text; document.body.append(ta); ta.select();
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  }
  function changed() {
    return Object.keys(defaults).filter((k) => JSON.stringify(v[k]) !== JSON.stringify(defaults[k]));
  }
  panel.querySelector(".tw-copy").addEventListener("click", async () => {
    const diff = changed();
    const layout = diff.includes("layout")
      ? `\n   Layout (${A.layoutLabel || "desktop"}): ${Object.keys(COLS).map((c) => `${c} = ${names(v.layout[c])}`).join("; ")}.\n   Move the HTML blocks to this order; the CSS below does not do it.`
      : "";
    const placed = diff.includes("place") && Object.keys(v.place).length
      ? `\n   Floating panels: ${Object.entries(v.place).map(([k, p]) => `${label(k)} ${placeText(p)}`).join("; ")}.`
      : "";
    const head = `/* Changed from ${BASE}: ${diff.length ? diff.join(", ") : "nothing"}${layout}${placed}\n   Values: ${JSON.stringify(v)} */\n`;
    const ok = await copyText(head + css());
    note(ok ? `Copied (${diff.length} changed)` : "Couldn't copy");
  });
  panel.querySelector(".tw-reset").addEventListener("click", () => {
    v = structuredClone(defaults); apply(); applyLayout(); build();
    note(`Back to ${BASE}`);
  });

  window.tweaks = { values: () => v, css, arrange, set: (k, val) => { v[k] = val; apply(); if (k === "layout") applyLayout(); if (panel.classList.contains("open")) build(); } };
  if (!hasArrange && (hasCols || hasFloat)) console.warn("tweaks: arrange settings given but no { type: \"arrange\" } control to show them");
  apply();
  applyLayout();
  cfg.ready?.(v);
})();
