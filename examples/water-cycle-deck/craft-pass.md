# Craft pass: why the final read as amateurish, and what changed

Stephen's verdict on the first final (6 December 2026), word for word: "Our diagram as the solution
needs work. Make it more/better detailed - join the water parts together smoothly. In general I
find this at maybe a 5/10 compared to the 9/10 for the Bassline. I guess just not seeing a huge
jump between the two. Second is better but still feels a little amateurish. Give it another
whirl!"

He's right. The first final fixed every *measurable* problem (text size, words, contrast, the
template) but did very little a person notices in the first two seconds. The Bassline's after
looks made by a designer; the deck's after looks like a tidy template with the boxes filled in.
This file is the honest critique, written before anything was changed, then what was done about
it.

Kept throughout: the **Side panel** look, the same 20-slide lesson, and every measure at least as
good as before. (Stephen's tweak values were dropped along the way; see "The base values" below.)

## The critique

### The diagram (slides 1, 5 to 9, 17): the weakest thing in the deck

It's the subject of the lesson and it's on seven slides, and it's clip-art.

- **Blocks, not a landscape.** The sea is a rectangle. The land is a trapezoid butted against it
  with a hard, slightly slanted seam. The groundwater is a straight tilted strip that stops at the
  seam: it never reaches the sea, which is the one thing groundwater does in a water cycle. The
  rock is a thin sliver under it. Every block has the same thick outline, which makes the joins
  louder, not quieter.
- **No river.** The collection arrow slides down a bare slope and into the sea. A pupil can't see
  where the rain goes, because nothing on the land carries water.
- **Arrows that don't connect.** Evaporation starts on the sea and stops in empty sky short of the
  cloud. A small down-arrow on the right floats in the land and means nothing on its own.
- **No form.** Two identical icon clouds with a sliced-off base, a flat dot for a sun, seven
  slashes of rain, a zigzag mountain. Nothing has weight or depth, so nothing invites a closer look.
- **Small, and floating.** The drawing fills 7 × 4 inches of the right side and leaves 1.75 inches
  of empty cream above and below it. Its pale sky is a rectangle sitting on the cream: a picture
  pasted onto a page, not a plate that belongs to it.
- **It's barely better than the before's.** The before's "big picture" slide has a tree, a
  snow-capped mountain, runoff and infiltration. Ours is tidier, but it shows less. That is most of
  why the jump feels small: the before's weakest part is still our weakest part.

### The other slides

- **Big empty panels.** On ten of the twenty slides the teal panel holds a title of two to four
  words and nothing else: about 25 square inches of flat colour. The words on the right sit at the
  top, at one size, and the lower half is empty. It reads as a placeholder filled in, not a page
  composed.
- **Flat type.** Titles are 43 pt and everything else is 36 pt: a step of 1.2, too small to feel
  like a hierarchy. There's no middle voice (a lead line that sets up the slide). Titles start at
  0.7 inches and lists at 0.85, so the two columns don't share a top line.
- **Default numbering.** Goals, steps, the quiz, the answers and the exit ticket all use
  PowerPoint's own "1." numbering in the body font and colour. Six slides look identical, so a
  quiz looks no different from a list of goals.
- **Number discs with no system.** Stage discs are ink-black in the diagram and the lists, plain
  sans numerals, flat circles. They don't feel like they belong to the drawing.
- **100 buckets (slide 11).** A generic grid of 100 squares: nothing says "bucket". The point of
  the slide (only one bucket in a hundred is fresh water) is a single small square in the corner,
  and its legend is in the panel, a hand's width away. The last legend line wraps to leave "and
  rivers" on its own.
- **The question (slide 3).** A full teal slide with a sentence on it. Fine, but nothing on it is
  about a puddle.
- **Label the diagram (slide 17).** The drawing is squeezed into the left, the write-on lines are
  typed underscores, and the word bank is a line of small grey words with dots between them.
- **The title (slide 1).** A small picture with a lot of cream round it. Nothing says "this lesson
  was made with care".
- **No shared lines.** The panel's text, the right column and the drawing each start at their own
  distance from the top, so nothing lines up across the slide.

### What the fix has to do

1. Make the diagram the hero: one continuous landscape, drawn with curves, big enough to fill its
   side of the slide, and detailed enough to be worth looking at, while the four numbered stages
   still read from the back row.
2. Give the deck a system: one top line that titles, lead lines and lists share; a real step from
   title to lead line to body; one style of number disc; and a small motif from the drawing that
   comes back on every panel.
3. Give each kind of slide its own shape (a quiz shouldn't look like a list of goals), without
   adding decoration for its own sake.

## What changed

**The base values.** After seeing the first final, Stephen dropped his own tweak values (7 December
2026): the craft pass starts from Claude's original tweak settings for the Side panel (the darker
panel, #0D5C5C, so white text holds on a faded projector; 1.25 pt outlines; 5 pt arrows; 42 pt
titles; the stage text 1.95 inches from the top; 110% line spacing), adjusted where the craft needs
it. Labels stay at 29 pt, so the smallest text doesn't drop. Stephen's values are kept in git
history only.

### Checkpoint (7 December 2026): the diagram and four key slides

Images: `rounds/craft/old-vs-new.png` (old and new side by side), `rounds/craft/diagram.png` (the
diagram alone), `rounds/craft/checkpoint/` (PowerPoint) and `rounds/craft/checkpoint-libre/`
(LibreOffice). The file: `rounds/craft/checkpoint.pptx`.

- **The diagram is one landscape** (`deck/scene.py`): a block of country cut open at the front. On
  top, the sea, a curved coast, a plain with conifers, two snow-capped peaks with shaded sides, and
  a stream running from the snow through a lake and a river into the sea. In the cut, soil, the
  groundwater flowing back under the land and out into the sea floor, and rock. All the water is
  joined: the river runs into the sea with no line across it, the sea's top and its cut face are
  one shape, and the groundwater meets the sea under the shelf. No outline crosses water; the only
  lines are the skyline, the front edge of the land, and the clouds.
- **Arrows that land somewhere.** Evaporation rises off the sea (with wisps of vapour) into the
  first cloud; condensation carries it to the rain cloud; precipitation falls through the rain onto
  the mountain; collection runs beside the river to the sea, and a second arrow takes the
  groundwater back under the land to the sea floor.
- **Clouds with form**: round bumps, a softly curved base and a shaded underside; the rain cloud
  grey and heavier than the white one that's forming.
- **It fills its side.** The drawing runs edge to edge on the right of the slide, top to bottom,
  instead of a small framed picture floating on cream (the "space round the drawing" goes from
  0.3 inches to none).
- **Still editable, still teachable.** Every part is a PowerPoint shape with a name ("Sea",
  "River", "Groundwater", "Arrow 2"), drawn with real curves, so a teacher can recolour or move
  it. The four number discs and the picked-out stage read as before. It draws the same in
  PowerPoint and LibreOffice.
- **A stage tracker** at the foot of the panel on each stage slide: the four stages in a row, this
  one in terracotta, so pupils see where they are in the cycle.
- **100 buckets that are buckets**, and a key with big numbers (97, 2, 1) in the title font, so the
  slide's point (one bucket in a hundred is fresh) reads at a glance.
- **The skyline as a quiet motif** at the foot of the panel on every list slide and across the
  question slide: the same two peaks, so the drawing's world carries through the deck.
- **Numbered lists** with bigger numbers in the panel's teal and more air between items.
- Measures on these four slides: smallest text 29 pt, main 36 pt, contrast 5.0:1, at most 28 words,
  12 colours, nothing spilling out, in PowerPoint and LibreOffice.

Stephen's answer at the checkpoint: "Yes, go ahead", with two additions: rethink the list slides
so the panel earns its space, and redo the label worksheet for the near-square drawing.

### The final (7 December 2026): all 20 slides

Images: `export/final/contact-sheet.png` (PowerPoint), `export/final/contact-sheet-libre.png`
(LibreOffice), `export/final/before-and-after.png` (the before's 15 slides next to the final's 20).

- **List slides rethought.** On the ten text slides (goals, what the cycle is, three more words,
  why it matters, what you need, the bag steps, what to look for, key words, the quiz and its
  answers, the exit ticket) the panel narrows from 5.7 to 4.3 inches and holds only the title, two
  or three words a line, with the drawing's skyline as a quiet motif at its foot. The words get a
  wide column to the right, starting level with the title. So the panel is a strip that frames the
  slide rather than a block of empty colour, and the lists stop wrapping every line. Numbered
  lists have teal numbers a size bigger; plain lists a teal dash; both with more air between items.
  The same on all ten, so the deck reads as one system.
- **The label worksheet redone** for the near-square drawing: no panel (it's for printing), the
  whole landscape framed on the left with its four numbered discs and no names, four numbered
  write-on lines beside it, and the four words in a word bank in a rounded box. Still works in
  black and white.
- **Stage slides** carry the tracker; the whole-cycle slide keeps its key of four names in the
  panel; three more words use the same ink discs as the drawing's numbers.
- **Checked** in PowerPoint and LibreOffice, every slide: nothing overlaps, spills out or breaks a
  word, and the drawing draws the same in both. List numbers come out in Lato rather than the
  title font in both programs (they ignore the font set for automatic numbers); kept, as teal and
  bigger carries the difference.

**Measures, first final against this one** (`export/final/measures.json`):

| Measure | First final | Craft pass |
|---|---|---|
| Smallest text | 29 pt | 29 pt |
| Main text | 36 pt | 36 pt |
| Words too small from the back | none | none |
| Weakest contrast | 5:1 | 5:1 |
| On a washed-out projector | 2.8:1 | 2.8:1 |
| Words a slide | at most 30, average 22.4 | at most 30, average 23.0 |
| Colours | 12 | 12, shades made from them see-through |
| Fonts | Lato, IBM Plex Serif, embedded | the same, embedded (6 font files) |
| Every slide on a named layout | yes | yes |
| Spilling out or overlapping | none | none |

The average rose from 22.4 to 23.0 only because the measure counts the tracker's four numbers as
words on each stage slide; the words a pupil reads didn't grow (the water slide lost three).
Still nothing over 30.

**Not checked**: Google Slides, a Mac, a real projector. The video still shows the first final;
redoing it is the next job.
