"""The directions. Each is a whole template: theme colours and fonts, layout sizes, and how the
water cycle diagram is drawn. Sizes in points; colours as hex.

Every look keeps the brief's rules: text 28 pt or more, a small fixed palette, two fonts at most,
fonts with open licences that are also on Google Fonts.
"""

LOOKS = {}


def look(**k):
    LOOKS[k["id"]] = k
    return k


# Shared stage colours are optional: a look without them draws every stage in its accent.

look(
    id="poster", round=1, name="Classroom poster",
    blurb="White, black and one strong blue, like a good science poster. The hyper-legible font made "
          "for low vision, very big. Flat shapes, thick black arrows, numbers in yellow discs.",
    head="Atkinson Hyperlegible", head_bold=True, body="Atkinson Hyperlegible",
    bg="FFFFFF", ink="111111", soft="4A4A4A", accent="1D4ED8", accent2="FFB000", on_accent="FFFFFF",
    badge_fill="FFB000", badge_ink="111111", muted="C9C9C9", muted_ink="4A4A4A",
    title_pt=60, body_pt=36, question_pt=60, label_pt=28, title_case="sentence",
    sky=None, sea="1D4ED8", land="E4E4E4", land_line="111111", ground="BDBDBD", groundwater="7D9BEA",
    sun="FFB000", cloud="FFFFFF", cloud_line="111111", rain="1D4ED8", arrow="111111",
    arrow_pt=6, line_pt=3, highlight="111111", badge_hi="FFB000", badge_hi_ink="111111",
    decor="poster",
)

look(
    id="notebook", round=1, name="Field notebook",
    blurb="A scientist's notebook: warm paper, blue-black ink, a red pencil for what matters now. "
          "Slab serif type, a drawn diagram with hatched ground, a ruled line under each title.",
    head="Zilla Slab", head_bold=True, body="Zilla Slab",
    bg="F3EEE2", ink="1F2A36", soft="4B5563", accent="1F5FA8", accent2="B83227", on_accent="FFFFFF",
    badge_fill="F3EEE2", badge_ink="B83227", badge_line="B83227", muted="C9C2B2", muted_ink="5A5446",
    title_pt=60, body_pt=36, question_pt=56, label_pt=28, title_case="sentence",
    sky=None, sea="BFD5EA", land="E6DCC4", land_line="1F2A36", ground="1F2A36", ground_pattern=True,
    groundwater="9DBBDB", sun="F3EEE2", sun_line="B83227", cloud="F3EEE2", cloud_line="1F2A36",
    rain="1F5FA8", arrow="1F5FA8", arrow_pt=4.5, line_pt=2.25, highlight="B83227",
    decor="notebook",
)

look(
    id="print", round=1, name="Two-ink print",
    blurb="Printed in two inks on cream, like a risograph poster: deep blue and hot orange, shapes "
          "overlapping. Chunky black-weight titles, a plain sans for reading. The loudest of the five.",
    head="Archivo Black", head_bold=False, body="Barlow",
    bg="F6F0E1", ink="1C2B7A", soft="1C2B7A", accent="2448C4", accent2="FF5B2E", on_accent="F6F0E1",
    badge_fill="FF5B2E", badge_ink="1C2B7A", muted="D9D3E6", muted_ink="3E4785",
    title_pt=56, body_pt=36, question_pt=54, label_pt=28, title_case="sentence",
    sky=None, sea="2448C4", land="FF5B2E", land_alpha=0.85, land_line=None, ground="FF5B2E",
    groundwater="2448C4", groundwater_alpha=0.55, sun="FF5B2E", cloud="F6F0E1", cloud_line="2448C4",
    rain="2448C4", arrow="1C2B7A", arrow_pt=6, line_pt=4, highlight="FF5B2E", badge_hi="FF5B2E", badge_hi_ink="1C2B7A",
    decor="print",
)

look(
    id="atlas", round=1, name="Atlas plate",
    blurb="A page from a school atlas: warm white, sea-green and terracotta, fine outlines. The "
          "diagram carries only numbers; a key beside it names them, so labels never clash.",
    head="IBM Plex Serif", head_bold=True, body="Lato",
    bg="FBF8F1", ink="22313A", soft="3E4C55", accent="0F6B6B", accent2="B5532E", on_accent="FFFFFF",
    badge_fill="22313A", badge_ink="FBF8F1", muted="D6D2C6", muted_ink="55534D",
    title_pt=54, body_pt=36, question_pt=54, label_pt=28, title_case="sentence",
    sky="EAF1EF", sea="8FBFC4", land="D9CFAE", land_line="22313A", ground="B9AC85",
    groundwater="7FAFB6", sun="E9B44C", cloud="FFFFFF", cloud_line="22313A", rain="0F6B6B",
    arrow="0F6B6B", arrow_pt=4, line_pt=1.25, highlight="B5532E",
    labels="key", decor="atlas",
)

look(
    id="signage", round=1, name="Colour-coded stages",
    blurb="Like signs at a station: each stage has its own colour, used on its arrow, its number and "
          "its slide, so pupils can follow one colour round the cycle. Tall condensed headings.",
    head="Barlow Condensed", head_bold=True, body="Barlow",
    bg="FFFFFF", ink="14181F", soft="3D4652", accent="14181F", accent2="14181F", on_accent="FFFFFF",
    badge_fill=None, badge_ink="FFFFFF", muted="D5D8DD", muted_ink="4F5660",
    title_pt=66, body_pt=36, question_pt=60, label_pt=28, title_case="sentence",
    stage_colours=["C2410C", "52606D", "1C64C8", "237A3B"],
    sky=None, sea="9CC3EC", land="E3E6E1", land_line=None, ground="C9CEC6", groundwater="9CC3EC",
    sun="F2A93B", cloud="FFFFFF", cloud_line="52606D", rain="1C64C8", arrow="14181F",
    arrow_pt=7, line_pt=2.5, highlight=None,
    decor="signage",
)


# ---------------------------------------------------------------- round 2
# Stephen took the atlas plate and the colour-coded stages further. Round 2's takes differ in layout
# as well as look. `layout`: page (title on top, as round 1), bands (a full-width sign band holds the
# title), panel (a coloured panel down the left holds the title and words; the drawing sits in the
# same place on every slide that has it, like a locator map).

ATLAS = {k: v for k, v in LOOKS["atlas"].items() if k not in ("id", "round", "name", "blurb")}
SIGNAGE = {k: v for k, v in LOOKS["signage"].items() if k not in ("id", "round", "name", "blurb")}

look(**(ATLAS | dict(
    id="key", round=2, base="atlas, signage", name="Colour key",
    blurb="The two picks together: the atlas page, numbers on the drawing and a key beside it, and "
          "each stage in its own colour on its arrow, its number and its key row.",
    stage_colours=["B5532E", "5B6770", "1F6F9A", "3D7A3A"], badge_ink="FFFFFF",
    key_style="discs", layout="page",
    groundwater="8FBFC4", muted_ink="3E4C55", rain="1F6F9A",
    water=("8FBFC4", "FFFFFF", "3D7A3A"),
)))

look(**(SIGNAGE | dict(
    id="board", round=2, base="signage", name="Station board",
    blurb="Signage pushed further: every title sits in a full-width sign band, coloured by stage on "
          "the stage slides. Busy slides become tiles. Labels on the drawing, bold blocks of colour.",
    title_pt=58, layout="bands", decor="bands", sun_rays=True, on_dark_soft="D5D8DD", muted_ink="3D4652",
    water=("1C64C8", "FFFFFF", "237A3B"),
)))

look(**(ATLAS | dict(
    id="panel", round=2, base="atlas", name="Side panel",
    blurb="The atlas pushed further: a sea-green panel down the left holds the title and the words; "
          "the drawing stays in the same place on every slide that has it, like a locator map. "
          "One highlight colour for the stage being taught.",
    title_pt=42, question_pt=54, layout="panel", decor="panel", key_style="discs",
    panel="0F6B6B", on_panel="FFFFFF", on_panel_soft="FFFFFF", groundwater="8FBFC4", muted_ink="3E4C55",
    water=("8FBFC4", "FFFFFF", "B5532E"),
)))


# ---------------------------------------------------------------- the final
# Stephen's round 2 pick: Side panel. The final starts from it, with Claude's tuning after
# Stephen's review baked in below (in Copy values format in tweaks/values.css).

PANEL = {k: v for k, v in LOOKS["panel"].items() if k not in ("id", "round", "name", "blurb")}


# ---------------------------------------------------------------- the craft pass
# Stephen rated the first final 5/10 (7 December 2026) and dropped his own tweak values: the deck
# starts again from Claude's original tweak settings for the Side panel (commit 7f0e988), adjusted by
# the craft pass. The drawing is now one landscape (deck/scene.py) that fills the right of the slide.

look(**(PANEL | dict(
    id="final", round="final", base="panel", name="Final: side panel",
    blurb="Claude's tuning after Stephen's review: the landscape drawing, a stage tracker, a motif in "
          "the panel, a narrower panel on text slides, the whole lesson in 20 slides.",
    # Claude's original tweaks: a darker panel so white text holds on a faded projector, the stage
    # text closer under its title, thicker arrows. One teal throughout.
    panel="0D5C5C", accent="0D5C5C", arrow="0D5C5C", rain="0D5C5C", body_top=1.95, arrow_pt=5,
    title_pt=42, body_line=110,
    # Craft pass: labels stay at 29 pt (the smallest text never drops); finer outlines suit a drawing
    # with more in it; the drawing fills the right of the slide edge to edge (no margin).
    label_pt=29, line_pt=1.25, drawing_margin=0,
    scene="landscape", cloud2="D6D2C6", on_panel_soft="EAF1EF",
    # Text slides get a narrower panel, so the words have a wide column and the panel isn't a big
    # empty block beside a short list.
    text_panel_w=4.3,
)))
