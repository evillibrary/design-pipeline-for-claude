"""Exports the final deck to export/final/, from examples/water-cycle-deck (after `python shoot.py
final`, with the fonts loaded):

    python export.py

Makes:
  water-cycle-lesson.pptx   the deck, saved by PowerPoint with its fonts embedded
  water-cycle-lesson.pdf    the PDF, from PowerPoint
  slides/                   each slide as a PNG through PowerPoint, and powerpoint.json
  libre/                    each slide as a PNG through LibreOffice, and LibreOffice's PDF
  measures.json             the measures, from the exported file
  contact-sheet.png, contact-sheet-libre.png
  before-and-after.png      the before's 15 slides next to the final's 20

PowerPoint, when it saves, puts Office's own theme (Aptos) back on the speaker notes pages and
writes the computer's user name into the file. Both are undone here, after it saves, so the
embedded fonts stay.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(HERE, "..", "..", "tools", "deck")
OUT = os.path.join(HERE, "export", "final")
SRC = os.path.join(HERE, "rounds", "final", "final.pptx")
PPTX = os.path.join(OUT, "water-cycle-lesson.pptx")


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        sys.exit(f"Failed: {' '.join(cmd)}\n{r.stdout}\n{r.stderr}")
    return r.stdout.strip()


def ps(*args):
    return run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
                os.path.join(TOOLS, "render-powerpoint.ps1"), *args])


def tidy(path):
    """Give the notes pages the deck's own theme fonts and colours again, and clear the names
    PowerPoint writes into the file."""
    z = zipfile.ZipFile(path)
    files = {n: z.read(n) for n in z.namelist()}
    infos = {n: z.getinfo(n) for n in z.namelist()}
    z.close()
    main = files["ppt/theme/theme1.xml"].decode("utf-8")
    fonts = re.search(r"<a:fontScheme .*?</a:fontScheme>", main, re.S).group(0)
    colours = re.search(r"<a:clrScheme .*?</a:clrScheme>", main, re.S).group(0)
    for n in files:
        if n.startswith("ppt/theme/") and n != "ppt/theme/theme1.xml" and n.endswith(".xml"):
            t = files[n].decode("utf-8")
            t = re.sub(r"<a:fontScheme .*?</a:fontScheme>", lambda m: fonts, t, flags=re.S)
            t = re.sub(r"<a:clrScheme .*?</a:clrScheme>", lambda m: colours, t, flags=re.S)
            files[n] = t.encode("utf-8")
    core = files["docProps/core.xml"].decode("utf-8")
    core = re.sub(r"<cp:lastModifiedBy>.*?</cp:lastModifiedBy>", "<cp:lastModifiedBy></cp:lastModifiedBy>", core)
    core = re.sub(r"<dc:creator>.*?</dc:creator>", "<dc:creator></dc:creator>", core)
    files["docProps/core.xml"] = core.encode("utf-8")
    if "docProps/app.xml" in files:
        app = files["docProps/app.xml"].decode("utf-8")
        app = re.sub(r"<Company>.*?</Company>", "<Company></Company>", app)
        files["docProps/app.xml"] = app.encode("utf-8")
    tmp = path + ".tmp"
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as out:
        for n, data in files.items():
            out.writestr(infos[n], data, compress_type=zipfile.ZIP_DEFLATED)
    os.replace(tmp, path)
    return [n for n in files if n.startswith("ppt/fonts/")]


os.makedirs(OUT, exist_ok=True)
for sub in ("slides", "libre"):
    shutil.rmtree(os.path.join(OUT, sub), ignore_errors=True)

print(ps("-Pptx", SRC, "-EmbedTo", PPTX, "-Pdf", os.path.join(OUT, "water-cycle-lesson.pdf")))
embedded = tidy(PPTX)
print(f"Fonts embedded: {len(embedded)} files")
blob = b"".join(zipfile.ZipFile(PPTX).read(n) for n in zipfile.ZipFile(PPTX).namelist() if n.endswith(".xml"))
assert b"Aptos" not in blob, "Aptos still in the file"
assert b"Stephen" not in blob, "a name is still in the file"

slides = os.path.join(OUT, "slides")
pj = os.path.join(slides, "powerpoint.json")
print(ps("-Pptx", PPTX, "-OutDir", slides, "-Measure", pj))
print(run([sys.executable, os.path.join(TOOLS, "measures.py"), "pptx", pj, slides, PPTX, os.path.join(OUT, "measures.json")]))
print(run([sys.executable, os.path.join(TOOLS, "render-libreoffice.py"), PPTX, os.path.join(OUT, "libre")]))
for folder, name in ((slides, "contact-sheet.png"), (os.path.join(OUT, "libre"), "contact-sheet-libre.png")):
    run([sys.executable, os.path.join(TOOLS, "contact-sheet.py"), folder, os.path.join(OUT, name), "--cols", "4", "--width", "480"])

# The before and the final side by side: each slide in order, the before on the left.
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

before = sorted(f for f in os.listdir(os.path.join(HERE, "before-slop", "slides")) if f.startswith("slide-"))
final = sorted(f for f in os.listdir(slides) if f.startswith("slide-"))
tw, th, gap, pad, head = 384, 216, 10, 24, 64
cols = 4
rows = max(-(-len(before) // cols), -(-len(final) // cols))
block = cols * tw + (cols - 1) * gap
img = Image.new("RGB", (pad * 3 + 2 * block, pad + head + rows * (th + gap) + pad), "#E8E6E1")
d = ImageDraw.Draw(img)
f = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 30)
d.text((pad, pad), f"Before: {len(before)} slides, as a fresh Claude made them", font=f, fill="#111")
d.text((pad * 2 + block, pad), f"Final: {len(final)} slides, after the method", font=f, fill="#111")
for x0, folder, names in ((pad, os.path.join(HERE, "before-slop", "slides"), before), (pad * 2 + block, slides, final)):
    for i, n in enumerate(names):
        t = Image.open(os.path.join(folder, n)).convert("RGB").resize((tw, th), Image.LANCZOS)
        img.paste(t, (x0 + (i % cols) * (tw + gap), pad + head + (i // cols) * (th + gap)))
img.save(os.path.join(OUT, "before-and-after.png"))
print("Wrote", os.path.relpath(OUT, HERE))
json.dump({"embeddedFontFiles": len(embedded)}, open(os.path.join(OUT, "export.json"), "w"))
