# Brief: Paraffin Moths gig poster and social set

A gig poster and three social images for one show. Workflow: graphics. Size: standard (two
rounds, tweaks, final).

The band, venue and town are made up for this example. In a real run, they're yours.

**The band.** Paraffin Moths: a four-piece garage-psych band (two fuzzed, reverb-soaked guitars,
bass, drums) from Wrenmouth, a small harbour town. They started in a lock-up garage, rehearsing
by paraffin lamp through a winter of power cuts; the moths came for the light and stayed for the
fuzz.

**The gig.** Saturday 13 March 2027, The Old Salt Store (a harbour warehouse turned venue),
Wrenmouth. Doors 19:30. Tickets R120.

## Understand

- **Who sees it, where, for how long:**
  - The **poster**, A3, on a café noticeboard, a lamp post, the venue's door, a record shop
    window. Seen in passing from two or three metres, often at night under a street light; a
    second look from arm's length by someone who stopped. Competing with twenty other A4 and A3
    sheets.
  - The **4:5 feed post** in an Instagram or Facebook feed on a phone: about two seconds while
    scrolling, usually with the sound off and the brightness down.
  - The **story**, full-screen for about five seconds, with the app's own bars over the top and
    bottom.
  - The **square**, small: a streaming profile's event list, a venue's listings page, a gig
    guide's grid. Often 64 to 200 px wide.
- **Jobs, most important first:**
  1. Stop someone: from across a room or a scroll, the picture says "a band you'd like is
     playing".
  2. Who: the band's name, read at a glance.
  3. When and where: day, date, venue, town, read in the second look and remembered (or
     photographed).
  4. How: doors and tickets, found without hunting.
  5. Be a thing people keep: a poster that gets taken home is the best advert there is.
- **Walkthrough of "Now"** (the before, in `before-slop/`):
  1. Stop someone: a dark blue sheet with an amber glow and a lamp in the middle. Neat, but it's
     the look of a thousand template posters; nothing says *this* band or this kind of music.
  2. Who: PARAFFIN MOTHS reads instantly, in big condensed capitals stretched to a fixed width.
  3. When and where: the date reads well (15 mm capitals on the poster). The venue is in a
     different typeface; the town is in small, wide-spaced grey capitals.
  4. How: doors and tickets in a row at the bottom, clear on the poster. On the story they sit
     under the app's reply bar.
  5. Keep: nothing to keep. The drawing is clip-art: a lamp built from outlined boxes and a
     bowl, and "moths" that are cartoon butterflies, the same one stamped ten times.
- **Friction list:**

  | # | Where | What goes wrong | Scope needed |
  |---|---|---|---|
  | 1 | Whole look | A template, not a band: everything centred, dark navy with an amber glow, cream and amber type, a thin frame. Nothing about the music | Rework |
  | 2 | The moths | Cartoon butterflies (club antennae, two round lobes), one shape stamped ten times at fading strengths | Redraw |
  | 3 | The lamp | Clip-art: outlined boxes, guard wires that miss the lamp, a moth on the tank, an unexplained "Nº 13" | Redraw |
  | 4 | Band name | Stretched to a fixed width with wide gaps between letters; in Impact here because the font it asked for isn't installed, so it changes from computer to computer | Type |
  | 5 | Type system | Three voices with no system: stretched condensed capitals, a Georgia serif, small wide-spaced grey capitals | Type |
  | 6 | Print | No bleed, no PDF, 1200 px wide (about 100 dpi at A3: soft when printed) | Export |
  | 7 | The set | No 4:5 feed post, and the same centred layout squeezed into each size rather than each size designed | Layout |
  | 8 | Story | Doors and tickets sit under the app's reply bar | Layout |
  | 9 | Surface | Smooth vector fills and a soft glow: nothing printed or hand-made about it, though a gig poster is a printed thing | Rework |

- **Measures** (`shoot-before.mjs` and `shoot.mjs` measure every image the same way):

  | Measure | Now | Target |
  |---|---|---|
  | The set | 3 of 4 (no 4:5 feed post) | 4 of 4 |
  | Print-ready poster | no bleed, no PDF, 1200 px wide (about 100 dpi at A3) | 3 mm bleed, a PDF at size, a 300 dpi PNG |
  | Fonts | asks for Bebas Neue (not installed, so Impact) and Georgia; none supplied | two at most, open licence, shipped with the files and embedded in the PDF |
  | Facts in every image (band, day, date, venue, town, doors, tickets) | 7 of 7 | 7 of 7 |
  | Text inside the safe area | story: doors and tickets under the reply bar | all |
  | Words per image | poster 17, square 17, story 20 | at most 25 |
  | Date and venue from 3 m (poster) | capitals 15 mm and 11 mm | capitals 10 mm or more |
  | Smallest text | poster 7.8 mm capitals; social 36 px | poster 4 mm capitals; social 26 px (9 px on a phone) |
  | Weakest text contrast (printed pixels against the paper) | poster 7.8:1, square 7.3:1, story 7.5:1 | 4.5:1, or 3:1 for large text (poster capitals 5 mm or more, social 40 px or more) |
  | The drawing | 20 shapes: a lamp of 14, one moth of 6 stamped ten times | reported, not a target |

The before reads well: big text, strong contrast, every fact there. So the jump this run has to
make is in what the measures can't count: a look that belongs to this band, a drawing worth
keeping, and a set that's really four designs.

## Scope

- **New artwork, same facts.** Everything is redrawn; only the band, date, venue, town, doors and
  tickets carry over.
- Round 1 shows the A3 poster and the 4:5 feed post for each direction: the two hardest sizes
  (tall print, phone feed). Round 2 adds the story and the square for the picks, each laid out
  for its own size. The final adds the print files.
- Friction items this scope can't fix in round 1: 6 (print files, at the final), 7 and 8 (the story
  and square, in round 2).

## References

- Sourcing choice: new references, Claude finding (the library was empty).
- See [references.md](references.md).

## Aesthetic

A printed thing. Each direction is a real print technique (relief, risograph, engraving,
letterpress, one-ink type), with the moth and the lamp drawn properly and printed in that
technique, on paper with grain. Garage-psych: warm, a bit rough, handmade, nocturnal.

## Guardrails

- Always: all seven facts in every image; text inside the safe area; two typefaces at most, open
  licence, shipped in `fonts/`; letters never stretched; everything drawn in code (HTML, CSS,
  inline SVG), rendered through Edge.
- Never: AI images, stock photos or textures, paid services; imitating a real band's artwork, a
  real poster, or a famous designer's or print shop's style; butterflies as moths; primitive
  placeholder shapes standing in for the drawing.

## Output

| # | Direction | Reference | What makes it distinct | Friction items it takes on |
|---|---|---|---|---|
| 1 | Linocut | relief prints | Black and paraffin orange; the moth carved, flying in from the upper left at the lamp in an orange disc of carved rays; the name cut white from a black band | 1, 2, 3, 4, 5, 9 |
| 2 | Riso swarm | risograph | Pink and blue overprinting to purple; halftone lamplight; a spiral of moths into it; the name in tall blue and pink capitals at the foot | 1, 2, 3, 4, 5, 9 |
| 3 | Specimen plate | natural-history engravings | The moth engraved line by line with an ochre wash; the lamp as Fig. 2; the gig as the plate's caption, in IM Fell | 1, 2, 3, 4, 5, 9 |
| 4 | Wood-type bill | wood-type show bills | Stacked, centred wood letters in red and black on newsprint, wood grain in the ink, a small carved moth between rules | 1, 2, 3, 4, 5, 9 |
| 5 | Big type | one-ink type posters | The name as the picture, black on fluorescent yellow, a carved moth beneath, facts in a block | 1, 2, 4, 5, 9 |

Same facts and the same drawing in every direction; the technique, colour and type differ.

### Round 2 (pick: Specimen plate)

Three takes that differ in layout and treatment, each as the poster, the feed post and the story.
The moth is redrawn (`shared/moth2.js`) so it reads as a moth: feathered antennae, a stout furry
body, broad forewings swept forward over small tucked hindwings.

| Take | Layout | Treatment |
|---|---|---|
| 2a Plate, refined | Round 1's plate: name, moth as Fig. 1, rule, lamp as Fig. 2 beside the caption; bigger name and date | Ink on paper, one ochre wash, double-rule border |
| 2b Pinned specimen | Name huge in italic over two lines; the moth pinned at an angle; the gig on a specimen label tied to the pin | Three hand-coloured washes, a cast shadow, a cabinet card |
| 2c Lamplight | Name in two huge lines at the top, date line across the foot, moth and lamp in a pool of light between | Night engraved in ruled lines that thin into the light; paper-coloured type on dark |


### Pick and tweaks

Round 2 pick: **2c Lamplight** (Stephen, 7 December 2026). Stephen then tuned it by eye on the
tweaks page: a deeper amber light (#cf852a), a much softer edge to the light, warmer, engraved
lines a little wider apart, the moth 6% bigger, the venue 8% bigger, more paper grain. His
values are in `tweaks/values.css`, word for word.

## Final check against "Now"

| # | Friction item | Final |
|---|---|---|
| 1 | Template look | Fixed. A night-time line engraving with one moth drawn to one lamp: the band's own picture. It keeps the before's subject (night, a lamp), so the difference is craft, not a new idea |
| 2 | Cartoon butterflies | Fixed. One engraved moth: feathered antennae, a furry body, forewings over tucked hindwings |
| 3 | Clip-art lamp | Fixed. An engraved hurricane lamp with fount, globe, guard wires and hood |
| 4 | Stretched name, font changes by computer | Fixed. IM Fell English shipped in `fonts/`; lines fitted by size, letters never stretched |
| 5 | Three type voices | Fixed. One family in three styles, one size per role |
| 6 | Not print-ready | Fixed. PDF at 303 × 426 mm (3 mm bleed), 300 dpi, and a 300 dpi PNG |
| 7 | No 4:5, one layout squeezed | Fixed. Four sizes, each laid out for itself |
| 8 | Story facts under the reply bar | Fixed. All text between 250 px from the top and 340 px from the bottom |
| 9 | Smooth, unprinted surface | Fixed. Ruled lines, rough ink edges, paper grain |

| Measure | Before | Final |
|---|---|---|
| The set | 3 of 4 | 4 of 4 |
| Print-ready | no bleed, no PDF, about 100 dpi | PDF with 3 mm bleed, 300 dpi; PNG at 300 dpi |
| Fonts | Impact (stand-in for a missing font), Georgia | IM Fell English (roman, italic, small caps), open licence, shipped |
| Facts | 7 of 7 | 7 of 7 in all four |
| Text inside the safe area | story: doors and tickets under the reply bar | all four |
| Words | 17, 17, 20 | 17, 17, 17, 15 |
| Poster date and venue capitals | 15 mm, 11 mm | 18.2 mm, 12.4 mm |
| Smallest text | poster 9.9 mm type; social 36 px | poster 9 mm type; social 36.8 px |
| Weakest contrast | 7.3:1 | 12.3:1 |
| The drawing | 20 shapes: a lamp of boxes, one butterfly stamped ten times | an engraved moth and lamp, thousands of tapered lines, drawn in code |
