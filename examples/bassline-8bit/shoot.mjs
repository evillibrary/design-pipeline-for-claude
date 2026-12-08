// Render check: screenshots "Now" and every skin at 100% (and one at 150% and 200%), and works out
// each one's measures. From the Design Pipeline folder:
//   node examples/bassline-8bit/shoot.mjs [theme ...]
// Shots go to renders/<id>.png (and <id>@150.png, <id>@200.png); measures to renders/measures.js,
// which index.html reads.
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch } from "../../tools/browser.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "renders");
mkdirSync(out, { recursive: true });
const url = (file, query) => pathToFileURL(join(here, file)).href + (query ? "?" + query : "");

const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1700, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

const themes = await (async () => {
  await page.goto(url("plugin.html", "theme=lcd&demo"));
  return page.evaluate(() => Object.keys(THEMES));
})();
const wanted = process.argv.slice(2);
// Keep the measures of versions not shot this time.
const mfile = join(out, "measures.js");
const measures = existsSync(mfile) ? JSON.parse(readFileSync(mfile, "utf8").replace(/^window\.MEASURES = /, "").replace(/;\s*$/, "")) : {};

async function shot(file, query, name) {
  await page.goto(url(file, query));
  await page.waitForTimeout(300);
  await page.locator(".plugin").screenshot({ path: join(out, name + ".png") });
}

for (const id of ["now", ...themes].filter((id) => !wanted.length || wanted.includes(id))) {
  const file = id === "now" ? "now.html" : "plugin.html";
  await shot(file, `theme=${id}&demo&scale=2`, id);
  measures[id] = await page.evaluate(() => window.measure());
  for (const [scale, tag] of [[3, "150"], [4, "200"]]) await shot(file, `theme=${id}&demo&scale=${scale}`, `${id}@${tag}`);
  console.log(id.padEnd(8), JSON.stringify(measures[id]));
}
writeFileSync(mfile, "window.MEASURES = " + JSON.stringify(measures, null, 2) + ";\n");
if (errors.length) console.log("Script errors:\n  " + [...new Set(errors)].join("\n  "));
await browser.close();
