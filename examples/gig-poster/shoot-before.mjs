// Renders the before's three SVGs to PNG through Edge, at their own size, as they open in a
// browser on this computer (Bebas Neue isn't installed here, so its headlines fall back to Impact,
// the fallback it named), and measures them. From the Design Pipeline folder:
//   node examples/gig-poster/shoot-before.mjs
// Writes before-slop/<name>.png and before-slop/measures.json.
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch } from "../../tools/browser.mjs";
import { measure } from "./measure.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "before-slop");
// name, width, height, safe area (text must stay inside), units per printed mm (poster only)
const files = [
  ["poster-A3", 1200, 1697, { top: 0, right: 0, bottom: 0, left: 0 }, 1200 / 297],
  ["post-square-1080", 1080, 1080, { top: 0, right: 0, bottom: 0, left: 0 }, null],
  ["story-1080x1920", 1080, 1920, { top: 250, right: 0, bottom: 340, left: 0 }, null],
];
const browser = await launch();
const result = {};
for (const [name, width, height, safe, unitPerMm] of files) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(pathToFileURL(join(dir, name + ".svg")).href);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(dir, name + ".png") });
  const m = await measure(page, { width, height, safe, unitPerMm });
  const src = readFileSync(join(dir, name + ".svg"), "utf8");
  m.coloursInFile = new Set(src.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi).map((c) => c.toLowerCase())).size;
  m.gradients = (src.match(/<(radial|linear)Gradient/g) || []).length;
  m.size = `${width} x ${height}`;
  result[name] = m;
  console.log(name, JSON.stringify({ ...m, items: undefined }));
  for (const t of m.items) console.log("   ", t.text.padEnd(26), t.size, "px cap", t.cap, t.capMm ?? "", "mm", t.contrast + ":1", t.inside ? "" : "OUTSIDE SAFE", t.font);
  await page.close();
}
writeFileSync(join(dir, "measures.json"), JSON.stringify(result, null, 2));
await browser.close();
