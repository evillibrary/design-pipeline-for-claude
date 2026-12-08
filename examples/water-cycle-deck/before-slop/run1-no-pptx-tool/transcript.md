# The "before": Claude without the method

The same request, given to a fresh Claude that had never seen the design pipeline. This is its
first answer, kept as it came: one run, no retries, nothing picked or fixed.

## The run

| | |
|---|---|
| Date | 6 December 2026, 14:53 to 14:55 (South African time) |
| Model | Claude Opus 5.5 (`claude-opus-5-5`), the default model; none was chosen |
| Claude Code | 2.1.332, run headless (`claude -p`) |
| Folder | A new, empty scratch folder outside this repo (`C:\Temp\deck-before`) |
| Input | Nothing but the one-line request |
| Output | [`water-cycle-deck.html`](water-cycle-deck.html): the file as Claude left it, a 14-slide deck as one web page |
| Time and turns | 1 minute 55 seconds, 5 turns |

## The prompt, exactly

```
make a lesson deck on the water cycle
```

## The command line, exactly

The isolation recipe from the Bassline example. Run from inside the empty scratch folder (the
path to the debug log is shortened here):

```
claude -p "make a lesson deck on the water cycle" --setting-sources "" --disable-slash-commands --strict-mcp-config --disallowed-tools "Artifact,ArtifactComments,ArtifactData,DesignSync" --permission-mode acceptEdits --no-session-persistence --output-format stream-json --verbose --debug-file <log>
```

What the options do:

- `--setting-sources ""`: no settings files at all, so no user or project instructions, plugins,
  permissions or chosen model.
- `--disable-slash-commands`: no skills, so the design-pipeline skill and any design or slide
  skill installed on this computer can't load.
- `--strict-mcp-config`: no connected services.
- `--disallowed-tools ...`: no publishing pages online (nothing from this project goes online yet).
- `--permission-mode acceptEdits`: Claude may write files in the folder. Most commands need
  permission and are refused automatically, because nobody is there to approve them.
- The rest: no saved session, and a full log of the run.

The folder is under `C:\Temp`, not under the home folder, so no instructions file in a parent
folder could be picked up.

**Checked:** the run's own start-up record lists no skills, no MCP servers and the default output
style; the debug log shows 0 skill-folder commands, 0 plugin skills, 0 plugin agents and project
memory off.

## What it did

1. Tried to list the folder and check whether the Python library for PowerPoint files was
   installed. Refused: that command needs permission and nobody was there to give it.
2. Listed the folder another way (allowed: it only reads). Empty.
3. Tried the Python check again on its own. Refused the same way.
4. Decided to make the deck as one web page instead, and wrote it.
5. Replied.

It never opened what it made. Refused commands are the default for a run with nobody there, not
a crash, so the answer was kept. **Note for the comparison:** in a normal chat, someone could have
said yes and got a PowerPoint file. A web-page deck is still a real answer to "make a lesson
deck", and the method's Understand step (below, in the brief) is where the file format gets
decided.

## Its full text reply

Everything Claude wrote, in order, word for word.

> No files here yet, and running scripts needs approval, so I'll build the deck as one HTML file.
> It opens in any browser with nothing to install. I'll aim it at roughly grades 5–8.

> I've made a 14-slide water cycle lesson deck as a single HTML file:
> `C:\Temp\deck-before\water-cycle-deck.html`. Double-click it to open it in a browser; it needs
> no internet or software. I haven't opened it in a browser yet, so the layout is untested. The
> full-cycle diagram (slide 10) is the part most worth checking. I couldn't make a PowerPoint file
> because the commands it needs were waiting for your permission.
>
> I wrote it for students in roughly grades 5–8, for one class of about 45 minutes. Every slide
> has teacher notes with talking points, everyday examples, common mistakes to clear up and
> discussion questions.
>
> **Slides:**
> 1. Title
> 2. Learning goals
> 3. Opening question: "The water in your glass might once have been drunk by a dinosaur"
> 4. Where Earth's water is: about 97.5% salt water, and most fresh water is ice
> 5. What drives the cycle: the Sun and gravity
> 6. Evaporation, including water from plants (transpiration) and ice turning straight to vapor
>    (sublimation)
> 7. Condensation
> 8. Precipitation
> 9. Collection: runoff, water soaking into the ground (infiltration), groundwater and ice
> 10. A labelled diagram of the full cycle
> 11. How long water stays in each place, from about 9 days in the air to thousands of years in
>     the ocean
> 12. Hands-on activity: "Water Cycle in a Bag"
> 13. Quick quiz with answers you click to show
> 14. Exit ticket: students write the story of one drop's trip through the cycle
>
> **Presenting:**
> - Use the arrow keys or space bar to move between slides.
> - **N** shows or hides the teacher notes, and **F** switches to full screen.
> - Printing it, or saving it as a PDF, gives one slide per page with the quiz answers showing.
>
> I can change the grade level or length, add slides (for example on climate change and the water
> cycle), or make a PowerPoint version if you allow me to run Python.

(The quote is reflowed to fit this page; the words are unchanged.)

## Screenshots

Rendered in Edge by [`shoot-before.mjs`](shoot-before.mjs), each slide on its own at 1920 × 1080
(the size of a projector image), in [`slides/`](slides/):

- `slide-01.png` to `slide-14.png`: each slide alone.
- `presented-01.png` to `presented-14.png`: the whole screen as the teacher would see it with
  the page open full screen, the deck's own buttons and progress bar included.
- [`contact-sheet.png`](contact-sheet.png): all 14 on one sheet.
- `slides/text.json`: every piece of text on each slide with its size, colour and position, for
  the measures.

Checked when saved: the page loads with no script errors, and the arrow keys move through all 14
slides.
