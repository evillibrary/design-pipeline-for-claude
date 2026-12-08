# Design Pipeline

A free design method for Claude, for people who don't code. Ask Claude for a design and you tend
to get the one everyone else gets. This is a step-by-step way to get something better: you pick
and give notes, Claude does the building.

Each video below is 60 seconds. Same Claude, same one-line request - first without the method,
then with it. Click a picture to watch.

<table>
<tr>
<td align="center" valign="top" width="33%"><a href="https://evillibrary.github.io/design-pipeline-for-claude/examples/bassline-8bit/video/bassline-60s.mp4"><img src="examples/bassline-8bit/video/still.jpg" width="260" alt="Bassline: Claude's own 8-bit skin above the skin made with the method"></a><br><b>Apps and plugins</b><br>An 8-bit skin for a bass synth</td>
<td align="center" valign="top" width="33%"><a href="https://evillibrary.github.io/design-pipeline-for-claude/examples/water-cycle-deck/video/deck-60s.mp4"><img src="examples/water-cycle-deck/video/still.jpg" width="260" alt="Water cycle deck: Claude's own diagram slide above the one made with the method"></a><br><b>Decks</b><br>A lesson on the water cycle</td>
<td align="center" valign="top" width="33%"><a href="https://evillibrary.github.io/design-pipeline-for-claude/examples/gig-poster/video/gig-poster-60s.mp4"><img src="examples/gig-poster/video/still.jpg" width="260" alt="Gig poster: Claude's own poster set above the set made with the method"></a><br><b>Graphics</b><br>A gig poster and social posts</td>
</tr>
</table>

Try the examples in your browser, nothing to download: **[evillibrary.github.io/design-pipeline-for-claude](https://evillibrary.github.io/design-pipeline-for-claude/)**

## How it works

The method takes Claude through the steps a designer would take:

1. Work out how the thing is used and what gets in the way, with measures to check against later.
2. Find references, so the ideas come from somewhere other than Claude's habits.
3. Round 1: five different directions, side by side on one page. You tick the ones you like.
4. Round 2: three takes on your pick.
5. Tweaks: a panel of sliders and colour pickers to fine-tune it by eye.
6. The final: your values baked in, a check for the usual AI giveaways, then a check against the
   "before" and the measures from step 1. Then the finished files.

Every example starts with the same test. A fresh Claude was given the one-line request and nothing
else, and its first answer was kept as it came - no retries, nothing fixed. That's the "before". The
exact prompt and Claude's full reply are in each example's `before-slop/transcript.md`.

## How to run

### See the examples

Download this folder (the green **Code** button on GitHub, then **Download ZIP**, and unzip it).
Each example opens in your browser with a double-click - no setup.

**Bassline, an 8-bit skin** (`examples/bassline-8bit/`)

1. Double-click `index.html`.
2. The buttons along the top switch between **Round 1**, **Round 2**, **Tweaks** and **Final and
   skin pack**.
3. Every plugin on the page plays. Drag a knob up or down, click the keys, or click a plugin and
   play it from your computer keyboard (A to K, with W, E, T, Y and U for the black keys).
4. The before is `before-slop/bassline.html`. Once it's open, add `?theme=8bit` to the end of the
   address in the browser bar and press Enter (that's how Claude's reply said to open it).

**The water cycle deck** (`examples/water-cycle-deck/`)

1. The finished deck is `export/final/water-cycle-lesson.pptx`. It opens in PowerPoint,
   LibreOffice Impress or Google Slides, with its fonts inside.
2. Double-click `index.html` for the whole run. The buttons along the top switch between the
   rounds, the tweaks and the final, and between how PowerPoint and LibreOffice draw the slides.
   Click any slide to see it full size.
3. The before is `before-slop/Water_Cycle_Lesson.pptx`.

**The gig poster** (`examples/gig-poster/`)

1. The finished set is in `export/final/`: the A3 poster as a PDF for the printer (with bleed, at
   300 dpi), a feed post, a story and a square.
2. Double-click `index.html` for the whole run. It opens on the final, and the buttons along the
   top switch to the rounds and the tweaks.
3. The before is in `before-slop/`. `before-sheet.png` shows all of it at once.

Each example's own README goes through the run step by step.

### Watch the videos

Double-click the `.mp4` in each example's `video/` folder. To rebuild one after a change (a few
minutes, needs ffmpeg), in a terminal in this folder:
`node tools/video/build.mjs examples/bassline-8bit/video` (or the deck's or the poster's
`video` folder). How the video tools work: [tools/video/README.md](tools/video/README.md).

### Use the method yourself

You need the Claude desktop app (or Claude Code in a terminal), Edge or Chrome, and Node.js, a free
program Claude will help you install. Making decks also needs Python.

1. Download this folder and put it where you keep projects (for example `Documents\Design Pipeline`).
2. Open the Claude desktop app, go to **Code** and choose the folder. (Or open a terminal in the
   folder and type `claude`.)
3. Type **Set this up for me.**

Claude checks what's installed and helps you add anything missing, one step at a time, asking before
it installs anything. It asks a few preferences (saved in `my-preferences.md`), shows you the
8-bit example and asks what you'd like to design.

Then say what you want, for example **"Start a design run for a poster for my school's fun run."**
Each round comes as a page in your browser. Tick the ones you like, add a note, press **Copy
picks** and paste that into the chat. [START HERE.md](<START HERE.md>) has more on what to have
ready.

To check the setup yourself at any time: `node tools/check-setup.mjs` in a terminal in this folder.
It lists what's there, what's missing and what's optional.

### Put the examples online (GitHub Pages)

The folder works as a website as it is: `index.html` at the top is the landing page, and every
example runs from there. To switch it on for your own copy on GitHub:

1. On the repository's page on GitHub, open **Settings**, then **Pages** (in the left column).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set the branch to **main** and the folder to **/ (root)**, then press **Save**.
4. Wait a minute or two and refresh the page. The site's address shows at the top, in the form
   `https://your-name.github.io/repository-name/`.

The empty `.nojekyll` file tells GitHub to serve every file as it is, so leave it in.

## What's in the folder

| Folder | What |
|---|---|
| `.claude/skills/design-pipeline/` | The method itself, as a Claude skill: the steps, a workflow each for apps and plugins, decks and graphics, and the brief template |
| `examples/` | The three worked examples, each with its before, rounds, tweaks, final files and video |
| `projects/` | Where your own runs go, one folder each |
| `kit/` | The tweaks panel (live controls for fine-tuning by eye) |
| `library/` | An inspiration library: drop screenshots in `inbox/`, browse them in `index.html` |
| `tools/` | The setup check, the browser opener for screenshots, the deck and video tools |
| `site/` | Two pictures for the landing page |

## Credits and licence

Made by Stephen Browne with Claude, Anthropic's AI. Stephen shaped the method and made the design
calls; Claude did the building, from the skill and the tools to the examples and the videos.

MIT: free to use, change and share. See [LICENSE](LICENSE). The fonts in the examples are under
the SIL Open Font Licence (an `OFL.txt` sits beside each).
