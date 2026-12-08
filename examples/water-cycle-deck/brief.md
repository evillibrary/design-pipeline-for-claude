# Brief: a water cycle lesson deck

A lesson deck on the water cycle, on its own template, as a real PowerPoint file. Workflow:
decks. Size: standard (two rounds, tweaks, final).

The lesson is a stand-in for any teacher's topic: the template (master, layouts, fonts, colours,
the way the diagram is drawn) is the thing being designed, and the water cycle is the content it
is tested with. "Now" is the before: the deck a fresh Claude made from the one-line request
(`before-slop/`, a 15-slide .pptx).

## Understand

- **Who uses it, on what, where:** a teacher of 10 to 13-year-olds (geography or natural
  science), in a classroom of 30 to 40 pupils. The deck goes on a data projector or a big screen,
  usually with the lights on and some daylight, often on an older projector whose colours have
  faded. The image is about 2 m wide; the back row is about 8 m away. The teacher talks; the
  slides carry the picture and the key words. They open it in PowerPoint on the school laptop,
  or in Google Slides, or LibreOffice (common in schools that don't pay for Office). They change
  a few things before the lesson, add a slide or two, and sometimes print a slide as a worksheet,
  in black and white.
- **Jobs, most important first:**
  1. Teach the cycle a stage at a time, so pupils see where each stage happens.
  2. Let the whole class read the key words and short definitions, back row included.
  3. Run the activities: a question to talk about, a diagram to label, a quick check with the
     answers given out loud or on the next slide.
  4. Adapt it: change words, add or drop slides, reuse the look for the next topic, in whatever
     program the school has.
  5. Print a slide as a worksheet.
- **Walkthrough of "Now"** (`before-slop/slides/`, measured by `before-slop/measures.json`):
  1. *Stage at a time:* slide 5 shows the whole cycle, then slides 6 to 9 take a stage each, but
     each stage gets its own small separate picture, so pupils never see the stage inside the
     whole cycle while it's taught. On slide 5 the labels are 13 pt tags laid over the arrows,
     and the evaporation arrow ends in empty sky.
  2. *Reading from the back:* the main text is 19 pt; from the back row that reads like
     5.6-point print held in your hand. 91% of the deck's words read smaller than 8-point print
     from there. The smallest, the diagram's labels, is 13 pt (like 3.8-point print). Small
     labels in the coloured title bars ("Today we will…", "5 minutes", "The Water Cycle") are
     light blue on blue or orange: 1.1:1, invisible.
  3. *Activities:* the warm-up question works. The "Water cycle in a bag" slide has 103 words,
     and its step 5 is hidden behind the "Look for" box. Quiz answers are in the speaker notes
     (fine), but there's nothing to print as a worksheet.
  4. *Adapting:* it is a .pptx, but all 15 slides are on the **Blank** layout, built from 125
     loose text boxes and no placeholders. The slide master still holds Office's 11 default
     layouts in plain white and Calibri, so a slide a teacher adds looks nothing like the deck,
     and changing the theme's colours or fonts changes nothing.
  5. *Printing:* nothing made for it; every slide is a dark title bar on a pale tint.
  Also: a cloud covers the end of the title slide's subtitle. Symbols stand in for icons (♻ ☀ 💧
  ⬇). The font is Segoe UI, which only Windows has and which isn't open-licence: on a Mac, a
  Chromebook or in Google Slides it changes, and the boxes were sized for it. American spelling
  (vapor, labeled, liter) for a South African or British class. Claude never saw the slides: its
  render was refused, and its reply says so.
- **Friction list:**

  | # | Where | What goes wrong | Scope needed |
  |---|---|---|---|
  | 1 | Every slide | Text too small for the back row: main text reads like 5.6-point print | Template |
  | 2 | Most slides | Too many words (up to 103, average 60): the teacher's talk is on the slide | Content |
  | 3 | Stages 1 to 4 | Each stage has its own small picture; the whole cycle is never shown with the stage in it | Content and drawing |
  | 4 | Slides 1, 12 | Things on top of each other: a cloud over the subtitle, step 5 behind a box | Template |
  | 5 | The file | Template unused: every slide Blank with loose text boxes; new slides come out plain Office | Template |
  | 6 | Activities | Nothing to print as a worksheet | Content |
  | 7 | Title bars | Small labels at 1.1:1 contrast: invisible | Template |
  | 8 | Fonts | Segoe UI: Windows only, not open-licence; changes on a Mac, Chromebook or Google Slides | Template |
  | 9 | Colour | Pale tints and weak pairs that fade on a washed-out projector; symbols for icons | Template |

- **Measures** (worked out by `tools/deck/measures.py` from the rendered slides; the room is a
  2 m image and a back row 8 m away):

  | Measure | Now | Target |
  |---|---|---|
  | Smallest text (and how it reads from the back row) | 13 pt (like 3.8-pt print) | 28 pt or more (like 8-pt print) |
  | Main text | 19 pt (like 5.6-pt print) | 36 pt (like 10.6-pt print) |
  | Words that read smaller than 8-pt print from the back | 91% | none |
  | Weakest text contrast | 1.1:1 | 4.5:1 or more |
  | Weakest contrast on a washed-out projector (5:1 is the best possible) | 1.1:1 | 2.5:1 or more |
  | Words per slide | most 103, average 60 | most 30, average 20 or fewer |
  | Colours | 18, plus symbols for icons | 12 or fewer, no emoji or symbols |
  | Fonts | Segoe UI (Windows only) | two at most, open licence, on Google Fonts, embedded |
  | Built on the template | no: 15 Blank slides, 125 loose text boxes | yes: every slide on a named layout |
  | Things overlapping or spilling out | 2 overlaps (by eye), 0 spilling out | none, in PowerPoint and LibreOffice |

  The first run's web-page deck (`before-slop/run1-no-pptx-tool/`) measured much the same: main
  text 21 pt, 90% too small, up to 72 words, 26 colours and 21 emoji, and it couldn't be edited
  in PowerPoint at all.

## Scope

- **Template and content.** The look (master, layouts, theme fonts and colours), the diagram
  (drawn as editable shapes), and the lesson's words, cut to fit the rules. The facts of the
  lesson stay the same as the before's: four stages, the puddle question, a quick check, plus
  a labelling task.
- Friction items this scope can't fix: none.
- **Fixed by the scope, the same in every direction** (from the walkthrough, not a matter of
  taste): the diagram comes first and comes back on every stage slide with that stage picked
  out; one stage per slide; teacher talk in the speaker notes; the quiz answers on the slide
  after the questions, so each prints cleanly; British spelling.

## References

- Sourcing choice: new references, Claude finding (the library was empty).
- See [references.md](references.md).

## Aesthetic

Round 1: five directions from different worlds a classroom knows (a poster, a notebook, a
printed handout, an atlas, signage). Stephen took two further: the atlas plate (a quiet, framed
page with a key) and the colour-coded stages (a colour per stage). Round 2 combines and pushes
them. Stephen picked the **Side panel** at round 2 (6 December 2026): the atlas page pushed
further, a sea-green panel holding the title and words, the drawing always in the same place, one
terracotta highlight. The look is written up in [design-system.md](design-system.md), "From the
pick".

## Guardrails

- Always: text 28 pt or more; 30 words or fewer on a slide; contrast 4.5:1 or more for text; two
  fonts at most, open licence, on Google Fonts; a real slide master with named layouts; the
  diagram as editable shapes; every slide checked in PowerPoint and in LibreOffice; works printed
  in black and white (the worksheet slide).
- Never: emoji or clip art; gradients, shadows, glows; capitalised labels above titles;
  pictures of text; stock photos or anything without a clear licence; copying another
  publisher's template.

## Output

| # | Direction | Reference | What makes it distinct | Friction items it takes on |
|---|---|---|---|---|
| 1 | Classroom poster | Swiss posters; Atkinson Hyperlegible | White, black, one blue; the hyper-legible font, very big; yellow number discs | 1 to 9 |
| 2 | Field notebook | Nature journals | Paper, blue-black ink, red pencil for "now"; slab serif; hatched ground; ruled titles | 1 to 9 |
| 3 | Two-ink print | Risograph prints | Cream, deep blue and hot orange overlapping; black-weight titles | 1 to 9 |
| 4 | Atlas plate | School atlas plates | Framed page, sea-green and terracotta; numbers on the drawing, names in a key | 1 to 9 |
| 5 | Colour-coded stages | Station signage | A colour per stage on its arrow, number and slide; tall condensed headings | 1 to 9 |

The same six slides in every version (title, question, the whole cycle, one stage, label the
diagram, quick check); only the look differs. These six use every layout the full deck needs.

### Round 2

Picked from round 1: the atlas plate and the colour-coded stages. The takes now differ in layout
as well as look.

| # | Take | Builds on | What makes it distinct | Layout |
|---|---|---|---|---|
| 1 | Colour key | Atlas plate and colour-coded stages | Atlas page; numbers on the drawing and a key beside it; a colour per stage on arrow, number and key | Title on top |
| 2 | Station board | Colour-coded stages | Full-width sign band for every title, in the stage's colour on stage slides; tiles for busy slides; labels on the drawing | Bands |
| 3 | Side panel | Atlas plate | Sea-green panel holds title and words; the drawing in the same place on every slide that has it; one highlight colour | Panel |

Nine slides each: title, question, the whole cycle, a stage (condensation), where Earth's water
is, the bag activity, three more words, the label worksheet, a five-question quiz. The final deck
covers the same lesson as the before (warm-up, objectives, the four stages, where Earth's water
is, the activity, vocabulary, the quiz, the exit ticket), reworded and restructured to the rules,
with nothing dropped.

### Final

Picked from round 2: Side panel, with "what to look for" kept on screen for the bag activity.
Stephen tuned it by eye on the tweaks page; his values are baked into a `final` look: 20 slides, the
whole lesson. Exported to `export/final/` with the fonts embedded. The final check against Now is
in the [README](README.md).
