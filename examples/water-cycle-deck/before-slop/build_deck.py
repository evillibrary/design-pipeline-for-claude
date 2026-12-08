import sys
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn
from lxml import etree

OUT = sys.argv[1]

NAVY = RGBColor(0x0B, 0x3C, 0x5D)
OCEAN = RGBColor(0x1D, 0x70, 0xA2)
SKY = RGBColor(0x7E, 0xC8, 0xE3)
PALE = RGBColor(0xF4, 0xFA, 0xFD)
SUN = RGBColor(0xF2, 0xA5, 0x41)
GREEN = RGBColor(0x4C, 0x9F, 0x70)
BROWN = RGBColor(0x8C, 0x6A, 0x4F)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GREY = RGBColor(0x55, 0x60, 0x6B)
CLOUD = RGBColor(0xE6, 0xEC, 0xF0)
FONT = "Segoe UI"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
W, H = prs.slide_width, prs.slide_height
BLANK = prs.slide_layouts[6]


def rect(slide, x, y, w, h, color, shape=MSO_SHAPE.RECTANGLE, line=None):
    s = slide.shapes.add_shape(shape, x, y, w, h)
    s.fill.solid()
    s.fill.fore_color.rgb = color
    if line is None:
        s.line.fill.background()
    else:
        s.line.color.rgb = line
    s.shadow.inherit = False
    return s


def text(slide, x, y, w, h, content, size=20, color=NAVY, bold=False,
         align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, italic=False):
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = Inches(0.05)
    lines = content if isinstance(content, list) else [content]
    for i, ln in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        r = p.add_run()
        r.text = ln
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.italic = italic
        r.font.color.rgb = color
        r.font.name = FONT
    return tb


def shape_text(s, content, size=18, color=WHITE, bold=False, align=PP_ALIGN.CENTER):
    tf = s.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    lines = content if isinstance(content, list) else [content]
    for i, ln in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        r = p.add_run()
        r.text = ln
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = color
        r.font.name = FONT


def bullets(slide, x, y, w, h, items, size=22, color=NAVY, gap=10):
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(gap)
        if isinstance(item, tuple):
            head, body = item
            r = p.add_run(); r.text = "●  "; r.font.color.rgb = OCEAN
            r.font.size = Pt(size - 6); r.font.name = FONT
            r = p.add_run(); r.text = head; r.font.bold = True
            r.font.size = Pt(size); r.font.color.rgb = color; r.font.name = FONT
            r = p.add_run(); r.text = " " + body
            r.font.size = Pt(size); r.font.color.rgb = color; r.font.name = FONT
        else:
            r = p.add_run(); r.text = "●  "; r.font.color.rgb = OCEAN
            r.font.size = Pt(size - 6); r.font.name = FONT
            r = p.add_run(); r.text = item
            r.font.size = Pt(size); r.font.color.rgb = color; r.font.name = FONT
    return tb


def arrow(slide, x1, y1, x2, y2, color=NAVY, width=3.5):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, x1, y1, x2, y2)
    c.line.color.rgb = color
    c.line.width = Pt(width)
    ln = c.line._get_or_add_ln()
    tail = etree.SubElement(ln, qn("a:tailEnd"))
    tail.set("type", "triangle"); tail.set("w", "med"); tail.set("len", "med")
    return c


def notes(slide, txt):
    slide.notes_slide.notes_text_frame.text = txt


def header(slide, title, kicker=None, band=OCEAN):
    rect(slide, 0, 0, W, H, PALE)
    rect(slide, 0, 0, W, Inches(1.25), band)
    text(slide, Inches(0.6), Inches(0.2), Inches(11), Inches(0.9), title,
         size=36, color=WHITE, bold=True, anchor=MSO_ANCHOR.MIDDLE)
    if kicker:
        text(slide, Inches(8.5), Inches(0.2), Inches(4.3), Inches(0.9), kicker,
             size=14, color=SKY, align=PP_ALIGN.RIGHT, anchor=MSO_ANCHOR.MIDDLE)


def cloud(slide, x, y, scale=1.0, color=CLOUD):
    s = slide.shapes.add_shape(MSO_SHAPE.CLOUD, x, y, int(Inches(2.2) * scale), int(Inches(1.2) * scale))
    s.fill.solid(); s.fill.fore_color.rgb = color
    s.line.fill.background(); s.shadow.inherit = False
    return s


def sun(slide, x, y, d=Inches(1.3)):
    s = slide.shapes.add_shape(MSO_SHAPE.SUN, x, y, d, d)
    s.fill.solid(); s.fill.fore_color.rgb = SUN
    s.line.fill.background(); s.shadow.inherit = False
    return s


def drops(slide, x, y, n=5, spacing=Inches(0.35), rows=2):
    for r in range(rows):
        for i in range(n):
            d = slide.shapes.add_shape(MSO_SHAPE.TEAR, x + i * spacing + (r % 2) * spacing // 2,
                                       y + r * Inches(0.45), Inches(0.16), Inches(0.16))
            d.rotation = 135
            d.fill.solid(); d.fill.fore_color.rgb = OCEAN
            d.line.fill.background(); d.shadow.inherit = False


def step_slide(num, title, color, definition, points, analogy, art_fn, note):
    s = prs.slides.add_slide(BLANK)
    header(s, f"{num}. {title}", "The Water Cycle", band=color)
    # definition card
    card = rect(s, Inches(0.6), Inches(1.55), Inches(7.2), Inches(1.25), WHITE,
                MSO_SHAPE.ROUNDED_RECTANGLE, line=color)
    card.adjustments[0] = 0.12
    card.line.width = Pt(2)
    text(s, Inches(0.85), Inches(1.6), Inches(6.8), Inches(1.15), definition,
         size=20, color=NAVY, anchor=MSO_ANCHOR.MIDDLE)
    bullets(s, Inches(0.6), Inches(3.05), Inches(7.2), Inches(3.0), points, size=19)
    tip = rect(s, Inches(0.6), Inches(6.1), Inches(7.2), Inches(0.95), color,
               MSO_SHAPE.ROUNDED_RECTANGLE)
    tip.adjustments[0] = 0.2
    shape_text(tip, analogy, size=16, color=WHITE, align=PP_ALIGN.LEFT)
    # art panel
    panel = rect(s, Inches(8.2), Inches(1.55), Inches(4.55), Inches(5.5), RGBColor(0xDD, 0xF0, 0xF8),
                 MSO_SHAPE.ROUNDED_RECTANGLE)
    panel.adjustments[0] = 0.06
    art_fn(s, Inches(8.2), Inches(1.55))
    notes(s, note)
    return s


# ---------------------------------------------------------------- 1. Title
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, W, H, NAVY)
rect(s, 0, Inches(5.6), W, Inches(1.9), OCEAN)
wave = rect(s, Inches(-0.5), Inches(5.3), Inches(14.5), Inches(0.7), OCEAN, MSO_SHAPE.WAVE)
sun(s, Inches(10.6), Inches(0.7), Inches(1.7))
cloud(s, Inches(7.6), Inches(1.0), 1.1)
cloud(s, Inches(9.2), Inches(2.4), 0.8)
text(s, Inches(0.8), Inches(1.6), Inches(9), Inches(1.4), "The Water Cycle",
     size=66, color=WHITE, bold=True)
text(s, Inches(0.8), Inches(3.0), Inches(9), Inches(0.8),
     "How Earth's water keeps moving — and never runs out", size=26, color=SKY)
text(s, Inches(0.8), Inches(6.2), Inches(9), Inches(0.6),
     "Earth Science  •  Grades 4–7  •  ~45 minutes", size=18, color=WHITE)
notes(s, "Welcome students. Ask them to think about the last time it rained — where did that "
         "water come from, and where did it go afterwards? Today we follow a drop of water on its journey.")

# ---------------------------------------------------------------- 2. Objectives
s = prs.slides.add_slide(BLANK)
header(s, "Learning Objectives", "Today we will…")
objs = [
    ("Describe", "the main stages of the water cycle."),
    ("Explain", "how the sun and gravity drive the cycle."),
    ("Identify", "where Earth's water is stored."),
    ("Connect", "the water cycle to weather and everyday life."),
]
for i, (verb, rest) in enumerate(objs):
    y = Inches(1.7) + i * Inches(1.3)
    badge = rect(s, Inches(0.9), y, Inches(0.95), Inches(0.95), OCEAN, MSO_SHAPE.OVAL)
    shape_text(badge, str(i + 1), size=30, bold=True)
    text(s, Inches(2.15), y, Inches(10), Inches(0.95), "", anchor=MSO_ANCHOR.MIDDLE)
    tb = s.shapes[-1].text_frame
    p = tb.paragraphs[0]
    r = p.add_run(); r.text = verb + " "; r.font.bold = True; r.font.size = Pt(26)
    r.font.color.rgb = OCEAN; r.font.name = FONT
    r = p.add_run(); r.text = rest; r.font.size = Pt(26); r.font.color.rgb = NAVY; r.font.name = FONT
notes(s, "Read the objectives aloud. Tell students that by the end they should be able to draw "
         "and label the cycle from memory.")

# ---------------------------------------------------------------- 3. Warm-up
s = prs.slides.add_slide(BLANK)
header(s, "Warm-Up: Think • Pair • Share", "5 minutes", band=SUN)
q = rect(s, Inches(1.2), Inches(1.9), Inches(10.9), Inches(2.0), WHITE,
         MSO_SHAPE.ROUNDED_RECTANGLE, line=SUN)
q.line.width = Pt(3)
shape_text(q, ["A puddle on the playground is gone by the afternoon.",
               "Where did the water go?"], size=30, color=NAVY, bold=True)
bullets(s, Inches(1.4), Inches(4.4), Inches(10.5), Inches(2.5), [
    ("Think", "on your own for 1 minute."),
    ("Pair", "with a partner and compare ideas."),
    ("Share", "one idea with the class."),
], size=22)
notes(s, "Collect ideas on the board without correcting them yet. Common ideas: soaked into the "
         "ground, dried up, the sun took it. All are partly right! Return to this list at the end.")

# ---------------------------------------------------------------- 4. What is it
s = prs.slides.add_slide(BLANK)
header(s, "What Is the Water Cycle?")
text(s, Inches(0.6), Inches(1.6), Inches(12), Inches(1.2),
     "The water cycle is the continuous movement of water between the oceans, "
     "the air, and the land.", size=28, color=NAVY, bold=True)
facts = [
    ("♻", "No beginning, no end", "Water keeps moving in a loop — it is recycled, not used up."),
    ("☀", "Powered by the sun", "The sun's heat lifts water into the air as water vapor."),
    ("⬇", "Pulled by gravity", "Gravity brings water back down as rain and moves it downhill."),
]
for i, (icon, head, body) in enumerate(facts):
    x = Inches(0.6) + i * Inches(4.1)
    c = rect(s, x, Inches(3.2), Inches(3.8), Inches(3.6), WHITE, MSO_SHAPE.ROUNDED_RECTANGLE, line=SKY)
    c.adjustments[0] = 0.08; c.line.width = Pt(2)
    circ = rect(s, x + Inches(1.4), Inches(3.45), Inches(1.0), Inches(1.0), OCEAN, MSO_SHAPE.OVAL)
    shape_text(circ, icon, size=30)
    text(s, x + Inches(0.2), Inches(4.6), Inches(3.4), Inches(0.6), head, size=22,
         bold=True, color=OCEAN, align=PP_ALIGN.CENTER)
    text(s, x + Inches(0.25), Inches(5.2), Inches(3.3), Inches(1.5), body, size=17,
         color=GREY, align=PP_ALIGN.CENTER)
notes(s, "Key idea: the water on Earth today is the same water that has been around for billions "
         "of years. The water in your glass may once have been drunk by a dinosaur!")

# ---------------------------------------------------------------- 5. Diagram
s = prs.slides.add_slide(BLANK)
header(s, "The Big Picture")
L, T = Inches(0.6), Inches(1.45)
DW, DH = Inches(12.1), Inches(5.8)
rect(s, L, T, DW, DH, RGBColor(0xD6, 0xEE, 0xF8))
# land (right) and mountain
rect(s, L + Inches(6.3), T + Inches(4.3), Inches(5.8), Inches(1.5), GREEN)
mtn = rect(s, L + Inches(8.4), T + Inches(2.3), Inches(3.7), Inches(2.1), BROWN, MSO_SHAPE.ISOSCELES_TRIANGLE)
cap = rect(s, L + Inches(9.72), T + Inches(2.3), Inches(1.06), Inches(0.6), WHITE, MSO_SHAPE.ISOSCELES_TRIANGLE)
# ground water layer
rect(s, L + Inches(6.3), T + Inches(5.25), Inches(5.8), Inches(0.55), RGBColor(0x6E, 0x55, 0x40))
# ocean (left)
rect(s, L, T + Inches(4.5), Inches(6.5), Inches(1.3), OCEAN)
# tree
rect(s, L + Inches(7.0), T + Inches(3.6), Inches(0.18), Inches(0.75), BROWN)
rect(s, L + Inches(6.65), T + Inches(2.85), Inches(0.9), Inches(0.95), RGBColor(0x2E, 0x7D, 0x4F), MSO_SHAPE.OVAL)
# sun & clouds
sun(s, L + Inches(0.3), T + Inches(0.25), Inches(1.3))
cloud(s, L + Inches(4.6), T + Inches(0.3), 1.2, RGBColor(0xC9, 0xD3, 0xDB))
cloud(s, L + Inches(7.6), T + Inches(0.25), 1.1, RGBColor(0xC9, 0xD3, 0xDB))
drops(s, L + Inches(8.0), T + Inches(1.6), n=5, rows=2)
# arrows
arrow(s, L + Inches(2.8), T + Inches(4.4), L + Inches(4.7), T + Inches(1.6), color=SUN, width=5)   # evap
arrow(s, L + Inches(6.85), T + Inches(0.95), L + Inches(7.55), T + Inches(0.95), color=WHITE, width=5)  # cond/move
arrow(s, L + Inches(7.1), T + Inches(2.75), L + Inches(6.0), T + Inches(1.5), color=GREEN, width=4)  # transp
arrow(s, L + Inches(9.2), T + Inches(3.6), L + Inches(6.1), T + Inches(4.7), color=NAVY, width=5)   # runoff
arrow(s, L + Inches(8.2), T + Inches(4.5), L + Inches(8.2), T + Inches(5.4), color=NAVY, width=3)   # infiltration


def label(x, y, w, txt, color):
    b = rect(s, x, y, w, Inches(0.45), color, MSO_SHAPE.ROUNDED_RECTANGLE)
    b.adjustments[0] = 0.4
    shape_text(b, txt, size=15, bold=True)


label(L + Inches(2.0), T + Inches(2.55), Inches(1.75), "Evaporation", SUN)
label(L + Inches(5.4), T + Inches(1.65), Inches(1.9), "Condensation", GREY)
label(L + Inches(10.0), T + Inches(1.55), Inches(1.75), "Precipitation", OCEAN)
label(L + Inches(5.25), T + Inches(2.35), Inches(1.7), "Transpiration", GREEN)
label(L + Inches(6.95), T + Inches(4.4), Inches(1.15), "Runoff", NAVY)
label(L + Inches(8.4), T + Inches(4.75), Inches(1.4), "Infiltration", RGBColor(0x6E, 0x55, 0x40))
label(L + Inches(0.4), T + Inches(5.0), Inches(2.6), "Collection (ocean)", NAVY)
text(s, L + Inches(9.3), T + Inches(5.3), Inches(2.7), Inches(0.45), "groundwater",
     size=13, color=WHITE, italic=True, align=PP_ALIGN.RIGHT)
notes(s, "Trace the path of one water drop with your finger: ocean → evaporates → forms a "
         "cloud → falls as rain on the mountain → runs off into a river or soaks into the "
         "ground → back to the ocean. Point out that there are many possible paths, not just one loop.")

# ---------------------------------------------------------------- 6-9. Stages


def art_evap(s, x, y):
    sun(s, x + Inches(0.4), y + Inches(0.35), Inches(1.3))
    rect(s, x + Inches(0.15), y + Inches(4.2), Inches(4.25), Inches(1.15), OCEAN)
    for i in range(4):
        sx = x + Inches(1.0) + i * Inches(0.8)
        squig = rect(s, sx, y + Inches(2.1), Inches(0.35), Inches(1.9), SKY, MSO_SHAPE.WAVE)
        squig.rotation = 90
    arrow(s, x + Inches(3.7), y + Inches(3.9), x + Inches(3.7), y + Inches(2.0), color=SUN, width=4)
    text(s, x + Inches(1.9), y + Inches(0.55), Inches(2.4), Inches(0.9), "water vapor rises",
         size=16, color=NAVY, bold=True, align=PP_ALIGN.CENTER)


def art_cond(s, x, y):
    cloud(s, x + Inches(0.6), y + Inches(0.6), 1.5, RGBColor(0xC9, 0xD3, 0xDB))
    # glass with droplets
    g = rect(s, x + Inches(1.6), y + Inches(2.9), Inches(1.4), Inches(2.1), WHITE, MSO_SHAPE.FLOWCHART_MANUAL_OPERATION, line=SKY)
    g.line.width = Pt(2.5)
    rect(s, x + Inches(1.75), y + Inches(3.6), Inches(1.1), Inches(1.25), SKY, MSO_SHAPE.FLOWCHART_MANUAL_OPERATION)
    for (dx, dy) in [(1.45, 3.2), (1.5, 4.0), (3.0, 3.4), (2.95, 4.3), (1.55, 4.6)]:
        d = rect(s, x + Inches(dx), y + Inches(dy), Inches(0.14), Inches(0.2), OCEAN, MSO_SHAPE.OVAL)
    text(s, x + Inches(0.2), y + Inches(5.0), Inches(4.15), Inches(0.45), "Same thing: a cold glass on a hot day",
         size=13, color=GREY, italic=True, align=PP_ALIGN.CENTER)


def art_precip(s, x, y):
    cloud(s, x + Inches(0.5), y + Inches(0.35), 1.6, GREY)
    drops(s, x + Inches(1.0), y + Inches(2.4), n=7, spacing=Inches(0.38), rows=3)
    kinds = [("Rain", OCEAN), ("Snow", SKY), ("Sleet", GREY), ("Hail", NAVY)]
    for i, (k, c) in enumerate(kinds):
        b = rect(s, x + Inches(0.3) + i * Inches(1.0), y + Inches(4.45), Inches(0.92), Inches(0.6), c,
                 MSO_SHAPE.ROUNDED_RECTANGLE)
        shape_text(b, k, size=13, bold=True)


def art_collect(s, x, y):
    rect(s, x + Inches(2.0), y + Inches(2.0), Inches(2.3), Inches(1.6), BROWN, MSO_SHAPE.ISOSCELES_TRIANGLE)
    rect(s, x + Inches(0.15), y + Inches(3.5), Inches(4.25), Inches(1.0), GREEN)
    rect(s, x + Inches(0.15), y + Inches(4.5), Inches(4.25), Inches(0.85), RGBColor(0x6E, 0x55, 0x40))
    lake = rect(s, x + Inches(0.3), y + Inches(3.3), Inches(1.7), Inches(0.5), OCEAN, MSO_SHAPE.OVAL)
    arrow(s, x + Inches(2.6), y + Inches(3.05), x + Inches(1.9), y + Inches(3.45), color=NAVY, width=4)
    arrow(s, x + Inches(3.3), y + Inches(3.7), x + Inches(3.3), y + Inches(4.75), color=NAVY, width=3)
    text(s, x + Inches(0.2), y + Inches(2.55), Inches(1.9), Inches(0.5), "runoff", size=15, bold=True, color=NAVY)
    text(s, x + Inches(3.4), y + Inches(3.9), Inches(1.0), Inches(0.5), "soaks in", size=13, bold=True, color=WHITE)
    text(s, x + Inches(0.3), y + Inches(4.8), Inches(3), Inches(0.45), "groundwater", size=13,
         color=WHITE, italic=True)
    text(s, x + Inches(0.3), y + Inches(0.4), Inches(4), Inches(1.4),
         ["Oceans", "Lakes & rivers", "Ice & snow", "Underground"], size=15, color=NAVY, bold=True)


step_slide(1, "Evaporation", SUN,
           "The sun heats water in oceans, lakes, and rivers. The liquid water turns into an "
           "invisible gas called water vapor and rises into the air.",
           ["Heat is the key — warmer water evaporates faster.",
            "About 86% of evaporation comes from the oceans.",
            "Salt stays behind, so water vapor is fresh water.",
            ("Transpiration:", "plants also release water vapor through tiny pores in their leaves.")],
           "Everyday example: wet laundry drying on a sunny, windy day.",
           art_evap,
           "Ask: why do puddles dry faster on hot days? Emphasize that water vapor is invisible — "
           "steam you see over a kettle is actually tiny liquid droplets (already condensing!). "
           "Transpiration is often grouped with evaporation as 'evapotranspiration'.")

step_slide(2, "Condensation", GREY,
           "As water vapor rises, the air gets cooler. The vapor cools and changes back into "
           "tiny liquid droplets that cling to dust — forming clouds.",
           ["Clouds are made of billions of tiny droplets or ice crystals.",
            "Cold air cannot hold as much water vapor as warm air.",
            "Fog is simply a cloud at ground level.",
            "Dew on morning grass is condensation, too."],
           "Gas → liquid. Condensation is the opposite of evaporation.",
           art_cond,
           "Demo idea: take a cold can from the fridge and let students watch droplets form on the "
           "outside. Ask: where did that water come from? (The air, not the can!)")

step_slide(3, "Precipitation", OCEAN,
           "Cloud droplets bump together and grow. When they become too heavy for the air "
           "to hold up, gravity pulls them down as precipitation.",
           ["Precipitation can be rain, snow, sleet, or hail.",
            "The form depends on the air temperature on the way down.",
            "A raindrop is about 1 million cloud droplets combined!",
            "This is how fresh water returns to the land."],
           "Gravity is the force that brings water back to Earth.",
           art_precip,
           "Ask students which kinds of precipitation they have experienced. Explain: snow forms "
           "when it is below freezing all the way down; sleet forms when snow melts then refreezes.")

step_slide(4, "Collection", GREEN,
           "Water that falls collects in oceans, lakes, rivers, glaciers, and underground. "
           "From there, the cycle starts again.",
           [("Runoff:", "water flows downhill over the land into streams and rivers."),
            ("Infiltration:", "water soaks into the soil and becomes groundwater."),
            ("Storage:", "water can be stored as ice in glaciers for thousands of years."),
            "Eventually, most water flows back to the ocean."],
           "Groundwater fills wells and springs — a key source of drinking water.",
           art_collect,
           "Discuss: what happens to rain in a city with lots of pavement? (More runoff, less "
           "infiltration — which can cause flooding.) Connect to local rivers or lakes students know.")

# ---------------------------------------------------------------- 10. Where is water
s = prs.slides.add_slide(BLANK)
header(s, "Where Is Earth's Water?")
text(s, Inches(0.6), Inches(1.5), Inches(12), Inches(0.7),
     "Almost all of Earth's water is salty. Very little is fresh water we can easily use.",
     size=22, color=NAVY)
bars = [
    ("Oceans (salt water)", 97.0, OCEAN),
    ("Ice caps & glaciers", 2.1, SKY),
    ("Groundwater", 0.6, BROWN),
    ("Lakes, rivers, air, living things", 0.3, GREEN),
]
maxw = Inches(8.4)
for i, (name, pct, c) in enumerate(bars):
    y = Inches(2.55) + i * Inches(1.05)
    text(s, Inches(0.6), y, Inches(3.4), Inches(0.75), name, size=18, color=NAVY, bold=True,
         anchor=MSO_ANCHOR.MIDDLE)
    w = max(int(maxw * pct / 100), Inches(0.12))
    rect(s, Inches(4.0), y + Inches(0.08), maxw, Inches(0.6), RGBColor(0xE3, 0xEC, 0xF1))
    rect(s, Inches(4.0), y + Inches(0.08), w, Inches(0.6), c)
    tx = Inches(4.0) + w + Inches(0.15) if pct < 50 else Inches(4.0) + w - Inches(1.3)
    text(s, tx, y, Inches(1.2), Inches(0.75), f"{pct:g}%", size=20, bold=True,
         color=WHITE if pct >= 50 else NAVY, anchor=MSO_ANCHOR.MIDDLE)
call = rect(s, Inches(0.6), Inches(6.45), Inches(12.1), Inches(0.75), SUN, MSO_SHAPE.ROUNDED_RECTANGLE)
call.adjustments[0] = 0.3
shape_text(call, "If all Earth's water fit in a 4-liter jug, the easily usable fresh water would be about one teaspoon!",
           size=17, bold=True)
notes(s, "Figures are approximate (USGS). Demo: fill a 4 L jug, then pour out a single teaspoon to "
         "represent lakes and rivers. This motivates why conserving fresh water matters.")

# ---------------------------------------------------------------- 11. Why it matters
s = prs.slides.add_slide(BLANK)
header(s, "Why Does the Water Cycle Matter?")
cards = [
    ("Fresh water", "It cleans and delivers the fresh water that people, animals, and plants need to survive.", OCEAN),
    ("Weather", "Clouds, rain, storms, and snow are all parts of the water cycle in action.", GREY),
    ("Shaping the land", "Moving water carves valleys, canyons, and rivers over long periods of time.", BROWN),
    ("Climate", "A warmer climate speeds up evaporation, which can bring heavier rain and longer droughts.", SUN),
]
for i, (h, b, c) in enumerate(cards):
    col, row = i % 2, i // 2
    x = Inches(0.6) + col * Inches(6.15)
    y = Inches(1.6) + row * Inches(2.85)
    rect(s, x, y, Inches(5.95), Inches(2.6), WHITE, MSO_SHAPE.ROUNDED_RECTANGLE, line=c).line.width = Pt(2)
    rect(s, x, y + Inches(0.3), Inches(0.18), Inches(2.0), c)
    text(s, x + Inches(0.45), y + Inches(0.25), Inches(5.3), Inches(0.6), h, size=24, bold=True, color=c)
    text(s, x + Inches(0.45), y + Inches(0.95), Inches(5.3), Inches(1.5), b, size=18, color=NAVY)
notes(s, "Ask students for examples from their own life for each card — a recent storm, a local "
         "river, a drought or water restriction they have heard about.")

# ---------------------------------------------------------------- 12. Activity
s = prs.slides.add_slide(BLANK)
header(s, "Activity: Water Cycle in a Bag", "Hands-on • 15 min", band=GREEN)
text(s, Inches(0.6), Inches(1.5), Inches(5.6), Inches(0.5), "You will need", size=24, bold=True, color=GREEN)
bullets(s, Inches(0.6), Inches(2.1), Inches(5.6), Inches(2.6), [
    "1 zip-top sandwich bag", "¼ cup of water", "Blue food coloring (optional)",
    "Permanent marker", "Tape and a sunny window"], size=19, gap=6)
text(s, Inches(6.6), Inches(1.5), Inches(6.2), Inches(0.5), "Steps", size=24, bold=True, color=GREEN)
steps = ["Draw a sun, cloud, and wave on the bag with marker.",
         "Add the water (and a drop of coloring). Seal it tightly.",
         "Tape the bag to a sunny window.",
         "Check it after 1 hour and again tomorrow.",
         "Record what you see in your science journal."]
for i, st in enumerate(steps):
    y = Inches(2.1) + i * Inches(0.78)
    b = rect(s, Inches(6.6), y, Inches(0.55), Inches(0.55), GREEN, MSO_SHAPE.OVAL)
    shape_text(b, str(i + 1), size=18, bold=True)
    text(s, Inches(7.35), y - Inches(0.05), Inches(5.4), Inches(0.7), st, size=18, color=NAVY,
         anchor=MSO_ANCHOR.MIDDLE)
look = rect(s, Inches(0.6), Inches(5.6), Inches(12.1), Inches(1.4), WHITE, MSO_SHAPE.ROUNDED_RECTANGLE, line=GREEN)
look.line.width = Pt(2)
text(s, Inches(0.9), Inches(5.7), Inches(11.6), Inches(1.25),
     ["Look for:",
      "Droplets on the top of the bag (condensation)  •  Drops running down the sides (precipitation)  "
      "•  Water pooling at the bottom (collection)"],
     size=18, color=NAVY)
notes(s, "Pre-make one bag a day early so students can see results immediately. Remind students to "
         "seal bags tightly and not to open them. Have them predict what will happen before taping up.")

# ---------------------------------------------------------------- 13. Vocab
s = prs.slides.add_slide(BLANK)
header(s, "Key Vocabulary")
vocab = [
    ("Evaporation", "Liquid water changing into water vapor (gas).", SUN),
    ("Transpiration", "Water vapor released by plants through their leaves.", GREEN),
    ("Condensation", "Water vapor cooling and changing into liquid droplets.", GREY),
    ("Precipitation", "Water falling from clouds as rain, snow, sleet, or hail.", OCEAN),
    ("Runoff", "Water flowing over the land into rivers, lakes, and oceans.", NAVY),
    ("Infiltration", "Water soaking into the ground to become groundwater.", BROWN),
]
for i, (term, d, c) in enumerate(vocab):
    col, row = i % 2, i // 2
    x = Inches(0.6) + col * Inches(6.15)
    y = Inches(1.6) + row * Inches(1.85)
    t = rect(s, x, y, Inches(2.2), Inches(1.6), c, MSO_SHAPE.ROUNDED_RECTANGLE)
    t.adjustments[0] = 0.12
    shape_text(t, term, size=17, bold=True)
    dbox = rect(s, x + Inches(2.3), y, Inches(3.65), Inches(1.6), WHITE, MSO_SHAPE.ROUNDED_RECTANGLE, line=c)
    dbox.adjustments[0] = 0.12
    shape_text(dbox, d, size=16, color=NAVY, align=PP_ALIGN.LEFT)
notes(s, "Students can copy these into their journals or make flashcards. Quick game: read a "
         "definition and have students call out the term.")

# ---------------------------------------------------------------- 14. Quiz
s = prs.slides.add_slide(BLANK)
header(s, "Check Your Understanding", "Quick quiz", band=NAVY)
qs = [
    "1.  What is the main source of energy that drives the water cycle?",
    "2.  Clouds form during which stage of the water cycle?",
    "3.  Name two forms of precipitation.",
    "4.  What is the difference between runoff and infiltration?",
    "5.  Why is the water you drink today possibly millions of years old?",
]
text(s, Inches(0.8), Inches(1.65), Inches(11.8), Inches(5.2), qs, size=24, color=NAVY)
for p in s.shapes[-1].text_frame.paragraphs:
    p.space_after = Pt(22)
notes(s, "ANSWER KEY:\n"
         "1. The sun (gravity also plays a key role).\n"
         "2. Condensation.\n"
         "3. Any two of: rain, snow, sleet, hail.\n"
         "4. Runoff flows over the surface into streams and rivers; infiltration soaks into the ground.\n"
         "5. Earth's water is recycled over and over through the cycle — it isn't created new.")

# ---------------------------------------------------------------- 15. Exit ticket
s = prs.slides.add_slide(BLANK)
rect(s, 0, 0, W, H, NAVY)
text(s, Inches(0.8), Inches(0.6), Inches(11.7), Inches(1.0), "Exit Ticket", size=48, bold=True, color=WHITE)
text(s, Inches(0.8), Inches(1.6), Inches(11.7), Inches(0.7),
     "Before you leave, answer on a sticky note:", size=22, color=SKY)
tasks = [
    ("Draw", "a simple water cycle with at least 4 labeled stages."),
    ("Explain", "where the playground puddle from our warm-up went."),
    ("Wonder", "— write one question you still have about water."),
]
for i, (v, r) in enumerate(tasks):
    y = Inches(2.7) + i * Inches(1.3)
    b = rect(s, Inches(0.8), y, Inches(11.7), Inches(1.1), OCEAN, MSO_SHAPE.ROUNDED_RECTANGLE)
    b.adjustments[0] = 0.2
    tf = b.text_frame; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = Inches(0.4)
    p = tf.paragraphs[0]
    r1 = p.add_run(); r1.text = v + " "; r1.font.bold = True; r1.font.size = Pt(26)
    r1.font.color.rgb = SUN; r1.font.name = FONT
    r2 = p.add_run(); r2.text = r; r2.font.size = Pt(24); r2.font.color.rgb = WHITE; r2.font.name = FONT
text(s, Inches(0.8), Inches(6.7), Inches(11.7), Inches(0.5),
     "Every drop you drink has traveled the world. \U0001F4A7", size=18, italic=True, color=SKY)
notes(s, "Revisit the warm-up list from the start of class: which ideas were right? (Evaporation "
         "and infiltration both explain the disappearing puddle.) Use exit tickets to plan review for next lesson.")

prs.save(OUT)
print("saved", OUT, len(prs.slides), "slides")
