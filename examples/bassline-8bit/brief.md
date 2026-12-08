# Brief: 8-bit skin for Bassline

An 8-bit skin for a bass synth plugin. Workflow: plugin skins. Size: standard (two rounds, tweaks,
skin pack).

"Bassline" is made up for this example: a mono bass synth with four waves, an octave switch, seven
knobs, a level meter, a 25-key keyboard and five presets. In a real run, this is your own plugin.

## Understand

- **Who uses it, on what, where:** a musician writing a track in a DAW on a laptop or desktop,
  often with a loop playing, often in a dim room. The plugin window is 800 × 450 at 100% and
  doubles on a high-resolution screen.
- **Jobs, most important first:**
  1. Pick a starting sound fast (preset, wave, octave).
  2. Shape it while the loop plays (cutoff, resonance, drive, envelope).
  3. Read an exact value, to match it or automate it.
  4. See that it's making sound.
  5. Try notes without a MIDI keyboard.
- **Walkthrough of "Now"** (`now.html`, a plain stand-in for the plugin as it is): picking a
  preset is fine. Shaping works, but every knob looks the same, so you hunt for Cutoff. Reading a
  value means hovering and waiting for a small tooltip, which disappears when the pointer slips
  off the knob mid-drag. There's no meter. The wave buttons say SQR, P25, P12, TRI.
- **Friction list:**

  | # | Where | What goes wrong | Scope needed |
  |---|---|---|---|
  | 1 | Knobs | Values only show in a small tooltip while hovering | Skin only |
  | 2 | Labels | 9 px at 100% scale | Skin only |
  | 3 | Knob row | All seven knobs look alike, so Cutoff is hard to find | Skin only |
  | 4 | Top row | No output meter | Skin only (the stand-in has the meter's place) |
  | 5 | Wave buttons | Abbreviations (SQR, P25, P12, TRI) | Skin only |
  | 6 | Knobs | 28 px across: small to grab | Skin only |

- **Measures:**

  | Measure | Now | Target |
  |---|---|---|
  | Smallest text at 100% | 9 px | 12 px or more |
  | Knob size at 100% | 28 px | 32 px or more |
  | Value while turning | tooltip, on hover | always readable |
  | Label contrast | 4.8:1 | 4.5:1 or more |
  | Colours | many (smooth) | 4 to 16, a fixed palette |
  | Sharp at 100%, 150%, 200% | smooth | crisp pixels at all three |

## Scope

- **Skin only.** Same controls in the same places, same sound. Positions in `shared/plugin.js` are
  shared by every version.
- Friction items this scope can't fix: none in this example.

## References

- Sourcing choice: new references, Claude finding (the library was empty).
- See [references.md](references.md).

## Aesthetic

8-bit: pixel art on a 400 × 225 grid, a fixed small palette, pixel type, no smoothing. Five
directions from different corners of the 8-bit world, listed under Output.

## Guardrails

- Always: crisp at 100%, 150% and 200% (whole-number scaling only); text at least 12 px at 100%;
  knobs at least 32 px; every control from "Now" present and working; the same sound in every
  version; a palette of 16 colours or fewer.
- Never: gradients, blur, soft shadows or smoothed text in the art; a specific console's or game's
  logo, name or characters; copying another plugin's layout or artwork.

## Output

| # | Direction | Reference | What makes it distinct | Friction items it takes on |
|---|---|---|---|---|
| 1 | Pea-soup LCD | early handheld screens; 4-colour green palettes | Four greens only, LCD pixel grid, the display carries values | 1, 2, 4, 5, 6 |
| 2 | Grey console | 1980s home consoles | Grey plastic, bevels, black strips, one red; values under knobs | 1, 2, 4, 5, 6 |
| 3 | Neon arcade | arcade cabinets, marquees | Neon on black, chasing-light marquee, scanlines, rings of lights | 1, 2, 4, 5, 6 |
| 4 | Blue tracker | music tracker software | Blue screen, hex values, bars instead of knobs | 1, 2, 4, 5 |
| 5 | Cartridge sticker | cartridge and box labels | Primary colours, black outlines, rainbow stripe, a colour per knob group | 1 to 6 |

Same controls and sound in every version; only the look differs.
