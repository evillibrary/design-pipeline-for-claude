// The skin pack: every piece of a skin as PNGs at 1x to 4x, plus positions, palette and font.
// From the Design Pipeline folder:
//   node examples/bassline-8bit/export.mjs [theme]      (default: final)
// Writes export/<theme>/.
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch } from "../../tools/browser.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const id = process.argv[2] || "final";
const out = join(here, "export", id);
rmSync(out, { recursive: true, force: true });

const browser = await launch();
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("script error:", e.message));
await page.goto(pathToFileURL(join(here, "plugin.html")).href + `?theme=${id}&export`);
await page.waitForFunction(() => window.exportSkin);
const { name, files } = await page.evaluate(() => window.exportSkin());
await browser.close();

for (const f of files) {
  const p = join(out, f.path);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, f.base64 ? Buffer.from(f.base64, "base64") : f.text);
}

writeFileSync(join(out, "README.md"), `# Skin pack: ${name}

Made by \`export.mjs\` from the run's \`plugin.html?theme=${id}\`. Every picture is pixel art drawn
on a 400 x 225 grid and scaled by a whole number, so it stays sharp.

| Folder | Scale | Plugin window |
|---|---|---|
| \`1x/\` | art pixels | 400 x 225 (for editing in a pixel-art program) |
| \`2x/\` | 100% | 800 x 450 |
| \`3x/\` | 150% | 1200 x 675 |
| \`4x/\` | 200% | 1600 x 900 |

## The files (the same names in every folder)

- \`background.png\`: everything that doesn't move: panels, header, labels, the empty display,
  preset box and meter box, the bed under the keys.
- \`knob*.png\`: a filmstrip, 64 knob positions stacked top to bottom, each 40 x 40 at 1x. Frame
  number = round(value x 63), value from 0 to 1. One strip per group colour when the skin has them.
- \`wave-0.png\` to \`wave-3.png\`, \`oct-*.png\`: buttons, 2 frames (off, on).
- \`key-white.png\`, \`key-black.png\`: 2 frames (up, down). Note names are drawn with the font.
- \`meter.png\`: 9 frames, 0 to 8 segments lit. Frame = round(level x 8).
- \`font.png\` + \`font.json\`: the 5 x 7 pixel font in white (tint it), and where each letter is.

Plus \`skin.json\` (where every piece goes, at 1x: multiply by the scale), \`palette.json\`,
\`palette.css\` and \`palette.gpl\` (opens in Aseprite, GIMP and most pixel-art programs).

## Putting it in a plugin

Do this in a Claude session started in the plugin's own project folder, with this folder copied in.
The general recipe, whatever the framework:

1. Pick the folder for the plugin's scale (\`2x\` at 100%), or load \`1x\` and scale it up by a whole
   number with **nearest-neighbour** scaling. Never smooth it: smoothing blurs pixel art.
2. Draw \`background.png\` first, then each piece at its \`skin.json\` position.
3. For each knob, draw the frame that matches its value. Same for buttons, keys and the meter.
4. Draw the display, preset name and note names with the font sheet, in the colours \`skin.json\`
   gives.

Framework notes (check them against the version you use):

- **JUCE**: load the PNGs with \`ImageCache\`/\`BinaryData\`; in a LookAndFeel, override
  \`drawRotarySlider\` to draw the filmstrip frame; set \`Graphics::lowResamplingQuality\` before
  drawing scaled images.
- **iPlug2**: bitmap controls take a filmstrip and its frame count (for example a bitmap knob
  control); load the 2x set as the high-resolution bitmaps.
- **HISE**: a knob can use a filmstrip image with its number of frames, set in its properties.
- **A web interface** (JUCE 8, iPlug2): use the run's \`shared/\` drawing code directly.
`);

console.log(`Wrote ${files.length + 1} files to export/${id}/`);
