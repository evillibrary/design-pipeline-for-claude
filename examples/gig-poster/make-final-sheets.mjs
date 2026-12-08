// The final's review sheets, from the Design Pipeline folder (after export.mjs):
//   node examples/gig-poster/make-final-sheets.mjs
// - renders/final/phone-375.png: the set as a phone shows it, each image 375 px wide at 1x
//   (the strictest case: an older phone, or the image at half the screen)
// - renders/final/before-after.jpg: the before on top, the final under it
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sheet } from "./sheet.mjs";

const here = dirname(fileURLToPath(import.meta.url)), E = join(here, "export", "final"), B = join(here, "before-slop"), R = join(here, "renders", "final");
const fin = [[join(E, "paraffin-moths-A3-poster-300dpi.png"), "A3 poster (photographed on a wall)"], [join(E, "paraffin-moths-feed-1080x1350.png"), "4:5 feed post"], [join(E, "paraffin-moths-story-1080x1920.png"), "Story"], [join(E, "paraffin-moths-square-3000.png"), "Square"]];
await sheet(join(R, "phone-375.png"), [{ label: "", images: fin }], { width: 375, title: "Paraffin Moths: the final at phone width (375 px)" });
await sheet(join(R, "before-after.jpg"), [
  { label: "Before: Claude without the method", images: [[join(B, "poster-A3.png"), "A3 poster"], [join(B, "post-square-1080.png"), "Feed post (square)"], [join(B, "story-1080x1920.png"), "Story"]] },
  { label: "After: the method, tuned by Stephen", images: fin.map(([p, c]) => [p, c.replace(" (photographed on a wall)", "")]) },
], { height: 620, title: "Paraffin Moths gig poster: before and after" });
console.log("sheets in", R);
