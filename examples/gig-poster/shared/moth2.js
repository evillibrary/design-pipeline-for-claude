// Round 2's moth: the same idea as art.js's moth, redrawn so it can't be mistaken for a butterfly.
//   - Wings set like a pinned specimen: broad forewings swept forward, smaller hindwings tucked
//     under them (a butterfly's big rounded hindwings are what made round 1's read wrong).
//   - Broad, feathered (bipectinate) antennae, short, like a fern frond.
//   - A stout, furry body: wide thorax with a collar of fur, a thick abdomen with a tail tuft,
//     a hairy outline.
// Engraved only: tone is made by lines that run out from the wing root and thicken where the wing
// is dark. Optional hand-colouring (washes laid under the lines, a little off-register).
// Moth space: body at 0,0, head up, wingspan about 1000 units. Adds ART.moth2 and ART.moth2Shadow.
(() => {
  const { smooth, sample, taper, inside, strokes, distToPolyline } = ART;
  const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const band = (d, w, soft) => 1 - sst(w, w + soft, d);
  // x of a top-to-bottom polyline at height y
  const lineX = (pl, y) => {
    if (y <= pl[0][1]) return pl[0][0];
    for (let i = 0; i < pl.length - 1; i++) if (y <= pl[i + 1][1]) { const [ax, ay] = pl[i], [bx, by] = pl[i + 1]; return ax + ((bx - ax) * (y - ay)) / (by - ay || 1); }
    return pl[pl.length - 1][0];
  };

  // Right-hand wings.
  const FW = [[18, -74], [90, -120], [190, -152], [300, -172], [400, -182], [462, -180], [496, -160], [492, -124], [466, -54], [428, 18], [380, 86], [336, 128], [272, 124], [200, 98], [130, 64], [70, 34], [26, 14]];
  const HW = [[20, 0], [100, 18], [192, 48], [264, 92], [300, 142], [298, 198], [262, 246], [200, 274], [134, 278], [80, 254], [42, 204], [20, 120]];
  const fwPoly = sample(FW), hwPoly = sample(HW);
  const LINES = {
    ante: sample([[134, -146], [118, -92], [130, -40], [104, 12], [94, 56]], false, 10),
    post: sample([[352, -178], [322, -128], [342, -80], [306, -26], [324, 24], [284, 80], [262, 124]], false, 10),
    sub: sample([[444, -178], [418, -132], [434, -86], [400, -30], [404, 20], [362, 78], [338, 126]], false, 10),
    hwBand: sample([[262, 92], [284, 150], [266, 210], [214, 252], [144, 264], [94, 240]], false, 10),
  };
  const ORB = [196, -74], REN = [262, -52], EYE = [168, 186];

  function fwTone(x, y) {
    let t = 0.36;
    const xa = lineX(LINES.ante, y), xp = lineX(LINES.post, y), xs = lineX(LINES.sub, y);
    if (x < xa) t += 0.12;                       // basal area
    else if (x < xp) t += 0.22;                  // median band, the darkest field
    else if (x < xs) t -= 0.07;                  // pale band outside the post line
    else t += 0.08;                              // dusky margin
    t += 0.5 * band(distToPolyline(LINES.ante, x, y), 5, 8) + 0.55 * band(distToPolyline(LINES.post, x, y), 6, 9) + 0.3 * band(distToPolyline(LINES.sub, x, y), 4, 10);
    t += 0.3 * sst(34, 0, y + 74 + 0.27 * x);   // dark along the leading edge
    t += 0.3 * (1 - sst(10, 150, x + Math.abs(y + 30) * 0.4)); // fur at the root
    const o = Math.hypot(x - ORB[0], y - ORB[1]);
    t += 0.6 * band(Math.abs(o - 18), 4, 5) - 0.3 * (o < 13 ? 1 : 0);
    const r = Math.hypot((x - REN[0]) * 1.5, y - REN[1]);
    t += 0.55 * band(Math.abs(r - 32), 5, 6) + 0.15 * (r < 28 ? 1 : 0);
    t += 0.25 * sst(420, 500, x - y * 0.35);    // dark apex
    return Math.max(0, Math.min(1, t));
  }
  function hwTone(x, y) {
    let t = 0.26 + 0.34 * (1 - sst(10, 170, x + Math.max(0, y - 80) * 0.3));
    t += 0.45 * band(distToPolyline(LINES.hwBand, x, y), 9, 14);
    const e = Math.hypot(x - EYE[0], y - EYE[1]);
    if (e < 44) t = e < 13 ? 0.95 : e < 20 ? 0.12 : e < 32 ? 0.2 : 0.95;
    if (Math.hypot(x - EYE[0] + 4, y - EYE[1] + 5) < 4) t = 0;
    return Math.max(0, Math.min(1, t));
  }
  function rays(poly, tone, root, a0, a1, count, len) {
    const out = [];
    for (let i = 0; i <= count; i++) {
      const a = a0 + ((a1 - a0) * i) / count, run = [];
      for (let s = 0; s <= len; s += 5) {
        const bend = 0.00016 * s * s * (i / count - 0.35);
        const x = root[0] + Math.cos(a) * s, y = root[1] + Math.sin(a) * s + bend;
        run.push([x, y, inside(poly, x, y) ? tone(x, y) : -1, Math.max(1, s * ((a1 - a0) / count))]);
      }
      out.push(run);
    }
    return out;
  }
  const FW_RAYS = rays(fwPoly, fwTone, [-170, -30], -0.42, 0.36, 128, 720);
  const HW_RAYS = rays(hwPoly, hwTone, [-150, 40], -0.22, 0.98, 104, 520);

  // The body.
  const THX = [[0, -118], [40, -110], [60, -72], [62, -20], [48, 22], [0, 38], [-48, 22], [-62, -20], [-60, -72], [-40, -110]];
  const ABD = [[0, 20], [36, 38], [46, 92], [42, 160], [32, 220], [16, 262], [0, 274], [-16, 262], [-32, 220], [-42, 160], [-46, 92], [-36, 38]];
  const thxPoly = sample(THX, true, 8), abdPoly = sample(ABD, true, 8);
  function fur(poly, rng, { len = 18, back = 0.5, w = 4, every = 1, cx = 0, cy = 0 }) {
    let d = "";
    poly.forEach(([x, y], i) => {
      if (i % every) return;
      for (let k = 0; k < 2; k++) {
        const out = Math.atan2(y - cy, x - cx), ang = out + (rng() - 0.5) * 0.7 + back * Math.sign(Math.cos(out)) * 0.3 * (y > cy ? 1 : -1);
        const l = len * (0.6 + rng() * 0.8), sx = x - Math.cos(out) * 4, sy = y - Math.sin(out) * 4;
        d += taper([[sx, sy, w], [sx + Math.cos(ang) * l * 0.5, sy + Math.sin(ang) * l * 0.5 + l * 0.12, w * 0.6], [sx + Math.cos(ang) * l, sy + Math.sin(ang) * l + l * 0.3, 0.3]]);
      }
    });
    return d;
  }
  function body(ink, paper, wash) {
    const rng = PRINT.rng(77);
    const thx = smooth(THX), abd = smooth(ABD);
    const head = `<ellipse cx="0" cy="-132" rx="30" ry="22"/>`;
    // hairy outline, in ink
    const hair = fur(thxPoly, rng, { len: 22, cy: -40 }) + fur(abdPoly, rng, { len: 16, cy: 140, every: 2 })
      + fur(sample([[0, -150], [26, -142], [30, -126], [0, -112], [-30, -126], [-26, -142]], true, 6), rng, { len: 12, cy: -132, w: 3 });
    // tail tuft
    let tuft = "";
    for (let i = 0; i < 14; i++) { const x = (rng() - 0.5) * 30, a = Math.PI / 2 + (rng() - 0.5) * 0.9, l = 26 + rng() * 22; tuft += taper([[x, 252, 5], [x + Math.cos(a) * l, 252 + Math.sin(a) * l, 0.3]]); }
    // engraved fur: ink strokes following the form, dense on the shadow (right) side and along the
    // edges, sparse where the light falls (left of centre)
    let strokesD = "";
    for (let i = 0; i < 1400; i++) {
      const thxPart = i < 420, y = thxPart ? -116 + rng() * 150 : 30 + rng() * 240;
      const half = thxPart ? 60 * Math.sqrt(Math.max(0, 1 - ((y + 40) / 80) ** 2)) : Math.max(8, 44 - Math.max(0, y - 90) * 0.17);
      const x = (rng() * 2 - 1) * half;
      if (!inside(thxPart ? thxPoly : abdPoly, x, y)) continue;
      const u = x / half; // -1 lit edge .. +1 shadow edge
      const dark = (wash ? 0.18 : 0.42) + 0.8 * Math.max(0, u + 0.15) + 0.45 * Math.max(0, Math.abs(u) - 0.7) / 0.3;
      if (rng() > dark) continue;
      const a = thxPart ? Math.atan2(y + 40, x * 0.8) + 0.5 : Math.PI / 2 + u * 0.5, l = thxPart ? 10 + rng() * 12 : 7 + rng() * 7;
      strokesD += taper([[x, y, 0.3], [x + Math.cos(a) * l * 0.45, y + Math.sin(a) * l * 0.45, 2.2 + dark], [x + Math.cos(a) * l, y + Math.sin(a) * l, 0.3]]);
    }
    // the collar: a ridge of fur across the front of the thorax, in shadow underneath
    const collar = taper([[-50, -86, 0.5], [-24, -78, 5], [0, -76, 6], [24, -78, 5], [50, -86, 0.5]]);
    // the segments of the abdomen: dark seams
    const segs = [64, 104, 144, 182, 216, 246].map((y) => { const w = Math.max(10, 44 - Math.max(0, y - 90) * 0.17); return taper([[-w, y - 3, 0.5], [-w * 0.5, y + 3, 3], [0, y + 5, 3.6], [w * 0.5, y + 3, 3.6], [w, y - 3, 0.8]]); }).join("");
    const ground = wash || paper;
    return `<path d="${hair}${tuft}" fill="${ink}"/><g fill="${ground}" stroke="${ink}" stroke-width="3"><path d="${abd}"/><path d="${thx}"/></g>
      <g fill="${ink}">${head}<path d="${strokesD}${collar}${segs}"/></g>
      <circle cx="-12" cy="-138" r="5" fill="${paper}" opacity=".8"/>`;
  }
  // halo: a paper-coloured edge round the antennae, so they still read against a dark ground
  function antenna(ink, halo = null, hw = 7) {
    const shaft = sample([[8, -148], [30, -196], [64, -236], [104, -264], [146, -278]], false, 9);
    const n = shaft.length;
    let d = "";
    shaft.forEach((p, i) => {
      if (i >= n - 2) return;
      const q = shaft[i + 1], ang = Math.atan2(q[1] - p[1], q[0] - p[0]), u = i / n;
      const L = 6 + 34 * Math.sin(Math.PI * Math.pow(u, 0.55)) * (1 - u * 0.3);
      for (const s of [-1, 1]) {
        const a = ang + s * 0.78, l = L * (s > 0 ? 1 : 0.85);
        d += taper([[p[0], p[1], 1.8], [p[0] + Math.cos(a) * l * 0.55, p[1] + Math.sin(a) * l * 0.55, 1.1], [p[0] + Math.cos(a - s * 0.18) * l, p[1] + Math.sin(a - s * 0.18) * l, 0.25]]);
      }
    });
    d += taper(shaft.map((p, i) => [p[0], p[1], 6 - (3.6 * i) / n]));
    const edge = halo ? `<g fill="${halo}" stroke="${halo}" stroke-width="${hw}" stroke-linejoin="round"><path d="${d}"/><path d="${d}" transform="scale(-1,1)"/></g>` : "";
    return `${edge}<path d="${d}" fill="${ink}"/><path d="${d}" fill="${ink}" transform="scale(-1,1)"/>`;
  }
  function fringe(poly, from, to, ink) {
    let d = "";
    for (let i = from; i < Math.min(to, poly.length - 1); i += 2) {
      const [x, y] = poly[i], [x2, y2] = poly[i + 1];
      const nx = y2 - y, ny = -(x2 - x), l = Math.hypot(nx, ny) || 1, L = i % 6 < 2 ? 13 : 7;
      d += taper([[x - (nx / l) * 2, y - (ny / l) * 2, 2.6], [x + (nx / l) * L, y + (ny / l) * L, 0.3]]);
    }
    return `<path d="${d}" fill="${ink}"/>`;
  }

  // opts: ink, paper, id, wash: { fw, hw, eye, body } (any may be left out; hand-colouring)
  // opts.halo: a colour for an edge round the antennae (for a dark ground), or null
  function moth2({ ink = "#2a211a", paper = "#efe5cd", id = "m2", wash = {}, weight = 1, halo = null } = {}) {
    const fw = smooth(FW), hw = smooth(HW);
    const r = (R, max) => R.map((run) => strokes(run.map(([x, y, t, sp]) => [x, y, t < 0 ? 0 : Math.min(max, (0.5 + t * t * sp * 0.95) * weight)]), 0.8)).join("");
    const lines = Object.values(LINES).map((pl) => taper(pl.map(([x, y], i) => [x, y, 2 + 2.6 * Math.sin((i / pl.length) * Math.PI)]))).join("");
    const off = `transform="translate(6 5)"`; // the colourist's brush misses the line a little
    const hwWash = (wash.hw ? `<path d="${hw}" fill="${wash.hw}" opacity=".55" ${off}/>` : "") + (wash.eye ? `<circle cx="${EYE[0] + 4}" cy="${EYE[1] + 3}" r="30" fill="${wash.eye}" opacity=".8"/>` : "");
    const fwWash = wash.fw ? `<g clip-path="url(#${id}-fwc)"><path d="${fw}" fill="${wash.fw}" opacity=".42" ${off}/><path d="${taper(LINES.post.map(([x, y], i) => [x - 34, y, 60 * Math.sin((i / LINES.post.length) * Math.PI)]))}" fill="${wash.fw}" opacity=".35"/></g>` : "";
    const one = `<path d="${hw}" fill="${paper}"/>${hwWash}<path d="${r(HW_RAYS, 5.2)}" fill="${ink}"/>
      <circle cx="${EYE[0]}" cy="${EYE[1]}" r="44" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="${EYE[0]}" cy="${EYE[1]}" r="13" fill="${ink}"/>
      <path d="${hw}" fill="none" stroke="${ink}" stroke-width="3.2"/>${fringe(hwPoly, 30, 130, ink)}
      <path d="${fw}" fill="${paper}"/>${fwWash}<path d="${r(FW_RAYS, 4.8)}" fill="${ink}"/><path d="${lines}" fill="${ink}" clip-path="url(#${id}-fwc)"/>
      <circle cx="${ORB[0]}" cy="${ORB[1]}" r="18" fill="none" stroke="${ink}" stroke-width="4"/>
      <ellipse cx="${REN[0]}" cy="${REN[1]}" rx="22" ry="32" fill="none" stroke="${ink}" stroke-width="4.4" transform="rotate(14 ${REN[0]} ${REN[1]})"/>
      <path d="${fw}" fill="none" stroke="${ink}" stroke-width="3.6"/>${fringe(fwPoly, 70, 150, ink)}`;
    const half = (s) => `<g transform="scale(${s},1)">${one}</g>`;
    return `<g class="moth2"><defs><clipPath id="${id}-fwc"><path d="${fw}"/></clipPath></defs>
      ${antenna(ink, halo)}${half(1)}${half(-1)}${body(ink, paper, wash.body)}</g>`;
  }
  // The moth's outline as one filled shape (for a cast shadow under a pinned specimen).
  function moth2Shadow(fill) {
    const fw = smooth(FW), hw = smooth(HW);
    return `<g fill="${fill}"><g><path d="${fw}"/><path d="${hw}"/></g><g transform="scale(-1,1)"><path d="${fw}"/><path d="${hw}"/></g>
      <path d="${smooth(THX)}"/><path d="${smooth(ABD)}"/><ellipse cx="0" cy="-132" rx="30" ry="22"/></g>`;
  }
  Object.assign(ART, { moth2, moth2Shadow });
})();
