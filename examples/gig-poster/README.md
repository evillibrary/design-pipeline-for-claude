# Example run: a gig poster and social set

A complete run of the graphics workflow: an A3 poster and three social images for one gig by a
made-up band, Paraffin Moths, at The Old Salt Store in Wrenmouth on Saturday 13 March 2027.
Everything, the moth and the lamp included, is drawn in code, in open-licence fonts. No AI
images, no stock.

## How to open it

**The finished set** is in `export/final/`. Double-click any file to open it:

- `paraffin-moths-A3-poster.pdf`: the poster for the printer, 303 × 426 mm (A3 plus 3 mm bleed
  all round, to be trimmed off), 300 dpi.
- `paraffin-moths-A3-poster-300dpi.png`: the same as a picture.
- `paraffin-moths-feed-1080x1350.png`: the 4:5 post for Instagram and Facebook feeds.
- `paraffin-moths-story-1080x1920.png`: the story, with the text kept clear of the app's bars.
- `paraffin-moths-square-3000.png`: the square, for listings, streaming and event pages.

**The whole run**: double-click **`index.html`**. It opens in your browser on the final; no
setup needed.

- The buttons along the top switch between **Round 1**, **Round 2**, **Tweaks** and **Final**,
  and between small, medium and large pictures.
- **Final** shows the four images with their measures, the before and after, and the set at
  phone width.
- In the rounds, the **Before** row is what a fresh Claude made from one sentence, without the
  method. Click any picture to see it full size; **open ↗** opens the live design at its real size.

**The tweaks page**: double-click **`tweaks.html`**. The poster, the feed post and the story sit
side by side. Press **Tweaks** at the bottom right for the controls; every change redraws all
three (the poster takes a second). When it looks right, **Copy values** and paste into chat.
**Reset** puts everything back to round 2.

To make the files again after a change (from the Design Pipeline folder, about a minute):
`node examples/gig-poster/export.mjs`.

## The video

**`video/gig-poster-60s.mp4`**: 60 seconds, vertical, for Shorts and Reels. Double-click it to
watch. It starts with the one-line request in a chat and the set it got, then runs the method the
same way: what was asked, what Claude does at each step, then what that step made (three of the
nine problems ringed on the before, round 1's five directions, round 2's three takes, the tweaks,
the before and after across the four sizes with the measures). A bar along the top shows which
stage it's at. The music is an original chip tune made in code, a cousin of the Bassline and deck
videos' tunes.

What it shows is true to the run. The before's request, steps and reply are from
[`before-slop/transcript.md`](before-slop/transcript.md), the steps shortened to fit one line
each. The picks are Stephen's own words, "Specimen plate" and "2c Lamplight". The tweaks scene is
the real round 2 page drawing the A3 poster, with the real tweaks panel moving Stephen's eight
changes from 2c's round 2 values to his, and the poster redrawing as each one moves. His computer
was in dark mode, so the lamplight goes to #cf852a, the dark-mode value he saw. The paste after it
is [`tweaks/values.css`](tweaks/values.css), word for word. The numbers are from Before and after
below.

To rebuild it after a change (from the Design Pipeline folder, a few minutes):
`node tools/video/build.mjs examples/gig-poster/video`. How the video tools work:
[`tools/video/README.md`](../../tools/video/README.md).

## The "before": the same request without the method

A fresh Claude, with no access to this method, was given one line: **"make a gig poster and
social posts for my band Paraffin Moths, playing The Old Salt Store in Wrenmouth on Saturday 13
March 2027, doors 19:30, tickets R120"**. Its first answer, unedited, is in
[`before-slop/`](before-slop/), with the exact prompt, model and reply in
[`transcript.md`](before-slop/transcript.md).

It's competent and generic: a navy night, an orange lamp of boxes, one cartoon butterfly stamped
ten times, a stretched name in a font that fell back to Impact. No 4:5 post, no bleed or PDF, and
the story's doors and tickets sit under the reply bar.

## What happened at each step

| Step | What it made | Where |
|---|---|---|
| Understand | How a gig poster is used: seen across a street, then on a phone; the facts it must carry; what was wrong with the before (nine items) | `brief.md` |
| Measures | The before measured: facts, words, smallest text, contrast, safe areas, fonts | `before-slop/measures.json`, `measure.mjs` |
| References and system | Where the looks come from; the fixed rules (formats, facts, the drawing, measures, the nevers) | `references.md`, `design-system.md` |
| Round 1 | Five directions, each shown as the poster and the feed post: linocut, riso swarm, specimen plate, wood-type bill, big type | `round1.html`, `renders/round1/` |
| Round 2 | Three takes on the specimen plate (Stephen's pick), each as poster, feed post and story; the moth redrawn so it can only be a moth | `round2.html`, `shared/moth2.js`, `renders/round2/` |
| Tweaks | The tweaks page for 2c Lamplight (Stephen's pick), 23 controls | `tweaks.html`, `shared/tweaks.config.js` |
| Final | Stephen's values baked in, the square designed, the set exported and checked | `final.js`, `export/final/`, `renders/final/` |

**The picks**, 7 December 2026, Stephen's words: round 1, "Specimen plate"; round 2, "2c
Lamplight".

**Stephen tuned it by eye** on the tweaks page. He changed eight things from round 2: a deeper
amber lamplight (#cf852a), the pool of light a touch narrower (0.98) with a much softer edge (0.9),
warmer light (0.8), the engraved lines a little wider apart (1.1), the moth 6% bigger, the venue
8% bigger, more paper grain (0.6). His Copy values output is in `tweaks/values.css`, word for word,
and the final uses exactly those values.

## Before and after

`renders/final/before-after.jpg`, and the same set at phone width in `renders/final/phone-375.png`.

| Measure | Before | Final |
|---|---|---|
| The set | poster, square, story | poster, 4:5 post, story, square |
| Print-ready | no bleed, no PDF, about 100 dpi | PDF with 3 mm bleed, 300 dpi |
| Fonts | Impact (stand-in for a missing font), Georgia | IM Fell English, open licence, shipped with the files |
| Facts | 7 of 7 | 7 of 7 in all four |
| Text inside the safe area | story: doors and tickets under the reply bar | all four |
| Poster date and venue capitals | 15 mm, 11 mm | 18.2 mm, 12.4 mm |
| Weakest contrast | 7.3:1 | 12.3:1 |
| The drawing | 20 shapes | an engraved moth and lamp, thousands of lines |

All nine problems found in the before are fixed; the list is in `brief.md`. To be fair to the
before: the subject is the same (night, a lamp, moths). The difference is in the craft: a real
moth and a real lamp, engraved; one type family used well; each size laid out for itself; a
printed surface.

## Things to know

- **The PDF is a picture, not vector.** A vector PDF from the browser turned every textured part
  (nearly all of it) into a low-resolution picture with jagged edges, at 39 MB. So the PDF carries
  the 300 dpi render, which is what print shops usually take. A printer can't edit the text in it.
- **One fix after Stephen's tuning.** With his deeper light, the moth's dark antennae vanished
  against the dark lines on the full-size square. They now have a thin paper-coloured edge, in
  every size.
- **The colour controls once did nothing in dark mode.** The panel edits a light-mode and a
  dark-mode colour; the designs only read the light one. Fixed during the run (Stephen's "Color
  tweaks not working").
- **Not run:** the Impeccable design checks, which aren't installed on this PC. The slop and craft
  checks were done by eye against the workflow's lists.
- **Size:** the exports come to 48 MB, most of it the 300 dpi poster and the 3000-pixel square.

## Where things are

| File or folder | What |
|---|---|
| `export/final/` | The finished set (see How to open it) |
| `brief.md` | What the poster has to do, what was wrong with the before, the measures, the directions, the final check |
| `references.md`, `design-system.md` | What the looks are drawn from; the fixed rules and the final's palette, type and layout |
| `before-slop/` | The before: the fresh Claude's files, its transcript, renders and measures |
| `round1.html`, `round1.js` | Round 1's five directions. `round1.html?v=riso&f=feed` shows one at full size |
| `round2.html`, `round2.js` | Round 2's three takes. `round2.html?v=2c&f=story` shows one at full size |
| `tweaks.html`, `shared/tweaks.config.js` | The tweaks page and its controls (the panel itself is `kit/` in the Design Pipeline folder) |
| `tweaks/values.css` | Stephen's tuned values, word for word |
| `final.html`, `final.js` | The final design. `final.html?v=final&f=square` shows one size |
| `shared/` | The facts, the four sizes, the moth and lamp drawings, the print textures, the fonts' setup |
| `fonts/` | The open-licence fonts, each with its licence |
| `renders/` | Pictures of each round and the final, the overviews, and the measures |
| `shoot.mjs`, `export.mjs`, `make-final-sheets.mjs` | Make the renders and measures, the final files, and the before-and-after and phone sheets (run from the Design Pipeline folder with `node`) |
