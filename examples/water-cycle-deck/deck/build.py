"""Builds the water cycle deck as real PowerPoint files, one per look.

    python deck/build.py round1            # every round-1 look -> rounds/round1/<look>.pptx
    python deck/build.py round1 poster     # just one
(run from examples/water-cycle-deck)

Each file is its own template: theme colours and fonts (so new text a teacher adds matches),
a slide master and six named layouts (Title, Title and text, Question, Diagram and text, Diagram,
Blank), then the slides, built on those layouts. The water cycle diagram is made of ordinary
PowerPoint shapes, so a teacher can recolour, move or relabel any part of it.
"""
import copy
import glob
import os
import re
import sys

from fontTools.ttLib import TTFont
from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_PATTERN
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn
from pptx.util import Emu, Inches, Pt

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import content  # noqa: E402
import scene  # noqa: E402
from looks import LOOKS  # noqa: E402

W, H = Inches(13.333), Inches(7.5)
M = Inches(0.75)  # side margin


# ---------------------------------------------------------------- fonts

def font_info(family):
    """panose and pitch family for the theme, read from the bundled font file, so that a computer
    without the font picks a similar one (a sans for a sans, a serif for a serif)."""
    for f in glob.glob(os.path.join(ROOT, "fonts", "*", "*.ttf")):
        t = TTFont(f)
        n = t["name"]
        fam = str(n.getName(1, 3, 1, 0x409) or "")
        sub = str(n.getName(2, 3, 1, 0x409) or "")
        if fam == family and sub in ("Regular", "Bold"):
            p = t["OS/2"].panose
            vals = [p.bFamilyType, p.bSerifStyle, p.bWeight, p.bProportion, p.bContrast,
                    p.bStrokeVariation, p.bArmStyle, p.bLetterForm, p.bMidline, p.bXHeight]
            serif = p.bSerifStyle not in (11, 12, 13) and p.bSerifStyle > 1
            return "".join(f"{v:02X}" for v in vals), ("18" if serif else "34")
    raise SystemExit(f"No font file for {family!r} in fonts/")


# ---------------------------------------------------------------- small helpers

def rgb(h):
    return RGBColor.from_string(h)


def fill(shape, colour, alpha=None):
    if colour is None:
        shape.fill.background()
        return
    shape.fill.solid()
    shape.fill.fore_color.rgb = rgb(colour)
    if alpha is not None:
        clr = shape.fill._xPr.find(qn("a:solidFill")).find(qn("a:srgbClr"))
        etree.SubElement(clr, qn("a:alpha")).set("val", str(int(alpha * 100000)))


def line(shape, colour, pt=1.0, dash=None, head=None, tail=None):
    if colour is None:
        shape.line.fill.background()
        no_shadow(shape)
        return
    shape.line.color.rgb = rgb(colour)
    shape.line.width = Pt(pt)
    ln = shape.line._get_or_add_ln()
    ln.set("cap", "rnd")
    if dash:
        etree.SubElement(ln, qn("a:prstDash")).set("val", dash)
    etree.SubElement(ln, qn("a:round"))
    for tag, kind in (("a:headEnd", head), ("a:tailEnd", tail)):
        if kind:
            e = etree.SubElement(ln, qn(tag))
            e.set("type", kind)
            e.set("w", "med")
            e.set("len", "med")
    no_shadow(shape)


def no_shadow(shape):
    """No shadow, in PowerPoint (an empty effect list) and in LibreOffice (which reads the shape's
    style reference instead, so point that at 'no effect')."""
    sp = shape._element.spPr
    if sp.find(qn("a:effectLst")) is None:
        etree.SubElement(sp, qn("a:effectLst"))
    style = shape._element.find(qn("p:style"))
    if style is not None:
        ref = style.find(qn("a:effectRef"))
        if ref is not None:
            ref.set("idx", "0")


def text_box(slide, x, y, w, h, text, size, colour, bold=False, font="+mn-lt", align=PP_ALIGN.LEFT,
             anchor=MSO_ANCHOR.TOP, wrap=True, name=None):
    tb = slide.shapes.add_textbox(x, y, w, h)
    if name:
        tb.name = name
    tf = tb.text_frame
    tf.word_wrap = wrap
    tf.auto_size = None
    tf.vertical_anchor = anchor
    for side in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
        setattr(tf, side, 0)
    lines = text if isinstance(text, list) else [text]
    for i, t in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        r = p.add_run()
        r.text = t
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.name = font
        r.font.color.rgb = rgb(colour)
    return tb


def freeform(slide, pts, closed=True):
    """A shape through `pts` (EMU). Returns the shape."""
    fb = slide.shapes.build_freeform(pts[0][0], pts[0][1], scale=1.0)
    fb.add_line_segments(pts[1:], close=closed)
    return fb.convert_to_shape()


def curve(slide, p0, c1, c2, p1):
    """A smooth open curve (one cubic Bezier) from p0 to p1."""
    shp = freeform(slide, [p0, c1, c2, p1], closed=False)
    path = shp._element.spPr.find(qn("a:custGeom")).find(qn("a:pathLst")).find(qn("a:path"))
    lns = path.findall(qn("a:lnTo"))
    bez = etree.SubElement(path, qn("a:cubicBezTo"))
    for ln_ in lns:
        bez.append(ln_.find(qn("a:pt")))
        path.remove(ln_)
    return shp


# ---------------------------------------------------------------- the template

def set_theme(prs, L):
    part = prs.slide_master.part.part_related_by(RT.THEME)
    xml = part.blob.decode("utf-8")
    sc = L.get("stage_colours") or [L["accent"], L["accent2"], L["sea"], L["land"]]
    clr = (f'<a:clrScheme name="{L["name"]}">'
           f'<a:dk1><a:srgbClr val="{L["ink"]}"/></a:dk1><a:lt1><a:srgbClr val="{L["bg"]}"/></a:lt1>'
           f'<a:dk2><a:srgbClr val="{L["soft"]}"/></a:dk2><a:lt2><a:srgbClr val="{L["muted"]}"/></a:lt2>'
           + "".join(f'<a:accent{i + 1}><a:srgbClr val="{c}"/></a:accent{i + 1}>'
                     for i, c in enumerate([L["accent"], L["accent2"], *sc[:4]]))
           + f'<a:hlink><a:srgbClr val="{L["accent"]}"/></a:hlink>'
           f'<a:folHlink><a:srgbClr val="{L["soft"]}"/></a:folHlink></a:clrScheme>')
    hp, hf = font_info(L["head"])
    bp, bf = font_info(L["body"])
    fonts = (f'<a:fontScheme name="{L["name"]}">'
             f'<a:majorFont><a:latin typeface="{L["head"]}" panose="{hp}" pitchFamily="{hf}" charset="0"/>'
             f'<a:ea typeface=""/><a:cs typeface=""/></a:majorFont>'
             f'<a:minorFont><a:latin typeface="{L["body"]}" panose="{bp}" pitchFamily="{bf}" charset="0"/>'
             f'<a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>')
    xml = re.sub(r"<a:clrScheme .*?</a:clrScheme>", clr, xml, flags=re.S)
    xml = re.sub(r"<a:fontScheme .*?</a:fontScheme>", fonts, xml, flags=re.S)
    xml = re.sub(r'<a:theme ([^>]*)name="[^"]*"', rf'<a:theme \1name="{L["name"]}"', xml, count=1)
    part._blob = xml.encode("utf-8")


def rpr(size, bold, font, colour="tx1"):
    c = f'<a:schemeClr val="{colour}"/>' if colour in ("tx1", "tx2", "bg1", "accent1", "accent2") \
        else f'<a:srgbClr val="{colour}"/>'
    return (f'<a:defRPr sz="{int(size * 100)}" b="{1 if bold else 0}" kern="0">'
            f'<a:solidFill>{c}</a:solidFill><a:latin typeface="{font}"/><a:ea typeface="{font}"/>'
            f'<a:cs typeface="{font}"/></a:defRPr>')


def set_text_styles(prs, L):
    txs = prs.slide_master.element.find(qn("p:txStyles"))
    title = parse_xml(
        f'<p:titleStyle {nsdecls("a", "p")}><a:lvl1pPr algn="l" rtl="0" eaLnBrk="1" hangingPunct="1">'
        f'<a:lnSpc><a:spcPct val="95000"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef><a:buNone/>'
        f'{rpr(L["title_pt"], L["head_bold"], "+mj-lt")}</a:lvl1pPr></p:titleStyle>')
    lv = []
    for i, (size, mar, bullet) in enumerate([(L["body_pt"], 0, None), (L["body_pt"] - 4, 0.5, "–"),
                                              (L["body_pt"] - 6, 1.0, "–")], 1):
        bu = (f'<a:buFont typeface="{L["body"]}"/><a:buChar char="{bullet}"/>' if bullet else "<a:buNone/>")
        ind = f' marL="{int(Inches(mar + 0.45)) if bullet else 0}" indent="{-int(Inches(0.45)) if bullet else 0}"'
        lv.append(f'<a:lvl{i}pPr{ind} algn="l" rtl="0" eaLnBrk="1" hangingPunct="1">'
                  f'<a:lnSpc><a:spcPct val="{L.get("body_line", 110) * 1000}"/></a:lnSpc><a:spcBef><a:spcPts val="1400"/></a:spcBef>'
                  f'{bu}{rpr(size, False, "+mn-lt")}</a:lvl{i}pPr>')
    body = parse_xml(f'<p:bodyStyle {nsdecls("a", "p")}>{"".join(lv)}</p:bodyStyle>')
    for old, new in ((txs.find(qn("p:titleStyle")), title), (txs.find(qn("p:bodyStyle")), body)):
        txs.replace(old, new)


def ph_style(ph, size=None, bold=None, font=None, colour=None, align=None, anchor=None, line_pct=None):
    """Formatting for one layout placeholder: what a teacher's text in it looks like."""
    el = ph._element
    tx = el.find(qn("p:txBody"))
    if tx is None:
        return
    bp = tx.find(qn("a:bodyPr"))
    if anchor:
        bp.set("anchor", anchor)
    for child in list(bp):
        bp.remove(child)
    etree.SubElement(bp, qn("a:normAutofit"))
    lst = tx.find(qn("a:lstStyle"))
    p = f'<a:lvl1pPr{f" algn=\"{align}\"" if align else ""}>'
    if line_pct:
        p += f'<a:lnSpc><a:spcPct val="{line_pct * 1000}"/></a:lnSpc>'
    p += "<a:buNone/>" if size else ""
    if size:
        p += rpr(size, bold, font or "+mn-lt", colour or "tx1")
    p += "</a:lvl1pPr>"
    new = parse_xml(f'<a:lstStyle {nsdecls("a")}>{p}</a:lstStyle>')
    tx.replace(lst, new) if lst is not None else tx.insert(1, new)


def place(ph, x, y, w, h):
    ph.left, ph.top, ph.width, ph.height = int(x), int(y), int(w), int(h)


def drop_furniture(shapes):
    for ph in list(shapes.placeholders):
        if ph.placeholder_format.type is not None and ph.placeholder_format.type.name in ("DATE", "FOOTER", "SLIDE_NUMBER"):
            ph._element.getparent().remove(ph._element)


def to_back(layout_or_master, shape_el):
    """Move a decoration (made on a scratch slide) into a layout or master, behind its placeholders."""
    tree = layout_or_master.shapes._spTree
    tree.insert(2, shape_el)


LAYOUT_NAMES = ["Title", "Title and text", "Question", "Diagram and text", "Diagram", "Blank"]


def make_template(L):
    prs = Presentation()
    prs.slide_width, prs.slide_height = W, H
    set_theme(prs, L)
    set_text_styles(prs, L)
    master = prs.slide_master
    master.background.fill.solid()
    master.background.fill.fore_color.rgb = rgb(L["bg"])
    drop_furniture(master)
    for ph in master.placeholders:
        if ph.placeholder_format.idx == 0:
            place(ph, M, Inches(0.5), W - 2 * M, Inches(1.25))
        else:
            place(ph, M, Inches(2.0), W - 2 * M, Inches(4.9))

    lays = list(prs.slide_layouts)
    keep = {0: "Title", 1: "Title and text", 2: "Question", 3: "Diagram and text", 5: "Diagram", 6: "Blank"}
    for i, lay in enumerate(lays):
        if i not in keep:
            prs.slide_layouts.remove(lay)
    style = L.get("layout", "page")
    for i, name in keep.items():
        lay = lays[i]
        lay._element.cSld.set("name", name)
        drop_furniture(lay)
        phs = {ph.placeholder_format.idx: ph for ph in lay.placeholders}
        if name == "Diagram and text":
            phs[2]._element.getparent().remove(phs[2]._element)
        if style != "page" and name == "Blank":
            continue
        if style == "bands":
            place_bands(L, name, phs)
            continue
        if style == "panel":
            place_panel(L, name, phs)
            continue
        if name == "Title":
            place(phs[0], M, Inches(0.9), Inches(8.6), Inches(2.5))
            ph_style(phs[0], L["title_pt"] * 1.5, L["head_bold"], "+mj-lt", "tx1", "l", "b", 90)
            place(phs[1], M, Inches(3.6), Inches(5.0), Inches(1.9))
            ph_style(phs[1], L["body_pt"], False, "+mn-lt", "tx2", "l", "t", 110)
        elif name == "Title and text":
            place(phs[0], M, Inches(0.5), W - 2 * M, Inches(1.25))
            ph_style(phs[0], anchor="b")
            place(phs[1], M, Inches(2.0), W - 2 * M, Inches(4.9))
        elif name == "Question":
            place(phs[0], M, Inches(1.0), W - 2 * M, Inches(3.7))
            ph_style(phs[0], L["question_pt"], L["head_bold"], "+mj-lt", "tx1", "l", "b", 100)
            place(phs[1], M, Inches(5.0), W - 2 * M, Inches(1.4))
            ph_style(phs[1], L["body_pt"] - 4, False, "+mn-lt", "tx2", "l", "t")
        elif name == "Diagram and text":
            place(phs[0], M, Inches(0.5), W - 2 * M, Inches(1.25))
            ph_style(phs[0], anchor="b")
            place(phs[1], M, Inches(2.15), Inches(4.4), Inches(4.8))
        elif name == "Diagram":
            place(phs[0], M, Inches(0.4), W - 2 * M, Inches(1.15))
            ph_style(phs[0], anchor="b")
    decorate_template(prs, L)
    return prs


BAND = Inches(1.5)   # the sign band in the "bands" layout
# The "panel" layout's measurements. Defaults here; a look can set panel_w, panel_inset (inches),
# and build() reads them before anything is placed.
PW = Inches(5.7)     # the panel's width
PX = Inches(0.55)    # text inset inside the panel
PTW = PW - PX - Inches(0.35)
TW = PW              # the panel's width on text slides (Title and text); narrower in the final


def set_panel(L):
    global PW, PX, PTW, TW
    PW = Inches(L.get("panel_w", 5.7))
    PX = Inches(L.get("panel_inset", 0.55))
    PTW = PW - PX - Inches(0.35)
    TW = Inches(L.get("text_panel_w", L.get("panel_w", 5.7)))


def text_col():
    """The column for words on a text slide, right of the panel: x and width."""
    return TW + Inches(0.6), W - TW - Inches(1.2)


def place_bands(L, name, phs):
    white = L["on_accent"]
    if name == "Title":
        place(phs[0], M, Inches(4.75), W - 2 * M, Inches(1.4))
        ph_style(phs[0], L["title_pt"] * 1.3, L["head_bold"], "+mj-lt", white, "l", "b", 90)
        place(phs[1], M, Inches(6.25), W - 2 * M, Inches(0.8))
        ph_style(phs[1], L["body_pt"] - 4, False, "+mn-lt", L["on_dark_soft"], "l", "t")
    elif name == "Question":
        place(phs[0], M, Inches(0.5), W - 2 * M, Inches(3.55))
        ph_style(phs[0], L["question_pt"], L["head_bold"], "+mj-lt", white, "l", "b", 100)
        place(phs[1], M, Inches(4.75), W - 2 * M, Inches(1.4))
        ph_style(phs[1], L["body_pt"] - 4, False, "+mn-lt", "tx2", "l", "t")
    else:
        place(phs[0], M, Inches(0.16), W - 2 * M, BAND - Inches(0.16))
        ph_style(phs[0], L["title_pt"], L["head_bold"], "+mj-lt", white, "l", "ctr", 95)
        if name == "Title and text":
            place(phs[1], M, Inches(1.95), W - 2 * M, Inches(5.0))
        elif name == "Diagram and text":
            place(phs[1], M, Inches(1.8), W - 2 * M, Inches(1.35))


def place_panel(L, name, phs):
    white, soft = L["on_panel"], L["on_panel_soft"]
    if name == "Title":
        place(phs[0], PX, Inches(0.9), PW - Inches(0.8), Inches(3.6))
        ph_style(phs[0], L["title_pt"] * 1.4, L["head_bold"], "+mj-lt", white, "l", "b", 90)
        # No inner margin on the right, so a long last line ("water cycle" at 60 pt) has the whole
        # box to fit in; the box itself still ends 0.25 in short of the panel's edge.
        phs[0].text_frame._txBody.bodyPr.set("rIns", "0")
        place(phs[1], PX, Inches(4.8), PW - Inches(0.8), Inches(2.0))
        ph_style(phs[1], L["body_pt"] - 4, False, "+mn-lt", soft, "l", "t", 110)
    elif name == "Question":
        place(phs[0], M, Inches(1.0), W - 2 * M, Inches(3.7))
        ph_style(phs[0], L["question_pt"], L["head_bold"], "+mj-lt", white, "l", "b", 100)
        place(phs[1], M, Inches(5.0), W - 2 * M, Inches(1.4))
        ph_style(phs[1], L["body_pt"] - 4, False, "+mn-lt", soft, "l", "t")
    elif name == "Title and text":
        place(phs[0], PX, Inches(0.7), TW - PX - Inches(0.35), Inches(4.4))
        ph_style(phs[0], L["title_pt"], L["head_bold"], "+mj-lt", white, "l", "t", 95)
        if L.get("scene"):
            cx, cw = text_col()
            place(phs[1], cx, Inches(0.74), cw, Inches(6.1))
        else:
            place(phs[1], PW + Inches(0.55), Inches(0.85), W - PW - Inches(1.1), Inches(6.0))
    elif name == "Diagram and text":
        place(phs[0], PX, Inches(0.7), PTW, Inches(1.6))
        ph_style(phs[0], L["title_pt"], L["head_bold"], "+mj-lt", white, "l", "t", 95)
        top = L.get("body_top", 2.45)
        place(phs[1], PX, Inches(top), PTW, Inches(6.95 - top))
        ph_style(phs[1], L["body_pt"], False, "+mn-lt", white, "l", "t", L.get("body_line", 110))
    elif name == "Diagram":
        place(phs[0], M, Inches(0.4), W - 2 * M, Inches(1.15))
        ph_style(phs[0], anchor="b")


def decorate_template(prs, L):
    """Each look's furniture, put on the master or layouts so new slides get it too."""
    scratch = prs.slides.add_slide(prs.slide_layouts[5])
    master = prs.slide_master
    d = L["decor"]
    made = []  # (target, element)

    def keep(target, shp):
        made.append((target, shp._element))

    by_name = {l.name: l for l in prs.slide_layouts}
    if d == "notebook":
        s = scratch.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(0.42), 0, Inches(0.42), H)
        line(s, L["accent2"], 1.5)
        keep(master, s)
        for name in ("Title and text", "Diagram and text", "Diagram"):
            y = Inches(1.85) if name != "Diagram" else Inches(1.62)
            s = scratch.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, M, y, W - M, y)
            line(s, L["ink"], 1.25)
            keep(by_name[name], s)
    elif d == "print":
        s = scratch.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, H - Inches(0.22), W, Inches(0.22))
        fill(s, L["accent2"])
        line(s, None)
        keep(master, s)
        s = scratch.shapes.add_shape(MSO_SHAPE.OVAL, W - Inches(3.2), -Inches(2.2), Inches(5.0), Inches(5.0))
        fill(s, L["accent"], 0.9)
        line(s, None)
        keep(by_name["Title"], s)
        s = scratch.shapes.add_shape(MSO_SHAPE.OVAL, W - Inches(4.6), -Inches(1.0), Inches(3.0), Inches(3.0))
        fill(s, L["accent2"], 0.85)
        line(s, None)
        keep(by_name["Title"], s)
    elif d == "atlas":
        for inset, pt in ((0.28, 1.5), (0.36, 0.5)):
            s = scratch.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(inset), Inches(inset),
                                         W - Inches(2 * inset), H - Inches(2 * inset))
            fill(s, None)
            line(s, L["ink"], pt)
            keep(master, s)
    elif d == "poster":
        s = scratch.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(0.3), H)
        fill(s, L["accent"])
        line(s, None)
        keep(by_name["Title"], s)
        keep(by_name["Question"], copy_shape(scratch, s))
    elif d == "signage":
        s = scratch.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, W, Inches(0.16))
        fill(s, L["ink"])
        line(s, None)
        keep(master, s)
    elif d == "bands":
        for name, (y, h) in {"Title": (Inches(4.55), H - Inches(4.55)), "Question": (0, Inches(4.35)),
                             "Title and text": (0, BAND), "Diagram and text": (0, BAND),
                             "Diagram": (0, BAND)}.items():
            s = scratch.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, y, W, h)
            fill(s, L["ink"])
            line(s, None)
            s.name = "Sign band"
            keep(by_name[name], s)
    elif d == "panel":
        for name in ("Title", "Title and text", "Diagram and text"):
            w = PW + Inches(0.5) if name == "Title" and not L.get("scene") else PW
            if name == "Title and text":
                w = TW
            s = scratch.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, w, H)
            fill(s, L["panel"])
            line(s, None)
            s.name = "Panel"
            keep(by_name[name], s)
        q = by_name["Question"].background.fill
        q.solid()
        q.fore_color.rgb = rgb(L["panel"])
        if L.get("scene"):
            # The drawing's skyline, quiet, at the foot of the panel: on every list slide, and
            # across the question slide.
            for shp in scene.motif(scratch, 0, Inches(6.65), TW):
                keep(by_name["Title and text"], shp)
            for shp in scene.motif(scratch, 0, Inches(6.75), W, yscale=0.45):
                keep(by_name["Question"], shp)
    # Each goes to the back in turn, so the first made ends up furthest back (the panel behind the
    # landscape motif on it).
    for target, el in reversed(made):
        for sh in (el,):
            no_shadow_el(sh)
        to_back(target, el)
    # Remove the scratch slide.
    sldIdLst = prs.slides._sldIdLst
    rid = sldIdLst[-1].get(qn("r:id"))
    prs.part.drop_rel(rid)
    sldIdLst.remove(sldIdLst[-1])


def copy_shape(slide, shp):
    el = copy.deepcopy(shp._element)
    slide.shapes._spTree.append(el)

    class _S:
        _element = el
    return _S


def no_shadow_el(el):
    sp = el.find(qn("p:spPr"))
    if sp is not None and sp.find(qn("a:effectLst")) is None:
        etree.SubElement(sp, qn("a:effectLst"))
    style = el.find(qn("p:style"))
    if style is not None:
        el.remove(style)


# ---------------------------------------------------------------- the diagram

# The scene is drawn on a 1000 x 560 grid, scaled into whatever box the slide gives it.
SEA = [(0, 380), (450, 380), (480, 560), (0, 560)]
LAND = [(440, 380), (540, 366), (640, 336), (760, 268), (840, 312), (905, 300), (1000, 322), (1000, 560), (470, 560)]
GROUNDWATER = [(468, 474), (1000, 458), (1000, 508), (474, 524)]
ROCK = [(474, 524), (1000, 508), (1000, 560), (480, 560)]
CLOUD1 = (275, 120, 190, 85)
CLOUD2 = (640, 92, 230, 98)
SUN = (95, 85, 45)
ARROWS = {
    1: [((300, 372), (285, 300), (298, 252), (332, 214))],
    2: [((468, 150), (520, 108), (580, 106), (630, 126))],
    3: [((752, 196), (752, 215), (752, 235), (752, 256))],
    4: [((748, 294), (660, 350), (560, 366), (468, 378)), ((935, 334), (935, 372), (935, 410), (935, 448))],
}
# Number disc centre, and which side its word goes in the labelled version.
BADGES = {1: ((228, 262), "left"), 2: ((300, 64), "right"), 3: ((672, 40), "right"), 4: ((598, 432), "right")}
RAIN_X = range(670, 870, 30)


def cloud_outline(x0, y0, w, h, n=160):
    """A flat-bottomed cloud: the outline of three bumps and a base, as one shape."""
    import math
    circles = [(0.27, 0.66, 0.25), (0.52, 0.42, 0.33), (0.78, 0.62, 0.24)]
    circles = [(x0 + cx * w, y0 + cy * h, r * w) for cx, cy, r in circles]
    base_y = y0 + h
    ox, oy = x0 + 0.5 * w, y0 + 0.75 * h

    def inside(px, py):
        if py > base_y:
            return False
        if x0 + 0.1 * w <= px <= x0 + 0.9 * w and py >= y0 + 0.6 * h:
            return True
        return any((px - cx) ** 2 + ((py - cy) * (w / h) * 0.55) ** 2 <= r * r for cx, cy, r in circles)

    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        dx, dy = math.cos(a), math.sin(a)
        lo, hi = 0.0, w
        for _ in range(30):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if inside(ox + dx * mid, oy + dy * mid) else (lo, mid)
        pts.append((ox + dx * lo, oy + dy * lo))
    return pts


def draw_cycle(slide, L, x, y, w, mode="labels", stage=None, frame=True):
    """mode: labels (numbers and words), numbers (numbers only), plain (no numbers), blank (numbers,
    for pupils to label). stage: the stage to pick out; the rest go quiet."""
    if L.get("scene") == "landscape":
        return scene.landscape(slide, L, x, y, w, mode=mode, stage=stage, frame=frame)
    s = w / 1000

    def P(px, py):
        return (int(x + px * s), int(y + py * s))

    def poly(pts, colour, alpha=None, outline=None, pt=1.0, name=None):
        shp = freeform(slide, [P(*p) for p in pts])
        fill(shp, colour, alpha)
        line(shp, outline, pt)
        no_shadow(shp)
        if name:
            shp.name = name
        return shp

    lw = L["line_pt"]
    if L.get("sky"):
        r = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, *P(0, 0), int(1000 * s), int(560 * s))
        fill(r, L["sky"])
        line(r, None)
        no_shadow(r)
        r.name = "Sky"
    poly(SEA, L["sea"], None, L.get("land_line"), lw, "Sea")
    land = poly(LAND, L["land"], L.get("land_alpha"), L.get("land_line"), lw, "Land")
    gw = poly(GROUNDWATER, L["groundwater"], L.get("groundwater_alpha"), None, lw, "Groundwater")
    rock = poly(ROCK, L["ground"], None, L.get("land_line"), lw, "Rock")
    if L.get("ground_pattern"):
        rock.fill.patterned()
        rock.fill.pattern = MSO_PATTERN.WIDE_UPWARD_DIAGONAL
        rock.fill.fore_color.rgb = rgb(L["ground"])
        rock.fill.back_color.rgb = rgb(L["land"])

    # Sun
    cx, cy, r_ = SUN
    sun = slide.shapes.add_shape(MSO_SHAPE.OVAL, *P(cx - r_, cy - r_), int(2 * r_ * s), int(2 * r_ * s))
    fill(sun, L["sun"])
    line(sun, L.get("sun_line"), lw)
    no_shadow(sun)
    sun.name = "Sun"
    if L.get("sun_rays", L["decor"] in ("poster", "notebook", "signage")):
        import math
        for k in range(8):
            a = k * math.pi / 4
            p0 = P(cx + (r_ + 12) * math.cos(a), cy + (r_ + 12) * math.sin(a))
            p1 = P(cx + (r_ + 30) * math.cos(a), cy + (r_ + 30) * math.sin(a))
            ray = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, *p0, *p1)
            line(ray, L.get("sun_line") or L["sun"], lw * 1.3)

    for i, (cx_, cy_, cw, ch) in enumerate((CLOUD1, CLOUD2), 1):
        c = poly(cloud_outline(cx_, cy_, cw, ch), L["cloud"], None, L["cloud_line"], lw, f"Cloud {i}")

    def stage_colour(n):
        if stage and n != stage:
            return L["muted"]
        if L.get("stage_colours"):
            return L["stage_colours"][n - 1]
        if stage and L.get("highlight"):
            return L["highlight"]
        return L["arrow"]

    # Rain
    rc = stage_colour(3) if stage else L["rain"]
    for rx in RAIN_X:
        d = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, *P(rx, 196), *P(rx - 12, 240))
        line(d, rc, lw * 1.2)

    for n, paths in ARROWS.items():
        for p in paths:
            a = curve(slide, *[P(*q) for q in p])
            fill(a, None)
            wpt = L["arrow_pt"] * (1.35 if stage == n else 1)
            line(a, stage_colour(n), wpt, tail="triangle")
            no_shadow(a)
            a.name = f"Arrow {n}"

    if mode == "plain":
        return
    for n, ((bx, by), side) in BADGES.items():
        d = Inches(0.62)
        cx_, cy_ = P(bx, by)
        disc = slide.shapes.add_shape(MSO_SHAPE.OVAL, cx_ - d // 2, cy_ - d // 2, d, d)
        quiet = stage and n != stage
        if L.get("stage_colours"):
            bf, bi = (L["muted"], L["muted_ink"]) if quiet else (L["stage_colours"][n - 1], L["badge_ink"])
        elif stage:
            bf, bi = (L["muted"], L["muted_ink"]) if quiet else (L.get("badge_hi", L["highlight"]),
                                                                  L.get("badge_hi_ink", L["on_accent"]))
        else:
            bf, bi = L["badge_fill"], L["badge_ink"]
        fill(disc, bf)
        line(disc, L.get("badge_line") if not quiet else None, 2)
        no_shadow(disc)
        disc.name = f"Number {n}"
        tf = disc.text_frame
        for side_ in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
            setattr(tf, side_, 0)
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf.word_wrap = False
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r = p.add_run()
        r.text = str(n)
        r.font.size = Pt(L["label_pt"])
        r.font.bold = True
        r.font.name = "+mn-lt"
        r.font.color.rgb = rgb(bi)
        if mode == "labels" and L.get("labels") != "key":
            word = content.STAGES[n - 1]["word"]
            bw = Inches(3.2)
            gap = d // 2 + Inches(0.12)
            if side == "left":
                bx_, al = cx_ - gap - bw, PP_ALIGN.RIGHT
            else:
                bx_, al = cx_ + gap, PP_ALIGN.LEFT
            text_box(slide, bx_, cy_ - Inches(0.3), bw, Inches(0.6), word, L["label_pt"], L["ink"], True,
                     align=al, anchor=MSO_ANCHOR.MIDDLE, wrap=False, name=f"Label {n}")


def disc(slide, L, cx, cy, d, colour, ink, label, outline=None, name=None, square=False):
    """A number disc (or swatch) centred on cx, cy."""
    shp = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE if square else MSO_SHAPE.OVAL,
                                 int(cx - d // 2), int(cy - d // 2), int(d), int(d))
    fill(shp, colour)
    line(shp, outline, 1.5)
    no_shadow(shp)
    if name:
        shp.name = name
    if label:
        tf = shp.text_frame
        for side_ in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
            setattr(tf, side_, 0)
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf.word_wrap = False
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r = p.add_run()
        r.text = label
        r.font.size = Pt(L["label_pt"])
        r.font.bold = True
        r.font.name = "+mn-lt"
        r.font.color.rgb = rgb(ink)
    return shp


def key_rows(slide, L, x, y, w, rows, size, pitch, text_colour=None, d=Inches(0.62), name="Key"):
    """Rows of (swatch or disc, words). rows: dicts with colour, outline, label, ink, text, square,
    and optionally head (a bold word on its own line above the text)."""
    pitches = pitch if isinstance(pitch, (list, tuple)) else [pitch] * len(rows)
    ty = y
    for i, r in enumerate(rows):
        if i:
            ty += pitches[i - 1]
        pitch = pitches[i]
        cy = ty + Pt(size * 0.68)
        disc(slide, L, x + d // 2, cy, d, r["colour"], r.get("ink"), r.get("label"), r.get("outline"),
             f"{name} {i + 1} mark", r.get("square", False))
        lines = ([r["head"]] if r.get("head") else []) + [no_widow(r["text"])]
        th = pitch - Inches(0.1) if i < len(rows) - 1 else max(pitch - Inches(0.1), Inches(1.6))
        tb = text_box(slide, x + d + Inches(0.3), ty, w - d - Inches(0.3), th, lines,
                      size, text_colour or L["ink"], False, name=f"{name} {i + 1}")
        if r.get("head"):
            tb.text_frame.paragraphs[0].runs[0].font.bold = True
            tb.text_frame.paragraphs[1].runs[0].font.size = Pt(size - 4)
            tb.text_frame.paragraphs[1].space_before = Pt(4)


def stage_key(slide, L, x, y, w, blank=False, on_panel=False):
    """The key beside the drawing: a number disc per stage and its word (or a line to write on)."""
    rows = []
    for st in content.STAGES:
        n = st["n"]
        if L.get("stage_colours"):
            c, ink, out = L["stage_colours"][n - 1], L["badge_ink"], None
        elif on_panel:
            c, ink, out = L["on_panel"], L["ink"], None
        else:
            c, ink, out = L["badge_fill"], L["badge_ink"], None
        rows.append(dict(colour=c, ink=ink, outline=out, label=str(n),
                         text="____________" if blank else st["word"]))
    key_rows(slide, L, x, y, w, rows, L["label_pt"], Inches(0.85),
             text_colour=L["on_panel"] if on_panel else L["ink"], name="Key")


def waffle(slide, L, x, y, size, parts):
    """100 squares, one per bucket of Earth's water, as one group a teacher can move or recolour."""
    grp = slide.shapes.add_group_shape()
    grp.name = "100 buckets"
    cell = size / 10
    sq = int(cell * 0.84)
    k = 0
    for count, colour, outline in parts:
        for _ in range(count):
            r_, c_ = divmod(k, 10)
            s = grp.shapes.add_shape(MSO_SHAPE.RECTANGLE, int(x + c_ * cell), int(y + r_ * cell), sq, sq)
            fill(s, colour)
            line(s, outline, 1.25)
            no_shadow(s)
            k += 1
    return grp


def buckets(slide, L, x, y, size, parts):
    """100 small buckets, one per bucket of Earth's water, as one group a teacher can move or
    recolour. parts: (count, colour, outline)."""
    grp = slide.shapes.add_group_shape()
    grp.name = "100 buckets"
    cell = size / 10
    k = 0
    for count, colour, outline in parts:
        for _ in range(count):
            r_, c_ = divmod(k, 10)
            ox, oy = x + c_ * cell, y + r_ * cell
            u = cell / 100

            def X(px, py, ox=ox, oy=oy, u=u):
                return int(ox + px * u), int(oy + py * u)
            # body: a pail, wider at the rim, with a rounded foot; handle: an arc over the rim
            body = [("M", 14, 34), ("L", 86, 34), ("L", 78, 84), ("C", 77, 90, 72, 92, 66, 92),
                    ("L", 34, 92), ("C", 28, 92, 23, 90, 22, 84), ("Z",)]
            handle = [("M", 20, 36), ("C", 22, 2, 78, 2, 80, 36)]
            paths = [(body, {"stroke": bool(outline)}), (handle, {"fill": False})]
            scene.path_shape(grp, X, paths, fill=colour, line=outline or L["ink"], line_pt=1.0,
                             name=f"Bucket {k + 1}")
            k += 1
    return grp


def water_key(slide, L, spec, parts):
    """The key for the buckets: a big number and what it is, one row each, in the panel."""
    top = Inches(3.8)
    pitch = [Inches(0.9), Inches(0.9), Inches(1.5)]
    yy = top
    for i, (n, kind, words) in enumerate(spec["parts"]):
        colour, outline = parts[kind]
        label = words.split(" ", 2)[2] if words.split(" ")[1] in ("are", "is") else words
        label = no_widow(label)
        u = Inches(0.62) / 100
        bx, by = PX, yy + Inches(0.06)

        def X(px, py, bx=bx, by=by, u=u):
            return int(bx + px * u), int(by + py * u)
        body = [("M", 14, 34), ("L", 86, 34), ("L", 78, 84), ("C", 77, 90, 72, 92, 66, 92),
                ("L", 34, 92), ("C", 28, 92, 23, 90, 22, 84), ("Z",)]
        handle = [("M", 20, 36), ("C", 22, 2, 78, 2, 80, 36)]
        scene.path_shape(slide, X, [(body, {"stroke": False}), (handle, {"fill": False})], fill=colour,
                         line=colour, line_pt=1.5, name=f"Key {i + 1} bucket")
        text_box(slide, PX + Inches(0.85), yy - Inches(0.12), Inches(1.15), Inches(0.9), str(n), 44,
                 L["on_panel"], True, font="+mj-lt", name=f"Key {i + 1} number")
        text_box(slide, PX + Inches(1.8), yy + Inches(0.06), PTW - Inches(1.8),
                 pitch[i] - Inches(0.1) if i < 2 else Inches(1.65), label,
                 L["label_pt"], L["on_panel"], False, name=f"Key {i + 1}")
        yy += pitch[i]


def tracker(slide, L, n):
    """Where this stage sits in the cycle: four discs along the foot of the panel, this one picked
    out in the highlight."""
    d = Inches(0.62)
    gap = Inches(0.42)
    cy = Inches(6.55)
    x0 = PX + d // 2
    xs = [x0 + i * (d + gap) for i in range(4)]
    ln = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, xs[0], cy, xs[-1], cy)
    line(ln, L["on_panel_soft"], 1.5)
    ln.name = "Stage tracker line"
    for i, cx in enumerate(xs, 1):
        cur = i == n
        shp = disc(slide, L, cx, cy, d, L["highlight"] if cur else L["panel"],
                   L["on_accent"] if cur else L["on_panel_soft"], str(i),
                   outline=None if cur else L["on_panel_soft"], name=f"Stage {i}")


def water_parts(L):
    sea, ice, fresh = L["water"]
    edge = L["ink"]
    return {"sea": (sea, None), "ice": (ice, edge), "fresh": (fresh, None)}


def drop_ph(slide, idx):
    for ph in list(slide.placeholders):
        if ph.placeholder_format.idx == idx:
            ph._element.getparent().remove(ph._element)


def key_list(slide, L, x, y, w, blank=False, stage=None):
    """The atlas look's key: numbers and words beside the drawing instead of on it."""
    if L.get("key_style") == "discs":
        return stage_key(slide, L, x, y, w, blank)
    lines = []
    for st in content.STAGES:
        lines.append(f'{st["n"]}	' + ("____________" if blank else st["word"]))
    tb = text_box(slide, x, y, w, Inches(3.4), lines, L["label_pt"], L["ink"], False, wrap=False, name="Label key")
    for p in tb.text_frame.paragraphs:
        p.space_after = Pt(16)
        pPr = p._p.get_or_add_pPr()
        tabs = etree.SubElement(pPr, qn("a:tabLst"))
        t = etree.SubElement(tabs, qn("a:tab"))
        t.set("pos", str(int(Inches(0.55))))
        t.set("algn", "l")
        p.runs[0].font.bold = False
    return tb


# ---------------------------------------------------------------- slides

def lay(prs, name):
    return next(l for l in prs.slide_layouts if l.name == name)


def notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def numbered(tf, items, colour=None, num_colour=None, num_font="+mj-lt"):
    """A numbered list in a placeholder (PowerPoint numbers it, so a teacher can add a question)."""
    gap = 3000 if len(items) <= 4 else 2200
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = item
        if colour:
            p.runs[0].font.color.rgb = rgb(colour)
        pPr = p._p.get_or_add_pPr()
        pPr.set("marL", str(int(Inches(0.7))))
        pPr.set("indent", str(-int(Inches(0.7))))
        for e in pPr.findall(qn("a:buNone")):
            pPr.remove(e)
        if num_colour:
            # The numbers a size up, in the title font and the accent: a list that reads as a
            # sequence, with air between the items.
            if i:
                sb = pPr.find(qn("a:spcBef"))
                if sb is None:
                    sb = etree.SubElement(pPr, qn("a:spcBef"))
                    pPr.insert(0, sb)
                for c in list(sb):
                    sb.remove(c)
                etree.SubElement(sb, qn("a:spcPts")).set("val", str(gap))
            bc = etree.SubElement(pPr, qn("a:buClr"))
            etree.SubElement(bc, qn("a:srgbClr")).set("val", num_colour)
            etree.SubElement(pPr, qn("a:buSzPct")).set("val", "115000")
        etree.SubElement(pPr, qn("a:buFont")).set("typeface", num_font)
        etree.SubElement(pPr, qn("a:buAutoNum")).set("type", "arabicPeriod")


def behind(slide, shp):
    """Send a shape to the back of the slide (still in front of the layout)."""
    tree = slide.shapes._spTree
    tree.remove(shp._element)
    tree.insert(2, shp._element)


def locator(L):
    """Where the 'panel' layout keeps its drawing: the same place on every slide that has it."""
    w = W - PW - 2 * Inches(L.get("drawing_margin", 0.375))
    if L.get("scene") == "landscape":
        return PW + (W - PW - w) // 2, (H - int(w * scene.GH / scene.GW)) // 2, w
    return PW + (W - PW - w) // 2, (H - int(w * 0.56)) // 2, w


def no_widow(t):
    """Join a title's last two words with a no-break space, so a single word never sits alone on the
    last line."""
    if " " in t:  # already joined
        return t
    parts = t.rsplit(" ", 1)
    return " ".join(parts) if len(t.split()) >= 3 else t


def no_widows(spec):
    """No single word alone on a last line, in titles, body text and every list item."""
    nw = lambda t: no_widow(t) if isinstance(t, str) else t  # noqa: E731
    out = dict(spec, title=no_widow(spec["title"]))
    for key in ("body", "lead"):
        if key in out:
            out[key] = nw(out[key])
    for key in ("items", "steps"):
        if key in out:
            out[key] = [tuple(nw(x) for x in it) if isinstance(it, tuple) else nw(it) for it in out[key]]
    return out


TEXT_KINDS = ("list", "steps", "check", "words", "look", "wall")


def add_slide(prs, L, spec):
    raw_title = spec["title"]
    spec = no_widows(spec)
    if L.get("scene") and spec["kind"] in TEXT_KINDS:
        # The narrow panel stacks a title on two or three lines; joining its last two words would
        # make a pair wider than the panel.
        spec["title"] = raw_title
    k = spec["kind"]
    style = L.get("layout", "page")
    if k == "title":
        sl = prs.slides.add_slide(lay(prs, "Title"))
        sl.shapes.title.text = spec["title"]
        sl.placeholders[1].text = spec["sub"]
        if style == "bands":
            w = Inches(7.4)
            draw_cycle(sl, L, (W - w) // 2, Inches(0.3), w, mode="plain")
        elif style == "panel" and L.get("scene") == "landscape":
            draw_cycle(sl, L, *locator(L), mode="plain", frame=False)
        elif style == "panel":
            x = PW + Inches(0.9)
            w = W - x - Inches(0.45)
            draw_cycle(sl, L, x, (H - int(w * 0.56)) // 2, w, mode="plain")
        else:
            draw_cycle(sl, L, Inches(6.05), Inches(3.4), Inches(6.5), mode="plain")
    elif k == "question":
        sl = prs.slides.add_slide(lay(prs, "Question"))
        sl.shapes.title.text = spec["title"]
        sl.placeholders[1].text = spec["sub"]
    elif k == "overview":
        if style == "panel":
            sl = prs.slides.add_slide(lay(prs, "Diagram and text"))
            sl.shapes.title.text = spec["title"]
            drop_ph(sl, 1)
            stage_key(sl, L, PX, Inches(2.55), PTW, on_panel=True)
            draw_cycle(sl, L, *locator(L), mode="numbers", frame=not L.get("scene"))
        else:
            sl = prs.slides.add_slide(lay(prs, "Diagram"))
            sl.shapes.title.text = spec["title"]
            if L.get("labels") == "key":
                draw_cycle(sl, L, M, Inches(1.85), Inches(8.3), mode="numbers")
                key_list(sl, L, Inches(9.45), Inches(2.3), Inches(3.3))
            else:
                w = Inches(9.6)
                y = Inches(1.85) if style == "page" else Inches(1.8)
                draw_cycle(sl, L, (W - w) // 2 + Inches(0.4), y, w, mode="labels")
    elif k == "stage":
        n = spec["stage"]
        sl = prs.slides.add_slide(lay(prs, "Diagram and text"))
        sl.shapes.title.text = spec["title"]
        sl.placeholders[1].text = spec["body"]
        if style == "bands":
            band = sl.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, W, BAND)
            fill(band, L["stage_colours"][n - 1])
            line(band, None)
            band.name = "Sign band (stage colour)"
            behind(sl, band)
            w = Inches(7.0)
            draw_cycle(sl, L, (W - w) // 2, Inches(3.25), w, mode="numbers", stage=n)
        elif style == "panel":
            draw_cycle(sl, L, *locator(L), mode="numbers", stage=n, frame=not L.get("scene"))
            if L.get("scene"):
                tracker(sl, L, n)
        else:
            draw_cycle(sl, L, Inches(5.35), Inches(2.25), Inches(7.45), mode="numbers", stage=n)
            if L["decor"] == "signage":
                band = sl.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(0.3), H)
                fill(band, L["stage_colours"][n - 1])
                line(band, None)
                no_shadow(band)
                sl.shapes.title.text_frame.paragraphs[0].runs[0].font.color.rgb = rgb(L["stage_colours"][n - 1])
    elif k == "label" and L.get("scene"):
        # A worksheet: prints in black and white. The drawing on the left, a ruled line to write on
        # for each number, and the words to choose from in a box.
        sl = prs.slides.add_slide(lay(prs, "Diagram"))
        sl.shapes.title.text = spec["title"]
        top = Inches(1.75)
        dh = H - top - Inches(0.45)
        dw = int(dh * scene.GW / scene.GH)
        draw_cycle(sl, L, M, top, dw, mode="blank")
        x0 = M + dw + Inches(0.6)
        cw = W - M - x0
        d = Inches(0.62)
        for i in range(4):
            cy = Inches(2.15) + i * Inches(0.95)
            disc(sl, L, x0 + d // 2, cy, d, L["badge_fill"], L["badge_ink"], str(i + 1), name=f"Number {i + 1}")
            ln = sl.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, x0 + d + Inches(0.25), cy + Inches(0.24),
                                         W - M, cy + Inches(0.24))
            line(ln, L["ink"], 1.5)
            ln.name = f"Line to write on {i + 1}"
        by = Inches(5.75)
        box = sl.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x0, by, cw, H - by - Inches(0.45))
        box.adjustments[0] = 0.08
        fill(box, None)
        line(box, L["ink"], 1.25)
        box.name = "Word bank"
        bank = spec["bank"]
        half = (cw - Inches(0.5)) // 2
        for i, word in enumerate(bank):
            text_box(sl, x0 + Inches(0.3) + (i % 2) * half, by + Inches(0.18) + (i // 2) * Inches(0.55),
                     half, Inches(0.5), word, L["label_pt"], L["ink"], False, name=f"Word {i + 1}")
    elif k == "label":
        sl = prs.slides.add_slide(lay(prs, "Diagram"))
        sl.shapes.title.text = spec["title"]
        if L.get("labels") == "key":
            draw_cycle(sl, L, M, Inches(1.8), Inches(8.0), mode="blank")
            key_list(sl, L, Inches(9.45), Inches(2.3), Inches(3.3), blank=True)
            bank_y = Inches(6.45)
        else:
            w = Inches(8.4) if style == "page" else Inches(8.0)
            draw_cycle(sl, L, (W - w) // 2, Inches(1.7), w, mode="blank")
            bank_y = Inches(6.55)
        text_box(sl, M, bank_y, W - 2 * M, Inches(0.6), "   ·   ".join(spec["bank"]), L["label_pt"],
                 L["soft"], False, align=PP_ALIGN.CENTER, name="Word bank")
    elif k == "water":
        parts = water_parts(L)
        grid = [(n, *parts[kind]) for n, kind, _ in spec["parts"]]
        sea, ice, fresh = L["water"]
        rows = []
        for n, kind, words in spec["parts"]:
            c, out = parts[kind]
            if style == "bands":
                ink = L["ink"] if kind == "ice" else L["on_accent"]
                # The number is on the sign, so the words don't repeat it.
                words = words.split(" ", 2)[2] if words.split(" ")[1] in ("are", "is") else words
                rows.append(dict(colour=c, outline=out, label=str(n), ink=ink, text=words[0].upper() + words[1:],
                                 square=True))
            else:
                rows.append(dict(colour=c, outline=out, label=None, text=words, square=True))
        if style == "panel" and L.get("scene"):
            sl = prs.slides.add_slide(lay(prs, "Diagram and text"))
            sl.shapes.title.text = spec["title"]
            sl.placeholders[1].text = spec["lead"]
            place(sl.placeholders[1], PX, Inches(2.3), PTW, Inches(1.3))
            water_key(sl, L, spec, parts)
            size = Inches(6.1)
            buckets(sl, L, PW + (W - PW - size) // 2, (H - size) // 2, size, grid)
        elif style == "panel":
            sl = prs.slides.add_slide(lay(prs, "Diagram and text"))
            sl.shapes.title.text = spec["title"]
            sl.placeholders[1].text = spec["lead"]
            place(sl.placeholders[1], PX, Inches(2.3), PTW, Inches(1.4))
            for r in rows:
                if r["colour"] == L["on_panel"]:
                    r["outline"] = None
            key_rows(sl, L, PX, Inches(3.85), PTW, rows, L["label_pt"], Inches(0.9),
                     text_colour=L["on_panel"], d=Inches(0.42), name="Key")
            size = Inches(5.7)
            waffle(sl, L, PW + (W - PW - size) // 2, (H - size) // 2, size, grid)
        else:
            sl = prs.slides.add_slide(lay(prs, "Diagram"))
            sl.shapes.title.text = spec["title"]
            top = Inches(1.95) if style == "page" else Inches(1.85)
            size = Inches(5.0)
            waffle(sl, L, M, top, size, grid)
            kx = M + size + Inches(0.6)
            kw = W - M - kx
            text_box(sl, kx, top, kw, Inches(1.2), spec["lead"], L["body_pt"], L["ink"], False, name="Lead")
            d = Inches(0.8) if style == "bands" else Inches(0.5)
            key_rows(sl, L, kx, top + Inches(1.45), kw, rows, 32, Inches(1.15), d=d, name="Key")
    elif k == "steps":
        if style == "bands":
            sl = prs.slides.add_slide(lay(prs, "Diagram"))
            sl.shapes.title.text = spec["title"]
            gap = Inches(0.3)
            tw, th = (W - 2 * M - gap) // 2, Inches(2.3)
            for i, s_ in enumerate(spec["steps"]):
                tx, ty = M + (i % 2) * (tw + gap), Inches(1.95) + (i // 2) * (th + gap)
                tile = sl.shapes.add_shape(MSO_SHAPE.RECTANGLE, tx, ty, tw, th)
                fill(tile, "F1F3F5")
                line(tile, None)
                tile.name = f"Step {i + 1} tile"
                num = sl.shapes.add_shape(MSO_SHAPE.RECTANGLE, tx, ty, Inches(1.1), th)
                fill(num, L["ink"])
                line(num, None)
                no_shadow(num)
                num.name = f"Step {i + 1} number"
                tf = num.text_frame
                tf.vertical_anchor = MSO_ANCHOR.MIDDLE
                p = tf.paragraphs[0]
                p.alignment = PP_ALIGN.CENTER
                r = p.add_run()
                r.text = str(i + 1)
                r.font.size, r.font.bold, r.font.name = Pt(54), True, "+mj-lt"
                r.font.color.rgb = rgb(L["on_accent"])
                text_box(sl, tx + Inches(1.45), ty, tw - Inches(1.7), th, s_, L["body_pt"], L["ink"],
                         False, anchor=MSO_ANCHOR.MIDDLE, name=f"Step {i + 1}")
        else:
            sl = prs.slides.add_slide(lay(prs, "Title and text"))
            sl.shapes.title.text = spec["title"]
            numbered(sl.placeholders[1].text_frame, spec["steps"], num_colour=L["accent"] if L.get("scene") else None,
                 num_font=L["head"] if L.get("scene") else "+mj-lt")
    elif k == "words":
        rows = []
        for n, word, text in spec["items"]:
            if L.get("stage_colours"):
                c, ink = L["stage_colours"][n - 1], L["badge_ink"]
            elif style == "panel":
                c, ink = (L["badge_fill"], L["badge_ink"]) if L.get("scene") else (L["highlight"], L["on_accent"])
            else:
                c, ink = L["badge_fill"], L["badge_ink"]
            rows.append(dict(colour=c, ink=ink, label=str(n), head=word, text=text))
        if style == "bands":
            sl = prs.slides.add_slide(lay(prs, "Diagram"))
            sl.shapes.title.text = spec["title"]
            for i, r in enumerate(rows):
                ty = Inches(1.95) + i * Inches(1.7)
                tag = sl.shapes.add_shape(MSO_SHAPE.RECTANGLE, M, ty, Inches(3.9), Inches(1.4))
                fill(tag, r["colour"])
                line(tag, None)
                tag.name = f"Word {i + 1}"
                tf = tag.text_frame
                tf.vertical_anchor = MSO_ANCHOR.MIDDLE
                tf.margin_left = Inches(0.3)
                p = tf.paragraphs[0]
                run = p.add_run()
                run.text = r["head"]
                run.font.size, run.font.bold, run.font.name = Pt(40), True, "+mj-lt"
                run.font.color.rgb = rgb(L["on_accent"])
                text_box(sl, M + Inches(4.3), ty, W - 2 * M - Inches(4.3), Inches(1.4), r["text"], 32, L["ink"],
                         False, anchor=MSO_ANCHOR.MIDDLE, name=f"Meaning {i + 1}")
        elif style == "panel":
            sl = prs.slides.add_slide(lay(prs, "Title and text"))
            sl.shapes.title.text = spec["title"]
            drop_ph(sl, 1)
            cx, cw = text_col() if L.get("scene") else (PW + Inches(0.55), W - PW - Inches(1.1))
            key_rows(sl, L, cx, Inches(0.85), cw, rows, 36, Inches(2.05),
                     name="Word")
        else:
            sl = prs.slides.add_slide(lay(prs, "Diagram"))
            sl.shapes.title.text = spec["title"]
            key_rows(sl, L, M, Inches(2.0), W - 2 * M, rows, 36, Inches(1.65), name="Word")
    elif k == "check":
        sl = prs.slides.add_slide(lay(prs, "Title and text"))
        sl.shapes.title.text = spec["title"]
        numbered(sl.placeholders[1].text_frame, spec["items"], num_colour=L["accent"] if L.get("scene") else None,
                 num_font=L["head"] if L.get("scene") else "+mj-lt")
    elif k == "list":
        # Plain or numbered points in the text placeholder, so a teacher can add or change one.
        # An item may be (bold lead-in, rest).
        sl = prs.slides.add_slide(lay(prs, "Title and text"))
        sl.shapes.title.text = spec["title"]
        tf = sl.placeholders[1].text_frame
        if spec.get("numbered"):
            numbered(tf, spec["items"], num_colour=L["accent"] if L.get("scene") else None,
                 num_font=L["head"] if L.get("scene") else "+mj-lt")
        else:
            for i, item in enumerate(spec["items"]):
                p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
                head, rest = item if isinstance(item, tuple) else (None, item)
                if head:
                    r = p.add_run()
                    r.text = head + " "
                    r.font.bold = True
                r = p.add_run()
                r.text = rest
                if L.get("scene"):
                    # A short teal dash, hanging, as the marker.
                    pPr = p._p.get_or_add_pPr()
                    pPr.set("marL", str(int(Inches(0.55))))
                    pPr.set("indent", str(-int(Inches(0.55))))
                    bc = etree.SubElement(pPr, qn("a:buClr"))
                    etree.SubElement(bc, qn("a:srgbClr")).set("val", L["accent"])
                    etree.SubElement(pPr, qn("a:buFont")).set("typeface", "+mn-lt")
                    etree.SubElement(pPr, qn("a:buChar")).set("char", "–")
                    if i:
                        sb = etree.Element(qn("a:spcBef"))
                        etree.SubElement(sb, qn("a:spcPts")).set("val", "3000")
                        pPr.insert(0, sb)
    elif k in ("look", "wall"):
        # Rows, each with the number disc of the stage it belongs to.
        if k == "look":
            rows = [dict(colour=L["badge_fill"], ink=L["badge_ink"], label=str(n), text=t) for n, t in spec["items"]]
            pitch = Inches(1.45)
        else:
            rows = [dict(colour=L["badge_fill"], ink=L["badge_ink"], label=str(n), text=t) for n, t in spec["groups"]]
            # A row with a list of words wraps to two lines; give it the room, and no more.
            pitch = [Inches(1.45) if "," in t else Inches(0.95) for _, t in spec["groups"]]
        if L.get("scene"):
            # Room for the lines each row really takes in the wide column, and an even gap.
            _, cw = text_col()
            avail = cw / 914400 - 0.92
            items = spec["items"] if k == "look" else spec["groups"]
            pitch = []
            for _, t in items:
                lines = max(1, -(-len(t) * L["body_pt"] * 0.45 / 72 // avail))
                pitch.append(Inches(0.62 * lines + 0.5))
        if style == "panel":
            sl = prs.slides.add_slide(lay(prs, "Title and text"))
            sl.shapes.title.text = spec["title"]
            drop_ph(sl, 1)
            cx, cw = text_col() if L.get("scene") else (PW + Inches(0.55), W - PW - Inches(1.1))
            key_rows(sl, L, cx, Inches(0.85), cw, rows, L["body_pt"], pitch,
                     name="Row")
        else:
            sl = prs.slides.add_slide(lay(prs, "Diagram"))
            sl.shapes.title.text = spec["title"]
            key_rows(sl, L, M, Inches(2.0), W - 2 * M, rows, L["body_pt"], pitch, name="Row")
    else:
        raise ValueError(k)
    notes(sl, spec["notes"])
    return sl


def build(look_id, slides, out):
    L = LOOKS[look_id]
    set_panel(L)
    prs = make_template(L)
    for spec in slides:
        add_slide(prs, L, spec)
    # The notes pages have their own theme: give it the same fonts.
    nt = prs.notes_master.part.part_related_by(RT.THEME)
    main = prs.slide_master.part.part_related_by(RT.THEME).blob.decode("utf-8")
    fs = re.search(r"<a:fontScheme .*?</a:fontScheme>", main, re.S).group(0)
    nt._blob = re.sub(r"<a:fontScheme .*?</a:fontScheme>", fs, nt.blob.decode("utf-8"), flags=re.S).encode("utf-8")
    prs.core_properties.title = "The water cycle"
    prs.core_properties.author = ""
    prs.core_properties.last_modified_by = ""
    prs.core_properties.comments = ""
    os.makedirs(os.path.dirname(out), exist_ok=True)
    prs.save(out)
    return out


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "round1"
    ids = sys.argv[2:] or [k for k, v in LOOKS.items() if f"round{v['round']}" == which]
    slides = {"round1": content.ROUND1, "round2": content.ROUND2}[which]
    for i in ids:
        print(build(i, slides, os.path.join(ROOT, "rounds", which, f"{i}.pptx")))
