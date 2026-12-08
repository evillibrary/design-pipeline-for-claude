// Helpers shared by the gig poster video's scenes: designs as pictures, rings, the progress bar.
(function () {
  // A design as a picture, shown `width` wide. srcW/srcH are the picture's own pixels; box() turns
  // a box in those pixels into a place on the stage.
  function pic(parent, src, { width, srcW, srcH, frame = true }) {
    const img = document.createElement("img");
    img.className = "shot" + (frame ? " frame" : ""); img.src = src; img.alt = "";
    img.width = width; img.height = Math.round(width * srcH / srcW);
    parent.append(img);
    const sc = width / srcW;
    const p = {
      el: img, sc, w: width, h: img.height,
      at(x, y) { img.style.left = x + "px"; img.style.top = y + "px"; return p; },
      box: (l, t, w, h, pad = 6) => ({ x: parseFloat(img.style.left) + l * sc - pad, y: parseFloat(img.style.top) + t * sc - pad, w: w * sc + 2 * pad, h: h * sc + 2 * pad }),
    };
    return p;
  }
  // The sizes of the pictures used.
  const SIZE = { poster: [1515, 2130], before: [1200, 1697], story: [1080, 1920], square: [1080, 1080], feed: [1080, 1350] };

  // A hand-drawn ring round a box (a rounded rectangle that wobbles a little and overshoots its
  // start), drawn on over time. Coordinates are on the stage; the line sits just outside the box.
  function ring(parent, { x, y, w, h, colour = "var(--mark)", width = 7, seed = 1, radius = 26 }) {
    const ns = "http://www.w3.org/2000/svg", pad = 30;
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "abs ring");
    svg.setAttribute("width", w + pad * 2); svg.setAttribute("height", h + pad * 2);
    svg.style.left = x - pad + "px"; svg.style.top = y - pad + "px"; svg.style.overflow = "visible";
    let r = seed * 9301 + 49297;
    const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280 - 0.5; };
    const rad = Math.min(radius, h / 2, w / 2), straightW = w - 2 * rad, straightH = h - 2 * rad;
    const perim = 2 * (straightW + straightH) + 2 * Math.PI * rad;
    // A point d along the rounded rectangle's edge, clockwise from the middle of the top.
    const at = (d) => {
      d = ((d % perim) + perim) % perim;
      const segs = [[straightW / 2, "t1"], [Math.PI * rad / 2, "c1"], [straightH, "r"], [Math.PI * rad / 2, "c2"], [straightW, "b"], [Math.PI * rad / 2, "c3"], [straightH, "l"], [Math.PI * rad / 2, "c4"], [straightW / 2, "t2"]];
      for (const [len, k] of segs) {
        if (d > len) { d -= len; continue; }
        const L = pad, T = pad, R = pad + w, B = pad + h, a = d / rad;
        switch (k) {
          case "t1": return [L + rad + straightW / 2 + d, T];
          case "c1": return [R - rad + Math.sin(a) * rad, T + rad - Math.cos(a) * rad];
          case "r": return [R, T + rad + d];
          case "c2": return [R - rad + Math.cos(a) * rad, B - rad + Math.sin(a) * rad];
          case "b": return [R - rad - d, B];
          case "c3": return [L + rad - Math.sin(a) * rad, B - rad + Math.cos(a) * rad];
          case "l": return [L, B - rad - d];
          case "c4": return [L + rad - Math.cos(a) * rad, T + rad - Math.sin(a) * rad];
          default: return [L + rad + d, T];
        }
      }
      return [pad + w / 2, pad];
    };
    const steps = 90, start = perim * 0.62, over = 1.1, pts = [];
    for (let i = 0; i <= steps; i++) {
      const [px, py] = at(start + (i / steps) * perim * over), drift = (i / steps) * 7;
      pts.push([px + rnd() * 3 + drift * 0.4, py + rnd() * 3 - drift]);
    }
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L"));
    path.setAttribute("fill", "none"); path.setAttribute("stroke", colour); path.setAttribute("stroke-width", width);
    path.setAttribute("stroke-linecap", "round"); path.setAttribute("stroke-linejoin", "round");
    svg.append(path);
    parent.append(svg);
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    return {
      svg,
      // Drawn on between t0 and t0 + dur.
      draw(t, t0, dur = 0.45) {
        const p = Scene.range(t, t0, t0 + dur, Scene.ease.inOut);
        path.style.strokeDashoffset = len * (1 - p);
        svg.style.visibility = p > 0 ? "visible" : "hidden";
      },
      opacity(o) { svg.style.opacity = o; },
    };
  }

  // The graphics workflow's stages, as the progress bar names them.
  const STAGES = ["Understand", "Round 1", "Round 2", "Tweaks", "Final files", "Final check"];
  const bar = (parent) => Chat.stages(parent, STAGES, { top: 176 });

  // Crossfade from the chat to the design at `at`: [chat opacity, design progress].
  const swap = (t, at, len = 0.3) => [1 - Scene.range(t, at, at + len * 0.8, Scene.ease.linear), Scene.range(t, at + len * 0.4, at + len + 0.1)];

  // A big tick in a square, as on the rounds' pages.
  function tick(parent, x, y) {
    const el = document.createElement("div");
    el.className = "tick"; el.style.left = x + "px"; el.style.top = y + "px";
    parent.append(el);
    return el;
  }

  window.GP = { pic, SIZE, ring, STAGES, bar, swap, tick };
})();
