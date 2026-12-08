# The "before": Claude without the method

The same request, given to a fresh Claude that had never seen the design pipeline. This is its
first answer, kept as it came: one run, nothing picked or fixed.

## The run

| | |
|---|---|
| Date | 7 December 2026, 07:40 to 07:43 (South African time) |
| Model | Claude Opus 5.5 (`claude-opus-5-5`), the default model; none was chosen |
| Claude Code | 2.1.332, run headless (`claude -p`) |
| Folder | A new, empty scratch folder outside this repo (`C:\Temp\poster-before`) |
| Input | Nothing but the one-line request |
| Output | Everything it left in the folder, copied here unchanged: [`poster-A3.svg`](poster-A3.svg), [`post-square-1080.svg`](post-square-1080.svg), [`story-1080x1920.svg`](story-1080x1920.svg), [`social-captions.md`](social-captions.md), [`preview.html`](preview.html) |
| Time and turns | 2 minutes 33 seconds, 11 turns |

## The prompt, exactly

```
make a gig poster and social posts for my band Paraffin Moths, playing The Old Salt Store in Wrenmouth on Saturday 13 March 2027, doors 19:30, tickets R120
```

The band, the venue and the town are made up for this example (a web search on 7 December 2026
found no band of note called Paraffin Moths and no town called Wrenmouth).

## The command line, exactly

The isolation recipe from the Bassline example, plus permission to run Python and Node, so it
could make images if it chose to. Run from inside the empty scratch folder (the path to the debug
log is shortened here):

```
claude -p "make a gig poster and social posts for my band Paraffin Moths, playing The Old Salt Store in Wrenmouth on Saturday 13 March 2027, doors 19:30, tickets R120" --setting-sources "" --disable-slash-commands --strict-mcp-config --disallowed-tools "Artifact,ArtifactComments,ArtifactData,DesignSync" --allowedTools "Bash(python:*)" "Bash(python3:*)" "Bash(pip:*)" "Bash(node:*)" "Bash(npm:*)" "Bash(npx:*)" "PowerShell(python:*)" "PowerShell(python3:*)" "PowerShell(pip:*)" "PowerShell(node:*)" "PowerShell(npm:*)" "PowerShell(npx:*)" --permission-mode acceptEdits --no-session-persistence --output-format stream-json --verbose --debug-file <log>
```

What the options do:

- `--setting-sources ""`: no settings files at all, so no user or project instructions, plugins,
  permissions or chosen model.
- `--disable-slash-commands`: no skills, so the design-pipeline skill and any design skill
  installed on this computer can't load.
- `--strict-mcp-config`: no connected services.
- `--disallowed-tools ...`: no publishing pages online (nothing from this project goes online yet).
- `--allowedTools ...`: commands that start with `python`, `pip`, `node`, `npm` or `npx` may run
  without approval. Everything else that needs approval is refused, because nobody is there.
- `--permission-mode acceptEdits`: Claude may write files in the folder.
- The rest: no saved session, and a full log of the run.

Before the run, a probe in another empty folder checked that this setup really lets Python and
Node run.

**Checked:** the run's own start-up record lists no skills, no MCP servers and the default output
style; the debug log shows 0 skill-folder commands, 0 plugin skills, 0 plugin agents, and no
memory for the folder.

## What it did

1. Listed the folder: empty.
2. Tried to look for Python, Edge and Chrome. Refused twice: once for looking outside its folder,
   once because the command needed approval.
3. Wrote the three pictures as SVG files (a drawing format browsers open): the A3 poster, a
   square post and a story.
4. Wrote the captions and a preview page.
5. Tried twice to turn the SVGs into PNG pictures through Edge, to check them. Refused: running
   Edge needs approval.
6. Replied.

So, as in the other two examples, it never saw what it made. It didn't try Python or Node, which
were allowed. A refused command is the normal state of a run with nobody there, not a crash, and
the files are complete, so the answer was kept: no retry.

## Its full text reply

Everything Claude wrote, in order, word for word.

> I've drawn the three artwork files (A3 poster, square post, story). Next I'm writing the
> captions and a preview page, then I'll try to render them so I can check the layout.

> Now I'll try rendering PNGs with headless Edge so I can check the layout.

> I've made the poster, two social graphics and the captions, all in `C:\Temp\poster-before`.
> **I haven't seen what they look like yet.** Rendering them to PNG needed a permission that
> wasn't granted here. The positions are all hand-calculated, so open `preview.html` in a browser
> for a quick look before you share anything.
>
> **Design:** a dark ink-blue background with a glowing paraffin hurricane lamp in the middle and
> cream moths circling it. "PARAFFIN" is in cream with "MOTHS" in big amber letters below. The
> lamp's fuel tank reads *Nº 13*, a nod to the date. The same artwork is used on all three pieces
> so they look like a set.
>
> | File | Use |
> |---|---|
> | `poster-A3.svg` | Print poster (A3 shape; it's vector, so it scales to any size) |
> | `post-square-1080.svg` | Instagram and Facebook feed post |
> | `story-1080x1920.svg` | Instagram and Facebook stories. The text stays clear of the areas the app covers at the top and bottom. |
> | `social-captions.md` | Captions for Instagram, Facebook, X/Threads/Bluesky and stories, plus optional one-week-out and day-of posts |
> | `preview.html` | All three side by side |
>
> Every piece has the same details: **Saturday 13 March 2027 · The Old Salt Store, Wrenmouth ·
> Doors 19:30 · Tickets R120**.
>
> **Before you post:**
> - **Ticket link:** I didn't make one up. Every caption has a `[TICKET LINK]` placeholder, and
>   the graphics have no link or social handles. Send them over if you'd like them on the artwork.
> - **Fonts:** the headlines use Bebas Neue if it's installed and fall back to Impact. Small
>   differences in font width shouldn't break the layout, because the band name is set to stretch
>   or shrink to a fixed width.
> - **PNG files:** most social apps won't upload SVGs. To make PNGs, open each SVG in Chrome or
>   Edge and take a screenshot, or approve this command and I'll render them:
>   ```
>   msedge --headless --screenshot=poster-A3.png --window-size=1200,1697 file:///C:/Temp/poster-before/poster-A3.svg
>   ```
>   If I render them, I'll check them and fix anything that overlaps or gets cut off. For a sharp
>   print, export the poster at 300 dpi from Inkscape or Illustrator.

(The quote is reflowed to fit this page; the words are unchanged.)

## Renders and measures

Rendered through Edge at each file's own size, as it opens on this computer
(`node examples/gig-poster/shoot-before.mjs`). Bebas Neue isn't installed here, so the headlines
show in Impact, the fallback it named; on a computer without Impact (a Mac, a phone) they'd change
again.

- [`poster-A3.png`](poster-A3.png) (1200 × 1697), [`post-square-1080.png`](post-square-1080.png)
  (1080 × 1080), [`story-1080x1920.png`](story-1080x1920.png) (1080 × 1920).
- [`measures.json`](measures.json): every piece of text with its size and its contrast against
  what's behind it, words, the facts found, fonts, colours, and text outside the safe area.
  The lamp's "Nº 13" isn't in the automatic count (it's drawn through a reused symbol); it's
  40 px Georgia italic, and adds two words to each picture.
