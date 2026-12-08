# Design system: Paraffin Moths gig poster and social set

## Fixed

- **Facts** (`shared/facts.js`), the same in every image: Paraffin Moths · Saturday 13 March 2027 ·
  The Old Salt Store, Wrenmouth · Doors 19:30 · Tickets R120.
- **Formats** (`shared/stage.js`):

  | Format | Size | Safe area (keep text inside) |
  |---|---|---|
  | A3 poster | 297 × 420 mm plus 3 mm bleed (drawn at 3030 × 4260, a tenth of a millimetre each) | 5 mm in from the trimmed edge (8 mm from the bleed edge) |
  | Feed post | 1080 × 1350 (4:5) | 68 px each side, 40 px top and bottom |
  | Story | 1080 × 1920 (9:16) | top 250 px, bottom 340 px, 60 px each side |
  | Square | 1080 × 1080, exported at 3000 × 3000 | 40 px all round; must read at 64 px wide |

- **The drawing** (`shared/art.js`): one moth and one hurricane lamp, drawn once in code and
  printed in each direction's technique (engraved, carved, halftone or solid). A small moth made
  from the big moth's own outline. Every size uses the same drawing.
- **The surface** (`shared/print.js`): paper grain, ink with a rough edge and specks where it
  didn't take, wood grain, halftone dots. Less grain on the social sizes, which are seen small.
- **Type:** two typefaces at most per direction, all open licence, in `fonts/`. Lines are fitted
  to a width by choosing the size; letters are never stretched.
- **Measures** (`measure.mjs`, the same for the before): all 7 facts; 25 words or fewer; every
  line inside the safe area (checked against the letters' outlines); date and venue capitals 10 mm
  or more on the poster; smallest text 4 mm capitals on the poster and 26 px on social;
  contrast 4.5:1, or 3:1 for large text (poster capitals 5 mm or more, social 40 px or more).
- **Never:** AI images, stock photos or textures; anything that imitates a real band's artwork, a
  real poster or a famous designer's style; butterflies standing in for moths; stretched letters.

## From the pick (2c Lamplight, tuned by Stephen; values in `tweaks/values.css`)

- **Palette:** night #1f1813 (the ink, and the solid ground), paper #f0e4c8 (lettering and the
  lit paper), lamplight #cf852a (the glow and the moth's eye spots), flame #e98a3a, hindwing tint
  #e2bf86. Nothing else.
- **Type:** IM Fell English only: small caps for the band name and doors and tickets, roman for
  the date, italic for the venue, roman letter-spaced for "Plate XIII.". One size per role: the
  name as wide as the sheet allows (two lines, same size), the date as wide as the sheet, the
  venue at 0.62 of the date (×1.08), doors and tickets at 0.45 of the date.
- **Technique:** a line engraving at night. The dark is ruled horizontal lines that thicken until
  they merge; a pool of lamplight thins them out round the moth (round 2's moth, `moth2.js`) and
  the lamp. The antennae have a paper-coloured edge so they read on the dark. Amber wash under
  the lines; paper grain at 0.6.
- **Layout, every size:** name at the top, date, venue, doors and tickets at the foot, the light
  between with the moth over the lamp. Poster and feed with "Plate XIII." above the name; the
  story keeps its text out of the top 250 and bottom 340 px; the square drops "Plate XIII." and
  shrinks the moth and lamp, since it's often seen 64 to 200 px wide.
