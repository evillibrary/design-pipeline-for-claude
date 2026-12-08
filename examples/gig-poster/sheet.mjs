// Contact sheets: rows of images with labels, drawn as a page and saved as one PNG.
//   import { sheet } from "./sheet.mjs";
//   await sheet(out.png, [{ label: "Before", images: [[path, caption], ...] }, ...], { height: 520 })
// Every image in a row is scaled to the same height. `width` instead sets a phone-width sheet:
// each image is scaled to that width, as a phone would show it.
import { pathToFileURL } from "node:url";
import { writeFileSync, unlinkSync } from "node:fs";
import { launch } from "../../tools/browser.mjs";

export async function sheet(out, rows, { height = 520, width = null, title = "", bg = "#e9e6df" } = {}) {
  const esc = (s) => String(s).replace(/[&<"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", '"': "&quot;" })[c]);
  const html = `<!doctype html><meta charset="utf-8"><style>
    body { margin: 0; padding: 28px 32px 32px; background: ${bg}; font: 600 20px/1.3 system-ui, sans-serif; color: #222; width: max-content; }
    h1 { font-size: 26px; margin: 0 0 18px; }
    .row { margin-bottom: 26px; }
    .row > b { display: block; margin-bottom: 10px; font-size: 22px; }
    .imgs { display: flex; gap: 22px; align-items: flex-end; }
    figure { margin: 0; }
    img { display: block; ${width ? `width: ${width}px;` : `height: ${height}px;`} box-shadow: 0 2px 10px rgb(0 0 0 / .18); }
    figcaption { font-weight: 400; font-size: 16px; color: #555; margin-top: 6px; }
  </style>${title ? `<h1>${esc(title)}</h1>` : ""}${rows.map((r) => `<div class="row">${r.label ? `<b>${esc(r.label)}</b>` : ""}<div class="imgs">${r.images.map(([p, c]) => `<figure><img src="${pathToFileURL(p).href}">${c ? `<figcaption>${esc(c)}</figcaption>` : ""}</figure>`).join("")}</div></div>`).join("")}`;
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const tmp = out.replace(/\.(png|jpe?g)$/, ".sheet.html");
  writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  const box = await page.evaluate(() => ({ w: document.body.scrollWidth, h: document.body.scrollHeight }));
  await page.setViewportSize({ width: box.w, height: box.h });
  await page.screenshot({ path: out, fullPage: true, ...(/\.jpe?g$/.test(out) ? { type: "jpeg", quality: 90 } : {}) });
  await browser.close();
  unlinkSync(tmp);
}
