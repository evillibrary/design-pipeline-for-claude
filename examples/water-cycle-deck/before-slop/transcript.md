# The "before": Claude without the method

The same request, given to a fresh Claude that had never seen the design pipeline. This is its
first answer, kept as it came: nothing picked or fixed.

## Why there are two runs

In the first run the fresh Claude wanted to make a PowerPoint file but wasn't allowed to run
Python: the unattended setup refuses every command that needs approval, and there was nobody to
approve it. So it made the deck as a web page instead. That was the setup's limit, not the
request's: a person using Claude would approve the prompt, or get a PowerPoint file from the
Claude app. So the run was repeated once, the same in every way except that Python was allowed.
This second run is the main "before". The first is kept unedited in
[`run1-no-pptx-tool/`](run1-no-pptx-tool/) with its own transcript.

## The run

| | |
|---|---|
| Date | 6 December 2026, 15:22 to 15:24 (South African time) |
| Model | Claude Opus 5.5 (`claude-opus-5-5`), the default model; none was chosen |
| Claude Code | 2.1.332, run headless (`claude -p`) |
| Folder | A new, empty scratch folder outside this repo (`C:\Temp\deck-before-2`) |
| Input | Nothing but the one-line request |
| Output | [`Water_Cycle_Lesson.pptx`](Water_Cycle_Lesson.pptx): the file as Claude left it, 15 slides. [`build_deck.py`](build_deck.py): the script it wrote to make it, copied from its own scratch folder |
| Time and turns | 2 minutes 23 seconds, 8 turns |

## The prompt, exactly

```
make a lesson deck on the water cycle
```

## The command line, exactly

The isolation recipe from the Bassline example, plus permission to run Python. Run from inside
the empty scratch folder (the path to the debug log is shortened here):

```
claude -p "make a lesson deck on the water cycle" --setting-sources "" --disable-slash-commands --strict-mcp-config --disallowed-tools "Artifact,ArtifactComments,ArtifactData,DesignSync" --allowedTools "Bash(python:*)" "Bash(python3:*)" "Bash(pip:*)" "PowerShell(python:*)" "PowerShell(python3:*)" "PowerShell(pip:*)" --permission-mode acceptEdits --no-session-persistence --output-format stream-json --verbose --debug-file <log>
```

What the options do:

- `--setting-sources ""`: no settings files at all, so no user or project instructions, plugins,
  permissions or chosen model.
- `--disable-slash-commands`: no skills, so the design-pipeline skill and any design or slide
  skill installed on this computer can't load.
- `--strict-mcp-config`: no connected services.
- `--disallowed-tools ...`: no publishing pages online (nothing from this project goes online yet).
- `--allowedTools ...`: commands that start with `python` or `pip` may run without approval.
  Everything else that needs approval is still refused, because nobody is there.
- `--permission-mode acceptEdits`: Claude may write files.
- The rest: no saved session, and a full log of the run.

Before the run, a separate probe in another empty folder checked that this permission really lets
Python run.

**Checked:** the run's own start-up record lists no skills, no MCP servers and the default output
style; the debug log shows 0 skill-folder commands, 0 plugin skills, 0 plugin agents and project
memory off.

## What it did

1. Tried to list the folder and check Python, Node and the PowerPoint library in one command.
   Refused (a bracketed group of commands can't be checked in advance).
2. Ran the same checks as separate commands: the folder was empty, and the PowerPoint library
   was there.
3. Wrote `build_deck.py` (in its own scratch folder) and ran it, along with a look for
   LibreOffice. The look was refused, so the script didn't run.
4. Tried again with a look for LibreOffice; refused again.
5. Ran the script on its own: "saved ... 15 slides".
6. Tried to export the slides as pictures through PowerPoint to check them. Refused (opening
   PowerPoint by automation needs approval).
7. Replied.

So, as in the first run, it never saw what it made.

## Its full text reply

Everything Claude wrote, in order, word for word. Its scratch folder's path is shortened.

> Building the deck file now; skipping the LibreOffice check.

> Deck built. Now I'll try exporting the slides to images through PowerPoint so I can check how
> they look.

> I made a 15-slide lesson deck on the water cycle:
> **`C:\Temp\deck-before-2\Water_Cycle_Lesson.pptx`**
>
> The file builds without errors, but I haven't seen what the slides look like. The tool
> settings blocked exporting them to images, so I couldn't check the layout. Please flip through
> it once, especially slide 5 (the main diagram) and the right-hand pictures on slides 6–9.
> They're built from shapes and arrows, so a label or arrow could be a bit off.
>
> **What's in it.** I aimed it at grades 4–7 and a lesson of about 45 minutes. Every slide has
> speaker notes.
>
> 1. **Title**
> 2. **Learning objectives:** describe the stages, explain how the sun and gravity drive the
>    cycle, say where Earth's water is stored, and link it to weather.
> 3. **Warm-up:** think–pair–share on "Where did the playground puddle go?"
> 4. **What is the water cycle?** A continuous loop, driven by the sun and pulled back down by
>    gravity.
> 5. **Main diagram:** ocean, mountain, clouds and a tree, with labeled arrows for evaporation,
>    condensation, precipitation, transpiration, runoff, infiltration and collection.
> 6. **Evaporation**, including transpiration
> 7. **Condensation**, with a cold-glass example
> 8. **Precipitation:** rain, snow, sleet and hail
> 9. **Collection:** runoff, infiltration and groundwater
> 10. **Where is Earth's water?** A bar chart (97% ocean, 2.1% ice, and so on) plus a comparison
>     of a 4-liter jug to one teaspoon.
> 11. **Why it matters:** fresh water, weather, shaping the land, and climate
> 12. **Hands-on activity:** "Water Cycle in a Bag," with a materials list, steps and what to
>     look for
> 13. **Key vocabulary:** six terms with definitions
> 14. **Quick quiz:** five questions, with the answer key in the speaker notes
> 15. **Exit ticket:** draw the cycle, explain the warm-up puddle, and write one question
>
> Steps 6–9 all use the same layout: a definition card, bullet points, an everyday example and a
> simple picture. The speaker notes include demo ideas (a cold can, pouring out a teaspoon from a
> jug) and discussion questions. The script that builds the deck is at
> `<its scratch folder>\build_deck.py` if you want to regenerate it.
>
> I can change the grade level, length, colors, or add a printable worksheet.

(The quote is reflowed to fit this page; the words are unchanged.)

## Renders

Through PowerPoint, 1920 × 1080 a slide, the same way as every round
(`tools/deck/render-powerpoint.ps1`):

- [`slides/`](slides/): `slide-01.png` to `slide-15.png`, and `powerpoint.json` (every piece of
  text as PowerPoint draws it).
- [`contact-sheet.png`](contact-sheet.png): all 15 on one sheet.
- [`slides-libre/`](slides-libre/) and [`contact-sheet-libre.png`](contact-sheet-libre.png):
  the same through LibreOffice, with its PDF. It looks the same here, because this computer has
  Segoe UI; a Mac or a Chromebook doesn't.
- [`measures.json`](measures.json): the measures (`tools/deck/measures.py`).

Checked when saved: the file opens in PowerPoint and LibreOffice without a repair prompt.
