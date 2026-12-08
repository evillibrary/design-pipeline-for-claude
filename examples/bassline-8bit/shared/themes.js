// The skins. Each is a small palette (named colours), which colour plays which part (roles), and a
// few style choices. skin.js draws any of them; the tweaks panel edits them live.
// Parts a theme doesn't name fall back to a sensible neighbour (see FALLBACK in skin.js).
window.THEMES = {
  lcd: {
    name: "Pea-soup LCD",
    round: 1,
    blurb: "Four shades of green, like an early handheld's screen. The display spells out whatever you turn.",
    fixes: [1, 2, 4, 5, 6],
    palette: { darkest: "#1e2a14", dark: "#46602a", light: "#8ba348", lightest: "#c7d38e" },
    roles: {
      bg: "lightest", panel: "lightest", panelHi: "lightest", panelLo: "dark", line: "dark",
      ink: "darkest", inkDim: "dark", accent: "darkest", header: "darkest", headerInk: "lightest",
      screen: "light", screenInk: "darkest", screenDim: "dark", knob: "light", knobHi: "lightest",
      knobLo: "darkest", pointer: "darkest", keyWhite: "lightest", keyBlack: "darkest", keyDown: "light",
      keyLine: "darkest", keyLabel: "dark", meterLo: "darkest", meterMid: "darkest", meterHi: "darkest",
      meterOff: "lightest", groupLine: "dark",
    },
    style: { panel: "flat", knob: "dot", header: "bar", titleFont: "tall", labelFont: "regular", buttons: "outline", keys: "plain", showValues: false, grid: 0.12, scanlines: 0 },
  },

  console: {
    name: "Grey console",
    round: 1,
    blurb: "Grey plastic, black strips and one red, like a 1980s home console. Values sit under every knob.",
    fixes: [1, 2, 4, 5, 6],
    palette: { black: "#1b1b1d", charcoal: "#4a4846", grey: "#8f8c86", plastic: "#cfcbc2", white: "#f1eee6", red: "#c8202f" },
    roles: {
      bg: "plastic", panel: "plastic", panelHi: "white", panelLo: "grey", line: "grey", ink: "black",
      inkDim: "charcoal", accent: "red", header: "black", headerInk: "white", screen: "black",
      screenInk: "white", screenDim: "grey", knob: "black", knobHi: "charcoal", knobLo: "black",
      pointer: "white", keyWhite: "white", keyBlack: "black", keyBlackHi: "charcoal", keyDown: "red",
      keyLine: "charcoal", keyLabel: "grey", meterLo: "white", meterMid: "white", meterHi: "red",
      meterOff: "charcoal", groupLabel: "red", groupLine: "grey",
    },
    style: { panel: "bevel", knob: "dial", header: "bar", headerRule: true, titleFont: "tall", labelFont: "regular", buttons: "bevel", keys: "plain", showValues: true, grid: 0, scanlines: 0 },
  },

  arcade: {
    name: "Neon arcade",
    round: 1,
    blurb: "Neon on black with a chasing-light marquee and scanlines, like an arcade cabinet. Each knob is a ring of lights.",
    fixes: [1, 2, 4, 5, 6],
    palette: { night: "#0b0614", plum: "#1c1033", violet: "#3a2470", lilac: "#a596dc", pink: "#ff3d8b", cyan: "#2de2e6", yellow: "#ffd93d", white: "#f4f1ff" },
    roles: {
      bg: "night", panel: "plum", panelHi: "violet", panelLo: "night", line: "violet", ink: "white",
      inkDim: "lilac", accent: "pink", accent2: "cyan", accent3: "yellow", header: "night", headerInk: "pink",
      screen: "night", screenInk: "cyan", screenDim: "lilac", knob: "plum", knobHi: "violet",
      knobLo: "night", pointer: "yellow", keyWhite: "plum", keyBlack: "night", keyDown: "pink",
      keyLine: "cyan", keyLabel: "lilac", meterLo: "cyan", meterMid: "yellow", meterHi: "pink",
      meterOff: "violet", groupLabel: "yellow", groupLine: "violet",
    },
    style: { panel: "flat", knob: "arc", header: "marquee", titleFont: "tall", labelFont: "regular", buttons: "outline", keys: "outline", showValues: false, grid: 0, scanlines: 0.3 },
  },

  tracker: {
    name: "Blue tracker",
    round: 1,
    blurb: "A blue screen of hex numbers, like tracker software on an old home computer. Every value always shows, as hex and as a bar.",
    fixes: [1, 2, 4, 5],
    palette: { deep: "#141766", blue: "#2b2fa6", sky: "#6c72ee", pale: "#c9ccff", white: "#f2f2ff", yellow: "#f2e15a" },
    roles: {
      bg: "blue", panel: "blue", panelHi: "sky", panelLo: "deep", line: "sky", ink: "white",
      inkDim: "pale", accent: "yellow", header: "blue", headerInk: "white", screen: "deep",
      screenInk: "yellow", screenDim: "pale", knob: "deep", knobHi: "sky", knobLo: "deep",
      pointer: "yellow", keyWhite: "pale", keyBlack: "deep", keyDown: "yellow", keyLine: "deep",
      keyLabel: "blue", meterLo: "pale", meterMid: "pale", meterHi: "yellow", meterOff: "blue",
      groupLabel: "yellow", groupLine: "sky",
    },
    style: { panel: "flat", knob: "bar", header: "plain", titleFont: "tall", labelFont: "regular", buttons: "flat", keys: "plain", showValues: true, hex: true, grid: 0, scanlines: 0 },
  },

  sticker: {
    name: "Cartridge sticker",
    round: 1,
    blurb: "Primary colours, black outlines and a rainbow stripe, like a cartridge label. Each group of knobs has its own colour, so the filter is easy to find.",
    fixes: [1, 2, 3, 4, 5, 6],
    palette: { ink: "#1d1a17", grey: "#6d655a", cream: "#f3ead6", white: "#fffaf0", red: "#d83a28", yellow: "#f4b829", green: "#3a9f5a", blue: "#2d6fd4" },
    roles: {
      bg: "cream", panel: "white", panelHi: "white", panelLo: "cream", line: "ink", ink: "ink",
      inkDim: "grey", accent: "red", accent2: "yellow", accent3: "blue", accent4: "green",
      header: "cream", headerInk: "ink", screen: "ink", screenInk: "yellow", screenDim: "cream",
      knob: "red", knobHi: "white", knobLo: "ink", pointer: "ink", osc: "green", filter: "red", amp: "blue",
      keyWhite: "white", keyBlack: "ink", keyDown: "yellow", keyLine: "ink", keyLabel: "grey",
      meterLo: "green", meterMid: "yellow", meterHi: "red", meterOff: "grey", shadow: "ink",
      buttonOnInk: "white", groupLabel: "ink",
    },
    style: { panel: "outline", knob: "cap", header: "stripe", titleFont: "tall", labelFont: "regular", buttons: "outline", keys: "plain", showValues: false, groupColours: true, grid: 0, scanlines: 0 },
  },
};

// Round 2: three variants of the round-1 pick. Each names only what it changes ("extends").
Object.assign(window.THEMES, {
  "2a": {
    extends: "sticker", round: 2, name: "2a Values showing",
    blurb: "As picked, with every knob's value under its name, so you can read the whole sound at a glance.",
    fixes: [1, 2, 3, 4, 5, 6],
    style: { showValues: true },
  },
  "2b": {
    extends: "sticker", round: 2, name: "2b Bold labels",
    blurb: "As picked, with bold labels: heavier type that holds up better on a busy screen or a small laptop.",
    fixes: [2, 3, 4, 5, 6],
    style: { labelFont: "bold" },
  },
  "2c": {
    extends: "sticker", round: 2, name: "2c Night panel",
    blurb: "The same caps and stripe on a near-black panel, for a dim studio. The colours of the groups stand out more.",
    fixes: [2, 3, 4, 5, 6],
    palette: { coal: "#2b2723", sand: "#b9ae9c" },
    roles: {
      bg: "ink", panel: "coal", panelHi: "coal", panelLo: "ink", line: "grey", ink: "cream", inkDim: "sand",
      header: "ink", headerInk: "cream", screen: "ink", knobHi: "white", shadow: "ink", groupLabel: "cream",
      keyWhite: "cream", keyLabel: "grey", buttonOnInk: "white", pointer: "ink",
    },
  },
});

// The final skin: round 2's pick, 2a, as it is (the critique found nothing to change; see README).
// Tuned values pasted from the tweaks panel would be written in here.
window.THEMES.final = { extends: "2a", round: "final", name: "Final: Cartridge sticker", blurb: "2a with nothing changed after the critique. This is what the skin pack is made from.", fixes: [1, 2, 3, 4, 5, 6] };

// Resolve "extends": a theme is its parent with its own palette, roles and style laid over.
for (const [id, t] of Object.entries(window.THEMES)) {
  if (!t.extends) continue;
  const p = window.THEMES[t.extends];
  window.THEMES[id] = {
    ...p, ...t,
    palette: { ...p.palette, ...(t.palette || {}) },
    roles: { ...p.roles, ...(t.roles || {}) },
    style: { ...p.style, ...(t.style || {}) },
  };
}

// The friction list from the brief, for the comparison page.
window.FRICTION = {
  1: "Values only show in a small tooltip while hovering",
  2: "Labels are 9 px at 100% scale",
  3: "All seven knobs look alike, so Cutoff is hard to find",
  4: "No output meter",
  5: "Wave buttons are abbreviations (SQR, P25, P12, TRI)",
  6: "Knobs are 28 px across: small to grab",
};
