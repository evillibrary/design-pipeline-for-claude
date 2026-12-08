"""Render check for a round: builds each look's .pptx, renders every slide through PowerPoint, works
out the measures, and makes a contact sheet. From examples/water-cycle-deck:

    python shoot.py round1 [look ...]       # PowerPoint only
    python shoot.py round1 --libre          # LibreOffice as well

Needs the fonts loaded first (once per sign-in):
    powershell -ExecutionPolicy Bypass -File ..\\..\\tools\\deck\\load-fonts.ps1 -Folder fonts

Writes rounds/<round>/<look>.pptx, rounds/<round>/<look>/slide-NN.png, <look>/powerpoint.json,
<look>/measures.json, <look>/sheet.png, and rounds/measures.js (every look's measures, for
index.html). With --libre: rounds/<round>/<look>-libre/ (LibreOffice's slides and PDF).
"""
import json
import os
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(HERE, "..", "..", "tools", "deck")
sys.path.insert(0, os.path.join(HERE, "deck"))
import build  # noqa: E402
import content  # noqa: E402
from looks import LOOKS  # noqa: E402

args = [a for a in sys.argv[1:] if not a.startswith("--")]
libre = "--libre" in sys.argv
rnd = args[0]
SLIDES = {"round1": content.ROUND1, "round2": getattr(content, "ROUND2", None),
          "final": getattr(content, "FINAL", None)}[rnd]
ids = args[1:] or [k for k, v in LOOKS.items() if str(v["round"]) in (rnd, rnd.removeprefix("round"))]
out = os.path.join(HERE, "rounds", rnd)


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        sys.exit(f"Failed: {' '.join(cmd)}\n{r.stdout}\n{r.stderr}")
    return r.stdout


mfile = os.path.join(HERE, "rounds", "measures.js")
allm = {}
if os.path.exists(mfile):
    allm = json.loads(open(mfile, encoding="utf-8").read().removeprefix("window.MEASURES = ").rstrip().rstrip(";"))

for i in ids:
    pptx = build.build(i, SLIDES, os.path.join(out, f"{i}.pptx"))
    folder = os.path.join(out, i)
    for f in os.listdir(folder) if os.path.isdir(folder) else []:
        if f.startswith("slide-"):
            os.remove(os.path.join(folder, f))
    pj = os.path.join(folder, "powerpoint.json")
    run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", os.path.join(TOOLS, "render-powerpoint.ps1"),
         "-Pptx", pptx, "-OutDir", folder, "-Measure", pj])
    mj = os.path.join(folder, "measures.json")
    print(f"--- {i}")
    print(run([sys.executable, os.path.join(TOOLS, "measures.py"), "pptx", pj, folder, pptx, mj]).strip())
    run([sys.executable, os.path.join(TOOLS, "contact-sheet.py"), folder, os.path.join(folder, "sheet.png"),
         "--cols", "3", "--width", "640"])
    m = json.load(open(mj, encoding="utf-8"))
    m.pop("perSlide", None)
    allm[f"{rnd}/{i}"] = m
    if libre:
        lf = os.path.join(out, f"{i}-libre")
        print(run([sys.executable, os.path.join(TOOLS, "render-libreoffice.py"), pptx, lf]).strip())
        run([sys.executable, os.path.join(TOOLS, "contact-sheet.py"), lf, os.path.join(lf, "sheet.png"),
             "--cols", "3", "--width", "640"])

before = os.path.join(HERE, "before-slop", "measures.json")
if os.path.exists(before):
    m = json.load(open(before, encoding="utf-8"))
    m.pop("perSlide", None)
    allm["now"] = m
open(os.path.join(HERE, "rounds", "looks.js"), "w", encoding="utf-8").write(
    "window.LOOKS = " + json.dumps({k: {f: v[f] for f in ("name", "blurb", "round") if f in v} | {"base": v.get("base")}
                                    for k, v in LOOKS.items()}, indent=1, ensure_ascii=False) + ";\n")
open(mfile, "w", encoding="utf-8").write("window.MEASURES = " + json.dumps(allm, indent=1, ensure_ascii=False) + ";\n")
