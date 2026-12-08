"""Draws the landscape alone on a few slides, for checking it in PowerPoint and LibreOffice."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from pptx import Presentation
from pptx.util import Inches
import scene
from looks import LOOKS

L = LOOKS["final"]
prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
for mode, stage in (("numbers", None), ("numbers", 2), ("numbers", 4), ("plain", None)):
    sl = prs.slides.add_slide(prs.slide_layouts[6])
    h = Inches(7.5) - 2 * Inches(0.3)
    w = int(h * scene.GW / scene.GH)
    scene.landscape(sl, L, (Inches(13.333) - w) // 2, Inches(0.3), w, mode=mode, stage=stage)
out = os.path.join(HERE, "..", "rounds", "craft", "scene-test.pptx")
prs.save(out)
print(out)
