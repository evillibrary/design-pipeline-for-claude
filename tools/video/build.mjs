// Builds a video from a folder of scene pages and a timing file. From the Design Pipeline folder:
//
//   node tools/video/build.mjs examples/bassline-8bit/video
//   node tools/video/build.mjs examples/bassline-8bit/video --only 3      (re-shoot scene 3 only)
//   node tools/video/build.mjs examples/bassline-8bit/video --audio-only  (just the sound)
//   node tools/video/build.mjs examples/bassline-8bit/video --frames      (also keep every frame as a PNG)
//
// The folder holds video.json (the timing file), the scene pages, and the sound module it names.
// Each scene is captured frame by frame through Edge (or Chrome), encoded with ffmpeg, then joined
// with the sound. Working files go in <folder>/build/ (git-ignored).
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import { launch } from "../browser.mjs";
import { serve, root } from "./serve.mjs";

const args = process.argv.slice(2);
const folder = resolve(args.find((a) => !a.startsWith("--")) || ".");
const flag = (name) => args.includes("--" + name);
const opt = (name) => { const i = args.indexOf("--" + name); return i >= 0 ? args[i + 1] : null; };

if (!existsSync(join(folder, "video.json"))) { console.error("No video.json in " + folder); process.exit(1); }
const ffmpegCheck = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
if (ffmpegCheck.error) { console.error("ffmpeg isn't installed (or isn't on the PATH). It's needed to join the frames."); process.exit(1); }

const spec = JSON.parse(readFileSync(join(folder, "video.json"), "utf8"));
const [W, H] = spec.size || [1080, 1920];
const fps = spec.fps || 30;
const work = join(folder, "build");
mkdirSync(join(work, "segments"), { recursive: true });

// Scene start times, from the timing file.
let at = 0;
const scenes = spec.scenes.map((s, i) => {
  const sc = { ...s, index: i + 1, start: at, frames: Math.round(s.seconds * fps), name: s.name || s.page.replace(/^.*\/|\.html$/g, "") };
  at += sc.frames / fps;
  return sc;
});
const total = at;
console.log(`${scenes.length} scenes, ${total.toFixed(2)} s at ${fps} fps, ${W} x ${H}`);

// ---- a small web server for the repo, so scenes can load shared files and fonts ----
const server = await serve();
const base = server.base;
const urlOf = (sc) => base + relative(root, join(folder, sc.page)).replaceAll("\\", "/") + `?capture&seconds=${sc.frames / fps}&start=${sc.start}&fps=${fps}`;

const t0 = Date.now();
const only = opt("only") ? opt("only").split(",").map(Number) : null;
const cuesFile = join(work, "cues.json");
const savedCues = existsSync(cuesFile) ? JSON.parse(readFileSync(cuesFile, "utf8")) : {};

// ---- capture ----
async function shoot(browser, sc) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(urlOf(sc));
  await page.waitForFunction(() => window.Scene && window.Scene.ready, null, { timeout: 20000 }).catch(() => { throw new Error("The scene didn't get ready. Script errors: " + (errors.join(" | ") || "none")); });
  await page.evaluate(() => window.Scene.ready);
  const cues = await page.evaluate(() => window.Scene.cues);
  const seg = join(work, "segments", `${String(sc.index).padStart(2, "0")}.mp4`);
  const framesDir = join(work, "frames", String(sc.index).padStart(2, "0"));
  if (flag("frames")) mkdirSync(framesDir, { recursive: true });
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", String(spec.crf ?? 18), "-tune", "animation", "-pix_fmt", "yuv420p", "-r", String(fps), seg], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r, j) => ff.on("close", (c) => (c ? j(new Error("ffmpeg failed on scene " + sc.index)) : r())));
  for (let f = 0; f < sc.frames; f++) {
    await page.evaluate((t) => window.Scene.seek(t), f / fps);
    const png = await page.screenshot({ type: "png", animations: "disabled", caret: "hide" });
    if (flag("frames")) writeFileSync(join(framesDir, `${String(f).padStart(5, "0")}.png`), png);
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % (fps * 2) === 0) process.stdout.write(`  scene ${sc.index}: ${Math.round((100 * f) / sc.frames)}%\r`);
  }
  ff.stdin.end();
  await done;
  await page.close();
  console.log(`  scene ${sc.index} (${sc.name}): ${sc.frames} frames${errors.length ? "  SCRIPT ERRORS: " + [...new Set(errors)].join(" | ") : ""}`);
  return cues;   // in seconds from the scene's start
}

if (!flag("audio-only")) {
  const browser = await launch();
  const todo = scenes.filter((sc) => !only || only.includes(sc.index));
  const missing = scenes.filter((sc) => !todo.includes(sc) && !existsSync(join(work, "segments", `${String(sc.index).padStart(2, "0")}.mp4`)));
  if (missing.length) todo.push(...missing);   // a scene never shot before has to be shot now
  const queue = [...todo], workers = [];
  for (let w = 0; w < Math.min(spec.parallel || 3, queue.length); w++) {
    workers.push((async () => { while (queue.length) { const sc = queue.shift(); savedCues[sc.index] = await shoot(browser, sc); } })());
  }
  await Promise.all(workers);
  await browser.close();
  writeFileSync(cuesFile, JSON.stringify(savedCues, null, 1));
} else if (!Object.keys(savedCues).length) {
  console.error("No cues saved yet: run a full build first."); process.exit(1);
}
server.close();

// ---- sound ----
// Cues are kept per scene, in the scene's own time, and placed by the current timing file.
const cues = scenes.flatMap((sc) => (savedCues[sc.index] || []).map((c) => ({ ...c, at: c.at + sc.start, scene: sc.index })));
const wav = join(work, "audio.wav");
if (spec.audio) {
  const mod = await import(pathToFileURL(join(folder, spec.audio)).href + "?" + Date.now());
  const mix = await mod.default({ seconds: total, fps, scenes, cues, folder });
  console.log(`  sound: peak ${(20 * Math.log10(mix.peak() || 1e-9)).toFixed(1)} dBFS`);
  mix.write(wav);
}

// ---- join ----
const list = join(work, "segments.txt");
writeFileSync(list, scenes.map((sc) => `file 'segments/${String(sc.index).padStart(2, "0")}.mp4'`).join("\n") + "\n");
const out = resolve(folder, spec.output || "video.mp4");
const join_ = ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list];
if (spec.audio) join_.push("-i", wav, "-c:a", "aac", "-b:a", "192k", "-map", "0:v", "-map", "1:a");
join_.push("-c:v", "copy", "-t", String(total), "-movflags", "+faststart", out);
const r = spawnSync("ffmpeg", join_, { stdio: "inherit" });
if (r.status) { console.error("ffmpeg couldn't join the scenes."); process.exit(1); }
const mb = statSync(out).size / 1048576;
console.log(`Done: ${relative(root, out)}  (${mb.toFixed(1)} MB, built in ${Math.round((Date.now() - t0) / 1000)} s)`);
console.log(`Check it: node tools/video/check.mjs ${relative(root, out).replaceAll("\\", "/")}`);
