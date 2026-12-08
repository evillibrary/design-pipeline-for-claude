---
name: design-pipeline
description: >-
  A design method run from the Design Pipeline folder. Use it to start or continue a design run:
  a skin or theme for an audio plugin (synth, drum machine, piano), an app or web page redesign,
  a slide deck, or a still graphic (social post, poster, flyer, cover art). Triggers include
  "start a design run", "run the pipeline", "make a theme for my plugin", "8-bit skin",
  "redesign this", "design a deck", "make a poster",
  "round 2", pasted "... round 2 picks:" lists copied from a run's index page, "tweaks page",
  "bake these values in", "export the skin", "de-slop". Covers understanding how the thing is
  used, sourcing references, the design system, the brief, rounds with side-by-side comparison,
  the tweaks panel and bake-in, the slop check and the final check against "Now".
---

# Design pipeline

One core method, three workflows. The steps below are shared. At step 0, pick the workflow and
read its file; follow it wherever it differs from the core:

| Workflow | For | File | Worked example |
|---|---|---|---|
| **Apps and plugins** | Anything used on a screen: an app or web page, or a skin or theme for an audio plugin | [workflows/apps-and-plugins.md](workflows/apps-and-plugins.md) | `examples/bassline-8bit/` |
| **Decks** | Slide decks: lessons, talks, pitches, built as a real PowerPoint file on their own template | [workflows/decks.md](workflows/decks.md) | `examples/water-cycle-deck/` |
| **Graphics** | Social posts, posters, flyers, cover art | [workflows/graphics.md](workflows/graphics.md) | `examples/gig-poster/` |

Something else: take the closest workflow and say which. The brief's shape is in
[brief-template.md](brief-template.md). The person's own settings (name, spelling, units, browser,
Claude plan) are in `my-preferences.md` at the folder's top; read it first.

**How the thing is used matters as much as how it looks.** Every run starts by understanding who
uses it and for what (step 1), sets a few measures from that, and judges every round against
them, not only by eye.

## Standing rules

- **The person isn't a programmer.** Plain words, short replies, no code unless asked. Explain a
  technical term in a few words the first time. Recommend one option rather than listing many.
  Ask one question at a time.
- **Money.** Free tools only: scripts, free-licence fonts and images, the person's own Claude plan.
  Never a paid API or service unless they ask for one.
- **Save points.** Keep the folder in git (set up at first run). Commit at the end of each round
  and before anything risky, and say in plain words how to go back. Never push anywhere unless
  asked.
- **Privacy.** Other people's personal data stays out of git: photos of people, client details,
  anyone's contact details. Keep it in the run's `private/` folder (git-ignored) and say so in the
  run's README.
- **Every round is compared side by side with what it came from.** The run's `index.html` shows
  "Now" (what exists today) first, then each round's versions next to the previous round's pick.
  Every frame has an **open ↗** link. A round switch, ticks, notes and **Copy picks** (stored per
  round in the browser), so the person ticks favourites, writes notes and pastes them into chat.
  Under each new frame: a few words on what changed, and its numbers on the run's measures.
  `examples/bassline-8bit/index.html` is the pattern to copy.
- **Anything the person should use gets a link on index.html.** A tool reachable only by typing
  an address goes unseen.
- **Render with playwright-core** through `tools/browser.mjs` (Edge on Windows, Chrome on a Mac).
  Look at every render before reporting it.
- **Measure, don't eyeball,** for alignment and for the run's measures: on the rendered PNG or
  with the page's own numbers. Give the numbers.
- **References inform the feel; never copy** someone's layout, artwork, logo or wording
  wholesale, and never recreate a specific product or game's look by name.
- **Writing** follows `my-preferences.md` (spelling, units, dates). No filler labels or backstory
  sections on pages.

## Run sizes

Agree the size at step 0. Recommend one from the deadline and the stakes, and say why.

| Size | Rounds | Tweaks | Typical |
|---|---|---|---|
| **Quick** | One wide round, then apply the pick | No | Trying an idea out |
| **Standard** | Wide, then narrow, then details (about three) | If they want to tune | A skin for one plugin |
| **Full** | Wide, narrow, details, tweaks, bake-in (five or more) | Yes | A look shared by a family of plugins |

If a run is outgrowing its size, say so and ask before adding rounds.

## The steps

### 0. Set up and scope

- `projects/<name>/` with a README that starts with **How to open it**. Collect what exists (a
  screenshot of the plugin as it is, its project folder, photos, the old poster). List each input
  with a verdict: **usable**, **needs permission**, **not ours** (stock, watermarks, someone
  else's artwork: never used, not even as a base) or **private**.
- Pick the workflow and the size.
- **Scope call**, written in the brief: what may change (the workflow says what the choices are).

### 1. Understand

In `brief.md`, under Understand (the template has the headings):

- **Who and when.** Who uses or sees it, on what (a DAW on a laptop, a phone, a wall), where and
  how often.
- **Jobs, in order.** The three to five things they come to do, most important first.
- **Walkthrough of "Now".** Do each job on what exists today, step by step, with screenshots.
  Write a **friction list**: where it's slow, unclear, hidden, cramped or wrong. For a new thing,
  walk through the nearest equivalent.
- **Measures.** Three to six things you can count, with today's numbers: smallest text at real
  size, size of what you grab, contrast, steps to do the main job, colours used. Every round
  reports against them.

Then stop once, with step 2's question, and show the person the jobs, the friction list and the
measures in a few lines, so they can correct them before any design.

### 2. Sourcing (taste)

Early, before the design system. Ask **one question**, after showing what is on file that suits
this run (library families that fit, with how many items each, and references already in the
project):

- **From the library**: tick what fits in `library/index.html`.
- **New references, Claude finds them**: Claude searches and notes them.
- **New references, the person finds them**: they drop screenshots in `library/inbox/` (with a
  `.txt` beside each saying why) or paste links; Claude waits for them.
- **Library plus new**: both, with Claude finding the new ones unless they say they will.

Recommend one. While the library is small, recommend **new, Claude finding**.

Look for two kinds of reference:

- **Look**: the feel. Reusable ones go into the library (links in `library/urls.md` with
  " — why", then `python library/classify.py`, and `--tidy` after a big batch).
- **Use**: how others handle the same jobs (how other plugins show a value while you turn a knob,
  how they mark which part is active). These go in the run's `references.md`, with a line each on
  what to take from it.

Aim for 10 to 15 references, each with a line on why.

### 3. Design system first

`design-system.md` before any design. **Fixed**: facts (names, version, sizes), formats, the
measures from step 1, text rules. **From the pick**: palette, type, marks, image treatment,
sizes. Leave those blank until the pick and fill them in then. Every round reuses it.

### 4. Brief

Fill in [brief-template.md](brief-template.md): understand, scope, references, aesthetic,
guardrails, output. Guardrails carry the measurable rules. The output table names every
variation and which friction items it takes on.

### 5. Round 1: wide

Many cheap variations, same content in all; the workflow says how many and of what. Each reports
its measures, and its caption says which friction items it fixes. Build `index.html` (the
side-by-side rule).

### 6. Later rounds: narrow

Read the pasted picks and notes carefully. Picks may be **complementary rather than competing**
(the best parts of two can merge); say how you read them before building. Each round gets its
own pages and render folder, so earlier rounds stay intact. Apply notes literally. Where a note is
ambiguous, take the reading closest to their words and say which you took. A fix for a real fault
they didn't mention can go in, named in the reply and the frame's caption.

### 7. At the pick: fill the design system

When a direction is chosen, fill in "From the pick" in `design-system.md`.

### 8. Tweaks: tune by eye

The kit (`kit/tweaks.js`, `kit/tweaks.css`, see `kit/README.md`) with a config written for this
run. Every size, spacing, weight, colour and style choice as a control. Link it from index.html.
Before handing it over, check that the page at default values matches the round's renders, and
check every control the way a person would (type a colour, drag a slider, pick from a list), in
both light and dark mode: the panel keeps each colour as a light and a dark pair and edits the one
for the computer's mode, so a design must read the pair being edited. A design with no dark mode
(a plugin skin, a deck, a poster) sets `colourSets: 1` in its config, so the panel edits one set
whatever mode the computer is in. Values live in the person's
browser: Claude can't read them, so they press **Copy values** and paste into chat. Each
control's ↺ resets just that one. Save the pasted output word for word (`tweaks/values.css`).

### 9. Bake in

Write the pasted values into a new round with the panel removed. Check it against the tweaks page
with the same values, and explain any difference. Then look at every size at full size: the
person tuned on small previews, and a value can hide a fine detail nothing else checks (a dark
line on a ground they darkened). Fix such a fault without undoing their choice, and name it.

### 10. De-slop

1. If Impeccable is installed: `npx impeccable detect --json <page>` on the file and on its
   `file:///` address. Its rules are written for web pages: useful on apps, nearly blind on a
   canvas or a poster.
2. Critique by eye: type (one size per role), colour (contrast, palette discipline), spacing
   (edges and rhythm, measured), words (count, repetition).
3. Fix, render, check again. The person's tuned choices stay unless they break a rule in the
   brief; flag those rather than change them.

### 11. Final check against "Now"

- Do the step 1 walkthrough again on the final and tick off the friction list: fixed, better,
  unchanged (out of scope) or worse.
- A table of the measures: Now against Final.
- The workflow's own final check (for a plugin: in the real plugin, in the DAW).

### 12. Record

Update the run's README: how to open it, each round as a table of what changed, the picks with
the date and their notes quoted, the measures table, open points. Then report: what changed,
where, what's left.

At the end of a run, if the method changed, update this skill and the workflow file.
