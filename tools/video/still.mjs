// Stills of one scene at chosen moments, to check a scene while making it, without a full build.
// From the Design Pipeline folder:
//
//   node tools/video/still.mjs examples/bassline-8bit/video/scenes/2-understand.html 0 3.5 11
//
// Writes <video folder>/build/stills/<scene>@<t>.png and prints any script errors.
import { mkdirSync } from "node:fs";
import { resolve, relative, join, dirname, basename } from "node:path";
import { serve, root } from "./serve.mjs";
import { launch } from "../browser.mjs";

const [page, ...times] = process.argv.slice(2);
const file = resolve(page);
const out = join(dirname(dirname(file)), "build", "stills");
mkdirSync(out, { recursive: true });
const server = await serve();
const browser = await launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const errors = [];
tab.on("pageerror", (e) => errors.push(e.message));
tab.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await tab.goto(server.base + relative(root, file).replaceAll("\\", "/") + "?capture" + (process.env.START ? "&start=" + process.env.START : ""));
await tab.waitForFunction(() => window.Scene && window.Scene.ready, null, { timeout: 20000 }).catch(() => { throw new Error("The scene didn't get ready. Script errors: " + (errors.join(" | ") || "none")); });
await tab.evaluate(() => window.Scene.ready);
for (const t of times.length ? times : ["0"]) {
  await tab.evaluate((t) => window.Scene.seek(t), +t);
  const path = join(out, `${basename(file, ".html")}@${t}.png`);
  await tab.screenshot({ path });
  console.log(path);
}
if (errors.length) console.log("Script errors:\n  " + [...new Set(errors)].join("\n  "));
await browser.close();
server.close();
