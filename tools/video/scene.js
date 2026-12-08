// The runtime every scene page loads. A scene is a web page that draws itself for any moment t
// (in seconds) on a 1080 x 1920 stage. Nothing moves by itself: build.mjs asks for each frame in
// turn, so every capture is identical. Opened on its own in a browser, the page plays in real time
// with a scrubber, for previewing.
//
//   <link rel="stylesheet" href=".../tools/video/scene.css">
//   <script src=".../tools/video/scene.js"></script>
//   <main id="stage"> ...the scene's elements... </main>
//   <script>
//     Scene.define({
//       seconds: 6,                    // length when previewed; the timing file decides in a build
//       cues: [{ at: 1.2, sound: "pop" }],   // sound effects, in seconds from the scene's start
//       render(t) { ...set styles from t... },
//     });
//   </script>
//
// Query: ?capture (set by build.mjs: no controls, no scaling), ?seconds=N, ?start=N (the scene's
// start in the whole video, for anything synced to the music), ?t=N (preview from N), ?safe (show
// the areas the platforms cover).
(function () {
  const q = new URLSearchParams(location.search);
  const capture = q.has("capture");
  const W = 1080, H = 1920;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = {
    linear: (p) => p,
    in: (p) => p * p * p,
    out: (p) => 1 - Math.pow(1 - p, 3),
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    back: (p) => { const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
    step: (p) => (p < 1 ? 0 : 1),
  };
  // Progress from 0 to 1 between a and b (eased).
  const range = (t, a, b, e = ease.out) => e(clamp((t - a) / (b - a)));
  // A value that goes from `from` to `to` between a and b.
  const tween = (t, a, b, from, to, e = ease.out) => lerp(from, to, range(t, a, b, e));
  // 0 -> 1 fading in over [a, a + fin], 1 -> 0 fading out over [b - fout, b].
  const fade = (t, a, b, fin = 0.3, fout = 0.3) => Math.min(range(t, a, a + fin, ease.out), b === Infinity ? 1 : 1 - range(t, b - fout, b, ease.in));
  // Keyframes: [[time, value], ...], linear (or eased) between them.
  const keys = (t, frames, e = ease.inOut) => {
    if (t <= frames[0][0]) return frames[0][1];
    for (let i = 1; i < frames.length; i++) {
      const [t1, v1] = frames[i], [t0, v0] = frames[i - 1];
      if (t <= t1) return lerp(v0, v1, e((t - t0) / (t1 - t0 || 1)));
    }
    return frames[frames.length - 1][1];
  };
  // The first n characters of a string, typed at `cps` characters a second from time a.
  const typed = (t, a, str, cps = 30) => str.slice(0, Math.max(0, Math.floor((t - a) * cps)));
  const show = (el, opacity, extra = "") => { el.style.opacity = opacity; el.style.visibility = opacity > 0.001 ? "visible" : "hidden"; if (extra) el.style.transform = extra; };

  const waits = [];
  let def = null;

  const Scene = {
    W, H, capture,
    fps: +q.get("fps") || 30,
    start: +q.get("start") || 0,
    seconds: null,
    clamp, lerp, ease, range, tween, fade, keys, typed, show,
    // Anything the first frame needs (an image, data): the build waits for it.
    wait(p) { waits.push(p); return p; },
    get cues() { return (def && (typeof def.cues === "function" ? def.cues(Scene.seconds) : def.cues)) || []; },
    define(d) {
      def = d;
      Scene.seconds = +q.get("seconds") || d.seconds || 5;
      if (!q.has("start") && d.start) Scene.start = d.start;
      Scene.ready = (async () => {
        if (document.readyState === "loading") await new Promise((r) => addEventListener("DOMContentLoaded", r, { once: true }));
        await Promise.all(waits);
        if (d.setup) await d.setup();
        await document.fonts.ready;
        await Promise.all([...document.images].map((im) => (im.complete ? im.decode().catch(() => {}) : new Promise((r) => { im.onload = im.onerror = r; }))));
        Scene.seek(0);
        if (!capture) preview();
        return true;
      })();
    },
    // Draw the moment t. The build calls this for every frame, in order.
    // A render that returns a promise (a live page redrawing, say) holds the frame until it's done.
    seek(t) {
      Scene.t = t;
      const r = def.render(t, Scene);
      return r && typeof r.then === "function" ? r.then(() => true) : true;
    },
  };
  window.Scene = Scene;

  // ---- preview: real-time playback with a scrubber, the stage scaled to fit the window ----
  function preview() {
    document.documentElement.classList.add("preview");
    const stage = document.getElementById("stage");
    const bar = document.createElement("div");
    bar.className = "scene-bar";
    bar.innerHTML = `<button type="button" class="play">Pause</button>
      <input type="range" min="0" max="${Scene.seconds}" step="0.01" value="0">
      <span class="time"></span>
      <label><input type="checkbox" class="safe"${q.has("safe") ? " checked" : ""}> safe area</label>`;
    document.body.append(bar);
    const guide = document.createElement("div");
    guide.className = "safe-guide";
    guide.innerHTML = `<div class="top"></div><div class="bottom"></div><div class="right"></div>`;
    stage.append(guide);
    const fit = () => {
      const s = Math.min(innerWidth / W, (innerHeight - 56) / H);
      stage.style.transform = `scale(${s})`;
      stage.style.left = (innerWidth - W * s) / 2 + "px";
    };
    addEventListener("resize", fit); fit();
    const slider = bar.querySelector("input[type=range]"), time = bar.querySelector(".time"), play = bar.querySelector(".play"), safe = bar.querySelector(".safe");
    const syncSafe = () => guide.classList.toggle("on", safe.checked);
    safe.addEventListener("change", syncSafe); syncSafe();
    let playing = true, t0 = performance.now() - (+q.get("t") || 0) * 1000;
    const tick = () => {
      if (playing) {
        const t = ((performance.now() - t0) / 1000) % Scene.seconds;
        Scene.seek(t); slider.value = t;
      }
      time.textContent = Scene.t.toFixed(2) + " / " + Scene.seconds + " s";
      requestAnimationFrame(tick);
    };
    play.addEventListener("click", () => {
      playing = !playing; play.textContent = playing ? "Pause" : "Play";
      t0 = performance.now() - Scene.t * 1000;
    });
    slider.addEventListener("input", () => { playing = false; play.textContent = "Play"; Scene.seek(+slider.value); });
    addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); play.click(); } });
    requestAnimationFrame(tick);
  }
})();
