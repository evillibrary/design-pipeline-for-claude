# Workflow: still graphics

For a fixed image: a social post or carousel, a poster, a flyer, cover art for a release. Usual
size: **Standard**, two or three rounds. Worked example: `examples/gig-poster/` (an A3 gig poster
with a 4:5 post, a story and a square).

## Formats and safe areas

| Format | Size | Keep text out of |
|---|---|---|
| Feed post (Instagram, Facebook) | 1080 × 1350 (4:5) | 68 px each side: the profile grid crops to 3:4 |
| Story, Reel cover | 1080 × 1920 | top 250 px and bottom 340 px (app chrome) |
| Square (cover art, Bandcamp, streaming, listings) | 3000 × 3000 | nothing, but check it at 64 px wide, where it's often seen |
| Print (A3 poster, A5 flyer) | the trimmed size plus 3 mm bleed all round | 5 mm in from the trim |

Other formats: put the size and safe area in the design system before round 1. Smallest text 26 px
on a 1080-wide post (about 9 px on a phone). Two typefaces at most, about 25 words per image.

**Each size is designed, not squeezed.** A layout that works on the poster rarely works on the
story (tall, with bars top and bottom) or the square (seen tiny). Show the hardest sizes from
round 1, and design each size in the final.

## Inputs (step 0)

- Real work beats stock. List every image with a verdict: own (usable), needs permission (other
  people's faces; children only with a parent's OK), not ours (stock, watermarks, someone else's
  artwork: never used, not even as a base), private (into `private/`).
- Note each photo's pixel size. Anything under about 1000 px wide is soft at full width.
- Fonts: free-licence (OFL) files in the run's `fonts/`, loaded by the page. Offer only the
  weights that are loaded. A font named but not shipped falls back to whatever the computer has
  (the gig poster's before came out in Impact).
- **No pictures to hand?** Draw them in code (SVG): one drawing of each subject, used at every
  size and printed in each direction's technique. If the subject is a real thing (a moth, a
  lamp, a guitar), draw it so it can only be that thing, and look at it at small size: a moth
  needs feathered antennae, a stout furry body and wings held flat or tented, or it reads as a
  butterfly.

## Understand (step 1)

- **Who sees it, where**: a feed on a phone, a shop window, a streaming app's grid, a poster
  across the street. How long they look: about two seconds in a feed.
- **The one message and the one action**: what they should know and do (listen, book, come).
- **Measures**: the facts carried (n of n), words per image, smallest text, text inside the safe
  area, contrast, the message readable on a 375-px-wide sheet. For print: the date's and venue's
  capital height in mm, bleed, resolution. Measure the before the same way, with the same script.

## Building (steps 5 and 6)

- **One page per round** (`round1.html`, `round2.html`): each design draws into a box of the
  exact size; `?v=<id>&f=<size>` shows one at full size. Everything in HTML, CSS and inline SVG,
  rendered with a `shoot.mjs` (copy the example's and change the sizes).
- **Round 1**: four or five directions that differ in technique and layout, each shown in the two
  hardest sizes (usually the poster or main size and the feed post). Better than many thin
  variations: each direction has to work for real. Shared drawn art keeps it cheap.
- **Round 2**: three takes on the pick that differ in layout and treatment, not just colour, in
  three sizes, the story included. If the picks complement each other, merge them into a set.
- **Previews as JPEG** (quality 90): full-size PNGs of every round run to tens of MB. Keep PNG
  for the final files.
- **Measure from the render**: contrast from the printed pixels against the ground around them
  (textures change it), and the safe area from the letters' outlines, not their boxes.
- **Print textures** (grain, rough ink edges, halftone) as SVG filters: cheap and convincing. But
  see Final files on PDFs.

## Tweaks (step 8)

- **One page, the sizes side by side**: each size in its own frame of the round's page, the panel
  on the parent page sending values to the frames, which redraw. Each frame says when it has
  loaded, so a late one gets the values too.
- Controls that matter for the look: colours, the size and placement of the main picture, the
  title's size and spacing, the date's size, texture amount. Positions are sliders.
- Keep colour controls reaching every mark (pass the values into the drawing, or custom
  properties, never fixed fills). A print design has no dark mode: set `colourSets: 1` in the
  config, so the panel edits one colour set whatever mode the computer is in.

## Final files (step 9)

- **Print PDF**: at the trimmed size plus bleed, 300 dpi. A browser's vector PDF keeps the text
  sharp but turns every part with a filter (grain, rough ink) into a low-resolution picture, so
  for a textured design, render at 300 dpi and place that picture on a page of the exact size.
  Say so in the README: the printer gets a picture, not editable text.
- PNGs: the poster at 300 dpi, social sizes at 1080 wide, the square at 3000.

## Final check (step 11)

- Each image at full size, looking for fine details lost on a dark or busy ground (they often
  appear after tuning), and a 375-px-wide sheet of the set: the message and the action read in
  about two seconds. The square at 64 px: the name and the picture read.
- A before-and-after sheet: the before as the top row, the final below.
- The measures, before against final, from the same script.
- Deliver into `export/final/` with plain file names (`band-A3-poster.pdf`,
  `band-feed-1080x1350.png`), listed in the README's How to open it.
