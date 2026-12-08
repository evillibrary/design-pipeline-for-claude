# Workflow: apps and plugins

For anything people use on a screen: an app, a web page, or an audio plugin (a bass synth, drum
machine, piano) that needs a new skin or a set of themes. The method is the same; where apps and
plugins differ, this file says so. Worked example: `examples/bassline-8bit/` (an 8-bit skin for a
made-up bass synth, "Bassline"). For a plugin, copy its `shared/` files as the starting point.

Usual size: **Full** for something used daily or a look shared by a family of plugins,
**Standard** for a small app or one plugin skin.

## Setup (step 0)

Every version loads the same copy of the thing, so the only difference between versions is the
part the round is about. Use sample data, never a live account.

**An app or web page**

- If Impeccable is installed, run `/impeccable init` in the app's own folder: it writes
  PRODUCT.md, a short description of the app that later checks use. The app's folder is
  otherwise touched only at the bake-in.
- **Snapshot the app** into `projects/<app>/app/` and note its version or commit, so the app can
  keep changing elsewhere.

**A plugin: first find out how it draws itself.** This decides what the skin has to be delivered
as, so settle it first. Ask the person, or (with their OK) look in the plugin's project folder:

| The plugin's interface is made with | The skin is delivered as |
|---|---|
| **Pictures**: knob "filmstrips" (one tall image holding every knob position), background images (common in JUCE, iPlug2, HISE, SynthEdit, Kontakt) | PNGs at 1x and 2x (or more), a filmstrip per control, plus a sheet of positions and sizes |
| **Drawing code**: the plugin draws its knobs with code (a JUCE LookAndFeel, iPlug2 vector drawing) | Colours, sizes and fonts as a list of values, plus pictures for anything code can't draw well (pixel art, textures) |
| **A web page** inside the plugin (JUCE 8 or iPlug2 web interfaces) | The HTML and CSS themselves, almost as built here |

Then:

- **Collect "Now"**: a screenshot of the plugin at 100% scale, its window size in pixels, and every
  control with its name, range and units (the parameter list). If it has several pages or modes,
  a screenshot of each.
- **Build a stand-in** of the plugin in `projects/<name>/`: a page with the same controls in the
  same places, at the same size, that works (drag a knob, see the value, press a key and hear a
  sound). The example's `shared/skin.js` (drawing), `shared/synth.js` (sound) and `now.html` show
  how.

### Scope call

Decide it with the person and write it in the brief, with the scope each friction item needs:

| Scope | May change | Can fix | Cost |
|---|---|---|---|
| **Reskin** (for a plugin: **skin only**, the usual case) | Colours, fonts, the drawing of each control, tiny markup changes (listed). Controls stay where they are | Look, legibility, contrast, spacing | Easy to apply; can't fix how things work |
| **Rework** (for a plugin: **re-layout**) | Also markup, labels, what folds, where controls sit, which are grouped or resized, small script changes (listed) | Most layout and finding-things problems | More to review, and more work in a plugin's code |
| **Rebuild** | Structure, navigation, flows | Anything | A project of its own |

If the chosen scope leaves important friction items unfixed, say so before round 1. For a family
of plugins, also name the parts every skin must provide (the "skin contract": panel, knob,
button, key, meter, font), so each new theme is a new set of the same files.

## Understand (step 1)

- Script the walkthrough where you can: the render check's states (a menu open, a form half
  filled, a knob mid-turn) are the jobs. Test with the longest real content.
- **Apps**: shoot each state at phone and desktop sizes. Useful measures: share of the screen the
  main content gets, taps or scrolls to each job, controls under 44 px, smallest text, contrast,
  sideways scroll.
- **Plugins**: the user is a musician with a DAW open, often while a loop plays, often in a dim
  room.
  - Jobs, usually: pick a sound (preset or waveform) fast; shape it while it plays; read an exact
    value (to match or automate it); see that it's making sound; try notes without a MIDI keyboard.
  - Friction to look for: values shown only on hover; labels too small at 100% scale; every knob
    looking the same, so the important one is hard to find; no level meter; controls too small
    to grab; groups that aren't visibly groups.
  - Measures: smallest text at 100% scale (aim for 10 px or more); size of each control you grab
    (aim for 32 px or more); whether a value shows while you turn a knob; contrast of labels (4.5:1
    or more); for retro looks, the number of colours used; and whether the look stays sharp at
    150% and 200% scale.

## Sourcing (step 2)

For a themed look, recommend **new references, Claude finding**, of both kinds:

- **Look**: the world the theme comes from. For 8-bit: old consoles and home computers, their
  palettes (lospec.com's palette list), pixel fonts, cartridge and arcade art. For vintage: the
  hardware it imitates. Note what to take from each (the palette limit, the bevel), not what to copy.
- **Use**: other apps or plugins doing the same job well (how they show values, group controls,
  show progress or output), and ones already in the same style, so the new one isn't a copy of
  them.

## Pixel-art rules (any retro or 8-bit look)

- Design on a **pixel grid at 1x** (the example: 400 × 225 art pixels) and scale only by **whole
  numbers**: 2x for 100% (800 × 450 on screen), 3x for 150%, 4x for 200%. Any other scale blurs or
  makes uneven pixels.
- No smoothing: draw images with nearest-neighbour scaling (CSS: `image-rendering: pixelated`;
  JUCE: `Graphics::lowResamplingQuality`).
- A **fixed palette** (4, 8 or 16 colours) and no gradients, blur, soft shadows or anti-aliased
  text. Depth comes from 1-pixel highlights and shadows.
- **Pixel fonts** drawn on the grid (the example draws its own 5 × 7 font, so nothing has to be
  downloaded). A downloaded pixel font must be free-licence (OFL) and used only at whole-number
  sizes of its grid.

## Rounds (steps 5 and 6)

**Reskin**:

- **Round 1**: five directions inside the look the person asked for (for 8-bit: five different
  eras or machines), plus "Now". Each version is a real page you can use or play. `index.html`
  shows each one live with its measures and the friction items it fixes.
- **Round 2**: three variants of the pick on what matters most here (for a plugin: knob style,
  colour coding of groups, how values show; for an app: layouts of the pick within the scope).
- **Round 3 onwards**: details (colour, imagery, density; a plugin's meter, keys, font) until it's
  settled.

**Rework or rebuild**: structure comes before looks. Round 1 is two or three ways to solve the
friction list on the real thing, in plain greys with one neutral typeface, so the choice is about
how it works; each scored on the measures. Then five looks on the chosen structure, then details.

In every round the same actions give the same results in every version (for a plugin: the same
controls, values and sound), unless the scope changes behaviour on purpose; then list what
changed. The comparison page switches between pages, phone or desktop, and light or dark for an
app; between 100%, 150% and 200% for a plugin.

## Tweaks (step 8)

A `shared/tweaks.config.js` on `kit/`, written for this run (the example's is the pattern).

- **Apps**: use **Arrange** where the layout has cards in columns or panels floating over a map.
  Colours per theme (light and dark): check both. Pages that use JavaScript modules don't run from
  a double-clicked file: serve the folder (`python -m http.server`) and open it at
  `http://localhost:8000`.
- **Plugins**: every palette colour, the knob style, the font style, scanlines and so on, passed
  to the drawing code with `afterApply`. A skin has one colour set: `colourSets: 1` in the config.

**Copy values** gives the result as a block to paste into chat.

## Hand-off

**An app**: the bake-in happens in a **session started in the app's own folder**: the values into
its styles, its own tests, a render check, and a commit there.

**A plugin: the skin pack.** `export.mjs` (copy the example's) renders the chosen theme's pieces
to `export/<theme>/`:

- the background at 1x, 2x, 3x and 4x;
- a knob filmstrip (the example: 64 positions) and a strip for each kind of button, key and the
  meter, each at every scale;
- the font as a picture sheet with a map of where each letter is;
- the palette as a list of colours (JSON, CSS and a `.gpl` file that pixel-art programs open);
- `skin.json`: every control's position and size at 1x, and each strip's number of frames;
- a README saying how to load these in the plugin's framework.

Putting the skin into the plugin happens in a **session started in the plugin's own folder**,
with the skin pack copied in: load the pictures, map each knob's value to a filmstrip frame, keep
nearest-neighbour scaling, build, and test.

## Final check (step 11)

- **Apps**: desktop and phone widths, light and dark, the walkthrough again, and the measures
  table.
- **Plugins**: the stand-in at 100%, 150% and 200%: sharp, measures met. Then in the real plugin,
  in the DAW: ask the person for a screenshot at 100% and 200% (Claude can't see inside their DAW)
  and compare with the stand-in. Note any difference: wrong frame count, blurry scaling, a font
  fallback.
