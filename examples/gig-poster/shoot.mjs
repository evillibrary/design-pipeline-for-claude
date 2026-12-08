// Render check for a round: draws every direction in each of the round's formats through Edge,
// saves the PNGs, measures each one (shared measure.mjs, the same as the before), and makes an
// overview sheet with the before as the top row. From the Design Pipeline folder:
//   node examples/gig-poster/shoot.mjs round1 [id ...]
// Writes renders/<round>/<id>-<format>.jpg, renders/<round>/measures.js (read by index.html) and
// renders/<round>/overview.jpg. Previews are high-quality JPEGs because the paper grain makes PNGs
// about 6 MB each; the deliverables (PNG and PDF) come from export.mjs.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch } from "../../tools/browser.mjs";
import { measure } from "./measure.mjs";
import { sheet } from "./sheet.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const [round, ...wanted] = process.argv.slice(2);
const ROUNDS = {
  round1: { page: "round1.html", formats: ["poster", "feed"] },
  round2: { page: "round2.html", formats: ["poster", "feed", "story"] },
  final: { page: "final.html", formats: ["poster", "feed", "story", "square"] },
};
const R = ROUNDS[round];
if (!R) throw new Error("Which round? " + Object.keys(ROUNDS).join(", "));
const out = join(here, "renders", round);
const ext = "jpg"; // the deliverable PNGs and PDF come from export.mjs
const shotOpts = ext === "jpg" ? { type: "jpeg", quality: 90 } : {};
mkdirSync(out, { recursive: true });
const mfile = join(out, "measures.js");
const measures = existsSync(mfile) ? JSON.parse(readFileSync(mfile, "utf8").replace(/^window\.MEASURES\[[^\]]+\] = /, "").replace(/;\s*$/, "")) : {};

const browser = await launch();
const SIZES = { poster: [3030, 4260, 0.5], feed: [1080, 1350, 1], story: [1080, 1920, 1], square: [1080, 1080, 1] };
const url = (q) => pathToFileURL(join(here, R.page)).href + "?" + q + "&full";
// What directions does the page have?
let ids, names = {};
{
  const p = await browser.newPage();
  await p.goto(url("f=feed"));
  await p.waitForSelector("body[data-ready]");
  ({ ids, names } = await p.evaluate(() => ({ ids: Object.keys(DIRECTIONS), names: Object.fromEntries(Object.entries(DIRECTIONS).map(([k, d]) => [k, d.name])) })));
  await p.close();
}
const errors = [];
for (const id of ids.filter((i) => !wanted.length || wanted.includes(i))) {
  measures[id] ||= {};
  for (const f of R.formats) {
    const [w, h, scale] = SIZES[f];
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    page.on("pageerror", (e) => errors.push(`${id} ${f}: ${e.message}`));
    await page.goto(url(`v=${id}&f=${f}`));
    await page.waitForSelector("body[data-ready]", { timeout: 60000 });
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(out, `${id}-${f}.${ext}`), ...shotOpts });
    const safe = await page.evaluate((f) => FORMATS[f].safe, f);
    const m = await measure(page, { width: w, height: h, safe, unitPerMm: f === "poster" ? 10 : null });
    // The poster's facts from 3 m: capital height of the date and the venue lines.
    if (f === "poster") {
      const capOf = (re) => Math.max(0, ...m.items.filter((t) => re.test(t.text)).map((t) => t.capMm));
      m.dateCapMm = capOf(/13\s*march/i); m.venueCapMm = capOf(/salt\s*store/i);
    }
    measures[id][f] = { ...m, items: m.items };
    console.log(id.padEnd(9), f.padEnd(7), `words ${m.words}, facts ${m.facts}, smallest ${m.smallest.px}${m.smallest.mm ? ` (${m.smallest.mm} mm)` : ""}, weakest ${m.weakest.contrast}:1 "${m.weakest.text}", fonts ${m.fonts.join(" + ")}${m.outsideSafe.length ? ", OUTSIDE SAFE: " + m.outsideSafe.join(" | ") : ""}${m.dateCapMm ? `, date caps ${m.dateCapMm} mm, venue ${m.venueCapMm} mm` : ""}`);
    await page.close();
  }
}
writeFileSync(mfile, `window.MEASURES["${round}"] = ` + JSON.stringify(measures, null, 1) + ";\n");
await browser.close();
if (errors.length) console.log("Script errors:\n  " + [...new Set(errors)].join("\n  "));

// Overview: the before on top, then each direction.
const B = join(here, "before-slop");
const rows = [{ label: "Before (Claude without the method)", images: [[join(B, "poster-A3.png"), "A3 poster"], [join(B, "post-square-1080.png"), "its feed post (square)"], [join(B, "story-1080x1920.png"), "story"]] }];
for (const f of R.formats) rows.push({ label: { poster: "A3 posters", feed: "4:5 feed posts", story: "Stories", square: "Squares" }[f], images: ids.map((id) => [join(out, `${id}-${f}.${ext}`), names[id]]) });
await sheet(join(out, "overview.jpg"), rows, { height: 560, title: `Paraffin Moths: ${round.replace("round", "round ")}` });
console.log("overview:", join(out, "overview.jpg"));
