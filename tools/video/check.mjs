// Checks a finished video and makes a contact sheet (a grid of stills) to look at. From the Design
// Pipeline folder:
//
//   node tools/video/check.mjs examples/bassline-8bit/video/bassline-60s.mp4 [--every 3]
//
// Prints the length, size, frame rate and the sound's levels (loudness, and the peak, which must
// stay under 0 dB or it clips), and writes <name>-contact.png next to the video: one still every
// few seconds, each stamped with its time. Stills also go to build/stills/ for a closer look.
import { spawnSync } from "node:child_process";
import { mkdirSync, existsSync, rmSync, readdirSync } from "node:fs";
import { dirname, basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const file = resolve(args.find((a) => !a.startsWith("--")) || "");
const every = +(args[args.indexOf("--every") + 1] || 0) || 3;
if (!existsSync(file)) { console.error("No such video: " + file); process.exit(1); }

const run = (cmd, a) => spawnSync(cmd, a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const probe = JSON.parse(run("ffprobe", ["-v", "error", "-show_entries", "format=duration,size:stream=codec_type,width,height,r_frame_rate,sample_rate,channels", "-of", "json", file]).stdout);
const dur = +probe.format.duration;
const v = probe.streams.find((s) => s.codec_type === "video"), a = probe.streams.find((s) => s.codec_type === "audio");
console.log(`Length: ${dur.toFixed(2)} s   Size: ${(probe.format.size / 1048576).toFixed(1)} MB`);
console.log(`Picture: ${v.width} x ${v.height} at ${v.r_frame_rate} fps`);
if (!a) console.log("Sound: NONE");
else {
  const vol = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "volumedetect,ebur128=peak=true", "-vn", "-f", "null", "-"]).stderr;
  const m = (re) => (re.exec(vol) || [])[1];
  const peak = m(/max_volume: (-?[\d.]+) dB/), mean = m(/mean_volume: (-?[\d.]+) dB/);
  const lufs = m(/Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS/), tp = m(/True peak:\s+Peak:\s+(-?[\d.]+) dBFS/);
  console.log(`Sound: ${a.channels} channels at ${a.sample_rate} Hz; loudness ${lufs} LUFS, peak ${peak} dB, true peak ${tp} dBFS, mean ${mean} dB`);
  console.log(+peak >= -0.1 ? "  WARNING: the sound reaches 0 dB and may clip." : "  No clipping.");
}

// Stills, one every `every` seconds (half a step in, so none lands on a cut), stamped with their time.
const stills = join(dirname(file), "build", "stills");
// Clear the old stills (the files, not the folder: a window open on it would block that).
mkdirSync(stills, { recursive: true });
for (const f of readdirSync(stills)) rmSync(join(stills, f), { force: true });
const times = [];
for (let t = every / 2; t < dur; t += every) times.push(t);
// The bundled font, named without a drive letter (ffmpeg runs in its folder): colons confuse its filters.
const fontDir = join(dirname(fileURLToPath(import.meta.url)), "fonts"), fontFile = existsSync(join(fontDir, "NotoSans-Bold.ttf")) ? "NotoSans-Bold.ttf" : null;
const stamp = (t) => (fontFile ? `drawtext=fontfile=${fontFile}:text=${t.toFixed(1)}s:x=24:y=24:fontsize=96:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=14` : "null");
for (const [i, t] of times.entries()) {
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", t.toFixed(2), "-i", file, "-frames:v", "1", "-vf", stamp(t), join(stills, `${String(i).padStart(3, "0")}.png`)], { encoding: "utf8", cwd: fontDir });
  if (r.status) { console.error(r.stderr); process.exit(1); }
}
const cols = Math.min(10, times.length), rows = Math.ceil(times.length / cols);
const sheet = join(dirname(file), basename(file).replace(/\.[^.]+$/, "") + "-contact.png");
const tile = run("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "1", "-i", join(stills, "%03d.png"),
  "-vf", `scale=270:480,tile=${cols}x${rows}:padding=6:color=0x333333`, "-frames:v", "1", sheet]);
if (tile.status) console.error(tile.stderr);
else console.log(`Contact sheet: ${sheet} (${times.length} stills, every ${every} s; full-size stills in build/stills/)`);
