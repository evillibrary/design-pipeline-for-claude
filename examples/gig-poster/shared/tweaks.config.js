// The tweaks panel for 2c Lamplight (tweaks.html). Every control is one of 2c's choices; its
// starting value is round 2's (DIRECTIONS["2c"].defaults), so Reset puts the design back exactly.
// Changes are sent to the three frames (poster, feed post, story), which redraw. Copy values gives
// the values as CSS custom properties, to paste into chat for the bake-in (tweaks/values.css).
(function () {
  const d = window.DIRECTIONS["2c"].defaults;
  const col = (key, label) => ({ key, label, type: "colour", value: { light: d[key], dark: d[key] } });
  const range = (key, label, min, max, step, unit = "") => ({ key, label, type: "range", min, max, step, unit, value: d[key] });
  const controls = [
    { section: "Colours" },
    col("night", "Night (the ink)"),
    col("light", "Paper and lettering"),
    col("glow", "Lamplight"),
    col("flame", "Flame"),
    col("wing", "Moth's hindwing tint"),
    { section: "The light" },
    range("glowWidth", "Pool of light: width", 0.6, 1.4, 0.02, "×"),
    range("glowHeight", "Pool of light: height", 0.6, 1.3, 0.02, "×"),
    range("glowSoft", "Edge of the light: softness", 0.15, 1, 0.05),
    range("warmth", "Warmth of the light", 0, 1, 0.05),
    range("lines", "Engraved lines: spacing", 0.6, 1.8, 0.05, "×"),
    { section: "Moth and lamp" },
    range("mothSize", "Moth: size", 0.7, 1.3, 0.02, "×"),
    range("mothY", "Moth: up (−) or down (+)", -0.15, 0.15, 0.01),
    range("lampSize", "Lamp: size", 0.6, 1.6, 0.05, "×"),
    range("lampY", "Lamp: up (−) or down (+)", -0.15, 0.08, 0.01),
    { section: "Band name" },
    range("titleSize", "Size (1 = full width)", 0.7, 1, 0.01),
    range("titleTracking", "Letter spacing", -0.02, 0.2, 0.005, "em"),
    range("titleGap", "Space between the two lines", 0, 0.6, 0.02),
    { key: "plateLabel", label: "Show “Plate XIII.” above it", type: "check", value: d.plateLabel },
    { section: "Date and details" },
    range("dateSize", "Date: size (1 = full width)", 0.7, 1, 0.01),
    { key: "dateStyle", label: "Date: letters", type: "select", options: ["roman", "small caps", "italic"], value: d.dateStyle },
    range("venueSize", "Venue: size", 0.7, 1.2, 0.02, "×"),
    range("ticketsSize", "Doors and tickets: size", 0.7, 1.4, 0.02, "×"),
    { section: "Surface" },
    range("grain", "Paper grain", 0, 1, 0.05),
  ];
  // Plain values for the drawing. The panel keeps each colour as { light, dark } and edits the set
  // for the computer's current mode ("colours for dark" in its header). A poster has no dark mode,
  // so the drawing takes the set the panel is editing; reading only .light meant colour changes
  // made on a computer in dark mode never reached the designs.
  const isDark = () => {
    const t = document.documentElement.dataset.theme;
    return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  };
  const plain = (v) => Object.fromEntries(Object.keys(d).map((k) => [k, v[k] && typeof v[k] === "object" ? v[k][isDark() ? "dark" : "light"] : v[k]]));
  const send = (v) => document.querySelectorAll("iframe.stage").forEach((f) => f.contentWindow && f.contentWindow.postMessage({ tweak: plain(v) }, "*"));
  window.tweaksConfig = {
    base: "2c Lamplight (round 2)",
    store: "tweaks:moths-2c",
    controls,
    css: (v) => `:root {\n${Object.entries(plain(v)).map(([k, x]) => `  --${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}: ${typeof x === "string" && !x.startsWith("#") ? JSON.stringify(x) : x};`).join("\n")}\n}`,
    afterApply: send,
    ready: (v) => {
      send(v);
      // a frame that finishes loading later asks for the values
      addEventListener("message", (e) => { if (e.data && e.data.stageReady) send(window.tweaks.values()); });
      // if the computer switches between light and dark mode, redraw with that mode's colours
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => send(window.tweaks.values()));
    },
  };
})();
