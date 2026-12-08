"""Renders a .pptx the way someone without PowerPoint would see it: through LibreOffice.

    python tools/deck/render-libreoffice.py <deck.pptx> <out folder> [--width 1920]

LibreOffice turns the deck into a PDF (kept as <out folder>/<deck>.pdf), and each page becomes
slide-01.png ... at the given width. LibreOffice must be installed; it is looked for in the usual
places on Windows and a Mac, or set SOFFICE to its path. Close LibreOffice first: a copy that is
already open can swallow the job.
"""
import argparse
import os
import shutil
import subprocess
import sys
import tempfile

import fitz  # PyMuPDF

CANDIDATES = [
    os.environ.get("SOFFICE", ""),
    r"C:\Program Files\LibreOffice\program\soffice.exe",
    r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
    "/Applications/LibreOffice.app/Contents/MacOS/soffice",
    shutil.which("soffice") or "",
]

ap = argparse.ArgumentParser()
ap.add_argument("pptx")
ap.add_argument("out")
ap.add_argument("--width", type=int, default=1920)
a = ap.parse_args()

soffice = next((c for c in CANDIDATES if c and os.path.exists(c)), None)
if not soffice:
    sys.exit("LibreOffice not found. Install it from libreoffice.org, or set SOFFICE to soffice's path.")

os.makedirs(a.out, exist_ok=True)
pptx = os.path.abspath(a.pptx)
stem = os.path.splitext(os.path.basename(pptx))[0]
with tempfile.TemporaryDirectory() as profile, tempfile.TemporaryDirectory() as tmp:
    # A fresh profile each time, so settings from a person's own LibreOffice don't change the result.
    prof_url = "file:///" + profile.replace("\\", "/")
    r = subprocess.run([soffice, f"-env:UserInstallation={prof_url}", "--headless", "--norestore",
                        "--convert-to", "pdf", "--outdir", tmp, pptx], capture_output=True, text=True, timeout=300)
    pdf_tmp = os.path.join(tmp, stem + ".pdf")
    if not os.path.exists(pdf_tmp):
        sys.exit(f"LibreOffice made no PDF.\n{r.stdout}\n{r.stderr}")
    pdf = os.path.join(a.out, stem + ".pdf")
    shutil.copyfile(pdf_tmp, pdf)

doc = fitz.open(pdf)
for i, page in enumerate(doc, 1):
    zoom = a.width / page.rect.width
    page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False).save(os.path.join(a.out, f"slide-{i:02d}.png"))
fonts = sorted({f[3] for p in doc for f in p.get_fonts()})
print(f"{len(doc)} slides -> {a.out}")
print("Fonts in LibreOffice's PDF: " + ", ".join(fonts))
