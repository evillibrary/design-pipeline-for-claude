"""Works out a deck's measures from its rendered slides and the text on them.

    python tools/deck/measures.py html  <text.json> <slides folder> <deck.html> <out.json>
    python tools/deck/measures.py pptx  <powerpoint.json> <slides folder> <deck.pptx> <out.json>

<text.json> comes from a shoot script for an HTML deck; <powerpoint.json> from
render-powerpoint.ps1 -Measure. The slides folder holds slide-01.png ... at 1920 x 1080.

What it measures (the room is set out in ROOM below):
- text size: the smallest text and the main text, in points on a 13.33 x 7.5 inch slide, and what
  that looks like from the back row: "reads like N-point print held in your hand".
- contrast: for every piece of text, the text colour against the colours behind it in the
  render; the weakest. Also on a washed-out projector (a bright room adds light to the dark parts
  of the image, so dark colours turn grey).
- words: per slide, the most and the average.
- fonts: which, and how many words each.
- colours: the distinct colours the design uses (from the file itself).
"""
import json
import re
import sys
import zipfile
from collections import Counter, defaultdict

import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")

# A typical classroom: a projector image (or a large screen) 2 m wide, the back row 8 m away.
# Print in your hand is read at about 40 cm.
ROOM = {"screen_mm": 2000, "back_row_mm": 8000, "hand_mm": 400, "slide_mm": 13.333 * 25.4}
# Light from a bright room on the screen, as a share of the projector's white. 0.05 is the
# usual allowance for a monitor (the WCAG formula); 0.25 is a bright classroom with the lights on.
WASHED = 0.25
PX_PER_PT = 1920 / 960  # the renders are 1920 px wide; the slide is 960 pt wide


def at_back(pt):
    """Point size that text of `pt` on the slide looks like, held in your hand, from the back row."""
    r = ROOM
    return pt * (r["screen_mm"] / r["slide_mm"]) * (r["hand_mm"] / r["back_row_mm"])


def lum(rgb):
    c = np.asarray(rgb, dtype=float) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def ratio(l1, l2, flare=0.05):
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + flare) / (lo + flare)


def parse_colour(s):
    s = s.strip()
    if s.startswith("#"):
        s = s[1:]
        return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
    m = re.match(r"rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)", s)
    return tuple(int(float(m.group(i))) for i in (1, 2, 3))


def behind(img, box, text_rgb):
    """The main colours behind a piece of text: the render inside its box, minus the text's own
    pixels and the soft edges of the letters."""
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(img.shape[1], x1), min(img.shape[0], y1)
    if x1 - x0 < 2 or y1 - y0 < 2:
        return []
    px = img[y0:y1, x0:x1].reshape(-1, 3).astype(int)
    far = np.sqrt(((px - np.array(text_rgb)) ** 2).sum(1)) > 60
    px = px[far]
    if len(px) < 20:
        return []
    bins = Counter(map(tuple, (px // 16)))
    total = len(px)
    out = []
    for b, n in bins.most_common():
        if n / total < 0.15:
            break
        sel = px[(px // 16 == np.array(b)).all(1)]
        out.append(tuple(sel.mean(0).round().astype(int)))
    return out


def words(s):
    return [w for w in re.findall(r"[A-Za-z0-9][A-Za-z0-9'’%.,\-–]*", s)]


def load_html(text_json):
    d = json.load(open(text_json, encoding="utf-8"))
    slides = []
    for s in d["text"]:
        runs = []
        for r in s["runs"]:
            if r.get("emoji") and not words(r["text"]):
                continue
            # A run that starts with an emoji: the emoji's own colours sit inside the text's box,
            # so its contrast can't be read from the render. Its size and words still count.
            runs.append({"text": r["text"], "pt": r["sizePt"], "colour": parse_colour(r["colour"]),
                         "font": r["font"].split(",")[0].strip('" '), "box": r["box"],
                         "noContrast": bool(r.get("emoji"))})
        slides.append({"slide": s["slide"], "runs": runs})
    return slides


def load_pptx(pp_json):
    d = json.load(open(pp_json, encoding="utf-8-sig"))
    by = defaultdict(list)
    for r in d["runs"]:
        box = [r["left"] * PX_PER_PT, r["top"] * PX_PER_PT,
               (r["left"] + r["width"]) * PX_PER_PT, (r["top"] + r["height"]) * PX_PER_PT]
        by[r["slide"]].append({"text": r["text"], "pt": r["size"], "colour": parse_colour(r["colour"]),
                               "font": r["font"], "box": box, "shape": r["shape"]})
    n = len(d["slides"])
    return [{"slide": i, "runs": by.get(i, [])} for i in range(1, n + 1)], d


def colours_html(path):
    src = open(path, encoding="utf-8").read()
    found = set()
    for m in re.finditer(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", src):
        h = m.group(1).lower()
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        found.add(h)
    for m in re.finditer(r"rgba?\((\d+),\s*(\d+),\s*(\d+)", src):
        found.add("%02x%02x%02x" % tuple(int(m.group(i)) for i in (1, 2, 3)))
    return {"count": len(found), "gradients": src.count("gradient("),
            "emoji": len(re.findall(r"[\U0001F300-\U0001FAFF☀-➿]", src))}


def colours_pptx(path):
    z = zipfile.ZipFile(path)
    names = [n for n in z.namelist() if re.match(r"ppt/(slides/slide|slideLayouts/slideLayout|slideMasters/slideMaster)\d+\.xml$", n)]
    theme = z.read("ppt/theme/theme1.xml").decode("utf-8")
    scheme = {}
    for key in ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"]:
        m = re.search(rf"<a:{key}>.*?(?:srgbClr val|lastClr)=\"([0-9A-Fa-f]{{6}})\"", theme, re.S)
        if m:
            scheme[key] = m.group(1).lower()
    alias = {"tx1": "dk1", "bg1": "lt1", "tx2": "dk2", "bg2": "lt2"}
    found = set()
    grads = 0
    for n in names:
        x = z.read(n).decode("utf-8")
        found |= {v.lower() for v in re.findall(r"<a:srgbClr val=\"([0-9A-Fa-f]{6})\"", x)}
        for v in re.findall(r"<a:schemeClr val=\"(\w+)\"", x):
            v = alias.get(v, v)
            if v in scheme:
                found.add(scheme[v])
        grads += x.count("<a:gradFill")
    pics = sum(1 for n in z.namelist() if n.startswith("ppt/media/"))
    return {"count": len(found), "gradients": grads, "pictures": pics, "list": sorted(found)}


def measure(slides, folder, extra):
    per_slide = []
    all_runs = []
    for s in slides:
        img = np.asarray(Image.open(f"{folder}/slide-{s['slide']:02d}.png").convert("RGB"))
        w = 0
        for r in s["runs"]:
            r["words"] = len(words(r["text"]))
            w += r["words"]
            bgs = [] if r.get("noContrast") else behind(img, r["box"], r["colour"])
            lt = float(lum(r["colour"]))
            if bgs:
                r["contrast"] = min(ratio(lt, float(lum(b))) for b in bgs)
                r["washed"] = min(ratio(lt, float(lum(b)), WASHED) for b in bgs)
                r["behind"] = "#%02x%02x%02x" % bgs[0]
            r["slide"] = s["slide"]
            all_runs.append(r)
        per_slide.append({"slide": s["slide"], "words": w})

    texty = [r for r in all_runs if r["words"]]
    # Main text: the commonest size by words in the body text (not titles, not diagram labels).
    by_size = Counter()
    for r in texty:
        shape = str(r.get("shape", ""))
        if "shape" not in r or "Placeholder" in shape or "Subtitle" in shape:
            by_size[round(r["pt"], 1)] += r["words"]
    if not by_size:  # a deck built from loose text boxes, with no body placeholders: use all its text
        for r in texty:
            by_size[round(r["pt"], 1)] += r["words"]
    main_pt = by_size.most_common(1)[0][0]
    smallest = min(texty, key=lambda r: r["pt"])
    rated = [r for r in texty if "contrast" in r]
    weakest = min(rated, key=lambda r: r["contrast"])
    weakest_w = min(rated, key=lambda r: r["washed"])
    fonts = Counter()
    for r in texty:
        fonts[r["font"]] += r["words"]
    total_words = sum(p["words"] for p in per_slide)
    under = sum(r["words"] for r in texty if at_back(r["pt"]) < 8)
    out = {
        "room": ROOM,
        "slides": len(per_slide),
        "smallestText": {"pt": round(smallest["pt"], 1), "atBack": round(at_back(smallest["pt"]), 1),
                         "text": smallest["text"][:60], "slide": smallest["slide"]},
        "mainText": {"pt": main_pt, "atBack": round(at_back(main_pt), 1)},
        "wordsTooSmall": {"words": under, "share": round(under / total_words, 2) if total_words else 0,
                          "rule": "reads smaller than 8-point print from the back row"},
        "weakestContrast": {"ratio": round(weakest["contrast"], 1), "text": weakest["text"][:60],
                            "slide": weakest["slide"], "colour": "#%02x%02x%02x" % tuple(weakest["colour"]),
                            "behind": weakest["behind"]},
        "washedOut": {"ratio": round(weakest_w["washed"], 1), "text": weakest_w["text"][:60],
                      "slide": weakest_w["slide"], "flare": WASHED},
        "words": {"max": max(p["words"] for p in per_slide),
                  "maxSlide": max(per_slide, key=lambda p: p["words"])["slide"],
                  "average": round(total_words / len(per_slide), 1), "total": total_words},
        "fonts": dict(fonts.most_common()),
        "perSlide": per_slide,
    }
    out.update(extra)
    return out


def main():
    kind, data, folder, src, dest = sys.argv[1:6]
    if kind == "html":
        slides = load_html(data)
        extra = {"colours": colours_html(src)}
    else:
        slides, pp = load_pptx(data)
        extra = {"colours": colours_pptx(src),
                 "overflow": [{"slide": b["slide"], "text": b["text"][:50]} for b in pp["boxes"] if b["overflow"] or b["offSlide"]],
                 "layouts": pp["layouts"],
                 "slideLayouts": [s["layout"] for s in pp["slides"]],
                 "fontFiles": pp["fonts"]}
    m = measure(slides, folder, extra)
    json.dump(m, open(dest, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"Slides {m['slides']}")
    print(f"Smallest text {m['smallestText']['pt']} pt, reads like {m['smallestText']['atBack']} pt from the back row ({m['smallestText']['text']!r}, slide {m['smallestText']['slide']})")
    print(f"Main text {m['mainText']['pt']} pt, reads like {m['mainText']['atBack']} pt")
    print(f"Words too small from the back: {m['wordsTooSmall']['words']} ({m['wordsTooSmall']['share']:.0%})")
    print(f"Weakest contrast {m['weakestContrast']['ratio']}:1 ({m['weakestContrast']['text']!r}, slide {m['weakestContrast']['slide']}); washed-out projector {m['washedOut']['ratio']}:1 ({m['washedOut']['text']!r})")
    print(f"Words per slide: most {m['words']['max']} (slide {m['words']['maxSlide']}), average {m['words']['average']}")
    print(f"Fonts {m['fonts']}")
    print(f"Colours {m['colours']}")
    if "overflow" in m:
        print(f"Text spilling out of its box or off the slide: {len(m['overflow'])}")


if __name__ == "__main__":
    main()
