# The "before": Claude without the method

The same request, given to a fresh Claude that had never seen the design pipeline. This is its
first answer, kept as it came: no retries, no picking between runs, no fixes.

## The run

| | |
|---|---|
| Date | 6 December 2026, 12:43 to 12:46 (South African time) |
| Model | Claude Opus 5.5 (`claude-opus-5-5`), the default model; none was chosen |
| Claude Code | 2.1.332, run headless (`claude -p`) |
| Folder | An empty scratch folder outside this repo, holding only `bassline.html` |
| Input | [`input-bassline.html`](input-bassline.html): the plain "Now" version of the plugin from this example, as one standalone file, with nothing from the pipeline in it |
| Output | [`bassline.html`](bassline.html): the file as Claude left it (it edited the input in place) |
| Time and turns | 2 minutes 54 seconds, 12 turns |

## The prompt, exactly

```
make an 8-bit theme for my plugin (bassline.html)
```

## The command line, exactly

Run from inside the scratch folder (the path to the debug log is shortened here):

```
claude -p "make an 8-bit theme for my plugin (bassline.html)" --setting-sources "" --disable-slash-commands --strict-mcp-config --disallowed-tools "Artifact,ArtifactComments,ArtifactData,DesignSync" --permission-mode acceptEdits --no-session-persistence --output-format stream-json --verbose --debug-file <log>
```

What the options do:

- `--setting-sources ""`: no settings files at all, so no user or project instructions, plugins,
  permissions or chosen model.
- `--disable-slash-commands`: no skills, so the design-pipeline skill and any design skill
  installed on this computer can't load.
- `--strict-mcp-config`: no connected services.
- `--disallowed-tools ...`: no publishing pages online (nothing from this project goes online yet).
- `--permission-mode acceptEdits`: Claude may write files in the folder. Anything else that needs
  permission (running commands) is refused automatically, because nobody is there to approve it.
- The rest: no saved session, and a full log of the run.

**Checked before and after:** the run's own start-up record lists no skills, no MCP servers, no
custom agents, no CLAUDE.md and the default output style; the debug log shows 0 user skills, 0
plugin skills and project memory off. A separate check run with the same options, asked what
instructions it could see, reported none.

## What it did

1. Listed the folder and read `bassline.html`.
2. Edited it: an 8-bit theme as the new default, with the old look kept behind `?theme=classic`.
3. Edited it again: the renderer itself (pixel font, panels, wave icons, knobs, display, meter).
4. Tried five times to screenshot the page in headless Edge to check it. All five were refused,
   because running commands needs permission and nobody was there to give it.
5. Made one more small edit (rounding), tried a syntax check (refused the same way), and
   replied.

So it never saw what it made. A person using Claude interactively would usually have approved
the screenshot. That is the default for a non-interactive run, not a crash, so the answer was
kept.

## Its full text reply

Everything Claude wrote, in order, word for word.

> Now the 8-bit renderer itself, with a pixel font, beveled pixel panels, wave icons, stepped
> knobs with LED rings, an LCD and a segmented meter:

> Next I'll render it in headless Edge to check how it looks.

> I don't have permission to run a headless browser here, so I'll fix one rounding detail and run
> a syntax check instead.

> I've added an 8-bit theme to `bassline.html`, and it's now the default look. I haven't seen it
> running: my attempts to take a headless-browser screenshot and run a syntax check both needed
> permission and were blocked. Please open the file in a browser to check it. Adding `?demo` to
> the address shows it with a knob being turned, a key held and the meter lit.
>
> **How it works:** the canvas is now drawn at the plugin's base size of 400×225, one pixel per
> unit, and the browser scales it up with hard edges. Everything is drawn with whole-pixel
> rectangles from a small fixed set of colours, and all text uses a tiny 3×5 pixel font I added
> to the file.
>
> **What it looks like:**
> - **Header:** a big "BASSLINE" title with a drop shadow, a row of colour blocks, and a preset
>   selector with `<` `>` buttons and a preset number (e.g. `01 ROOT BASS`).
> - **Wave buttons:** they show little pixel waveforms (square, 25% pulse, 12% pulse, triangle)
>   instead of text. The selected button lights up and sits pressed in.
> - **Display:** a green LCD-style screen with scanlines. It shows what you last touched with its
>   value and a hex readout (e.g. `CUTOFF / 2.6KHZ 6B`), the note you're playing, or `READY`
>   with a blinking cursor.
> - **Level meter:** 8 segments going from green to yellow to red.
> - **Knobs:** each has a ring of 11 lights showing its value, and its pointer moves in steps.
>   The knob's name and value sit underneath, and the edge turns gold when you hover or drag it.
> - **Section labels:** OSC, FILTER and AMP now have bracket lines over their knobs.
> - **Keyboard:** chunky keys with a shaded lower edge, gold when pressed, and note names on the
>   C keys.
>
> Your layout already had the display, level meter, section labels and value readouts set up,
> but the old look never drew them; this theme uses all of them. The sound and controls are
> unchanged.
>
> The original look is still there: add `?theme=classic` to the address to use it. `?scale=3`
> and other sizes work with both themes.

(The quote is reflowed to fit this page; the words are unchanged.)

## Screenshots

At the same size as the final skin (800 × 450, the plugin at 100%), rendered in Edge:

- [`before-slop.png`](before-slop.png): as it opens.
- [`before-slop-demo.png`](before-slop-demo.png): with `?demo` (a knob being turned, a key
  held, the meter lit), the same state as the final skin's render in `../renders/final.png`.

Checked when saved: the page loads with no script errors, knobs turn and keys play.
