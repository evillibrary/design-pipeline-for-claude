# Design system: water cycle deck

## Fixed

**Format**
- Slide 13.33 × 7.5 inches (16:9, PowerPoint's widescreen). Rendered at 1920 × 1080 for checks.
- A real .pptx built by `deck/build.py` (python-pptx): a theme (colours and two fonts), one slide
  master, six named layouts. Slides are built on those layouts, so a teacher's new slide matches.
- Layouts: **Title**, **Title and text**, **Question**, **Diagram and text**, **Diagram**, **Blank**.
  No date, footer or slide-number boxes.
- Side margin 0.75 in. Titles sit at the top in the same place on every content layout.

**The room** (for the measures): image 2 m wide, back row 8 m away. Text of size *p* pt reads
like *p* × 0.295 pt print held at 40 cm.

**Text**
- Smallest text 28 pt (like 8-pt print from the back row). Main text 36 pt. Titles 54 to 66 pt.
- 30 words or fewer per slide. What the teacher says goes in the speaker notes.
- Sentence case. No capitalised labels above titles. British spelling (vapour, colour).
- Contrast 4.5:1 or more for all text, measured on the render.

**Fonts**
- Two at most, from `fonts/` (all SIL Open Font Licence, all on Google Fonts, so Google Slides
  shows them without the files). Only the Regular and Bold of a family are used, so PowerPoint
  can find and embed them by name.
- The theme names each font with its PANOSE classification, so a computer without it falls back
  to a similar kind (sans for sans, serif for serif).

**The diagram**
- One water cycle scene (sea, land, groundwater, rock, sun, two clouds, rain), drawn as ordinary
  shapes on a 1000 × 560 grid and scaled into the slide. Arrows for the four stages; number discs
  0.62 in across with the number at 28 pt. (The rounds used this one. The final uses the landscape
  below, under From the pick.)
- Versions: **labels** (numbers and words: the whole cycle), **numbers** (a stage slide: the
  current stage bold and coloured, the rest quiet grey), **blank** (numbers only, for labelling),
  **plain** (no numbers: the title slide).

**Colour**
- 12 colours or fewer in a deck. No gradients, shadows or glows. No emoji or clip art.

## From the pick

Stephen's round 2 pick, **Side panel** (6 December 2026). He tuned it on the tweaks page, saw his
values in a first final, rated it 5 out of 10 and dropped them (7 December 2026). What follows is
the final after the craft pass ([`craft-pass.md`](craft-pass.md)): Claude's tuning after his
review.

- **Palette** (12 colours, no gradients): panel sea-green #0D5C5C (also the arrows, rain and the
  theme's accent); paper #FBF8F1; ink #22313A and a quieter #3E4C55; white for words on the
  panel, and a pale #EAF1EF for quieter things on it (the tracker's rings, the skyline); one
  highlight, terracotta #B5532E, for the stage being taught and the fresh-water bucket; the
  drawing's sea #8FBFC4, sky #EAF1EF, land #D9CFAE, rock #B9AC85, sun #E9B44C, and #D6D2C6 for the
  rain cloud and the quiet number discs. Shades in the drawing (deep rock, the sea's cut face,
  cloud undersides, light on the sea) are these colours made see-through, not new colours.
- **Fonts**: IBM Plex Serif Bold for titles and big numbers, Lato Regular and Bold for everything
  else. Both embedded in the final file. List numbers come out in Lato in both programs (they
  ignore the font set for automatic numbers), teal and a size bigger.
- **Sizes**: titles 42 pt in the panel (below the fixed 54 to 66, so long words like
  "Precipitation" fit without breaking; still well above the 36 pt words), 54 pt on the question
  slide; words 36 pt; labels and the smallest text 29 pt; line spacing 110%.
- **The drawing**: one landscape, a block of country cut open at the front (`deck/scene.py`, a
  1000 × 980 grid). On top: the sea, a curved coast, a plain with conifers, two snow-capped peaks
  with shaded sides, and a stream from the snow through a lake and a river into the sea. In the
  cut: soil, groundwater flowing back under the land to the sea floor, and rock. All the water is
  joined and no outline crosses it; the only lines are the skyline, the land's front edge and the
  clouds. Every part is a named shape drawn with real curves (custom geometry), 1.25 pt outlines.
  Arrows 5 pt, each starting and ending on something: off the sea into the first cloud, across to
  the rain cloud, down through the rain onto the mountain, down the river and under the land. On a
  stage slide the current stage's disc and arrow turn terracotta (the arrow a third thicker); the
  rest go quiet. Number discs 0.62 in across.
- **Furniture**: a full-height panel down the left holds the title and words, inset 0.55 in.
  - **Stage and diagram slides**: the panel is 5.7 in wide; the words start 1.95 in from the top;
    the drawing runs edge to edge to the right of it, top to bottom, with no frame. A tracker of
    four discs at the foot of the panel shows the stage being taught in terracotta.
  - **Text slides** (goals, lists, steps, the quiz, answers, exit ticket): the panel narrows to
    4.3 in and holds only the title, with the drawing's skyline as a quiet motif at its foot. The
    words sit in a wide column to the right, starting level with the title; numbered lists have
    teal numbers and more air between items.
  - **Question slide**: full teal, with the skyline across its foot.
  - **Where Earth's water is**: 100 drawn buckets, and a key with 97, 2 and 1 as big serif
    numbers.
  - **Label worksheet** (no panel, to print): the whole landscape, framed, on the left with its
    four numbered discs and no names; four numbered write-on lines and a word bank in a rounded box
    beside it. Works in black and white.
  - No rules or bands.
