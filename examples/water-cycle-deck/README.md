# Example run: a water cycle lesson deck

A run of the pipeline's **decks** workflow: a lesson deck on the water cycle, on its own template,
as a real PowerPoint file. The topic stands in for any teacher's lesson; what's designed is the
template (master, layouts, fonts, colours) and the way the deck teaches with its one diagram.

## How to open it

- **The finished deck**: double-click
  [`export/final/water-cycle-lesson.pptx`](export/final/water-cycle-lesson.pptx). It opens in
  PowerPoint, LibreOffice Impress, or Google Slides (upload it to Google Drive). The fonts travel
  inside the file. There's a PDF beside it, and [`before-and-after.png`](export/final/before-and-after.png)
  shows the before's 15 slides next to the final's 20.
- **The whole run**:

1. Double-click **`index.html`**. It opens in your browser; nothing to install.
2. The buttons along the top switch between **Round 1**, **Round 2**, **Tweaks** and **Final**, and
   between how **PowerPoint** and **LibreOffice** draw the slides.
3. Click any slide to see it full size. The arrow keys move through that deck; Esc closes it.
4. **open in PowerPoint ↗** under a direction opens its .pptx. It also opens in Google Slides
   (upload it to Google Drive) and in LibreOffice Impress.
5. To pick: tick **Take further** on the ones you like, add a note, press **Copy picks** and paste
   into the chat.
6. **Tweaks** links to **`tweaks.html`**, the page of live controls: press **Tweaks** in its corner
   and drag the sliders to see three slides change.

The fonts are free (SIL Open Font Licence) and are in `fonts/`. The final file has them embedded.
The round files don't: PowerPoint and LibreOffice show those properly only if the fonts are
installed (open each `.ttf` file and press **Install**). Google Slides has them all already.

## The video

**`video/deck-60s.mp4`**: 60 seconds, vertical, for Shorts and Reels. Double-click it to watch.
It starts with the plain request in a chat and the deck it got, then runs the method the same
way: the request typed in, what Claude does at each step, then what that step made (the worst
problems ringed on the before's own slides, round 1's five directions, round 2's three takes, the
tweaks, the before and after with the measures). A bar along the top shows which stage it's at.
The music is an original chip tune made in code, a cousin of the Bassline video's.

What it shows is true to the run. The before's request, steps and reply are word for word from
[`before-slop/transcript.md`](before-slop/transcript.md). The picks are Stephen's (pasted in the
chat as you would paste them; in this run they reached Claude through the session running the
job). It shows the final after the craft pass. In the tweaks, three of the type controls
(where the words start, title size, line spacing) are thrown out a bit by eye and then put back on
the final's values, Claude's tuning in [`tweaks/values.css`](tweaks/values.css); the paste is that
file's line, word for word. The tweaks page itself still draws the first final's diagram, so the
video shows the final's own slide 7 as PowerPoint draws it, with the panel's words redrawn live by
the builder's rules and moved by the real tweaks controls. The numbers are from
`before-slop/measures.json` and `export/final/measures.json`.

To rebuild it after a change (from the Design Pipeline folder, a minute or two):
`node tools/video/build.mjs examples/water-cycle-deck/video`. How the video tools work:
[`tools/video/README.md`](../../tools/video/README.md).

## The "before": the same request without the method

A fresh Claude, with no access to this method (no skill, no instructions, no settings), was
given one line: **"make a lesson deck on the water cycle"**. It made a 15-slide PowerPoint file,
[`Water_Cycle_Lesson.pptx`](before-slop/Water_Cycle_Lesson.pptx), kept as it came in
[`before-slop/`](before-slop/) with [`transcript.md`](before-slop/transcript.md): the exact
command, the date and model, its full reply, and every slide rendered through PowerPoint and
LibreOffice.

**Why there were two runs.** The first time, the fresh Claude wasn't allowed to run Python (the
unattended setup refuses anything that needs approval, and nobody was there to approve it), so it
made a 14-slide web page instead. A person using Claude would simply approve, so the run was
repeated once with only that changed. The first run is kept, untouched, in
[`before-slop/run1-no-pptx-tool/`](before-slop/run1-no-pptx-tool/). It measured much the same.

What the before gets wrong, in short: text far too small for the back row (main text 19 pt, which
from there reads like 5.6-point print), up to 103 words on a slide, labels invisible at 1.1:1
contrast, a cloud over the subtitle and a step hidden behind a box, and every slide on the Blank
layout, so the template does nothing and a new slide comes out plain Office. Claude never saw its
own slides: its render was refused.

## What happened at each step

| Step | What it made | Where |
|---|---|---|
| 0. Set up | The before, rendered and measured; the fonts | `before-slop/`, `fonts/` |
| 1. Understand | Who teaches with it and where, five jobs, a walkthrough of the before, nine friction items, ten measures | [brief.md](brief.md) |
| 2. Sourcing | Fifteen references: eight on how others handle the same jobs, seven for the look | [references.md](references.md) |
| 3. Design system | The fixed rules (sizes, words, fonts, the diagram), the look to fill in at the pick | [design-system.md](design-system.md) |
| 4. Brief | Scope (template and content), guardrails, five directions | [brief.md](brief.md) |
| 5. Round 1 | Five directions, the same six slides each, every one a real .pptx | `index.html`, Round 1 |
| 6. Round 2 | Three takes on Stephen's two picks, differing in layout too, nine slides each | `index.html`, Round 2 |
| 7. At the pick | The design system's look filled in | [design-system.md](design-system.md) |
| 8. Tweaks | A page of live controls redrawing three slides; values tuned by eye | `tweaks.html`, `tweaks/`, `index.html`, Tweaks |
| 9. Bake in | The tuned values in a `final` look, the whole lesson built, checked against the tweaks page | `rounds/final/` |
| 10. De-slop | Lone last words joined; one slide cut to 30 words; the title slide's title given room | `deck/looks.py`, `deck/content.py` |
| 11. Final check | The friction list and the measures against Now; both programs; without the fonts | this README, `index.html`, Final |
| Craft pass | After Stephen's 5/10: a critique, the landscape drawing, each kind of slide given its own shape, Claude's tuning | [craft-pass.md](craft-pass.md), `rounds/craft/` |
| Export | The .pptx with fonts embedded, a PDF, every slide as a PNG through both programs, contact sheets | `export/final/` |

In a run of your own, Claude stops after step 1 to check the jobs, friction list and measures
with you, and asks where references should come from. Here those went to Stephen with round 1.

## Round 1: five directions

| Direction | Idea | Fonts | Colours |
|---|---|---|---|
| Classroom poster | White, black, one blue; the hyper-legible font, very big; yellow number discs | Atkinson Hyperlegible | 9 |
| Field notebook | Paper, blue-black ink, red pencil for what matters now; hatched ground; ruled titles | Zilla Slab | 11 |
| Two-ink print | Cream, deep blue and hot orange overlapping, like a risograph poster | Archivo Black, Barlow | 6 |
| Atlas plate | A framed atlas page; numbers on the drawing, names in a key beside it | IBM Plex Serif, Lato | 14 |
| Colour-coded stages | A colour per stage on its arrow, number and slide, like station signage | Barlow Condensed, Barlow | 13 |

All five against Now: smallest text 28 pt (was 13; from the back row it reads like 8-point print,
was 3.8), main text 36 pt (was 19), no words too small from the back (was 91%), at most 21 words
on a slide (was 103), no emoji or symbols, no gradients, every slide on one of six named layouts
(was all Blank), open-licence fonts (was Segoe UI, Windows only). Nothing overlaps or spills out of
its box in PowerPoint or LibreOffice.

**Picks:** Stephen took two further: the atlas plate and the colour-coded stages.

## Round 2: three takes

Round 1's five shared one drawing and one slide layout. In round 2 the takes differ in layout too,
and each is shown on the nine slides that test a look hardest: title, the question, the whole
cycle, a stage, where Earth's water is (a chart of 100 squares), the bag activity, three more
words, the label worksheet and a five-question quiz. The before has all of these, and they're
where decks fall apart.

| Take | Idea | Layout | Colours |
|---|---|---|---|
| Colour key | The two picks together: the atlas page, numbers on the drawing, a key beside it, a colour per stage | Title on top, as in round 1 | 15 |
| Station board | The signage pushed: every title in a full-width sign band, coloured by stage on a stage slide; tiles for busy slides | Bands | 13 |
| Side panel | The atlas pushed: a sea-green panel holds the title and words; the drawing sits in the same place on every slide that has it, like a locator map; one highlight colour | Panel on the left | 12 |

All three: smallest text 28 pt, main text 36 pt, nothing too small from the back, weakest
contrast 5:1 or better, at most 30 words a slide, nothing overlapping or spilling out in PowerPoint
or LibreOffice. Colour-coding costs colours: Colour key's four stage colours take it past the
brief's 12.

**Picks** (6 December 2026): Stephen picked **Side panel**. His notes, through the session running
the job: cover the same lesson as the before with nothing dropped, and keep "what to look for" on
screen for the bag activity (its own slide is fine), "because the class needs it while the bag is
on the window". He then tuned the look himself on the tweaks page.

## Tweaks: fine-tuning by eye

`tweaks.html` redraws three Side panel slides (a stage, where Earth's water is, the quiz) at full
size from the same numbers that build the deck, with a control for each colour, size and spacing.
Its line spacing was matched to PowerPoint's (1.2 times the font size). It now opens at the final's
values and draws the final's slides (the landscape drawing, taken from the deck's own drawing code,
the stage tracker, the buckets, the narrow panel on the quiz), and matches the final's renders.

**Stephen tuned it by eye** (6 December 2026) and pasted his **Copy values** back: a bigger
drawing, 43 pt titles, 29 pt labels, 100% line spacing, 5.75 pt arrows and 2.75 pt outlines. They
were baked into a first final. Seeing it, he rated it 5 out of 10 against the Bassline's 9 ("still
feels a little amateurish"), asked for a better diagram with the water joined up smoothly, and
**dropped his values**. His values are kept in [`tweaks/stephen-dropped-values.css`](tweaks/stephen-dropped-values.css);
[`tweaks/before-after.png`](tweaks/before-after.png) shows the pick, his tuning and that first
final.

**The final uses Claude's tuning after Stephen's review**, recorded in the same Copy values format
in [`tweaks/values.css`](tweaks/values.css). It starts from Claude's own first settings for the
Side panel and changes what the craft pass needed:

| Setting | Round 2 pick | Final (Claude's tuning) |
|---|---|---|
| Panel colour | #0F6B6B | #0D5C5C, a shade darker, so white text holds on a faded projector |
| Space round the drawing | 0.375 in | none: the drawing runs edge to edge on its side |
| Where the stage text starts | 2.45 in | 1.95 in |
| Title size | 42 pt | 42 pt |
| Label size (the smallest text) | 28 pt | 29 pt |
| Line spacing | 110% | 110% |
| Arrow thickness | 4 pt | 5 pt |
| Outline thickness | 1.25 pt | 1.25 pt |
| Panel on text slides | 5.7 in | 4.3 in, so lists get a wide column (not a tweaks control) |

## The craft pass

Why the first final read as amateurish, and what was done about it, is written up in
[`craft-pass.md`](craft-pass.md): the critique first, then the changes. In short:

- **The diagram is now one landscape**, drawn with real curves: sea, coast, a plain with
  conifers, two snow-capped peaks, and a stream that runs from the snow through a lake and a river
  into the sea. The front is cut open to show soil, groundwater flowing back to the sea floor, and
  rock. All the water is joined, with no line across it. The four arrows start and end on
  something: off the sea, into the cloud, onto the mountain, down the river and under the land.
- **It fills its side of the slide**, edge to edge, instead of a small framed picture on cream.
- **Each kind of slide has its own shape.** Text slides get a narrow panel with the title and a
  quiet skyline from the drawing, and a wide column for the words. Stage slides carry a tracker
  showing where you are in the cycle. Where Earth's water is shows 100 buckets that look like
  buckets, with 97, 2 and 1 as big numbers. The label worksheet has the whole landscape, four
  write-on lines and a word bank.
- **Every part is still a named PowerPoint shape**, so a teacher can recolour or move it, and it
  draws the same in PowerPoint and LibreOffice.

## Final: the whole lesson, 20 slides

The before's whole lesson, nothing dropped, reworded and split to the rules: title, today's goals,
the puddle question, what the water cycle is, the whole cycle, the four stages (each on the whole
drawing with that stage picked out), three more words, where Earth's water is, why it matters,
what you need, the bag steps, **what to look for** (on screen, as asked), a key-word wall, the
label worksheet, a five-question quiz, the answers, and the exit ticket. What the teacher says is
in the speaker notes. The warm-up's puddle and the exit ticket's now match ("a puddle", not "the
playground puddle"). Slop check: lone last words on a line were joined to the word before; no
slide over 30 words; one teal throughout. Rebuilt in the craft pass (7 December 2026) with the
landscape drawing and Claude's tuning.

**Checked** in PowerPoint and LibreOffice, every slide, after the craft pass: nothing overlaps,
spills out or breaks a word, and the drawing draws the same in both. The worksheet slide reads in black and white. Both fonts are embedded (six font files).
**Without the fonts on the computer** (tested on the first export, the same way made), the
exported file still shows Lato and IBM Plex Serif in LibreOffice; the un-embedded round file falls
back to other fonts there. (PowerPoint showed the right fonts either way: Microsoft 365 downloads
both from its own cloud font list.) Not checked: Google Slides, a Mac, a real projector.

**Friction list** (from Understand):

| # | Problem in Now | Final |
|---|---|---|
| 1 | Text too small for the back row | Fixed: 36 pt words, nothing under 29 pt |
| 2 | Too many words (up to 103) | Fixed: 30 at most; average 23, just over the aim of 20, with nothing dropped |
| 3 | Each stage in its own small picture | Fixed: every stage on the whole drawing, picked out |
| 4 | Things on top of each other | Fixed: none, in either program |
| 5 | Template unused, all slides Blank | Fixed: every slide on one of six named layouts; a new slide matches |
| 6 | Nothing to print as a worksheet | Fixed: the label slide, which works in black and white |
| 7 | Labels at 1.1:1, invisible | Fixed: weakest text 5:1 |
| 8 | A Windows-only font | Fixed: two open-licence fonts, on Google Fonts, embedded |
| 9 | Pale tints that fade; symbols for icons | Fixed: 2.8:1 at worst on a washed-out projector; no symbols |

**Measures, Now against Final** (`before-slop/measures.json`, `export/final/measures.json`):

| Measure | Now | Final | Target |
|---|---|---|---|
| Slides | 15 | 20 | the same lesson |
| Smallest text (from the back row, like) | 13 pt (3.8-pt print) | 29 pt (8.6-pt print) | 28 pt |
| Main text | 19 pt (5.6-pt print) | 36 pt (10.6-pt print) | 36 pt |
| Words that read smaller than 8-pt print from the back | 91% | none | none |
| Weakest text contrast | 1.1:1 | 5:1 | 4.5:1 |
| On a washed-out projector (5:1 is the best possible) | 1.1:1 | 2.8:1 | 2.5:1 |
| Words per slide | most 103, average 60 | most 30, average 23 | most 30, average about 20 |
| Colours | 18, plus symbols | 12, no gradients, pictures or symbols | 12 |
| Fonts | Segoe UI (Windows only) | IBM Plex Serif, Lato: open licence, embedded | two, open, embedded |
| Built on the template | no: all Blank, 125 loose text boxes | yes: every slide on a named layout | yes |
| Overlapping or spilling out | 2 overlaps | none | none |

## Open points

- The average is 23 words a slide, not 20: the lesson was kept whole. Cutting further means
  dropping content Stephen asked to keep.
- Titles are 42 pt in the panel, below the design system's usual 54 to 66, so long words fit
  unbroken. Still bigger than the 36 pt words.
- List numbers are in Lato, not the title font: PowerPoint and LibreOffice both ignore the font
  set for automatic numbers. They're teal and a size bigger, which carries the difference.
- The video was made from the first final and still shows Stephen's dropped values. Redoing it is
  the next job.
- Worth checking in Google Slides and on a real classroom projector before calling it proven.

## How it's built

| File | What |
|---|---|
| `deck/content.py` | The lesson's words and speaker notes, the same in every direction |
| `deck/looks.py` | The directions: colours, fonts, sizes, how the diagram is drawn |
| `deck/build.py` | Builds a .pptx: theme, master, layouts, slides, the diagram as shapes |
| `deck/scene.py` | The final's landscape drawing, its arrows, number discs and the skyline motif, as editable curved shapes |
| `shoot.py` | The render check: builds, renders through PowerPoint (and LibreOffice with `--libre`), measures, contact sheets |
| `rounds/` | Each round's .pptx files, slide renders and measures; `final/` is the final before export |
| `tweaks.py` | Writes `tweaks.html` from the build's numbers and the picked look; `tweaks/` holds the tuned values and pictures |
| `export.py` | Writes `export/final/`: the .pptx with fonts embedded, the PDF, renders through both programs, measures, contact sheets |
| `before-slop/` | The before (a .pptx and the script that made it), its renders, measures and transcript; `run1-no-pptx-tool/` holds the first run |
| `fonts/` | The fonts, each with its licence |

The shared deck tools are in `tools/deck/`: `render-powerpoint.ps1` (slides to PNG through
PowerPoint, and what PowerPoint sees: fonts, sizes, text spilling out), `render-libreoffice.py`,
`measures.py`, `contact-sheet.py` and `load-fonts.ps1` (lets PowerPoint and LibreOffice use the
fonts in a folder until you sign out, without installing them).

To rebuild a round, from this folder (needs Python with python-pptx, PowerPoint for the renders,
LibreOffice for `--libre`):

```
powershell -ExecutionPolicy Bypass -File ..\..\tools\deck\load-fonts.ps1 -Folder fonts
python shoot.py round1 --libre
python shoot.py round2 --libre
python shoot.py final --libre
python tweaks.py
python export.py
```

`export.py` needs PowerPoint: it saves the copy with the fonts embedded.
