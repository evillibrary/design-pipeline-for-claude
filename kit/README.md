# Tweaks kit

The tweaks panel from step 5 of the pipeline, split so any app can use it: the engine here, and a
small settings file per app. The panel turns every aesthetic decision into a live control, lets you
arrange the page's cards by dragging, and **Copy values** puts the result on the clipboard as CSS
for the bake-in step.

| File | What it is |
|---|---|
| `tweaks.js` | The engine: panel, saving values in the browser, Copy values, Reset, a ↺ on each control, Arrange. |
| `tweaks.css` | The panel's own look: a neutral graphite tool, deliberately outside any design. |
| `demo.html` | A stand-in map app with floating panels. Open it straight from disk to try float mode. |

Full example of a settings file: `examples/bassline-8bit/shared/tweaks.config.js` (no Arrange; values passed to a canvas through `afterApply`).
Small example: the inline settings in `demo.html` (float mode).

## Using it on a round's page

```html
<link rel="stylesheet" href="../../kit/tweaks.css">
...
<script src="shared/tweaks.config.js"></script>   <!-- sets window.tweaksConfig -->
<script src="../../kit/tweaks.js"></script>        <!-- last, after the app's own scripts -->
```

## The settings (`window.tweaksConfig`)

| Field | Meaning |
|---|---|
| `base` | Name of what Reset goes back to, used in the export ("Changed from 3C"). |
| `store` | localStorage key. Give each app its own (`tweaks:my-app`). |
| `controls` | The panel, top to bottom. `{ section: "Type" }` starts a group. Controls: `range` (`min`, `max`, `step`, `unit`), `select` (`options`), `check`, `colour` (`value: { light, dark }`, tuned for whichever theme is showing). Each has `key`, `label`, `value` (the default). `{ type: "arrange" }` puts the Arrange section there. |
| `colourSets` | Optional. `1` for a design with no dark mode (a plugin skin, a deck, a poster): each colour control then edits light and dark together. `2` for a page with both modes. Left out, the panel uses one set when every colour starts the same in both modes. |
| `css(v)` | Returns the CSS the values produce. Write every rule with enough specificity to beat the design's own (`html:root`, `.cols .x`). The engine adds Arrange's rules after it. |
| `afterApply(v)` | Optional. Runs after every change: for anything CSS can't do (the 8-bit example redraws its canvas). |
| `onChange[key](value, v)` | Optional. Runs when that one control changes: for previewing a behaviour change. |
| `ready(v)` | Optional. Runs once at start. |
| `arrange` | Optional. See below. |

### Arrange, column mode: pages built from cards in columns

Cards move up and down a column and across to another; each card's top bar adds space above it and
its bottom bar makes it taller; edges snap level with cards in the other column. The real blocks
move, so the app keeps working.

| Field | Meaning |
|---|---|
| `columns` | `{ key: [selector, "Name"] }`, e.g. main and side. |
| `cards` | `{ key: [selector, "Name"] }`: the blocks that can move. Each must be a direct child of a column. |
| `keepLast` | Optional selector that always stays at the bottom of its column (a status line, say). |
| `narrow` | Media query where the columns become one (cards can't move then). |
| `wide` | Media query the space and height CSS is wrapped in, so the one-column layout is untouched. |
| `scope` | Prefix for those rules (`.cols`), for specificity. |
| `split` | Optional column divider: `{ key, label, container, min, max, step }`; `key` is the range control it sets. |
| `snapTo`, `snapName(el)` | What edges snap to, and how each is named in the readout. |
| `hint`, `narrowHint`, `layoutLabel` | Wording. |

The new order isn't CSS: Copy values names it ("Layout (desktop): main = ...") for the bake-in to
move the HTML.

### Arrange, float mode: panels laid over a map or canvas

Panels are dragged anywhere and sized by their right, bottom and corner bars. They snap to the
container's edges (inset by the gutter), its centre, and other panels' edges, sides and the gutter
beside them. Each is anchored to its nearer edge on each axis, so a button dragged to the bottom
right stays bottom right on a bigger screen. A panel the design stretches between two edges (a
full-width sheet) keeps both edges when moved, until it's resized. Works at any width, with touch.

| Field | Meaning |
|---|---|
| `float.cards` | `{ key: [selector, "Name"] }`. Each must be `position: absolute` or `fixed` already. |
| `float.gutter` | Inset from the edges for snapping (default 12). |
| `float.media` | Optional media query to wrap the placement CSS in (e.g. phones only). |

Placement exports as `html body .x { left: ..; top: ..; width: .. }`, measured from what the panel
is positioned in (its offset parent, or the window for `fixed`).

Putting one control back: each control has a **↺** beside its value, shown only while it differs
from the design's value (the `value` in the settings). It resets that control alone; **Reset** in
the footer resets everything, Arrange included.

Getting the panel out of the way: while a slider is held, the rest of the panel hides and the
page shows through as it changes. The **⇆** button in the panel's header moves it to the other
side (left or right; top or bottom on a phone), remembered under `store` + `:dock`.

Both modes can be on at once. On a phone the "Done" bar may cover a bottom sheet: **Move bar**
sends it to the top.

## Catches

- **Dark mode and colours.** With two colour sets, the panel edits the set for the computer's
  current mode ("colours for dark" in its header), and the design must read that same set. A
  design that only ever reads `.light` looks dead on a computer in dark mode: the colour moves in
  the panel and nothing changes. Give designs with no dark mode one set (see `colourSets`), and
  test every colour control by real input in both modes before handing the page over.

- **Selectors must exist when the engine starts** for column mode (it reads the starting order).
  Load the engine after the app has built its page, or build the columns in the HTML.
- **Pages the app draws with script** (most of a single-page app): find the selectors in the
  running page, not in the source.
- **Library controls** such as Leaflet's zoom buttons sit inside corner boxes, not positioned
  themselves. Move the corner box (`.leaflet-top.leaflet-right`), or make the control absolute in
  the design's CSS first.
- **ES-module apps don't run from `file://`.** Serve the folder (`python -m http.server`) and
  point the render check at `http://localhost`.
- Values live in that browser's localStorage under `store`. A different browser or a private
  window starts fresh: the export is the record, so paste it into chat when you're done.
