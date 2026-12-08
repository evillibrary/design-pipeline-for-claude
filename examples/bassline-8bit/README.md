# Example run: an 8-bit skin for a bass plugin

A complete small run of the pipeline, to show what each step produces. The plugin, "Bassline", is
made up for the example: a mono bass synth with four waves, seven knobs, a meter and a keyboard.
It really plays, in the browser, so every version can be tried, not just looked at.

## How to open it

Double-click **`index.html`**. It opens in your browser; no setup needed.

- The buttons along the top switch between **Round 1**, **Round 2**, **Tweaks** and **Final and
  skin pack**, and between 100%, 150% and 200% plugin size.
- Every plugin on the page is live. Drag a knob up or down (Shift for fine moves, double-click to
  reset), click the keys or play them from your computer keyboard (A to K, with W, E, T, Y, U for
  the black keys; click the plugin first), click the waves, octaves and preset arrows.
- **open ↗** opens one plugin on its own page.

## The video

**`video/bassline-60s.mp4`**: 60 seconds, vertical, for Shorts and Reels. Double-click it to
watch. It starts with the plain request in a chat and the "before" it got, then runs the method
the same way: the request typed in, what Claude does at each step, then what that step made
(the problems it found, round 1, round 2, the tweaks panel, the before and after with the
measures). A bar along the top shows which stage it's at. Every plugin in it is drawn live by
this example's own code; the music is an original chip tune made in code.

What the chat shows is true to the run: the before's prompt, steps and reply are word for word
from [`before-slop/transcript.md`](before-slop/transcript.md), and each method step is one the
skill really takes, with this example's file names. One liberty: the video shows the picks
pasted in, as you would paste them; in this example Claude made the picks.

To rebuild it after a change (from the Design Pipeline folder, a few minutes):
`node tools/video/build.mjs examples/bassline-8bit/video`. How the video tools work:
[`tools/video/README.md`](../../tools/video/README.md).

The numbers in it are real. Before: 25 colours on screen, knobs 38 px, labels 11.3:1, measured
from the before's own page. After: from `renders/measures.js`.

## The "before": the same request without the method

To show what the method adds, a fresh Claude was given the plain plugin ("Now", as one file) and
one line: **"make an 8-bit theme for my plugin (bassline.html)"**. It had no access to this
method: no skill, no instructions, no settings. It ran on Claude's default model (Opus 5.5).

What it made is in [`before-slop/`](before-slop/): its file (`bassline.html`; open it with
`?theme=8bit` on the end of the address, as its reply says) and a screenshot (`before-slop.png`).
**This is its first answer, unedited**: one run, no retries, nothing picked or fixed.
[`transcript.md`](before-slop/transcript.md) has the exact prompt, the command, the date and
model, and its full reply.

**Why there are two runs.** The first run's input still held layout this method had added (spaces
for a display, a meter, group labels and values under the knobs), and the fresh Claude used them.
So it was run again on a truly plain input. Both runs are kept unedited; the first is in
`before-slop/run1-leaky-input/`.

## What happened at each step

| Step | What it made | Where |
|---|---|---|
| 0. Set up | A stand-in for the plugin as it is ("Now"): same controls, same sound, plain default look | `now.html`, `shared/plugin.js`, `shared/synth.js` |
| 1. Understand | Who uses it and for what, a walkthrough of "Now", six friction items, six measures | [brief.md](brief.md) |
| 2. Sourcing | Ten references: six for the look, four for how other tools handle the same jobs | [references.md](references.md) |
| 3. Design system | The fixed facts (grid, sizes, rules), and the look filled in at the pick | [design-system.md](design-system.md) |
| 4. Brief | Scope (skin only), guardrails, five directions | [brief.md](brief.md) |
| 5. Round 1 | Five 8-bit skins, each scored on the measures | `index.html`, Round 1 |
| 6. Round 2 | Three variants of the pick | `index.html`, Round 2 |
| 8. Tweaks | A panel to tune the pick by eye | `plugin.html?theme=2a&tweak` |
| 10. De-slop | A critique of 2a by eye: nothing needed fixing | below |
| 11. Final check | Final next to Now, the friction list ticked off, the measures compared | `index.html`, Final |
| Hand-off | The skin pack: every piece as PNGs at 1x to 4x, positions, palette, font | `export/final/` |

## Round 1: five directions

| Skin | Idea | Colours |
|---|---|---|
| Pea-soup LCD | Four greens, like an early handheld screen; LCD pixel grid | 4 |
| Grey console | Grey plastic, black strips, one red; values under knobs | 6 |
| Neon arcade | Neon on black, chasing-light marquee, scanlines, knobs as rings of lights | 8 |
| Blue tracker | Blue screen, hex values and bars instead of knobs | 6 |
| Cartridge sticker | Primary colours, black outlines, rainbow stripe, a colour per group of knobs | 8 |

All five: text 14 px at 100% (was 9), knobs 50 px (was 28), the value of whatever you turn in a
display, a meter, drawn wave symbols, sharp at 100%, 150% and 200%.

**Pick (made by Claude, for the example): Cartridge sticker.** The only one that fixes all six
friction items: a colour per group makes Cutoff easy to find.

## Round 2: three variants of Cartridge sticker

| Variant | Change |
|---|---|
| 2a Values showing | Every knob's value under its name |
| 2b Bold labels | Heavier label type |
| 2c Night panel | Near-black panels for a dim studio |

**Pick (Claude, for the example): 2a.** Reading the whole sound at a glance matters most when
matching or automating a setting.

## Tweaks, de-slop and final

- **Tweaks:** `plugin.html?theme=2a&tweak`, linked from the index. Every palette colour and style
  choice as a control; **Copy values** gives the whole theme to paste into chat. Nobody tuned it in
  this example, so Final is 2a as it was.
- **De-slop** (by eye: Impeccable's detector reads web pages and can't see inside a canvas): one
  size per role (14 px labels and values, the tall title), labels 16.6:1 and values 5.5:1 on
  white, every edge on the 400 × 225 grid, 8 colours. Nothing needed fixing.
- **Final against Now:**

  | Measure | Now | Final |
  |---|---|---|
  | Smallest text at 100% | 9 px | 14 px |
  | Knob size at 100% | 28 px | 50 px |
  | Value while turning | tooltip, while hovering | the display, and under every knob |
  | Label contrast | 4.8:1 | 16.6:1 |
  | Colours | many | 8 |
  | Sharp at 150% and 200% | smooth | crisp pixels |

  All six friction items fixed.

## The skin pack

`node examples/bassline-8bit/export.mjs` (from the Design Pipeline folder) writes
`export/final/`. Its README says what each file is and how a plugin loads them. Checked: the
plugin rebuilt from the pack's pictures alone matches the live page pixel for pixel. The only
differences are text (which the plugin writes with the font sheet) and knob pointers at most one
of 64 positions apart.

## Files

| File | What |
|---|---|
| `index.html` | The comparison page |
| `plugin.html` | One skin, live: `?theme=<id>&scale=2` (`&tweak` for the panel) |
| `now.html` | The stand-in for the plugin as it is |
| `shared/plugin.js` | Controls, positions, presets, what dragging and clicking do |
| `shared/synth.js` | The sound |
| `shared/skin.js` | Draws any skin in pixel art |
| `shared/themes.js` | The skins: palette, which colour does what, style choices |
| `shared/font.js` | The 5 × 7 pixel font |
| `shared/tweaks.config.js` | The tweaks panel's controls |
| `shared/export-skin.js`, `export.mjs` | The skin pack |
| `shoot.mjs` | Render check: screenshots every version at three sizes into `renders/`, with its measures |

To start your own plugin's run, copy `shared/` into the new run and change `plugin.js` to your
plugin's controls and positions.
