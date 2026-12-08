// The final: 2c Lamplight with Stephen's tuned values baked in (from tweaks/values.css, his Copy
// values output, 7 December 2026). He tuned in dark mode, so the glow is his dark value, #cf852a.
// Open final.html?v=final&f=poster|feed|story|square to see one at full size.
(() => {
  const BAKED = {
    night: "#1f1813", light: "#f0e4c8", glow: "#cf852a", flame: "#e98a3a", wing: "#e2bf86",
    glowWidth: 0.98, glowHeight: 1, glowSoft: 0.9, warmth: 0.8, lines: 1.1,
    mothSize: 1.06, mothY: 0, lampSize: 1, lampY: 0,
    titleSize: 1, titleTracking: 0, titleGap: 0.2, plateLabel: true,
    dateSize: 1, dateStyle: "roman", venueSize: 1.08, ticketsSize: 1,
    grain: 0.6,
  };
  const C = window.DIRECTIONS["2c"];
  window.BAKED = BAKED;
  window.DIRECTIONS = {
    final: {
      name: "Final: Lamplight",
      blurb: "2c Lamplight with Stephen's tuning: a warmer, deeper amber light with a softer edge, slightly wider-spaced engraved lines, a bigger moth, a bigger venue line and more paper grain.",
      fixes: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      draw: (F, k) => C.draw(F, { ...k, tweak: BAKED }),
    },
  };
})();
