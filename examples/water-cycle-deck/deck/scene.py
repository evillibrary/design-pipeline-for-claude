"""The water cycle as one landscape: a block of country cut open at the front, drawn with curves.

Everything is an ordinary PowerPoint shape with its own outline (custom geometry: lines and
Bezier curves), so a teacher can click any part, recolour it, move it or delete it, in PowerPoint,
Google Slides or LibreOffice. Shapes have names ("Sea", "River", "Groundwater", "Arrow 2" ...).

The scene is drawn on a grid GW x GH and scaled into whatever box the slide gives it. Above the
front edge (y = CUT) you see the land and sea from a little above: mountains, a river running
through a lake to the sea, the coast. Below it is the cut: soil, the groundwater flowing back to
the sea, rock. All the water (river, lake, sea, groundwater) meets without a seam.
"""
import math

from lxml import etree
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt

GW, GH = 1000, 980
HORIZON = 500   # where the sea meets the sky
CUT = 640       # the front edge of the block


# ---------------------------------------------------------------- path helpers

def smooth(pts, closed=False, t=0.5):
    """Catmull-Rom through pts, as path commands (M, then C ...). t: 0 = straight, 0.5 = round."""
    n = len(pts)
    cmds = [("M", *pts[0])]
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3)
        c2 = (p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3)
        cmds.append(("C", *c1, *c2, *p2))
    if closed:
        cmds.append(("Z",))
    return cmds


def join(*parts):
    """Join path pieces into one outline: later pieces drop their M and continue from the last point."""
    out = list(parts[0])
    for p in parts[1:]:
        p = list(p)
        if p and p[0][0] == "M":
            if out and out[-1][0] != "Z":
                last = out[-1][-2:]
                if (abs(last[0] - p[0][1]) > 0.01) or (abs(last[1] - p[0][2]) > 0.01):
                    out.append(("L", p[0][1], p[0][2]))
            p = p[1:]
        out += p
    return out


def close(cmds):
    return list(cmds) + [("Z",)]


def poly(pts, closed=True):
    cmds = [("M", *pts[0])] + [("L", *p) for p in pts[1:]]
    return close(cmds) if closed else cmds


def sample(cmds, steps=24):
    """Points along a path (for offsetting a river, placing things on a coast)."""
    out, cur = [], None
    for c in cmds:
        if c[0] == "M":
            cur = c[1:]
            out.append(cur)
        elif c[0] == "L":
            for k in range(1, steps + 1):
                u = k / steps
                out.append((cur[0] + (c[1] - cur[0]) * u, cur[1] + (c[2] - cur[1]) * u))
            cur = c[1:]
        elif c[0] == "C":
            x0, y0 = cur
            x1, y1, x2, y2, x3, y3 = c[1:]
            for k in range(1, steps + 1):
                u = k / steps
                a, b, cc, d = (1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3
                out.append((a * x0 + b * x1 + cc * x2 + d * x3, a * y0 + b * y1 + cc * y2 + d * y3))
            cur = c[5:7]
    return out


def ribbon(centre, w0, w1, ease=1.0):
    """A band along a centreline whose width grows from w0 to w1: a river. Returns a closed outline."""
    pts = sample(centre, 16)
    n = len(pts)
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(i - 1, 0)]
        b = pts[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        w = (w0 + (w1 - w0) * (i / (n - 1)) ** ease) / 2
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))
    # thin the points out a little and smooth them
    k = max(1, n // 28)
    left, right = left[::k] + [left[-1]], right[::k] + [right[-1]]
    return join(smooth(left), smooth(right[::-1])) + [("Z",)]


def circle_union_outline(circles, base_y, n=360):
    """Outline of overlapping circles cut flat at base_y (a cloud), as a closed polygon.
    circles: (cx, cy, r). Traced by casting rays from a point inside."""
    cx0 = sum(c[0] for c in circles) / len(circles)
    cy0 = min(base_y - 4, sum(c[1] for c in circles) / len(circles) + 8)

    def inside(px, py):
        if py > base_y:
            return False
        return any((px - cx) ** 2 + (py - cy) ** 2 <= r * r for cx, cy, r in circles)

    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        dx, dy = math.cos(a), math.sin(a)
        lo, hi = 0.0, 600.0
        for _ in range(28):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if inside(cx0 + dx * mid, cy0 + dy * mid) else (lo, mid)
        pts.append((cx0 + dx * lo, cy0 + dy * lo))
    return pts


def round_base(pts, base_y, r=10):
    """Soften the two corners where a cloud's flat base meets its bumps."""
    out = []
    for x, y in pts:
        out.append((x, y))
    return out


# ---------------------------------------------------------------- PowerPoint shapes

def _xy(X, p):
    return X(p[0], p[1])


def path_shape(slide, X, paths, fill=None, line=None, line_pt=1.0, alpha=None, line_alpha=None, name=None,
               cap="rnd", head=None, tail=None, dash=None):
    """One shape made of one or more paths. paths: list of (cmds, dict(fill=bool, stroke=bool)) or of
    cmds. X maps grid points to EMU."""
    if paths and isinstance(paths[0], tuple) and isinstance(paths[0][0], str):
        paths = [paths]
    norm = []
    for p in paths:
        if isinstance(p, tuple) and len(p) == 2 and isinstance(p[1], dict):
            norm.append(p)
        else:
            norm.append((p, {}))
    pts = []
    for cmds, _ in norm:
        for c in cmds:
            if c[0] != "Z":
                v = c[1:]
                pts += [_xy(X, (v[i], v[i + 1])) for i in range(0, len(v), 2)]
    x0 = min(p[0] for p in pts)
    y0 = min(p[1] for p in pts)
    x1 = max(p[0] for p in pts)
    y1 = max(p[1] for p in pts)
    w, h = max(x1 - x0, 1), max(y1 - y0, 1)
    shp = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, x0, y0, w, h)
    if name:
        shp.name = name
    spPr = shp._element.spPr
    prst = spPr.find(qn("a:prstGeom"))
    cg = etree.Element(qn("a:custGeom"))
    for tag in ("a:avLst", "a:gdLst", "a:ahLst", "a:cxnLst"):
        etree.SubElement(cg, qn(tag))
    rect = etree.SubElement(cg, qn("a:rect"))
    rect.set("l", "0"), rect.set("t", "0"), rect.set("r", "r"), rect.set("b", "b")
    pl = etree.SubElement(cg, qn("a:pathLst"))
    for cmds, flags in norm:
        path = etree.SubElement(pl, qn("a:path"))
        path.set("w", str(int(w)))
        path.set("h", str(int(h)))
        if flags.get("fill") is False:
            path.set("fill", "none")
        if flags.get("stroke") is False:
            path.set("stroke", "0")
        for c in cmds:
            if c[0] == "Z":
                etree.SubElement(path, qn("a:close"))
                continue
            tag = {"M": "a:moveTo", "L": "a:lnTo", "C": "a:cubicBezTo"}[c[0]]
            el = etree.SubElement(path, qn(tag))
            v = c[1:]
            for i in range(0, len(v), 2):
                px, py = _xy(X, (v[i], v[i + 1]))
                pt = etree.SubElement(el, qn("a:pt"))
                pt.set("x", str(int(px - x0)))
                pt.set("y", str(int(py - y0)))
    spPr.replace(prst, cg)
    # fill
    _fill(spPr, fill, alpha)
    _line(spPr, line, line_pt, line_alpha, cap, head, tail, dash)
    style = shp._element.find(qn("p:style"))
    if style is not None:
        shp._element.remove(style)
    # no text in drawing shapes
    return shp


def _srgb(parent, colour, alpha):
    c = etree.SubElement(parent, qn("a:srgbClr"))
    c.set("val", colour)
    if alpha is not None:
        etree.SubElement(c, qn("a:alpha")).set("val", str(int(alpha * 100000)))
    return c


def _fill(spPr, colour, alpha=None):
    for old in spPr.findall(qn("a:solidFill")) + spPr.findall(qn("a:noFill")):
        spPr.remove(old)
    ln = spPr.find(qn("a:ln"))
    el = etree.Element(qn("a:noFill")) if colour is None else etree.Element(qn("a:solidFill"))
    if colour is not None:
        _srgb(el, colour, alpha)
    if ln is not None:
        ln.addprevious(el)
    else:
        spPr.append(el)


def _line(spPr, colour, pt, alpha, cap, head, tail, dash):
    old = spPr.find(qn("a:ln"))
    if old is not None:
        spPr.remove(old)
    ln = etree.SubElement(spPr, qn("a:ln"))
    if colour is None:
        etree.SubElement(ln, qn("a:noFill"))
    else:
        ln.set("w", str(int(Pt(pt))))
        ln.set("cap", cap)
        sf = etree.SubElement(ln, qn("a:solidFill"))
        _srgb(sf, colour, alpha)
        if dash:
            etree.SubElement(ln, qn("a:prstDash")).set("val", dash)
        etree.SubElement(ln, qn("a:round"))
        for tag, kind in (("a:headEnd", head), ("a:tailEnd", tail)):
            if kind:
                e = etree.SubElement(ln, qn(tag))
                e.set("type", kind)
                e.set("w", "med")
                e.set("len", "med")
    etree.SubElement(spPr, qn("a:effectLst"))


# ---------------------------------------------------------------- the scene

def arc(p0, p1, bulge):
    """A circular arc from p0 to p1 as one Bezier, bulging to the left of the direction of travel by
    `bulge` x the chord length."""
    (x0, y0), (x1, y1) = p0, p1
    dx, dy = x1 - x0, y1 - y0
    c = math.hypot(dx, dy)
    s = bulge * c
    r = (c * c / 4 + s * s) / (2 * s)
    th = 2 * math.asin(min(1, c / (2 * r)))
    if s > c / 2:
        th = 2 * math.pi - th
    k = 4 / 3 * math.tan(th / 4) * r
    ux, uy = dx / c, dy / c
    # left normal (y down): rotate (ux, uy) by -90 degrees
    nx, ny = uy, -ux
    h = th / 2
    t0 = (ux * math.cos(h) + nx * math.sin(h), uy * math.cos(h) + ny * math.sin(h))
    t1 = (ux * math.cos(h) - nx * math.sin(h), uy * math.cos(h) - ny * math.sin(h))
    return ("C", x0 + t0[0] * k, y0 + t0[1] * k, x1 - t1[0] * k, y1 - t1[1] * k, x1, y1)


def cloud(pts, bulges, base_bulge=0.04):
    """A cloud: round bumps between pts (left to right over the top), then a softly curved base back.
    pts start and end at the base corners."""
    cmds = [("M", *pts[0])]
    for a, b, bl in zip(pts, pts[1:], bulges):
        cmds.append(arc(a, b, bl))
    cmds.append(arc(pts[-1], pts[0], base_bulge))
    cmds.append(("Z",))
    return cmds


def skyline_y(x):
    pts = sample(smooth(SKYLINE, t=0.35), 20)
    best = min(pts, key=lambda p: abs(p[0] - x))
    return best[1]


# Skyline of the land, left (coast) to right edge: foothills rising to two peaks.
SKYLINE = [(395, HORIZON), (452, 496), (512, 488), (556, 470), (596, 472), (640, 456), (684, 420),
           (724, 368), (758, 318), (782, 292), (800, 280), (820, 296), (842, 326), (864, 336),
           (898, 314), (920, 304), (944, 322), (972, 356), (1000, 374)]
# The coast on the land's top, from the horizon down to the front edge: a bay and a soft headland.
COAST = [(395, HORIZON), (410, 524), (446, 546), (444, 576), (474, 610), (512, CUT)]
# The seabed seen in the cut: from the front of the coast, down the shelf, to the deep sea.
SEABED = [(512, CUT), (486, 676), (430, 714), (330, 746), (200, 764), (0, 772)]
# The water table (top of the groundwater), right to left, sloping down toward the sea.
WATER_TABLE = [(1000, 712), (900, 724), (780, 738), (660, 746), (560, 750), (500, 742), (450, 722),
               (420, 708)]
AQUIFER_BASE = [(220, 754), (300, 798), (400, 832), (520, 848), (680, 846), (830, 838), (1000, 826)]
DEEP = [(0, 892), (260, 902), (520, 900), (780, 888), (1000, 868)]
# The river: from snowmelt below the peak, down through the foothills, into a lake, out across the
# plain and into the sea.
RIVER = [(808, 350), (794, 384), (772, 414), (756, 446), (730, 474), (708, 496)]
LAKE = [(646, 520), (680, 500), (722, 500), (742, 516), (722, 538), (676, 546), (642, 538)]
RIVER2 = [(656, 530), (616, 554), (574, 550), (536, 566), (504, 592), (462, 602), (420, 586)]
CLOUD1 = cloud([(238, 284), (232, 250), (270, 216), (330, 188), (392, 206), (426, 246), (420, 284)],
               [0.3, 0.42, 0.46, 0.42, 0.36, 0.3])
CLOUD1_SHADE = cloud([(238, 284), (326, 262), (420, 284)], [0.07, 0.07])
CLOUD2 = cloud([(620, 210), (614, 172), (652, 134), (722, 102), (800, 110), (852, 150), (874, 210)],
               [0.3, 0.42, 0.46, 0.44, 0.38, 0.3])
CLOUD2_SHADE = cloud([(620, 210), (746, 182), (874, 210)], [0.06, 0.06])
SUN = (128, 132, 52)
# Conifers on the foothills and plain: (x of the foot, y of the foot, size).
TREES = [(540, 486, 0.8), (566, 480, 1.0), (606, 482, 0.85), (770, 470, 0.9), (792, 488, 1.1),
         (590, 616, 1.2), (628, 608, 1.0), (796, 604, 1.25), (834, 592, 1.05)]
WAVES = [(64, 548, 44), (150, 600, 64), (286, 540, 34), (322, 590, 52), (54, 626, 30), (420, 528, 20)]

# The four stages: arrow paths (smooth curves through points) and number disc centres.
ARROWS = {
    1: [[(228, 544), (234, 460), (262, 384), (302, 330)]],
    2: [[(420, 206), (476, 140), (548, 112), (608, 126)]],
    3: [[(668, 228), (672, 310), (684, 404)]],
    4: [[(742, 416), (700, 466), (626, 500), (544, 526), (474, 556)],
        [(904, 664), (890, 742), (800, 784), (640, 800), (480, 792), (360, 770), (298, 752)]],
}
BADGES = {1: (130, 384), 2: (500, 72), 3: (574, 300), 4: (640, 694)}


def rain_drops():
    drops = []
    for row, y in enumerate((230, 266, 302, 338, 374)):
        x0 = 646 + (row % 2) * 17
        for x in range(x0, 860, 34):
            if y + 22 < skyline_y(x - 6) - 10:
                drops.append((x, y))
    return drops


def landscape(slide, L, x, y, w, mode="labels", stage=None, frame=True):
    """Draw the whole scene into a box at x, y (EMU), w wide (and GH/GW of that high).
    mode: numbers (number discs), blank (discs to label), plain (no discs). stage: pick one out."""
    s = w / GW

    def X(px, py):
        return int(x + px * s), int(y + py * s)

    lw = L["line_pt"]
    ink = L["ink"]
    sky, sea, land, rock = L["sky"], L["sea"], L["land"], L["ground"]
    made = []

    def add(*a, **k):
        shp = path_shape(slide, X, *a, **k)
        made.append(shp)
        return shp

    # Sky: the whole plate.
    add(poly([(0, 0), (GW, 0), (GW, GH), (0, GH)]), fill=sky, name="Sky")

    # Sun, and one ring of warmth.
    cx, cy, r = SUN
    ring = lambda rad: smooth([(cx + rad * math.cos(a), cy + rad * math.sin(a))  # noqa: E731
                               for a in [k * math.pi / 8 for k in range(16)]], closed=True, t=0.55)
    add(ring(r), fill=L["sun"], name="Sun")
    add(ring(r + 26), fill=None, line=L["sun"], line_pt=lw * 1.6, name="Sun's warmth")

    # The cut face: rock underneath everything, then the soil, then the groundwater.
    add(poly([(0, CUT), (GW, CUT), (GW, GH), (0, GH)]), fill=rock, name="Rock")
    add(close(join(smooth(DEEP), [("L", GW, GH)], [("L", 0, GH)])), fill=ink, alpha=0.16, name="Deep rock")
    soil = join(poly([(GW, CUT), (512, CUT)], closed=False), smooth(SEABED[:3]),
                smooth(WATER_TABLE[::-1]), [("L", GW, CUT)])
    add(close(soil), fill=land, name="Soil")
    aquifer = join(smooth(WATER_TABLE), [("L", 220, 740)], smooth(AQUIFER_BASE),
                   [("L", GW, WATER_TABLE[0][1])])
    add(close(aquifer), fill=sea, alpha=0.78, name="Groundwater")

    # The sea: its top (seen from above) and its cut face, one shape, so there is no seam.
    sea_path = join(poly([(0, HORIZON), (COAST[0][0] + 30, HORIZON)], closed=False),
                    [("L", COAST[1][0] + 30, COAST[1][1])], [("L", 470, 600)], [("L", 530, CUT)],
                    smooth(SEABED), [("L", 0, HORIZON)])
    add(close(sea_path), fill=sea, name="Sea")
    # The sea's cut face a shade deeper, so the block reads as a block.
    face = join(poly([(0, CUT), (512, CUT)], closed=False), smooth(SEABED), [("L", 0, CUT)])
    add(close(face), fill=L["panel"], alpha=0.14, name="Sea, cut face")
    # A few small waves on the sea.
    add([(poly([(wx, wy), (wx + wl, wy)], closed=False), {"fill": False}) for wx, wy, wl in WAVES],
        fill=None, line="FFFFFF", line_pt=lw * 1.4, line_alpha=0.8, name="Light on the sea")

    # Water vapour rising off the warm sea.
    wisps = []
    for wx, wy, k in ((168, 540, 1.0), (312, 536, 0.85), (96, 548, 0.75)):
        pts = [(wx + 7 * k * math.sin(i * 1.3), wy - i * 15 * k) for i in range(6)]
        wisps.append((smooth(pts), {"fill": False}))
    add(wisps, fill=None, line=sea, line_pt=lw * 1.8, name="Water vapour")

    # The land's top: skyline, down the right edge, along the front, up the coast.
    land_path = join(smooth(SKYLINE, t=0.35), [("L", GW, CUT)], [("L", COAST[-1][0], CUT)],
                     smooth(COAST[::-1]))
    add(close(land_path), fill=land, name="Land")
    # Shadow sides of the mountains.
    add(close(join(smooth([(800, 280), (820, 296), (842, 326), (864, 336)], t=0.35),
                   smooth([(864, 336), (884, 396), (886, 456), (872, 520)], t=0.5),
                   smooth([(872, 520), (836, 470), (812, 400), (802, 330), (800, 280)], t=0.5))),
        fill=rock, name="Mountain shadow")
    add(close(join(smooth([(920, 304), (944, 322), (972, 356), (1000, 374)], t=0.35),
                   [("L", GW, 540)], smooth([(GW, 540), (966, 480), (940, 400), (920, 304)], t=0.5))),
        fill=rock, name="Mountain shadow 2")
    # Snow on the peaks.
    add(poly([(770, 304), (782, 292), (800, 280), (820, 296), (834, 314), (822, 318), (812, 310), (804, 328),
              (794, 314), (784, 324), (776, 314)]), fill="FFFFFF", name="Snow")
    add(poly([(902, 314), (920, 304), (936, 316), (946, 326), (936, 330), (926, 322), (918, 334), (910, 324)]),
        fill="FFFFFF", name="Snow 2")

    # River, lake and estuary: one water shape, joined to the sea.
    add(ribbon(smooth(RIVER), 6, 18), fill=sea, name="Stream")
    add(close(smooth(LAKE, closed=True)[:-1]), fill=sea, name="Lake")
    add(ribbon(smooth(RIVER2), 18, 40, ease=1.6), fill=sea, name="River")

    # Conifers.
    trees = []
    for tx, ty, k in TREES:
        tw, th = 15 * k, 46 * k
        trees.append(close([("M", tx, ty - th), ("C", tx + tw * 0.3, ty - th * 0.6, tx + tw * 0.8, ty - th * 0.25,
                                                  tx + tw, ty - th * 0.08),
                            ("L", tx - tw, ty - th * 0.08),
                            ("C", tx - tw * 0.8, ty - th * 0.25, tx - tw * 0.3, ty - th * 0.6, tx, ty - th)]))
    add(trees, fill=L["panel"], name="Trees")

    # Outlines: the skyline, and the front edge of the land only, so no water is crossed by a line.
    add(smooth(SKYLINE, t=0.35), fill=None, line=ink, line_pt=lw, name="Skyline")
    add(poly([(512, CUT), (GW, CUT)], closed=False), fill=None, line=ink, line_pt=lw, name="Front edge")

    # Clouds: the one forming, white; the rain cloud, heavier. Each has a shaded underside.
    for i, (body, shade, colour, shade_c, sa) in enumerate(
            ((CLOUD1, CLOUD1_SHADE, "FFFFFF", sky, None), (CLOUD2, CLOUD2_SHADE, L["cloud2"], ink, 0.12)), 1):
        add(body, fill=colour, name=f"Cloud {i}")
        add(shade, fill=shade_c, alpha=sa, name=f"Cloud {i} shade")
        add(body, fill=None, line=ink, line_pt=lw, name=f"Cloud {i} outline")

    # Rain.
    rc = stage_colour(L, 3, stage) if stage else L["rain"]
    add([(poly([(rx, ry), (rx - 6, ry + 20)], closed=False), {"fill": False}) for rx, ry in rain_drops()],
        fill=None, line=rc, line_pt=lw * 1.6, name="Rain")

    # The four stages.
    for n, paths in ARROWS.items():
        for j, p in enumerate(paths):
            wpt = L["arrow_pt"] * (1.3 if stage == n else 1)
            add(smooth(p), fill=None, line=stage_colour(L, n, stage), line_pt=wpt, tail="triangle",
                name=f"Arrow {n}" + ("" if j == 0 else " (underground)"))

    if frame:
        add(poly([(0, 0), (GW, 0), (GW, GH), (0, GH)]), fill=None, line=ink, line_pt=lw, name="Frame", cap="sq")

    if mode == "plain":
        return made
    for n, (bx, by) in BADGES.items():
        cx_, cy_ = X(bx, by)
        badge(slide, L, cx_, cy_, n, quiet=bool(stage and n != stage), hi=(stage == n))
    return made


def stage_colour(L, n, stage):
    if stage and n != stage:
        return L["muted"]
    if stage:
        return L["highlight"]
    return L["arrow"]


def badge(slide, L, cx, cy, n, quiet=False, hi=False, d=None, name=None):
    d = d or Inches(0.62)
    shp = slide.shapes.add_shape(MSO_SHAPE.OVAL, int(cx - d // 2), int(cy - d // 2), int(d), int(d))
    shp.name = name or f"Number {n}"
    spPr = shp._element.spPr
    if quiet:
        bf, bi, bl = L["muted"], L["muted_ink"], None
    elif hi:
        bf, bi, bl = L["highlight"], L["on_accent"], None
    else:
        bf, bi, bl = L["badge_fill"], L["badge_ink"], None
    _fill(spPr, bf)
    _line(spPr, bl, 1.5, None, "rnd", None, None, None)
    style = shp._element.find(qn("p:style"))
    if style is not None:
        shp._element.remove(style)
    tf = shp.text_frame
    for side in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
        setattr(tf, side, 0)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.word_wrap = False
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = str(n)
    r.font.size = Pt(L["label_pt"])
    r.font.bold = True
    r.font.name = L.get("badge_font", "+mn-lt")
    from pptx.dml.color import RGBColor
    r.font.color.rgb = RGBColor.from_string(bi)
    return shp


def motif(shapes, x, y_horizon, w, yscale=1.0, name="Landscape"):
    """The drawing's skyline, small and quiet: a sea line, the coast and the two peaks, filled to
    below the slide. Drawn on a layout's panel so every slide on it carries it."""
    s = w / GW

    def X(px, py):
        return int(x + px * s), int(y_horizon + (py - HORIZON) * s * yscale)

    top = [(0, HORIZON)] + SKYLINE
    body = join(smooth(top[:1] + top[1:], t=0.35)[:1] + [("L", *SKYLINE[0])], smooth(SKYLINE, t=0.35),
                [("L", GW, HORIZON + 900)], [("L", 0, HORIZON + 900)])
    fill_shape = path_shape(shapes, X, close(body), fill="FFFFFF", alpha=0.07, name=name)
    line_shape = path_shape(shapes, X, join([("M", 0, HORIZON), ("L", *SKYLINE[0])], smooth(SKYLINE, t=0.35)),
                            fill=None, line="FFFFFF", line_pt=1.5, line_alpha=0.4, name=name + " line")
    return fill_shape, line_shape
