// The tweaks panel for the skin on plugin.html?theme=<id>&tweak. Built from the theme itself:
// every palette colour, and every style choice skin.js knows. Changes go straight to the drawing
// through afterApply; Copy values gives the changed values to paste into chat for the bake-in.
(function () {
  const base = window.baseTheme, st = base.style, id = new URLSearchParams(location.search).get("theme") || "lcd";
  const controls = [{ section: "Palette" }];
  for (const [name, hex] of Object.entries(base.palette)) controls.push({ key: "pal_" + name, label: name, type: "colour", value: { light: hex, dark: hex } });
  controls.push(
    { section: "Pieces" },
    { key: "knob", label: "Knob", type: "select", options: ["dot", "dial", "arc", "bar", "cap"], value: st.knob },
    { key: "buttons", label: "Buttons", type: "select", options: ["outline", "bevel", "flat"], value: st.buttons },
    { key: "panel", label: "Panels", type: "select", options: ["flat", "bevel", "outline"], value: st.panel },
    { key: "header", label: "Header", type: "select", options: ["bar", "marquee", "stripe", "plain"], value: st.header },
    { key: "keys", label: "Keys", type: "select", options: ["plain", "outline"], value: st.keys },
    { section: "Type and values" },
    { key: "titleFont", label: "Title", type: "select", options: ["tall", "bold", "regular"], value: st.titleFont },
    { key: "labelFont", label: "Labels", type: "select", options: ["regular", "bold"], value: st.labelFont },
    { key: "showValues", label: "Value under every knob", type: "check", value: !!st.showValues },
    { key: "hex", label: "Values in hex too", type: "check", value: !!st.hex },
    { key: "groupColours", label: "A colour per group of knobs", type: "check", value: !!st.groupColours },
    { section: "Screen effects" },
    { key: "scanlines", label: "Scanlines", type: "range", min: 0, max: 0.6, step: 0.05, value: st.scanlines || 0, unit: "" },
    { key: "grid", label: "LCD pixel grid", type: "range", min: 0, max: 0.4, step: 0.02, value: st.grid || 0, unit: "" },
  );

  function themeFrom(v) {
    const t = JSON.parse(JSON.stringify(base));
    for (const name of Object.keys(t.palette)) t.palette[name] = v["pal_" + name].light;
    for (const k of ["knob", "buttons", "panel", "header", "keys", "titleFont", "labelFont", "showValues", "hex", "groupColours", "scanlines", "grid"]) t.style[k] = v[k];
    return t;
  }

  window.tweaksConfig = {
    base: base.name,
    store: "tweaks:8bit-" + id,
    controls,
    // Nothing for the page's CSS: the canvas is redrawn instead. The comment carries the whole
    // theme, so a pasted export can be baked in exactly.
    css: (v) => `/* theme ${id}: ${JSON.stringify({ palette: themeFrom(v).palette, style: themeFrom(v).style })} */`,
    afterApply: (v) => window.applyTheme(themeFrom(v)),
    ready: (v) => window.applyTheme(themeFrom(v)),
  };
})();
