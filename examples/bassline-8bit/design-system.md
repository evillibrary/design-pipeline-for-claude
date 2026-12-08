# Design system: Bassline 8-bit skin

## Fixed

- **Plugin:** Bassline, mono bass synth. Controls: wave (square, pulse 25%, pulse 12%, triangle),
  octave (−1, 0, +1), glide, cutoff, resonance, drive, attack, decay, volume; output meter; 25-key
  keyboard (C2 to C4); five presets.
- **Grid:** 400 × 225 art pixels. On screen: ×2 at 100% (800 × 450), ×3 at 150%, ×4 at 200%.
  Nothing else.
- **Positions:** `shared/plugin.js` (LAYOUT). The same in every skin.
- **Type:** the run's 5 × 7 pixel font (`shared/font.js`): regular, bold, or tall (double height,
  for the title). 14 px at 100%.
- **Measures:** text at least 12 px at 100%; knobs at least 32 px; value readable while turning;
  label contrast at least 4.5:1; a palette of 16 colours or fewer; sharp at 100%, 150%, 200%.
- **Never:** gradients, blur, soft shadows, smoothed text; any console or game's name, logo or
  characters.

## From the pick (filled in at round 2's pick: 2a, "Values showing")

- **Palette (8):** ink #1d1a17, grey #6d655a, cream #f3ead6, white #fffaf0, red #d83a28, yellow
  #f4b829, green #3a9f5a, blue #2d6fd4.
- **Parts:** cream ground; white panels with a black outline and a 2-pixel black shadow; black
  display and preset box with yellow text; header with a red, yellow, green and blue stripe.
- **Knobs:** round caps with a black outline, a 1-pixel highlight and a drop shadow, a 2-pixel
  black pointer. A colour per group: oscillator green, filter red, amp blue. The bracket over each
  group is in its colour.
- **Buttons:** white with a black outline; on is red with a white symbol.
- **Values:** in the display while turning, and under every knob in grey.
- **Keys:** white and black; a pressed key turns yellow. Note names on the Cs in grey.
- **Meter:** green, then yellow, then red; unlit segments grey.
