// The two drawings every direction shares: the moth and the hurricane lamp. Each is drawn once as
// geometry plus a "tone" map (how dark each part of the wing or the lamp is), and then rendered in
// a print technique: engraved lines, linocut (white cuts in black), halftone dots, or flat shapes.
// So the set holds together while each direction prints it its own way.
//
// Moth space: body at 0,0, head up, wingspan about 1000 units. Lamp space: flame at 0,0, about
// 560 wide and 1200 tall. Every function returns an SVG fragment string.
window.ART = (() => {
  const TAU = Math.PI * 2;
  const f1 = (n) => Math.round(n * 10) / 10;

  // ---- geometry helpers ----
  // Smooth closed (or open) path through points: Catmull-Rom turned into cubic Beziers.
  function smooth(pts, closed = true, k = 1) {
    const n = pts.length, P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
      const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
      d += ` C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d + (closed ? "Z" : "");
  }
  // Dense points along the smooth curve (for point-in-shape tests and offsets).
  function sample(pts, closed = true, per = 12) {
    const n = pts.length, P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))], out = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (let s = 0; s < per; s++) {
        const t = s / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    if (!closed) out.push(pts[n - 1]);
    return out;
  }
  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function distToPolyline(pl, x, y) {
    let best = Infinity;
    for (let i = 0; i < pl.length - 1; i++) {
      const [ax, ay] = pl[i], [bx, by] = pl[i + 1], dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
    return best;
  }
  // A filled stroke whose width changes along its length: points [[x, y, w], ...].
  function taper(pts) {
    if (pts.length < 2) return "";
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const w = pts[i][2] / 2;
      L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
    }
    const ring = [...L, ...R.reverse()];
    return "M" + ring.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
  }
  // Split a run of [x, y, w] where w drops below `min`, and turn each piece into a tapered stroke.
  function strokes(run, min) {
    const out = []; let cur = [];
    for (const p of run) {
      if (p[2] >= min) cur.push(p);
      else { if (cur.length > 1) out.push(taper(cur)); cur = []; }
    }
    if (cur.length > 1) out.push(taper(cur));
    return out.join("");
  }
  const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const band = (d, w, soft) => 1 - smoothstep(w, w + soft, d); // 1 on the line, fading out

  // ---- the moth ----
  // Right-hand wings (mirrored for the left). Forewing sweeps up and out; hindwing tucks behind.
  const FW = [[16, -60], [70, -116], [160, -156], [262, -184], [362, -204], [440, -214], [486, -204], [490, -172],
    [470, -110], [438, -40], [400, 30], [364, 88], [326, 124], [262, 120], [192, 94], [122, 60], [62, 30], [22, 12]];
  const HW = [[18, 4], [92, 8], [190, 26], [276, 58], [326, 102], [340, 156], [324, 214], [286, 266], [228, 304],
    [164, 322], [104, 314], [58, 276], [30, 210], [16, 120]];
  const fwPoly = sample(FW), hwPoly = sample(HW);
  // The wing's lines (all invented, after the way real moth wings are marked).
  const LINES = {
    ante: sample([[128, -150], [112, -92], [124, -40], [98, 8], [86, 52]], false, 10),
    post: sample([[352, -206], [318, -150], [338, -98], [300, -40], [322, 10], [276, 60], [244, 110]], false, 10),
    sub: sample([[444, -212], [420, -160], [434, -110], [400, -50], [404, 0], [362, 56], [326, 122]], false, 10),
    hwBand: sample([[300, 66], [318, 150], [296, 228], [244, 284], [170, 306], [108, 298]], false, 10),
  };
  const ORB = [176, -84], REN = [258, -66], EYE = [196, 168];
  function fwTone(x, y) {
    let t = 0.42;
    const dA = distToPolyline(LINES.ante, x, y), dP = distToPolyline(LINES.post, x, y), dS = distToPolyline(LINES.sub, x, y);
    // between the two cross-lines the wing is darker (the median band); outside the post line, a pale band
    const sideP = x + (y + 200) * 0.18 > 300 + (y + 200) * -0.05 ? 1 : 0;
    if (dA > 0 && x > 110 && !sideP) t += 0.18;
    if (sideP) t -= 0.14 * band(dP, 10, 40);
    t += 0.45 * band(dA, 5, 9) + 0.5 * band(dP, 6, 10) + 0.22 * band(dS, 4, 12);
    t += 0.28 * smoothstep(-150, -214, y - x * 0.08);                    // darker along the leading edge
    t += 0.26 * (1 - smoothstep(20, 170, x + Math.abs(y + 20) * 0.35));   // furry root, fading out along the wing
    const o = Math.hypot(x - ORB[0], y - ORB[1]);                          // the ring spot
    t += 0.55 * band(Math.abs(o - 20), 4, 6) - 0.25 * (o < 16 ? 1 : 0);
    const r = Math.hypot((x - REN[0]) * 1.5, y - REN[1]);                  // the kidney spot
    t += 0.5 * band(Math.abs(r - 34), 5, 7) + 0.12 * (r < 30 ? 1 : 0);
    t += 0.2 * smoothstep(380, 470, x + y * 0.25);                         // dusky tip
    return Math.max(0, Math.min(1, t));
  }
  function hwTone(x, y) {
    let t = 0.3 + 0.28 * (1 - smoothstep(10, 190, x + Math.max(0, y - 100) * 0.25));
    t += 0.42 * band(distToPolyline(LINES.hwBand, x, y), 10, 18);
    const e = Math.hypot(x - EYE[0], y - EYE[1]);                          // the eye
    if (e < 66) {
      t = e < 20 ? 0.95 : e < 30 ? 0.2 : e < 50 ? 0.12 + 0.1 * smoothstep(30, 50, e) : 0.95;
      if (Math.hypot(x - EYE[0] + 7, y - EYE[1] + 8) < 6) t = 0;           // a glint in the pupil
    }
    t += 0.18 * band(e - 66, 0, 18) * -1;                                  // pale halo round the eye
    return Math.max(0, Math.min(1, t));
  }
  const fringe = (poly, from, to) => poly.slice(from, to);

  // Rays: lines that run out from the wing root along the veins, sampled with the tone.
  function rays(poly, tone, root, a0, a1, count, len) {
    const out = [];
    for (let i = 0; i <= count; i++) {
      const a = a0 + ((a1 - a0) * i) / count, run = [];
      // A slight bend, as veins curve toward the back of the wing.
      for (let s = 0; s <= len; s += 6) {
        const bend = 0.00018 * s * s * (i / count - 0.3);
        const x = root[0] + Math.cos(a + bend * 0.004) * s, y = root[1] + Math.sin(a + bend * 0.004) * s + bend;
        run.push([x, y, inside(poly, x, y) ? tone(x, y) : -1, Math.max(1, s * ((a1 - a0) / count))]);
      }
      out.push(run);
    }
    return out;
  }
  const FW_RAYS = rays(fwPoly, fwTone, [-160, -20], -0.43, 0.31, 118, 700);
  const HW_RAYS = rays(hwPoly, hwTone, [-140, 60], -0.27, 0.8, 104, 560);

  function body(style, ink, paper) {
    // Thorax, head, abdomen with segments; fur as short strokes.
    const abd = smooth([[0, 18], [26, 40], [30, 110], [24, 200], [14, 280], [0, 330], [-14, 280], [-24, 200], [-30, 110], [-26, 40]]);
    const thx = smooth([[0, -112], [34, -96], [44, -40], [36, 20], [0, 36], [-36, 20], [-44, -40], [-34, -96]]);
    const head = `<ellipse cx="0" cy="-128" rx="26" ry="22"/>`;
    const segs = [70, 120, 170, 215, 255, 292].map((y) => { const w = 30 - y * 0.075; return `M${-w} ${y} Q0 ${y + 9} ${w} ${y}`; }).join("");
    const rng = PRINT.rng(41);
    let fur = "";
    for (let i = 0; i < 90; i++) {
      const a = rng() * TAU, r = 20 + rng() * 26, x = Math.cos(a) * r * 0.9, y = -40 + Math.sin(a) * r * 1.5;
      const l = 10 + rng() * 14, ang = a + (rng() - 0.5) * 0.6;
      fur += taper([[x, y, 4], [x + Math.cos(ang) * l, y + Math.sin(ang) * l, 0.6]]);
    }
    if (style === "lino") return `<g fill="${ink}"><path d="${abd}"/><path d="${thx}"/>${head}</g>
      <path d="${segs}" fill="none" stroke="${paper}" stroke-width="5" stroke-linecap="round"/>
      <path d="${fur}" fill="${paper}" transform="scale(0.85)"/>`;
    if (style === "engrave") return `<path d="${fur}" fill="${ink}" transform="translate(0,-40) scale(1.25) translate(0,40)"/><g fill="${ink}"><path d="${abd}"/><path d="${thx}"/>${head}</g>
      <path d="${segs}" fill="none" stroke="${paper}" stroke-width="3.4" stroke-linecap="round"/><path d="${fur}" fill="${paper}" transform="translate(0,-40) scale(0.7) translate(0,40)"/>
      <path d="M-9 60 Q-12 180 -5 290" fill="none" stroke="${paper}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
    return `<g fill="${ink}"><path d="${abd}"/><path d="${thx}"/>${head}</g>`;
  }
  function antenna(side, ink, w = 1) {
    // Feathered (comb-like) antennae, curving out from the head.
    const shaft = sample([[6, -146], [30, -210], [74, -268], [132, -312], [170, -330]], false, 14);
    let d = "";
    shaft.forEach((p, i) => {
      if (i % 2 || i > shaft.length - 3) return;
      const q = shaft[Math.min(shaft.length - 1, i + 1)], ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const L = 26 * (1 - i / shaft.length) + 5;
      for (const s of [-1, 1]) d += taper([[p[0], p[1], 2.6 * w], [p[0] + Math.cos(ang + s * 1.0) * L, p[1] + Math.sin(ang + s * 1.0) * L, 0.5]]);
    });
    d += taper(shaft.map((p, i) => [p[0], p[1], (6 - (4 * i) / shaft.length) * w]));
    return `<path d="${d}" fill="${ink}" transform="scale(${side},1)"/>`;
  }

  // style: "engrave" | "lino" | "halftone" | "solid"
  // opts: ink, paper, accent (eye and band colour, optional), detail (0..1)
  function moth(style = "engrave", { ink = "#1b1714", paper = "#f2ead8", accent = null, id = "m" } = {}) {
    const fw = smooth(FW), hw = smooth(HW);
    const half = (inner) => `<g>${inner}</g><g transform="scale(-1,1)">${inner}</g>`;
    let wings = "";
    if (style === "engrave") {
      const r = (R, max) => R.map((run) => strokes(run.map(([x, y, t, sp]) => [x, y, t < 0 ? 0 : Math.min(max, 0.5 + t * t * sp * 0.95)]), 0.8)).join("");
      const lines = Object.values(LINES).map((pl) => taper(pl.map(([x, y], i) => [x, y, 2 + 2.5 * Math.sin((i / pl.length) * Math.PI)]))).join("");
      const eye = `<circle cx="${EYE[0]}" cy="${EYE[1]}" r="66" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="${EYE[0]}" cy="${EYE[1]}" r="20" fill="${ink}"/>`;
      const tint = accent ? `<g fill="${accent}" opacity=".55"><circle cx="${EYE[0]}" cy="${EYE[1]}" r="48"/></g>` : "";
      const one = `<path d="${hw}" fill="${paper}"/>${tint ? `<g clip-path="url(#${id}-hw)">${tint}</g>` : ""}<path d="${r(HW_RAYS, 5.4)}" fill="${ink}"/>${eye}<path d="${hw}" fill="none" stroke="${ink}" stroke-width="3.4"/>
        <path d="${fw}" fill="${paper}"/><path d="${r(FW_RAYS, 5.0)}" fill="${ink}"/><path d="${lines}" fill="${ink}" clip-path="url(#${id}-fw)"/>
        <circle cx="${ORB[0]}" cy="${ORB[1]}" r="20" fill="none" stroke="${ink}" stroke-width="4"/>
        <ellipse cx="${REN[0]}" cy="${REN[1]}" rx="23" ry="34" fill="none" stroke="${ink}" stroke-width="4.4" transform="rotate(14 ${REN[0]} ${REN[1]})"/>
        <path d="${fw}" fill="none" stroke="${ink}" stroke-width="3.6"/>${fringeTicks(fwPoly, 70, 150, ink, 1)}${fringeTicks(hwPoly, 40, 150, ink, 1)}`;
      wings = `<defs><clipPath id="${id}-hw"><path d="${hw}"/></clipPath><clipPath id="${id}-fw"><path d="${fw}"/></clipPath></defs>` + half(one);
    } else if (style === "lino") {
      // Black wings; the light parts are carved away as tapered white cuts.
      const cut = (R, max) => R.map((run) => strokes(run.map(([x, y, t, sp]) => [x, y, t < 0 ? 0 : Math.min(max, Math.pow(1 - t * 0.9, 1.25) * sp * 1.05)]), 1.6)).join("");
      // Chatter: the short marks a gouge leaves in the black where the carver cleared nearby.
      const chat = (R, seed) => { const g = PRINT.rng(seed); let d = ""; R.forEach((run, i) => { if (i % 3) return; for (let k = 4; k < run.length - 4; k += 9) { const [x, y, t] = run[k]; if (t > 0.55 && g() < 0.22) { const [x2, y2] = run[k + 3]; d += taper([[x, y, 0.4], [(x + x2) / 2, (y + y2) / 2, 3.2], [x2, y2, 0.4]]); } } }); return d; };
      const lines = Object.values(LINES).map((pl) => taper(pl.map(([x, y], i) => [x, y, 1 + 3.5 * Math.sin((i / pl.length) * Math.PI)]))).join("");
      const one = `<path d="${hw}" fill="${ink}"/><path d="${cut(HW_RAYS, 9)}" fill="${paper}"/>
        <circle cx="${EYE[0]}" cy="${EYE[1]}" r="52" fill="${accent || paper}"/><circle cx="${EYE[0]}" cy="${EYE[1]}" r="40" fill="${ink}"/><circle cx="${EYE[0]}" cy="${EYE[1]}" r="30" fill="${accent || paper}"/><circle cx="${EYE[0]}" cy="${EYE[1]}" r="18" fill="${ink}"/><circle cx="${EYE[0] - 6}" cy="${EYE[1] - 7}" r="5" fill="${paper}"/>
        <path d="${fw}" fill="${ink}"/><path d="${cut(FW_RAYS, 8)}" fill="${paper}"/><path d="${chat(FW_RAYS, 5)}${chat(HW_RAYS, 9)}" fill="${paper}" opacity=".9"/><path d="${lines}" fill="${paper}" clip-path="url(#${id}-lfw)"/>
        <circle cx="${ORB[0]}" cy="${ORB[1]}" r="21" fill="${ink}"/><circle cx="${ORB[0]}" cy="${ORB[1]}" r="12" fill="${accent || paper}"/>
        <ellipse cx="${REN[0]}" cy="${REN[1]}" rx="24" ry="36" fill="${ink}" transform="rotate(14 ${REN[0]} ${REN[1]})"/><ellipse cx="${REN[0]}" cy="${REN[1]}" rx="11" ry="22" fill="${accent || paper}" transform="rotate(14 ${REN[0]} ${REN[1]})"/>
        ${fringeTicks(fwPoly, 70, 150, paper, 1.4)}${fringeTicks(hwPoly, 40, 150, paper, 1.4)}`;
      wings = `<defs><clipPath id="${id}-lfw"><path d="${fw}"/></clipPath></defs>` + half(one);
    } else if (style === "halftone") {
      const dots = (poly, tone) => PRINT.halftone({ x0: 0, y0: -230, x1: 500, y1: 340, cell: 13, angle: 22, tone: (x, y) => (inside(poly, x, y) ? tone(x, y) : 0) });
      const one = `${dots(hwPoly, hwTone)}${dots(fwPoly, fwTone)}<path d="${hw}" fill="none" stroke="${ink}" stroke-width="3"/><path d="${fw}" fill="none" stroke="${ink}" stroke-width="3"/>`;
      wings = `<g fill="${ink}" color="${ink}">${half(one)}</g>`;
    } else {
      wings = `<g fill="${ink}">${half(`<path d="${hw}"/><path d="${fw}"/>`)}</g>`;
    }
    const bodyStyle = style === "halftone" ? "solid" : style;
    return `<g class="moth">${antenna(1, ink, style === "engrave" ? 0.8 : 1)}${antenna(-1, ink, style === "engrave" ? 0.8 : 1)}${wings}${body(bodyStyle, ink, paper)}</g>`;
  }
  // Fringe: short ticks along the outer edge of a wing, between two sample indices.
  function fringeTicks(poly, from, to, colour, w) {
    let d = "";
    for (let i = from; i < Math.min(to, poly.length - 1); i += 2) {
      const [x, y] = poly[i], [x2, y2] = poly[i + 1];
      const nx = y2 - y, ny = -(x2 - x), l = Math.hypot(nx, ny) || 1;
      const L = i % 6 < 2 ? 14 : 8;
      d += taper([[x - (nx / l) * 2, y - (ny / l) * 2, 3 * w], [x + (nx / l) * L, y + (ny / l) * L, 0.4]]);
    }
    return `<path d="${d}" fill="${colour}"/>`;
  }
  // A small moth at rest, wings folded into a delta (for swarms and marks).
  function smallMoth(ink, { paper = null, tilt = 0.75 } = {}) {
    // The same wing shapes as the big moth, as a silhouette; `tilt` narrows the wings as if seen
    // a little from the side in flight. A couple of pale cuts keep it from reading as a blob.
    const fw = smooth(FW), hw = smooth(HW);
    const cuts = paper ? `<path d="${taper(LINES.post.map(([x, y], i) => [x, y, 10 * Math.sin((i / LINES.post.length) * Math.PI)]))}" fill="${paper}"/><circle cx="${EYE[0]}" cy="${EYE[1]}" r="30" fill="${paper}"/><circle cx="${EYE[0]}" cy="${EYE[1]}" r="16" fill="${ink}"/>` : "";
    const half = `<path d="${hw}"/><path d="${fw}"/>${cuts}`;
    return `<g fill="${ink}"><g transform="scale(${tilt},1)">${half}</g><g transform="scale(${-tilt},1)">${half}</g>
      <ellipse cx="0" cy="-30" rx="40" ry="80"/><path d="M-26 30 Q0 340 26 30Z"/><circle cx="0" cy="-124" r="26"/>
      <path d="M-8 -140 Q-50 -250 -150 -320 M8 -140 Q50 -250 150 -320" fill="none" stroke="${ink}" stroke-width="12" stroke-linecap="round"/></g>`;
  }

  // ---- the hurricane lamp ----
  // Profiles (right half), in lamp space with the flame at 0,0.
  const GLOBE = [[86, -330], [118, -296], [168, -226], [192, -140], [194, -40], [178, 60], [140, 140], [100, 180]];
  const FOUNT = [[150, 238], [196, 250], [234, 282], [246, 330], [240, 378], [226, 404]];
  const lampParts = {
    globe: smooth([...GLOBE, ...GLOBE.slice().reverse().map(([x, y]) => [-x, y])]),
    fount: smooth([...FOUNT, [238, 404], [244, 428], [-244, 428], [-238, 404], ...FOUNT.slice().reverse().map(([x, y]) => [-x, y])]),
  };
  function lamp(style = "lino", { ink = "#1b1714", paper = "#f2ead8", glass = null, flame = "#f0832a", core = "#ffd36b", id = "l" } = {}) {
    const P = lampParts, g = [];
    const tube = (s) => `M${s * 226} 296 C${s * 232} 120 ${s * 236} -200 ${s * 222} -410 L${s * 196} -440`;
    const bail = "M-222 -430 C-236 -560 -150 -720 0 -726 C150 -720 236 -560 222 -430";
    const flameD = smooth([[0, -150], [26, -92], [40, -30], [34, 20], [14, 48], [-14, 48], [-34, 20], [-40, -30], [-26, -92]]);
    const coreD = smooth([[0, -86], [16, -40], [18, 8], [0, 34], [-18, 8], [-16, -40]]);
    if (style === "lino" || style === "solid") {
      const cutW = style === "lino" ? 1 : 0;
      // Structure in ink; glass left open so the light shows; highlights carved as white cuts.
      g.push(`<path d="${bail}" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>`);
      g.push(`<path d="M-60 -726 h120" stroke="${ink}" stroke-width="34" stroke-linecap="round"/>`);
      g.push(`<path d="${tube(1)}${tube(-1)}" fill="none" stroke="${ink}" stroke-width="30" stroke-linecap="round"/>`);
      // top: hood, vent band, plate
      g.push(`<path d="M-200 -430 L-150 -500 C-100 -540 100 -540 150 -500 L200 -430 Z" fill="${ink}"/>`);
      g.push(`<rect x="-240" y="-450" width="480" height="34" rx="10" fill="${ink}"/>`);
      g.push(`<path d="M-70 -540 C-60 -600 60 -600 70 -540 Z" fill="${ink}"/>`);
      g.push(`<path d="M-110 -416 L-100 -340 L100 -340 L110 -416 Z" fill="${ink}"/>`);
      // globe: glass, a tint if given, and its edge
      g.push(`<path d="${P.globe}" fill="${glass || paper}"/>`);
      g.push(`<path d="${P.globe}" fill="none" stroke="${ink}" stroke-width="14"/>`);
      // guard wires over the glass
      g.push(`<g fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"><path d="M0 -334 C2 -200 2 60 0 186"/><path d="M-96 -320 C-176 -220 -176 80 -96 172"/><path d="M96 -320 C176 -220 176 80 96 172"/><path d="M-190 -60 C-120 -36 120 -36 190 -60"/></g>`);
      // flame
      g.push(`<path d="${flameD}" fill="${flame}"/><path d="${coreD}" fill="${core}"/>`);
      g.push(`<rect x="-14" y="44" width="28" height="30" fill="${ink}"/>`);
      // burner, collar, fount
      g.push(`<path d="M-108 180 L108 180 L128 214 L150 240 L-150 240 L-128 214 Z" fill="${ink}"/>`);
      g.push(`<circle cx="168" cy="210" r="22" fill="${ink}"/><rect x="128" y="204" width="40" height="12" fill="${ink}"/>`);
      g.push(`<path d="${P.fount}" fill="${ink}"/>`);
      if (cutW) {
        // carved highlights: on the fount's shoulder, down the tubes, round the hood, on the glass
        g.push(`<g fill="${paper}">${taper([[-200, 300, 0.5], [-150, 268, 9], [-60, 254, 10], [20, 254, 6], [60, 256, 0.5]])}${taper([[-226, 356, 0.5], [-200, 384, 6], [-150, 396, 0.5]])}
          ${taper([[-212, 200, 0.5], [-216, 0, 7], [-214, -300, 6], [-208, -400, 0.5]])}${taper([[-170, -470, 0.5], [-120, -508, 7], [-40, -522, 0.5]])}
          ${taper([[-150, -200, 0.5], [-166, -120, 9], [-166, -20, 8], [-154, 60, 0.5]])}${taper([[-130, -260, 0.5], [-148, -230, 5], [-156, -200, 0.5]])}
          ${taper([[-90, 196, 0.5], [0, 194, 6], [90, 196, 0.5]])}</g>`);
        // rim lines on the fount
        g.push(`<g fill="none" stroke="${paper}" stroke-width="5"><path d="M-232 410 C-120 420 120 420 232 410"/><path d="M-160 246 C-60 238 60 238 160 246"/></g>`);
      }
    } else if (style === "engrave") {
      // Line engraving: the round parts shaded with vertical lines that thicken toward the shadow side.
      const shade = (x0, x1, y0, y1, outline, step = 9, max = 5.5) => {
        let d = "";
        for (let x = x0; x <= x1; x += step) {
          const u = (x - x0) / (x1 - x0); // 0 left .. 1 right
          const t = 0.15 + 0.85 * Math.pow(Math.abs(u - 0.28) / 0.72, 1.4);
          const run = [];
          for (let y = y0; y <= y1; y += 8) run.push([x, y, inside(outline, x, y) ? t * max : 0]);
          d += strokes(run, 0.9);
        }
        return d;
      };
      const fountPoly = sample([...FOUNT, [238, 404], [244, 428], [-244, 428], [-238, 404], ...FOUNT.slice().reverse().map(([x, y]) => [-x, y])]);
      g.push(`<path d="${bail}" fill="none" stroke="${ink}" stroke-width="8"/><path d="M-60 -726 h120" stroke="${ink}" stroke-width="22" stroke-linecap="round"/>`);
      g.push(`<path d="${tube(1)}${tube(-1)}" fill="none" stroke="${ink}" stroke-width="24" stroke-linecap="round"/><path d="${tube(1)}${tube(-1)}" fill="none" stroke="${paper}" stroke-width="12"/>`);
      g.push(`<path d="${shade(222, 236, 290, -400, [[220, 300], [238, 300], [238, -420], [220, -420]], 5, 4)}" fill="${ink}"/>`);
      g.push(`<path d="M-200 -430 L-150 -500 C-100 -540 100 -540 150 -500 L200 -430 Z" fill="${paper}" stroke="${ink}" stroke-width="6"/>`);
      g.push(`<path d="${shade(-200, 200, -540, -430, [[-200, -430], [-150, -500], [0, -530], [150, -500], [200, -430]], 10, 6)}" fill="${ink}"/>`);
      g.push(`<rect x="-240" y="-450" width="480" height="34" rx="10" fill="${ink}"/><path d="M-70 -540 C-60 -600 60 -600 70 -540 Z" fill="${ink}"/>`);
      g.push(`<path d="M-110 -416 L-100 -340 L100 -340 L110 -416 Z" fill="${paper}" stroke="${ink}" stroke-width="6"/><g fill="${ink}">${[-70, -35, 0, 35, 70].map((x) => `<rect x="${x - 7}" y="-400" width="14" height="40" rx="7"/>`).join("")}</g>`);
      g.push(`<path d="${P.globe}" fill="${glass || paper}" stroke="${ink}" stroke-width="6"/>`);
      g.push(`<g fill="${ink}">${taper([[-150, -220, 0.5], [-172, -120, 4], [-172, -10, 4], [-156, 70, 0.5]])}${taper([[140, -230, 0.5], [176, -100, 6], [170, 40, 6], [130, 130, 0.5]])}</g>`);
      g.push(`<g fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"><path d="M0 -334 C2 -200 2 60 0 186"/><path d="M-96 -320 C-176 -220 -176 80 -96 172"/><path d="M96 -320 C176 -220 176 80 96 172"/><path d="M-190 -60 C-120 -36 120 -36 190 -60"/></g>`);
      g.push(`<path d="${flameD}" fill="${flame}" stroke="${ink}" stroke-width="4"/><path d="${coreD}" fill="${core}"/><rect x="-12" y="44" width="24" height="30" fill="${ink}"/>`);
      g.push(`<path d="M-108 180 L108 180 L128 214 L150 240 L-150 240 L-128 214 Z" fill="${paper}" stroke="${ink}" stroke-width="6"/>`);
      g.push(`<path d="${shade(-150, 150, 180, 240, [[-108, 180], [108, 180], [150, 240], [-150, 240]], 9, 5)}" fill="${ink}"/>`);
      g.push(`<circle cx="168" cy="210" r="20" fill="${ink}"/>`);
      g.push(`<path d="${P.fount}" fill="${paper}" stroke="${ink}" stroke-width="6"/><path d="${shade(-246, 246, 236, 430, fountPoly, 9, 6.5)}" fill="${ink}"/>`);
      g.push(`<g fill="none" stroke="${ink}" stroke-width="5"><path d="M-232 404 C-120 414 120 414 232 404"/><path d="M-160 246 C-60 238 60 238 160 246"/></g>`);
    }
    return `<g class="lamp">${g.join("")}</g>`;
  }

  // Light from the flame: rays carved out of a block, for the linocut. Returns white tapered cuts.
  function rays2(n, r0, r1, seed = 3, wmax = 26) {
    const rng = PRINT.rng(seed);
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (rng() - 0.5) * 0.05, len = r1 * (0.7 + rng() * 0.3), w = wmax * (0.55 + rng() * 0.45);
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const r = r0 + ((len - r0) * s) / 10, wobble = (rng() - 0.5) * 3;
        pts.push([Math.cos(a) * r + wobble, Math.sin(a) * r + wobble, w * Math.sin(Math.PI * Math.min(1, 0.15 + s / 11)) * (1 - s / 12)]);
      }
      d += taper(pts);
    }
    return d;
  }

  return { moth, smallMoth, lamp, rays: rays2, smooth, sample, taper, inside, strokes, distToPolyline, rng: (s) => PRINT.rng(s) };
})();
