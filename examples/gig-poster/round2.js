// Round 2: three takes on round 1's pick, the specimen plate. They differ in layout and treatment:
//   2a Plate, refined: the round 1 plate, rebuilt round the new moth, with a stronger name and date.
//   2b Pinned specimen: a specimen-cabinet card: the moth pinned, hand-coloured, casting a shadow;
//      the gig on its specimen label; the name huge in italic.
//   2c Lamplight: the plate at night: the sheet engraved dark with ruled lines, a pool of lamplight
//      round the moth and the lamp; name and date huge in paper colour. The one that hits hardest.
// Each draw(F, kit) returns the inside of an SVG of F.w x F.h design units.
(() => {
  const A = FACTS;
  const INK = "#2a211a", PAPER = "#efe5cd", OCHRE = "#cf9550";
  const rom = { family: "IM Fell English" }, ital = { family: "IM Fell English", style: "italic" }, sc = { family: "IM Fell English SC" };

  const grain = (p, F, s = 0.6) => `<rect width="${F.w}" height="${F.h}" filter="url(#${p}-paper)" opacity="${F.id === "poster" ? s : s * 0.6}" style="mix-blend-mode:multiply"/>`;
  function foxing(F, n, seed = 23) {
    const rng = PRINT.rng(seed); let d = "";
    for (let i = 0; i < n; i++) d += `<circle cx="${(rng() * F.w).toFixed(0)}" cy="${(rng() * F.h).toFixed(0)}" r="${(F.unit * (0.6 + rng() * 2.6)).toFixed(1)}" fill="#b07a3c" opacity="${(0.06 + rng() * 0.12).toFixed(2)}"/>`;
    return d;
  }
  // Vertical layout: fixed items, gaps and flexible space between top and bottom.
  //   { h, draw(y) } an item; { gap } fixed space; { flex } a share of what's left.
  function stack(top, bottom, items, label = "") {
    const fixed = items.reduce((s, i) => s + (i.h || i.gap || 0), 0), flex = items.reduce((s, i) => s + (i.flex || 0), 0);
    const spare = bottom - top - fixed;
    if (spare < -0.5) console.warn(`${label}: ${Math.round(-spare)} units too tall`);
    let y = top, out = "";
    for (const i of items) {
      if (i.flex) { y += (Math.max(0, spare) * i.flex) / flex; continue; }
      if (i.gap) { y += i.gap; continue; }
      out += i.draw(y); y += i.h;
    }
    return out;
  }
  // A line of text as a stack item (its height is its capital height).
  const T = (k, str, t, size, fill, x, anchor = "middle") => { const h = size * k.capOf(t); return { h, draw: (y) => k.text(str, x, y + h, t, size, fill, anchor) }; };
  // The moth as a stack item: about 1020 x 575 units at scale 1, body at 285 from its top.
  const MOTH = (s, cx, opts, rot = 0, extra = "") => ({ h: 575 * s, draw: (y) => `<g transform="translate(${cx},${(y + 285 * s).toFixed(1)}) rotate(${rot}) scale(${s})">${ART.moth2(opts)}</g>${extra ? extra(cx, y + 285 * s) : ""}` });
  const rule = (x0, x1, w, c) => ({ h: w, draw: (y) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${w}" fill="${c}"/>` });

  // ---------------------------------------------------------------- 2a. Plate, refined
  const plateA = {
    name: "2a Plate, refined",
    blurb: "Round 1's plate rebuilt round the new moth: a proper moth now, feathered antennae and a furry body, its wings set like a pinned specimen. The name is set bigger, the date is the biggest line on the plate, and the lamp stays as Fig. 2. One ochre wash.",
    fixes: [1, 2, 3, 4, 5, 7, 8, 9],
    draw(F, k) {
      const p = "a", W = F.w, H = F.h, poster = F.id === "poster", story = F.id === "story";
      const u = poster ? 1 : 0.356;                      // social sizes are about a third of the poster's width
      const b = poster ? 170 : 50, m = poster ? 300 : 104, cw = W - 2 * m;
      // the story's plate stops above the app's reply bar, like a plate on a mount with a deep foot
      const bB = story ? 290 : b;
      const top = poster ? 330 : story ? 262 : 108, bottom = poster ? H - 300 : story ? H - 360 : H - 100;
      const nameS = k.fit("PARAFFIN MOTHS", sc, cw);
      const mothS = poster ? 2.45 : story ? 0.94 : 0.8;
      // the caption block: the lamp as Fig. 2 on the left, the gig on the right
      const lampS = poster ? 0.56 : story ? 0.22 : 0.19, capS = 72 * u * (poster ? 1 : 1.2);
      const lampW = Math.max(520 * lampS, k.width("Fig. 2.  The lamp.", ital, capS)), fx = m + lampW + (poster ? 140 : 44), fw = W - m - fx;
      const dS = k.fit("13 March 2027", rom, fw), satS = dS * 0.52, vS = dS * 0.5, tS = Math.min(dS * 0.4, k.fit(`${A.doors}.  ${A.tickets}.`, sc, fw));
      const g = dS * 0.2;
      const facts = [T(k, A.day + ",", ital, satS, INK, fx, "start"), { gap: g * 1.4 }, T(k, A.date, rom, dS, INK, fx, "start"), { gap: g * 1.5 },
        T(k, A.venue + ",", rom, vS, INK, fx, "start"), { gap: g * 1.3 }, T(k, A.town + ".", rom, vS, INK, fx, "start"), { gap: g * 1.6 },
        T(k, `${A.doors}.  ${A.tickets}.`, sc, tS, INK, fx, "start")];
      const factsH = facts.reduce((s, i) => s + (i.h || i.gap || 0), 0);
      const lampH = 1160 * lampS + 110 * u;
      const blockH = Math.max(factsH, lampH);
      const block = { h: blockH, draw: (y) => stack(y, y + factsH, facts) + `<g transform="translate(${m + lampW / 2},${y + 726 * lampS}) scale(${lampS})">${ART.lamp("engrave", { ink: INK, paper: PAPER, flame: OCHRE, core: PAPER })}</g>${k.text("Fig. 2.  The lamp.", m + lampW / 2, y + 1160 * lampS + 95 * u, ital, capS, INK, "middle")}` };
      const body = stack(top, bottom, [
        T(k, "Plate XIII.", { ...rom, spacing: 0.08 }, 110 * u * (poster ? 1 : 1.05), INK, W / 2), { gap: 70 * u }, { flex: 0.5 },
        T(k, "PARAFFIN MOTHS", sc, nameS, INK, W / 2), { flex: 1 },
        MOTH(mothS, W / 2, { ink: INK, paper: PAPER, id: p + F.id, wash: { hw: "#dcb27a", eye: OCHRE } }), { gap: 40 * u },
        T(k, "Fig. 1.  Lepidoptera paraffinae.", ital, 80 * u * (poster ? 1.1 : 1.25), INK, W / 2), { flex: 0.8 },
        rule(m, W - m, Math.max(1.2, 3 * u), INK), { flex: 0.9 }, block, { flex: 0.15 },
      ], "2a " + F.id);
      return `<defs>${PRINT.defs(p, { unit: F.unit })}<filter id="${p}-blur"><feGaussianBlur stdDeviation="${F.unit * 3}"/></filter></defs>
        <rect width="${W}" height="${H}" fill="${PAPER}"/>
        <rect width="${W}" height="${H}" fill="none" stroke="#c9a978" stroke-width="${F.unit * 30}" opacity=".22" filter="url(#${p}-blur)"/>
        ${foxing(F, poster ? 26 : 12)}
        <g filter="url(#${p}-inklight)">
          <rect x="${b}" y="${b}" width="${W - 2 * b}" height="${H - b - bB}" fill="none" stroke="${INK}" stroke-width="${F.unit * 1.0}"/>
          <rect x="${b + F.unit * 2.6}" y="${b + F.unit * 2.6}" width="${W - 2 * b - F.unit * 5.2}" height="${H - b - bB - F.unit * 5.2}" fill="none" stroke="${INK}" stroke-width="${F.unit * 0.3}"/>
          ${body}
        </g>
        ${grain(p, F, 0.6)}`;
    },
  };

  // ---------------------------------------------------------------- 2b. Pinned specimen
  const plateB = {
    name: "2b Pinned specimen",
    blurb: "A specimen-cabinet card: the moth pinned at a slight angle, hand-coloured in three washes, casting a soft shadow on the card. The gig is written on its specimen label, tied to the pin with a thread. The name huge in italic, like a collector's heading.",
    fixes: [1, 2, 4, 5, 7, 8, 9],
    draw(F, k) {
      const p = "b", W = F.w, H = F.h, poster = F.id === "poster", story = F.id === "story";
      const u = poster ? 1 : 0.356, card = "#e9dcbf", label = "#f6efde";
      const m = poster ? 230 : story ? 78 : 76, cw = W - 2 * m;
      const top = poster ? 230 : story ? 262 : 62, bottom = poster ? H - 230 : story ? H - 348 : H - 62;
      const nS = k.fit("Paraffin", ital, cw * (poster ? 0.82 : story ? 0.66 : 0.74)), nCap = nS * k.capOf(ital);
      const mothS = poster ? 2.0 : story ? 0.7 : 0.62, rot = -7;
      // the label: width, sizes and its own little stack
      const Lw = poster ? 1880 : story ? 720 : 600, pad = poster ? 120 : story ? 46 : 38;
      const dS = k.fit("13 March 2027", rom, Lw - 2 * pad), lineW = Math.max(1, 2.4 * u);
      const LX = W - m - Lw, lc = LX + Lw / 2;
      const lab = [{ gap: pad * 0.9 }, T(k, A.venue + ",", ital, dS * 0.56, INK, lc), { gap: dS * 0.22 }, T(k, A.town.toUpperCase(), sc, dS * 0.44, INK, lc), { gap: dS * 0.34 },
        rule(LX + pad, LX + Lw - pad, lineW, INK), { gap: dS * 0.34 }, T(k, A.day.toUpperCase(), sc, dS * 0.44, INK, lc), { gap: dS * 0.24 },
        T(k, A.date, rom, dS, INK, lc), { gap: dS * 0.36 }, rule(LX + pad, LX + Lw - pad, lineW, INK), { gap: dS * 0.32 },
        T(k, `${A.doors}  ·  ${A.tickets}`, sc, Math.min(dS * 0.36, k.fit(`${A.doors}  ·  ${A.tickets}`, sc, Lw - 2 * pad)), INK, lc), { gap: pad * 0.9 }];
      const Lh = lab.reduce((s, i) => s + (i.h || i.gap || 0), 0);
      let pin = [0, 0];
      const labelItem = { h: Lh, draw: (y) => {
        const hole = [LX + pad * 0.55, y + pad * 0.55];
        return `<g transform="rotate(-2.2 ${lc} ${y + Lh / 2})">
          <rect x="${LX + 10 * u}" y="${y + 14 * u}" width="${Lw}" height="${Lh}" fill="#5a4630" opacity=".22" filter="url(#${p}-soft)"/>
          <rect x="${LX}" y="${y}" width="${Lw}" height="${Lh}" fill="${label}"/>
          <rect x="${LX + pad * 0.32}" y="${y + pad * 0.32}" width="${Lw - pad * 0.64}" height="${Lh - pad * 0.64}" fill="none" stroke="${INK}" stroke-width="${lineW * 0.6}"/>
          <circle cx="${hole[0]}" cy="${hole[1]}" r="${7 * u + 2}" fill="${card}" stroke="${INK}" stroke-width="${lineW * 0.5}"/>
          <g filter="url(#${p}-inklight)">${stack(y, y + Lh, lab)}</g></g>
          <path d="M${pin[0]} ${pin[1]} C${pin[0] + 160 * u} ${pin[1] + 500 * u}, ${hole[0] - 260 * u} ${hole[1] - 420 * u}, ${hole[0]} ${hole[1]}" fill="none" stroke="#5a3b1e" stroke-width="${Math.max(1.2, 3.2 * u)}"/>`;
      } };
      const shadow = (cx, cy) => "";
      const mothItem = { h: 575 * mothS * 1.08, draw: (y) => {
        const cx = poster ? W / 2 - 120 : W / 2 - (story ? 20 : 60), cy = y + 300 * mothS;
        pin = [cx + Math.sin((rot * Math.PI) / 180) * 40 * mothS, cy - 40 * mothS];
        const off = 34 * u, pr = 32 * u + 2;
        return `<g transform="translate(${cx + off},${cy + off * 1.3}) rotate(${rot}) scale(${mothS})" opacity=".3" filter="url(#${p}-shadow)">${ART.moth2Shadow("#4a3520")}</g>
          <g filter="url(#${p}-inklight)"><g transform="translate(${cx},${cy}) rotate(${rot}) scale(${mothS})">${ART.moth2({ ink: INK, paper: "#f1e6cc", id: p + F.id, wash: { fw: "#a8743c", hw: "#d9a867", eye: "#b5452c", body: "#8f5e33" } })}</g></g>
          <path d="M${pin[0]} ${pin[1]} l${off * 1.5} ${off * 2}" stroke="#2a1d12" stroke-width="${pr * 0.5}" opacity=".25" stroke-linecap="round"/>
          <circle cx="${pin[0]}" cy="${pin[1]}" r="${pr}" fill="#16110c"/><circle cx="${pin[0] - pr * 0.35}" cy="${pin[1] - pr * 0.35}" r="${pr * 0.3}" fill="#e9dcbf" opacity=".7"/>`;
      } };
      const body = stack(top, bottom, [
        T(k, "Paraffin", ital, nS, INK, m, "start"), { gap: nCap * 0.32 }, T(k, "Moths", ital, nS, INK, m + nS * 0.62, "start"),
        { gap: 90 * u }, { flex: 1 }, mothItem, { gap: 40 * u }, { flex: 0.6 }, labelItem,
      ], "2b " + F.id);
      return `<defs>${PRINT.defs(p, { unit: F.unit })}<filter id="${p}-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${18 / (mothS * 1)}"/></filter>
          <filter id="${p}-soft"><feGaussianBlur stdDeviation="${6 * u + 1}"/></filter>
          <radialGradient id="${p}-vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#8a6a40" stop-opacity="0"/><stop offset="1" stop-color="#8a6a40" stop-opacity=".28"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="${card}"/><rect width="${W}" height="${H}" fill="url(#${p}-vig)"/>
        ${foxing(F, poster ? 18 : 8, 31)}
        ${body}
        ${grain(p, F, 0.55)}`;
    },
  };

  // ---------------------------------------------------------------- 2c. Lamplight
  // The dark is engraved: horizontal ruled lines that thicken away from the lamp until they merge.
  function ruled(F, { cx, cy, rx, ry, sp, solidTop, solidBottom, fade, soft = 0.5 }) {
    const W = F.w, H = F.h, step = sp * 1.1, out = [];
    let i = 0;
    for (let y = sp / 2; y < H + sp; y += sp, i++) {
      const band = Math.max(0, Math.min(1, Math.max((solidTop + fade - y) / fade, (y - solidBottom + fade) / fade)));
      const run = [];
      for (let x = -step; x <= W + step; x += step) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        const t = Math.max(band, Math.max(0, Math.min(1, (d - (1.12 - soft)) / soft)));
        const wob = Math.sin(x * 0.0042 + i * 1.7) * sp * 0.05;
        run.push([x, y + wob, t >= 0.999 ? sp * 1.14 : t * t * (3 - 2 * t) * sp * 1.05]);
      }
      if (run.every((p) => p[2] >= sp * 1.1)) { out.push(`<rect x="0" y="${(y - sp * 0.57).toFixed(1)}" width="${W}" height="${(sp * 1.14).toFixed(1)}"/>`); continue; }
      out.push(`<path d="${ART.strokes(run, sp * 0.06)}"/>`);
    }
    return out.join("");
  }
  // Every choice in 2c, with its round 2 value. The tweaks page (tweaks.html) turns each into a
  // control; with nothing changed the design is exactly round 2's.
  const LAMPLIGHT = {
    night: "#1f1813", light: "#f0e4c8", glow: OCHRE, flame: "#e98a3a", wing: "#e2bf86",
    glowWidth: 1, glowHeight: 1, glowSoft: 0.5, warmth: 0.55, lines: 1,
    mothSize: 1, mothY: 0, lampSize: 1, lampY: 0,
    titleSize: 1, titleTracking: 0, titleGap: 0.2, plateLabel: true,
    dateSize: 1, dateStyle: "roman", venueSize: 1, ticketsSize: 1,
    grain: 0.45,
  };
  const plateC = {
    name: "2c Lamplight",
    blurb: "The plate at night. The sheet is engraved dark with ruled lines that thin out into a pool of lamplight, where the moth hangs over the lamp. Name and date in paper colour, as big as the sheet allows: the take that hits hardest from across a room.",
    fixes: [1, 2, 3, 4, 5, 7, 8, 9],
    defaults: LAMPLIGHT,
    draw(F, k) {
      const t = { ...LAMPLIGHT, ...(k.tweak || {}) };
      const p = "c", W = F.w, H = F.h, poster = F.id === "poster", story = F.id === "story", square = F.id === "square";
      const u = poster ? 1 : 0.356, night = t.night, light = t.light;
      const m = poster ? 230 : story ? 76 : square ? 64 : 80, cw = W - 2 * m;
      const top = poster ? 210 : story ? 256 : square ? 50 : 54, bottom = poster ? H - 230 : story ? H - 350 : square ? H - 50 : H - 54;
      const title = { ...sc, spacing: +t.titleTracking };
      const nS = k.fit("PARAFFIN", title, cw) * Math.min(1, t.titleSize), nCap = nS * k.capOf(title);
      const dStyle = { roman: rom, "small caps": sc, italic: ital }[t.dateStyle] || rom;
      const dateStr = `${A.day} ${A.date}`, dS = k.fit(dateStr, dStyle, cw) * Math.min(1, t.dateSize);
      const venue = `${A.venue}, ${A.town}`, tickets = `${A.doors}  ·  ${A.tickets}`;
      const vS = Math.min(k.fit(venue, ital, cw), Math.min(dS * 0.62, k.fit(venue, ital, cw * 0.86)) * t.venueSize);
      const tS = Math.min(k.fit(tickets, sc, cw), Math.min(dS * 0.45, k.fit(tickets, sc, cw * 0.7)) * t.ticketsSize);
      const mothS = (poster ? 2.1 : story ? 0.74 : square ? 0.44 : 0.56) * t.mothSize, lampS = (poster ? 0.44 : story ? 0.15 : square ? 0.1 : 0.13) * t.lampSize;
      // positions: the name at the top, the facts at the foot, the light in between
      // the square is often seen 64 to 200 px wide: no "Plate XIII." there
      const head = [...(t.plateLabel && !square ? [T(k, "Plate XIII.", { ...rom, spacing: 0.1 }, 90 * u * (poster ? 1 : 1.15), light, W / 2), { gap: 60 * u }] : []),
        T(k, "PARAFFIN", title, nS, light, W / 2), { gap: nCap * t.titleGap }, T(k, "MOTHS", title, nS, light, W / 2)];
      const foot = [T(k, dateStr, dStyle, dS, light, W / 2), { gap: dS * 0.42 }, T(k, venue, ital, vS, light, W / 2), { gap: dS * 0.4 }, T(k, tickets, sc, tS, light, W / 2)];
      const hH = head.reduce((s, i) => s + (i.h || i.gap || 0), 0), fH = foot.reduce((s, i) => s + (i.h || i.gap || 0), 0);
      const midTop = top + hH, midBot = bottom - fH, midH = midBot - midTop;
      const mF = story ? 0.33 : square ? 0.33 : 0.37, lF = story ? 0.86 : square ? 0.87 : 0.84;
      const mothY = midTop + midH * (mF + t.mothY), lampY = midTop + midH * (lF + t.lampY);
      const cx = W / 2, cy = (midTop + midH * mF + midTop + midH * lF) / 2 + midH * 0.02;
      const rx = (poster ? 1500 : story ? 560 : square ? 480 : 520) * t.glowWidth, ry = (midH / 2) * (story ? 1.05 : 1.12) * t.glowHeight;
      const sp = (poster ? 15 : 5.4) * t.lines;
      const solidTop = midTop + midH * 0.02, solidBottom = midBot - midH * 0.02, fade = midH * 0.16;
      const w = +t.warmth;
      return `<defs>${PRINT.defs(p, { unit: F.unit })}
          <radialGradient id="${p}-lamp" cx="${cx}" cy="${lampY}" r="${rx * 0.9}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${t.glow}" stop-opacity="${w}"/><stop offset=".45" stop-color="${t.glow}" stop-opacity="${(w * 0.33).toFixed(3)}"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="${light}"/>
        <rect width="${W}" height="${H}" fill="url(#${p}-lamp)"/>
        <g fill="${night}"><rect width="${W}" height="${Math.max(0, solidTop)}"/><rect y="${solidBottom}" width="${W}" height="${Math.max(0, H - solidBottom)}"/></g>
        <g fill="${night}" filter="url(#${p}-inklight)">${ruled(F, { cx, cy, rx, ry, sp, solidTop, solidBottom, fade, soft: +t.glowSoft })}</g>
        <g filter="url(#${p}-inklight)">
          <g transform="translate(${cx},${mothY}) scale(${mothS})">${ART.moth2({ ink: night, paper: light, id: p + F.id, wash: { eye: t.glow, hw: t.wing }, halo: light })}</g>
          <g transform="translate(${cx},${lampY}) scale(${lampS})">${ART.lamp("engrave", { ink: night, paper: light, flame: t.flame, core: "#fff2c8" })}</g>
        </g>
        ${stack(top, top + hH, head)}${stack(bottom - fH, bottom, foot)}
        ${grain(p, F, +t.grain)}`;
    },
  };

  window.DIRECTIONS = { "2a": plateA, "2b": plateB, "2c": plateC };
})();
