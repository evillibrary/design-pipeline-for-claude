// Exports the final set to export/final/, from the Design Pipeline folder:
//   node examples/gig-poster/export.mjs
// - paraffin-moths-A3-poster.pdf: 303 x 426 mm (A3 plus 3 mm bleed all round), one page
// - paraffin-moths-A3-poster-300dpi.png: the same at 300 dpi (3579 x 5032)
// - paraffin-moths-feed-1080x1350.png, paraffin-moths-story-1080x1920.png
// - paraffin-moths-square-3000.png (3000 x 3000, for streaming and listings)
import { mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch } from "../../tools/browser.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "export", "final");
mkdirSync(out, { recursive: true });
const url = (f) => pathToFileURL(join(here, "final.html")).href + `?v=final&f=${f}&full`;
const browser = await launch();
const errors = [];

async function open(f, w, h, scale) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  page.on("pageerror", (e) => errors.push(`${f}: ${e.message}`));
  await page.goto(url(f));
  await page.waitForSelector("body[data-ready]", { timeout: 120000 });
  await page.waitForTimeout(400);
  return page;
}
const MM = 25.4;
// Poster PNG at 300 dpi: 303 mm = 3579 px; the design is 3030 units wide.
{
  const px = Math.round((303 / MM) * 300), scale = px / 3030;
  const page = await open("poster", 3030, 4260, scale);
  await page.screenshot({ path: join(out, "paraffin-moths-A3-poster-300dpi.png") });
  await page.close();
  console.log("poster PNG", px, "x", Math.round(4260 * scale));
}
// Poster PDF: the page at its printed size, every pixel of the 300 dpi render placed on it.
// Tested: a vector PDF from Edge keeps real fonts but turns every part with a texture filter (the
// ink, the grain: nearly all of it) into a low-resolution picture with jagged edges. So the PDF
// carries the 300 dpi render, the usual form for a print shop; the lettering is drawn into it.
{
  const tmp = join(out, ".pdf.html");
  writeFileSync(tmp, `<!DOCTYPE html><html><head><title>Paraffin Moths, A3 poster</title><style>@page { size: 303mm 426mm; margin: 0 } html, body { margin: 0 } img { display: block; width: 303mm; height: 426mm }</style></head><body><img src="paraffin-moths-A3-poster-300dpi.png"></body></html>`);
  const p2 = await browser.newPage();
  await p2.goto(pathToFileURL(tmp).href);
  await p2.waitForFunction(() => document.images[0].complete && document.images[0].naturalWidth > 0);
  await p2.pdf({ path: join(out, "paraffin-moths-A3-poster.pdf"), width: "303mm", height: "426mm", printBackground: true, preferCSSPageSize: true });
  await p2.close();
  unlinkSync(tmp);
  console.log("poster PDF 303 x 426 mm");
}
for (const [f, w, h, scale, name] of [
  ["feed", 1080, 1350, 1, "paraffin-moths-feed-1080x1350.png"],
  ["story", 1080, 1920, 1, "paraffin-moths-story-1080x1920.png"],
  ["square", 1080, 1080, 3000 / 1080, "paraffin-moths-square-3000.png"],
]) {
  const page = await open(f, w, h, scale);
  await page.screenshot({ path: join(out, name) });
  await page.close();
  console.log(f, Math.round(w * scale), "x", Math.round(h * scale));
}
await browser.close();
if (errors.length) console.log("Script errors:\n  " + errors.join("\n  "));
