# Workflow: decks

For slide decks: a lesson, a talk, a pitch. What's designed is the **template** (theme colours and
fonts, slide master, named layouts, any drawing the deck repeats), tested with real content; the
deck is delivered as a real PowerPoint file that opens in PowerPoint, Google Slides and
LibreOffice. Worked example: `examples/water-cycle-deck/` (a lesson deck on the water cycle). Its
`deck/build.py`, `shoot.py`, `tweaks.py` and `export.py` are the pattern to copy; the shared tools
are in `tools/deck/`.

Usual size: **Standard** (two rounds, tweaks, final).

## What you need (step 0)

- **Python with python-pptx** (`pip install python-pptx`; free). It builds the .pptx.
- **PowerPoint** for the main renders, if the computer has it. **LibreOffice** (free) for the
  second set, which is what anyone without PowerPoint sees. Use both when you can: they disagree
  about line breaks and fonts, and the deck has to survive both. With neither, say so: the slides
  can't be checked properly.
- **Fonts**: two at most, open licence and on Google Fonts (so Google Slides has them), Regular and
  Bold files in the run's `fonts/`. `tools/deck/load-fonts.ps1 -Folder fonts` lends them to
  PowerPoint and LibreOffice until sign-out, without installing them.

## The "before" (step 0)

Make a real one: a fresh Claude with none of this method, given the person's one-line request, in
an empty folder outside the repo. Use the isolation recipe from
`examples/bassline-8bit/before-slop/transcript.md`, **and allow Python** (`--allowedTools
"Bash(python:*)" "PowerShell(python:*)"` and pip): without it the fresh Claude can't make a
.pptx and makes a web page instead, which isn't what a person using Claude would get. Keep the file
as it came, the script it wrote, and its reply, in `before-slop/` with a transcript. Render it
through both programs (`render-powerpoint.ps1 -OutDir`, `render-libreoffice.py`) and measure it.

## Understand (step 1)

- **Who and where.** Who presents it, to whom, on what: a data projector in a lit classroom, a
  screen in a meeting room, a laptop share. How far away is the back row, and how wide is the
  image? These set the measures.
- **Jobs**, usually: teach or tell it a step at a time; let the back row read the key words; run
  the activities or the questions; **adapt it** (change words, add a slide, reuse the look) in
  whatever program they have; print a slide as a handout or worksheet.
- **Walkthrough of the before.** Look for: text too small for the back row; paragraphs on slides
  (the presenter's talk belongs in the speaker notes); things overlapping; every slide on the
  **Blank** layout with loose text boxes (so the template does nothing and a new slide comes out
  plain Office); a font only one platform has; pale tints and weak colour pairs that vanish on a
  projector; emoji or symbols for icons; nothing printable.
- **Measures** (`tools/deck/measures.py`, from the rendered slides and the file):

  | Measure | How | Usual target |
  |---|---|---|
  | Smallest text, and how it reads from the back row | Point size × (image width ÷ slide width) × (40 cm ÷ back-row distance): a 2 m image and an 8 m back row make *p* pt read like *p* × 0.295 pt print held in the hand | 28 pt (like 8-pt print) |
  | Main text | The commonest size | 36 pt (like 10.6-pt print) |
  | Words that read smaller than 8-pt print from the back | Share of all words | none |
  | Weakest text contrast | Measured on the render, text against what's behind it | 4.5:1 |
  | On a washed-out projector | The same, with a quarter of white light added (5:1 is the best possible) | 2.5:1 |
  | Words per slide | Digits count as words | most 30, average about 20 |
  | Colours | Counted from the file; gradients, pictures, emoji counted apart | 12 or fewer, none of the others |
  | Fonts | From the file | two, open licence, embedded |
  | Built on the template | Which layout each slide uses | every slide on a named layout |
  | Overlapping or spilling out | PowerPoint's own text-fit report, and by eye in both programs | none |

## Design system (step 3)

**Fixed** for any deck: 16:9 at 13.33 × 7.5 in; a theme with the two fonts and the palette; one
slide master; a handful of **named layouts** (Title, Title and text, Question, Diagram and text,
Diagram, Blank is typical) with placeholders, so a slide the person adds matches; no date, footer
or slide-number boxes unless asked; sentence case; the measures as rules. A drawing the deck
repeats (a diagram, a map, a timeline) is drawn once as **ordinary editable shapes**, never a
picture, and comes back on every slide that needs it with the current part picked out.

## Building (steps 5 and 6)

- **Every version is a real .pptx** built by one script from three parts: the content (the same
  in every version: words and speaker notes), the looks (one entry per direction: colours,
  fonts, sizes, how the drawing is drawn) and the builder. `shoot.py <round> --libre` builds each,
  renders it through PowerPoint and LibreOffice, measures it, and writes contact sheets and the
  data `index.html` reads.
- Build the theme, master and layouts properly (python-pptx plus a little XML: theme colours and
  fonts, the master's text styles, placeholder styles on each layout, decorations on the layout
  rather than each slide). Put every slide on a layout.
- **Round 1**: five directions, the same six slides each, chosen so that between them they use
  every layout the full deck needs (title, a question, the whole diagram, one step of it, a
  worksheet, a quick check).
- **Round 2**: three takes on the pick that **differ in layout too** (title on top, a band, a side
  panel), on the slides that test a look hardest: the busiest content slides, a chart, an
  activity, a five-question quiz.
- Look at every slide in both programs. Fix what breaks: a word split in a title (widen the box or
  shrink the title), a lone last word on its own line (join the last two words with a non-breaking
  space), a placeholder that collapses (set its whole position, not only one side).
- The **index page** switches between PowerPoint and LibreOffice renders; every version links to
  its .pptx and LibreOffice's PDF; "Now" is shown as a strip of all its slides.

## Craft: the measures are the floor, not the goal

The water cycle run passed every measure and still scored 5 out of 10 against the Bassline's 9:
"better but still feels a little amateurish". The measures stop a deck being bad; they don't make
it look made by a designer. Before round 2, and again before the final, look at the slides for
two seconds each as a stranger would, write the honest critique down (the run's `craft-pass.md`),
and fix what it finds. What to look for:

- **The drawing is the hero.** If the deck teaches with one picture, that picture carries the
  deck. It should be one continuous scene, not blocks butted together: shapes joined with curves,
  every part of the same thing (water, say) one joined body with **no outline crossing it**, the
  only lines where an edge really is (a skyline, the front of a cut-away). Enough detail to be
  worth a second look (a river, trees, snow, shaded sides, clouds with form), while the numbered
  parts still read from the back row. **Arrows start and end on something.** Let it fill its side
  of the slide, edge to edge, rather than float as a framed picture on the paper. Compare it
  honestly with the before's best picture: if the before shows more, the jump will feel small.
- **No empty panels.** A coloured panel holding three words and 25 square inches of nothing reads
  as a template filled in. Give text slides their own proportions (a narrow panel, a wide column),
  or give the panel something that belongs there (a motif from the drawing, a tracker of where you
  are in the sequence).
- **Each kind of slide its own shape.** A quiz shouldn't look like a list of goals. A chart of
  parts of a hundred should be drawn as the thing (buckets), with its point as big numbers in the
  title font.
- **A real type hierarchy and shared lines.** A title only 1.2 times the body size is no step.
  Titles, lead lines and lists should share a top line across the slide.
- **Draw curves as custom geometry** (`a:custGeom` with `cubicBezTo`): smooth outlines from a few
  points (Catmull-Rom to Bezier), several paths in one shape (with `fill="none"` or `stroke="0"`
  per path) for a shape and its outline, and a named shape for every part so a teacher can recolour
  it. Both programs draw them the same.
- **Shades without new colours.** The colour count counts distinct colours, so shade with the
  palette's own colours made see-through (deep rock is ink at 16%, light on the sea is white at
  80%) rather than adding hexes.
- **Automatic numbers ignore their font** in both PowerPoint and LibreOffice (`buFont` is skipped
  for `buAutoNum`): they come out in the body font. Their colour and size do work, so make them
  the accent colour and a size bigger.
- **Shapes sent to the back on a layout** go in reverse order: send the last first, or a panel
  ends up on top of the motif drawn on it.

## Final content

The final covers everything the before covered, with nothing dropped: reworded and split to the
rules (a busy slide becomes two or three), the presenter's talk moved into the speaker notes,
quiz answers on their own slide after the questions so each prints cleanly. Anything the audience
needs while doing something (what to look for during an activity) stays on screen, not only in
the notes.

## Tweaks (step 8)

PowerPoint can't host the kit, so the tweaks page is an **HTML replica** of three or four slides
(a stage or content slide, the chart, the quiz), drawn at full slide size from the same numbers
the builder uses (`tweaks.py` writes `tweaks.html` from the build's constants and the picked
look). Controls: each colour, the panel or band size, where the text starts, title, body and label
sizes, line spacing, drawing size, line weights. A deck has one colour set: `colourSets: 1` in
the config, so colour controls work on a computer in dark mode too.

- **Match PowerPoint first.** PowerPoint's single line spacing is about 1.2 × the font size for
  most fonts, not the font's own figure; use 1.2 on the page, then check the defaults against the
  round's PowerPoint renders before handing it over.
- If the person gives no tweaks, make a few changes by eye yourself to show the step, recorded as
  yours, each with why; never write them up as their preferences. Show a before, any change tried
  and backed off, and the tuned version side by side.

- If the person drops their tweaks after seeing them in the final, start again from your own
  first settings, say in the README and the values file whose values the final uses ("Claude's
  tuning after their review"), and keep theirs in git history.

## Bake in (step 9)

A `final` look (the pick plus the pasted values), `shoot.py final --libre`, and a comparison with
the tweaks page at the same values. Expect titles a few hundredths of an inch apart (PowerPoint
places the first line slightly differently); anything more is a bug.

## De-slop (step 10)

Impeccable doesn't read .pptx files; critique by eye and by the measures, and run the craft
look above again on the whole deck. Common finds: a colour
left at its old value after a tweak (two near-identical colours in one deck), a lone last word,
one slide over the word limit, a highlight colour that fails contrast on the projector.

## Export (the hand-off)

`export.py` writes `export/final/`: the .pptx with **fonts embedded**, a PDF, a PNG of each slide
through each program, the measures, contact sheets, and the before and final side by side.

- Embedding: PowerPoint saves a copy with fonts embedded (`render-powerpoint.ps1 -EmbedTo`). Only
  Regular and Bold files of each family embed reliably, which is why the design system uses only
  those. PowerPoint's own "is this font embedded" answer says no even when it is: check for
  `ppt/fonts/` inside the file.
- **PowerPoint's save changes two things**: it puts Office's own theme (Aptos) back on the speaker
  notes pages, and writes the computer's user name into the file's properties. Undo both after it
  saves (`export.py`'s `tidy()`), and check no name is left before committing.
- **Test without the fonts.** Unload them fully (each load counts, so remove as many times as they
  were loaded, and check Windows no longer lists them), then render the exported file and the
  un-embedded one through LibreOffice: the exported file should keep its fonts, the other fall
  back. PowerPoint proves less here: Microsoft 365 downloads many Google Fonts on its own (its
  "cloud fonts"), so it may show them either way.

## Final check (step 11)

Both programs, every slide, the friction list ticked off, the measures table (Now against Final)
and the before-and-after sheet. Say which programs it was checked in, and what wasn't (Google
Slides, a Mac, a real projector).
