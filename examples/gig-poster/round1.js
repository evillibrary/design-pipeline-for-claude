// Round 1: five directions for the Paraffin Moths poster and feed post. Same facts in all; each
// prints the shared moth and lamp (shared/art.js) in its own technique.
// Each draw(F, kit) returns the inside of an SVG of F.w x F.h design units.
(() => {
  const A = FACTS;

  // Things every direction uses.
  function paperLayer(p, F, colour) {
    return `<rect width="${F.w}" height="${F.h}" fill="${colour}"/>`;
  }
  function grain(p, F, strength = 0.5) {
    if (F.id !== "poster") strength *= 0.6; // a phone shows the whole image small: less grain
    return `<rect width="${F.w}" height="${F.h}" filter="url(#${p}-paper)" opacity="${strength}" style="mix-blend-mode:multiply"/>`;
  }
  const P = (F) => F.unit; // design units per printed mm (posters) or per "grain" (social)

  // ---------------------------------------------------------------- A. Linocut
  const linocut = {
    name: "Linocut",
    blurb: "A two-colour relief print: the moth and the lamp carved in black over a disc of paraffin orange, the light cut out of it in rays. The band's name carved white out of a black band. Archivo, condensed and wide.",
    fixes: [1, 2, 3, 4, 5, 9],
    draw(F, k) {
      const ink = "#1b1713", orange = "#e2582a", paper = "#efe4cb", p = "a";
      const name = { family: "Archivo", weight: 900, stretch: "62.5%" };
      const fact = { family: "Archivo", weight: 800, stretch: "75%" };
      const small = { family: "Archivo", weight: 600, stretch: "87.5%" };
      const poster = F.id === "poster";
      const W = F.w, H = F.h, m = poster ? 150 : 68, cw = W - 2 * m;
      // layout
      const L = poster
        ? { band: 760, moth: [1150, 1560, 1.8, -17], flame: [1960, 2690, 1.08], disc: [1960, 2560, 880], facts: 3460,
            flock: [[620, 2780, 0.36, 28], [1010, 3180, 0.22, 60], [2720, 1360, 0.26, -38], [2610, 1720, 0.15, -70]] }
        : { band: 236, moth: [420, 520, 0.66, -17], flame: [720, 845, 0.34], disc: [720, 785, 262], facts: 1092,
            flock: [[230, 900, 0.14, 28], [960, 420, 0.1, -38]] };
      const nameSize = k.fit(A.band.toUpperCase(), name, cw);
      const nameCap = nameSize * k.capOf(name);
      const [mx, my, ms, mr] = L.moth, [fx, fy, fs] = L.flame, [dx, dy, dr] = L.disc;
      const raysCut = ART.rays(64, dr * 0.3, dr * 1.05, 5, dr * 0.05);
      // facts block
      const date = `${A.day} ${A.date}`.toUpperCase(), venue = `${A.venue}, ${A.town}`.toUpperCase();
      const dSize = k.fit(date, fact, cw), vSize = k.fit(venue, small, cw);
      const dCap = dSize * k.capOf(fact), vCap = vSize * k.capOf(small);
      const y1 = L.facts + dCap, y2 = y1 + (poster ? 70 : 24) + vCap;
      const ruleY = y2 + (poster ? 80 : 26), y3 = ruleY + (poster ? 60 : 22) + (poster ? 150 : 44) * k.capOf(fact);
      const s3 = poster ? 150 : 44;
      return `<defs>${PRINT.defs(p, { unit: P(F) })}
        <clipPath id="${p}-disc"><circle cx="${dx}" cy="${dy}" r="${dr}"/></clipPath></defs>
        ${paperLayer(p, F, paper)}
        <g filter="url(#${p}-ink)">
          <circle cx="${dx}" cy="${dy}" r="${dr}" fill="${orange}"/>
        </g>
        <g clip-path="url(#${p}-disc)"><path d="${raysCut}" fill="${paper}" transform="translate(${fx},${fy - 30 * fs})" filter="url(#${p}-inklight)"/></g>
        <g filter="url(#${p}-ink)">
          <rect x="0" y="0" width="${W}" height="${L.band}" fill="${ink}"/>
          <g transform="translate(${fx},${fy}) scale(${fs})">${ART.lamp("lino", { ink, paper, glass: orange, flame: paper, core: orange })}</g>
          ${L.flock.map(([x, y, sc, r]) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${sc})">${ART.smallMoth(ink, { paper, tilt: 0.7 })}</g>`).join("")}
          <g transform="translate(${mx},${my}) rotate(${mr}) scale(${ms})">${ART.moth("lino", { ink, paper, accent: orange, id: p + F.id })}</g>
          <rect x="${m}" y="${ruleY}" width="${cw}" height="${poster ? 14 : 5}" fill="${ink}"/>
          ${k.text(date, m, y1, fact, dSize, ink)}
          ${k.text(venue, m, y2, small, vSize, ink)}
          ${k.text(A.doors.toUpperCase(), m, y3, fact, s3, ink)}
          ${k.text(A.tickets.toUpperCase(), W - m, y3, fact, s3, ink, "end")}
        </g>
        <g filter="url(#${p}-cut)">${k.text(A.band.toUpperCase(), m, L.band / 2 + nameCap / 2, name, nameSize, paper)}</g>
        ${grain(p, F, 0.7)}`;
    },
  };

  // ---------------------------------------------------------------- B. Riso swarm
  const riso = {
    name: "Riso swarm",
    blurb: "Two inks overprinted like a risograph: fluorescent pink lamplight in coarse halftone dots, a swarm of blue moths spiralling into it, and the name in tall blue capitals where the two inks cross to purple. League Gothic and Archivo.",
    fixes: [1, 2, 3, 4, 5, 9],
    draw(F, k) {
      const pink = "#f2347f", blue = "#2c4bb0", paper = "#f4f0e7", p = "b";
      const tall = { family: "League Gothic", weight: 400, stretch: "100%" };
      const fact = { family: "Archivo", weight: 700, stretch: "75%" };
      const poster = F.id === "poster", W = F.w, H = F.h, m = poster ? 150 : 68, cw = W - 2 * m;
      const L = poster ? { c: [1515, 1950], R: 1400, cell: 30, lamp: 0.9, swarm: [420, 1350, 90, 0.36], name: 2560, gap: 36, facts: 150 }
                       : { c: [540, 610], R: 400, cell: 12, lamp: 0.27, swarm: [140, 440, 70, 0.12], name: 820, gap: 12, facts: 50 };
      const [cx, cy] = L.c;
      // the light: halftone dots, solid at the flame, thinning out
      const glow = PRINT.halftone({ x0: 0, y0: 0, x1: W, y1: H, cell: L.cell, angle: 15,
        tone: (x, y) => { const r = Math.hypot(x - cx, (y - cy) * 1.05) / L.R; return r >= 1 ? 0 : Math.min(1, (1 - r * r) * 1.1); } });
      // the swarm: moths on a spiral into the light, turned along their path, bigger further out
      const l1 = "PARAFFIN", l2 = "MOTHS";
      const s1 = k.fit(l1, tall, cw), s2 = k.fit(l2, tall, cw - (poster ? 0 : 6)), cap = k.capOf(tall);
      L.name = H - m - (s1 + s2) * cap - L.gap - (poster ? 0 : 16);
      const y1 = L.name + s1 * cap, y2 = y1 + L.gap + s2 * cap;
      // facts: the date big, the venue under it, doors and tickets either side, a rule
      const date = `${A.day} ${A.date}`.toUpperCase(), venue = `${A.venue}, ${A.town}`.toUpperCase();
      const factL = { ...fact, weight: 500, stretch: "87.5%" };
      const ds = k.fit(date, fact, cw), dcap = ds * k.capOf(fact), vs = k.fit(venue, factL, cw), vcap = vs * k.capOf(factL);
      const ts = vs, g1 = poster ? 60 : 20;
      const fy1 = L.facts + dcap, fy2 = fy1 + g1 + vcap, fy3 = fy2 + g1 + vcap, ruleY = fy3 + g1;
      const [r0, r1, n, sc] = L.swarm, rng = PRINT.rng(11);
      let swarm = ""; const placed = [];
      for (let i = 0; i < n; i++) {
        // one loose spiral: tight and small near the flame, wide and big further out, never even
        const t = Math.pow(i / (n - 1), 0.8), a = t * Math.PI * 3.1 - 1.2 + (rng() - 0.5) * 0.5;
        const r = r0 + (r1 - r0) * t * (0.75 + rng() * 0.5);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.9;
        if (y > L.name - (poster ? 60 : 20) || y < ruleY + (poster ? 140 : 50) || x < m * 0.5 || x > W - m * 0.5) continue;
        const rot = (a * 180) / Math.PI + 100 + (rng() - 0.5) * 50, ms = sc * (0.35 + t * 1.1) * (0.7 + rng() * 0.6);
        const rad = ms * 420;
        if (placed.some(([px, py, pr]) => Math.hypot(px - x, py - y) < (pr + rad) * 0.85)) continue;
        placed.push([x, y, rad]);
        swarm += `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${ms.toFixed(3)})">${ART.smallMoth(blue, { paper, tilt: 0.6 + rng() * 0.35 })}</g>`;
      }

      return `<defs>${PRINT.defs(p, { unit: F.unit })}</defs>
        ${paperLayer(p, F, paper)}
        <g style="mix-blend-mode:multiply" transform="translate(${F.unit * 0.6},${-F.unit * 0.4})" filter="url(#${p}-inklight)">${glow.replace("currentColor", pink)}
          ${k.text(l2, m, y2, tall, s2, pink)}</g>
        <g style="mix-blend-mode:multiply" filter="url(#${p}-ink)">
          <g transform="translate(${cx},${cy}) scale(${L.lamp})">${ART.lamp("solid", { ink: blue, paper, glass: paper, flame: pink, core: paper })}</g>
          ${swarm}
          ${k.text(l1, m, y1, tall, s1, blue)}
          ${k.text(date, m, fy1, fact, ds, blue)}
          ${k.text(venue, m, fy2, factL, vs, blue)}
          ${k.text(A.doors.toUpperCase(), m, fy3, fact, ts, blue)}${k.text(A.tickets.toUpperCase(), W - m, fy3, fact, ts, blue, "end")}
          <rect x="${m}" y="${ruleY}" width="${cw}" height="${poster ? 12 : 4}" fill="${blue}"/>
        </g>
        ${grain(p, F, 0.6)}`;
    },
  };

  // ---------------------------------------------------------------- C. Specimen plate
  const plate = {
    name: "Specimen plate",
    blurb: "A natural-history plate: the moth engraved line by line, hand-tinted in one ochre wash, with the lamp as a second figure and the gig set as the plate's caption. IM Fell English throughout.",
    fixes: [1, 2, 3, 4, 5, 9],
    draw(F, k) {
      const ink = "#2a211a", wash = "#cf9550", paper = "#efe5cd", p = "c";
      const sc = { family: "IM Fell English SC" }, rom = { family: "IM Fell English" }, ital = { family: "IM Fell English", style: "italic" };
      const poster = F.id === "poster", W = F.w, H = F.h;
      const b = poster ? 170 : 52, iw = W - 2 * b, m = poster ? 300 : 96, cw = W - 2 * m;
      const L = poster ? { plate: 400, name: 560, moth: [1515, 1720, 2.32], fig1: 2560, rule: 2700, lamp: [870, 3370, 0.62], facts: [1420, 2830], f2: 3880 }
                       : { plate: 118, name: 158, moth: [540, 540, 0.86], fig1: 840, rule: 880, lamp: [250, 1075, 0.21], facts: [440, 925], f2: 1248 };
      const nameS = k.fit("PARAFFIN MOTHS", sc, cw), cap = k.capOf(sc);
      // foxing: a few brown age spots
      const rng = PRINT.rng(23); let fox = "";
      for (let i = 0; i < (poster ? 26 : 12); i++) fox += `<circle cx="${(rng() * W).toFixed(0)}" cy="${(rng() * H).toFixed(0)}" r="${(F.unit * (0.6 + rng() * 2.6)).toFixed(1)}" fill="#b07a3c" opacity="${(0.06 + rng() * 0.12).toFixed(2)}"/>`;
      const [lx, ly, ls] = L.lamp, [fx, fy] = L.facts;
      const u = poster ? 1 : 0.34; // type scale for the caption
      const cap2 = (t, s) => s * k.capOf(t);
      const dS = k.fit("13 March 2027", rom, W - fx - m), vS = 130 * u * 1.2;
      return `<defs>${PRINT.defs(p, { unit: F.unit })}<filter id="${p}-blur"><feGaussianBlur stdDeviation="${F.unit * 3}"/></filter></defs>
        ${paperLayer(p, F, paper)}
        <rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#c9a978" stroke-width="${F.unit * 30}" opacity=".22" filter="url(#${p}-blur)"/>
        ${fox}
        <g filter="url(#${p}-inklight)">
          <rect x="${b}" y="${b}" width="${iw}" height="${H - 2 * b}" fill="none" stroke="${ink}" stroke-width="${F.unit * 1.0}"/>
          <rect x="${b + F.unit * 2.6}" y="${b + F.unit * 2.6}" width="${iw - F.unit * 5.2}" height="${H - 2 * b - F.unit * 5.2}" fill="none" stroke="${ink}" stroke-width="${F.unit * 0.3}"/>
          ${k.text("Plate XIII.", W / 2, L.plate, rom, 120 * u * 1.1, ink, "middle", `letter-spacing="0.08em"`)}
          ${k.text("PARAFFIN MOTHS", W / 2, L.name + nameS * cap, sc, nameS, ink, "middle")}
          <g transform="translate(${L.moth[0]},${L.moth[1]}) scale(${L.moth[2]})">${ART.moth("engrave", { ink, paper, accent: wash, id: p + F.id })}</g>
          ${k.text("Fig. 1.  Lepidoptera paraffinae.", W / 2, L.fig1, ital, 80 * u * 1.25, ink, "middle")}
          <path d="M${m} ${L.rule} H${W - m}" stroke="${ink}" stroke-width="${F.unit * 0.3}"/>
          <g transform="translate(${lx},${ly}) scale(${ls})">${ART.lamp("engrave", { ink, paper, flame: wash, core: paper })}</g>
          ${k.text("Fig. 2.  The lamp.", lx, ly + 520 * ls + 120 * u, ital, 80 * u * 1.25, ink, "middle")}
          ${k.text(A.day + ",", fx, fy + cap2(ital, 150 * u * 1.1), ital, 150 * u * 1.1, ink)}
          ${k.text(A.date, fx, fy + cap2(ital, 150 * u * 1.1) + 70 * u + cap2(rom, dS), rom, dS, ink)}
          ${k.text(A.venue + ",", fx, fy + cap2(ital, 150 * u * 1.1) + 70 * u + cap2(rom, dS) + 110 * u + cap2(rom, vS), rom, vS, ink)}
          ${k.text(A.town + ".", fx, fy + cap2(ital, 150 * u * 1.1) + 70 * u + cap2(rom, dS) + 160 * u + 2 * cap2(rom, vS) + 30 * u, rom, vS, ink)}
          ${k.text(`${A.doors}.  ${A.tickets}.`, fx, L.f2 - (poster ? 0 : 0), sc, 118 * u * 1.15, ink)}
        </g>
        ${grain(p, F, 0.6)}`;
    },
  };

  // ---------------------------------------------------------------- D. Wood-type bill
  const bill = {
    name: "Wood-type bill",
    blurb: "A letterpress show bill on newsprint: big wood letters in red and black, the grain of the wood showing in the ink, a small carved moth between the lines and printer's rules. Abril Fatface and League Gothic.",
    fixes: [1, 2, 3, 4, 5, 9],
    draw(F, k) {
      const red = "#c4302a", ink = "#1e1a17", paper = "#e9ddc2", p = "d";
      const fat = { family: "Abril Fatface" }, goth = { family: "League Gothic" };
      const poster = F.id === "poster", W = F.w, H = F.h, m = poster ? 170 : 70, cw = W - 2 * m, u = poster ? 1 : 0.36;
      const rows = [];
      let y = poster ? 200 : 60;
      const line = (str, t, w, fill, gapAfter, anchor = "middle") => {
        const s = k.fit(str, t, w), c = s * k.capOf(t);
        rows.push(k.text(str, W / 2, y + c, t, s, fill, anchor)); y += c + gapAfter;
      };
      const rule = (wt, gapAfter, double = false) => {
        rows.push(`<rect x="${m}" y="${y}" width="${cw}" height="${wt}" fill="${ink}"/>` + (double ? `<rect x="${m}" y="${y + wt * 2.2}" width="${cw}" height="${wt * 0.4}" fill="${ink}"/>` : ""));
        y += wt * (double ? 2.6 : 1) + gapAfter;
      };
      line(`${A.venue} · ${A.town}`.toUpperCase(), goth, cw, ink, 70 * u);
      rule(16 * u, 90 * u, true);
      line("PARAFFIN", fat, cw, red, 40 * u);
      const mothY = y + (poster ? 330 : 112);
      rows.push(`<g transform="translate(${W / 2},${mothY}) scale(${poster ? 0.7 : 0.24})">${ART.moth("lino", { ink, paper, id: p + F.id })}</g>`);
      rows.push(`<rect x="${m}" y="${mothY - 4 * u}" width="${W / 2 - m - (poster ? 420 : 145)}" height="${8 * u}" fill="${ink}"/><rect x="${W / 2 + (poster ? 420 : 145)}" y="${mothY - 4 * u}" width="${W / 2 - m - (poster ? 420 : 145)}" height="${8 * u}" fill="${ink}"/>`);
      y = mothY + (poster ? 300 : 100);
      line("MOTHS", fat, cw, ink, 90 * u);
      rule(16 * u, 80 * u, true);
      line(A.day.toUpperCase(), goth, cw * 0.62, red, 40 * u);
      line(A.date.toUpperCase(), goth, cw, ink, 70 * u);
      rule(10 * u, 70 * u);
      const ds = 150 * u * 1.15, dc = ds * k.capOf(goth);
      rows.push(k.text(A.doors.toUpperCase(), m, y + dc, goth, ds * 1.25, ink, "start") + k.text(A.tickets.toUpperCase(), W - m, y + dc, goth, ds * 1.25, red, "end"));
      return `<defs>${PRINT.defs(p, { unit: F.unit })}</defs>
        ${paperLayer(p, F, paper)}
        <g filter="url(#${p}-wood)" transform="translate(0,${Math.max(0, (H - (poster ? 170 : 60)) - y) / 2})">${rows.join("")}</g>
        ${grain(p, F, 0.75)}`;
    },
  };

  // ---------------------------------------------------------------- E. Big type
  const bigtype = {
    name: "Big type",
    blurb: "The name as the picture: set as big as the sheet allows in a tall condensed face, black on fluorescent yellow, with a carved moth flying out from under it and the facts in a strict block below. Big Shoulders Display.",
    fixes: [1, 2, 4, 5, 9],
    draw(F, k) {
      const yel = "#ffdf2e", ink = "#141210", paper = "#f6efdc", p = "e";
      const big = { family: "Big Shoulders Display", weight: 900 }, mid = { family: "Big Shoulders Display", weight: 800 }, lite = { family: "Big Shoulders Display", weight: 600, spacing: 0.02 };
      const poster = F.id === "poster", W = F.w, H = F.h, m = poster ? 130 : 76, cw = W - 2 * m, u = poster ? 1 : 0.36;
      const s1 = k.fit("PARAFFIN", big, cw), s2 = k.fit("MOTHS", big, cw), cap = k.capOf(big);
      const y1 = (poster ? 170 : 56) + s1 * cap, y2 = y1 + (poster ? 50 : 18) + s2 * cap;
      const mo = poster ? [1780, 2380, 1.95, -16] : [640, 770, 0.6, -16];
      const date = `${A.day} ${A.date}`.toUpperCase();
      const ds = k.fit(date, mid, cw), dc = ds * k.capOf(mid);
      const vs = k.fit(`${A.venue}, ${A.town}`.toUpperCase(), lite, cw * 0.98), vc = vs * k.capOf(lite);
      const ts = 165 * u * 1.1, tc = ts * k.capOf(mid);
      const fy = H - m - tc - (poster ? 110 : 40) - vc - (poster ? 80 : 26) - dc;
      const yA = fy + dc, yB = yA + (poster ? 80 : 26) + vc, yC = yB + (poster ? 110 : 40) + tc;
      const moth = ART.moth("lino", { ink, paper: yel, accent: yel, id: p + F.id });
      return `<defs>${PRINT.defs(p, { unit: F.unit })}
          <filter id="${p}-spread"><feMorphology operator="dilate" radius="${poster ? 26 : 9}"/></filter></defs>
        ${paperLayer(p, F, paper)}
        <g filter="url(#${p}-ink)"><rect width="${W}" height="${H}" fill="${yel}"/></g>
        <g filter="url(#${p}-ink)">
          ${k.text("PARAFFIN", m, y1, big, s1, ink)}
          ${k.text("MOTHS", m, y2, big, s2, ink)}
        </g>
        <g transform="translate(${mo[0]},${mo[1]}) rotate(${mo[3]}) scale(${mo[2]})">
          <g filter="url(#${p}-spread)">${ART.moth("solid", { ink: yel })}</g>
        </g>
        <g filter="url(#${p}-ink)">
          <g transform="translate(${mo[0]},${mo[1]}) rotate(${mo[3]}) scale(${mo[2]})">${moth}</g>
          <rect x="${m}" y="${fy - (poster ? 90 : 32)}" width="${cw}" height="${poster ? 22 : 8}" fill="${ink}"/>
          ${k.text(date, m, yA, mid, ds, ink)}
          ${k.text(`${A.venue}, ${A.town}`.toUpperCase(), m, yB, lite, vs, ink)}
          ${k.text(A.doors.toUpperCase(), m, yC, mid, ts, ink)}
          ${k.text(A.tickets.toUpperCase(), W - m, yC, mid, ts, ink, "end")}
        </g>
        ${grain(p, F, 0.55)}`;
    },
  };

  window.DIRECTIONS = { linocut, riso, plate, bill, bigtype };
})();
