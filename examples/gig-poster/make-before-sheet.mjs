// The before's three images on one sheet: before-slop/before-sheet.png
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sheet } from "./sheet.mjs";
const d = join(dirname(fileURLToPath(import.meta.url)), "before-slop");
await sheet(join(d, "before-sheet.png"), [{ label: "Before: Claude without the method", images: [
  [join(d, "poster-A3.png"), "A3 poster"], [join(d, "post-square-1080.png"), "Square post (its feed post)"], [join(d, "story-1080x1920.png"), "Story"]] }], { height: 640 });
