"""Puts a folder of slide PNGs on one sheet, numbered, to look over a whole deck at once.

    python tools/deck/contact-sheet.py <folder> <out.png> [--cols 4] [--width 480] [--glob "slide-*.png"]
"""
import argparse
import glob
import os

from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("folder")
ap.add_argument("out")
ap.add_argument("--cols", type=int, default=4)
ap.add_argument("--width", type=int, default=480)
ap.add_argument("--glob", default="slide-*.png")
ap.add_argument("--bg", default="#d9d9d4")
a = ap.parse_args()

files = sorted(glob.glob(os.path.join(a.folder, a.glob)))
if not files:
    raise SystemExit(f"No {a.glob} in {a.folder}")
first = Image.open(files[0])
w = a.width
h = round(w * first.height / first.width)
gap, label = 16, 22
cols = min(a.cols, len(files))
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (gap + cols * (w + gap), gap + rows * (h + label + gap)), a.bg)
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS)
    x = gap + (i % cols) * (w + gap)
    y = gap + (i // cols) * (h + label + gap)
    d.text((x, y), str(i + 1), fill="#333333")
    sheet.paste(im, (x, y + label))
sheet.save(a.out)
print(f"{len(files)} slides -> {a.out}")
