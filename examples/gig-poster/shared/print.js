// Print-like texture for designs drawn in SVG: paper grain, ink that bites into the paper with a
// slightly rough edge, speckle where the ink didn't take, halftone dots, and riso-style overprint.
// Everything is made in code; nothing is a photograph or a stock texture.
//
// Use: PRINT.defs(opts) returns <defs> content (filters and patterns) to put in an <svg>; the ids
// are prefixed so several designs can share a page. PRINT.halftone(...) returns circles.
window.PRINT = (() => {
  // Small seeded random, so a texture is the same on every render.
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  // Filters. `unit` is how many SVG units make one printed millimetre (or one phone pixel for the
  // social sizes), so grain keeps the same physical size at every format.
  function defs(p = "p", { unit = 1, seed = 7 } = {}) {
    const g = (n) => (n / unit).toFixed(4); // a frequency per unit
    return `
    <filter id="${p}-paper" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="${g(2.2)}" numOctaves="2" seed="${seed}" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 -2.2 1.2" result="grain"/>
      <feTurbulence type="fractalNoise" baseFrequency="${g(0.012)} ${g(0.03)}" numOctaves="3" seed="${seed + 3}" result="m"/>
      <feColorMatrix in="m" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 -0.6 0.24" result="mottle"/>
      <feTurbulence type="fractalNoise" baseFrequency="${g(0.08)} ${g(0.9)}" numOctaves="1" seed="${seed + 9}" result="f"/>
      <feColorMatrix in="f" type="matrix" values="0 0 0 0 0.4  0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 -3 1.12" result="fibre"/>
      <feMerge><feMergeNode in="mottle"/><feMergeNode in="fibre"/><feMergeNode in="grain"/></feMerge>
    </filter>
    <filter id="${p}-ink" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="${g(0.9)}" numOctaves="2" seed="${seed + 11}" result="edge"/>
      <feDisplacementMap in="SourceGraphic" in2="edge" scale="${(0.45 * unit).toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
      <feTurbulence type="fractalNoise" baseFrequency="${g(3)}" numOctaves="2" seed="${seed + 5}" result="spk"/>
      <feColorMatrix in="spk" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 14 -9.4" result="holes"/>
      <feComposite in="rough" in2="holes" operator="out" result="speckled"/>
      <feTurbulence type="fractalNoise" baseFrequency="${g(0.05)}" numOctaves="3" seed="${seed + 17}" result="dens"/>
      <feColorMatrix in="dens" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -0.35 1.12" result="cover"/>
      <feComposite in="speckled" in2="cover" operator="in"/>
    </filter>
    <filter id="${p}-inklight" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="${g(0.9)}" numOctaves="2" seed="${seed + 23}" result="edge"/>
      <feDisplacementMap in="SourceGraphic" in2="edge" scale="${(0.35 * unit).toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="${p}-cut" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
      <feTurbulence type="turbulence" baseFrequency="${g(0.35)}" numOctaves="2" seed="${seed + 29}" result="edge"/>
      <feDisplacementMap in="SourceGraphic" in2="edge" scale="${(1.1 * unit).toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="${p}-wood" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="${g(0.9)}" numOctaves="2" seed="${seed + 31}" result="edge"/>
      <feDisplacementMap in="SourceGraphic" in2="edge" scale="${(0.4 * unit).toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
      <feTurbulence type="fractalNoise" baseFrequency="${g(0.012)} ${g(0.55)}" numOctaves="3" seed="${seed + 37}" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4 3.9" result="streaks"/>
      <feComposite in="rough" in2="streaks" operator="in" result="grained"/>
      <feTurbulence type="fractalNoise" baseFrequency="${g(3)}" numOctaves="2" seed="${seed + 41}" result="spk"/>
      <feColorMatrix in="spk" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 12 -8" result="holes"/>
      <feComposite in="grained" in2="holes" operator="out"/>
    </filter>
    <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="${(6 * unit).toFixed(1)}"/>
    </filter>`;
  }

  // Halftone: dots on a grid at `angle` degrees, radius from tone(x, y) in 0..1 (1 = solid).
  // Returns SVG circles. `cell` is the dot pitch in SVG units.
  function halftone({ x0, y0, x1, y1, cell, angle = 15, tone, fill = "currentColor", min = 0.04 }) {
    const a = (angle * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + cell;
    const out = [];
    for (let v = -R; v <= R; v += cell) for (let u = -R; u <= R; u += cell) {
      const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
      if (x < x0 - cell || x > x1 + cell || y < y0 - cell || y > y1 + cell) continue;
      const t = tone(x, y);
      if (t < min) continue;
      // Area-true dots: radius grows with the square root of the tone; past 0.78 they merge.
      const r = cell * 0.5 * Math.sqrt(Math.min(1, t)) * 1.13;
      out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`);
    }
    return `<g fill="${fill}">${out.join("")}</g>`;
  }

  return { rng, defs, halftone };
})();
