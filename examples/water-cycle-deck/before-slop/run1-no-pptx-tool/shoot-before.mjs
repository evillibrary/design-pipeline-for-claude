// Shoots the "before" (an HTML deck) slide by slide, the way it shows on a projector, and records
// every piece of text on each slide (size, colour, box) for the measures.
// From the Design Pipeline folder:  node examples/water-cycle-deck/before-slop/shoot-before.mjs
// Writes before-slop/slides/slide-NN.png (the slide alone, 1920 x 1080),
// before-slop/slides/presented-NN.png (the whole screen as the teacher sees it, controls and all)
// and before-slop/slides/text.json.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch } from "../../../../tools/browser.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "slides");
mkdirSync(out, { recursive: true });
const file = pathToFileURL(join(here, "water-cycle-deck.html")).href;

const browser = await launch();
// The deck scales its 1280 x 720 stage by min(w / 1320, h / 760). At 1980 x 1140 that is 1.5,
// so the slide itself is exactly 1920 x 1080.
const page = await browser.newPage({ viewport: { width: 1980, height: 1140 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(file + "#1");
await page.waitForTimeout(600);
const count = await page.evaluate(() => document.querySelectorAll(".slide").length);

const text = [];
for (let n = 1; n <= count; n++) {
  await page.goto(file + "#" + n);
  await page.reload();
  await page.waitForTimeout(700); // the slide fades in over 0.35 s
  const pad = String(n).padStart(2, "0");
  const box = await page.locator(".slide.active").boundingBox();
  await page.screenshot({ path: join(out, `slide-${pad}.png`), clip: box });
  // Every visible run of text: its size in the deck's own units (px on a 1280-wide slide; x 0.75
  // gives points on a PowerPoint-sized slide), colour, and box in the 1920 x 1080 shot.
  const runs = await page.evaluate(({ bx, by }) => {
    const slide = document.querySelector(".slide.active");
    const k = slide.getBoundingClientRect().width / 1280;
    const res = [];
    const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const s = t.textContent.replace(/\s+/g, " ").trim();
      if (!s) continue;
      const el = t.parentElement;
      if (el.closest(".notes")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = document.createRange(); r.selectNodeContents(t);
      const rects = [...r.getClientRects()].filter((q) => q.width > 0 && q.height > 0);
      if (!rects.length) continue;
      const x0 = Math.min(...rects.map((q) => q.left)), y0 = Math.min(...rects.map((q) => q.top));
      const x1 = Math.max(...rects.map((q) => q.right)), y1 = Math.max(...rects.map((q) => q.bottom));
      // SVG text is sized in the drawing's own units: scale it to the slide's.
      const svgScale = el.closest("svg") ? el.getScreenCTM().a / k : 1;
      const px = parseFloat(cs.fontSize) * svgScale;
      res.push({
        text: s, sizePx: px, sizePt: px * 0.75,
        font: cs.fontFamily, weight: cs.fontWeight, colour: el.closest("svg") ? cs.fill : cs.color,
        stroke: el.closest("svg") ? cs.stroke : null,
        emoji: /\p{Extended_Pictographic}/u.test(s),
        svg: !!el.closest("svg"),
        box: [x0 - bx, y0 - by, x1 - bx, y1 - by],
      });
    }
    return res;
  }, { bx: box.x, by: box.y });
  text.push({ slide: n, runs });
  // As presented: the whole window, with the deck's own controls and progress bar.
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: join(out, `presented-${pad}.png`) });
  await page.setViewportSize({ width: 1980, height: 1140 });
}
writeFileSync(join(out, "text.json"), JSON.stringify({ slides: count, slideWidth: 1920, slideHeight: 1080, text }, null, 1));
await browser.close();
console.log(`Shot ${count} slides into ${out}${errors.length ? "\nScript errors: " + errors.join("; ") : " (no script errors)"}`);
