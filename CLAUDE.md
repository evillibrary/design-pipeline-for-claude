# For Claude: working in this folder

This folder holds a design method (the `design-pipeline` skill in `.claude/skills/`), the tools it
uses, and worked examples. The person you're working with is probably **not a programmer.** You do the technical work; they make the design decisions.

## How to talk to them

- Plain words, short replies. No code in replies unless they ask. Explain a technical term in a
  few words the first time.
- Recommend one option rather than listing many. **Ask one question per message**, with your
  recommended answer, never a numbered list of questions.
- Describe results by what they'll see or hear, not how the code does it.
- Before installing anything, deleting anything, or sending or publishing anything, ask.
- Before saying something is done, check it in the real thing: render it, look at it, play it.

## First time here ("set this up", or `my-preferences.md` still has blanks)

1. In two or three sentences, say what this folder is and what's about to happen.
2. Run `node tools/check-setup.mjs`. If `node` isn't found, walk them through installing Node.js
   (the LTS installer from nodejs.org; they run it themselves), then run it again. Fix what's
   **MISSING**, one item at a time, asking before each install:
   - `npm install` in this folder (screenshot tools);
   - Edge or Chrome if neither is found.
   Offer the **OPTIONAL** ones briefly: Python (only for the inspiration library), git (save
   points; set up `git init` here and make a first commit if they agree), Impeccable (design
   checks: `npx impeccable install --user --providers=claude --no-hooks`).
3. Fill in `my-preferences.md`, one question at a time, each with a suggested answer.
4. Open the example: `examples/bassline-8bit/index.html`. Explain in a few lines what they're
   looking at and how to give picks (tick, note, **Copy picks**, paste into chat).
5. Ask what they'd like to design first.

**If their first message asks for something else** (starting a run, say), don't make them sit
through all of this first. Run the check, sort out only what that job needs (usually just
`npm install`), and get on with it. Fill in `my-preferences.md` along the way, one question at a
time, when an answer starts to matter; guess sensible defaults until then (the computer you can
see, Edge on Windows, Chrome on a Mac).

## Every run

Use the `design-pipeline` skill and follow it. Keep each run's README current, starting with
**How to open it** in plain steps. If the method changes during a run, update the skill.

## Where things are

| Folder | What |
|---|---|
| `.claude/skills/design-pipeline/` | The method: `SKILL.md`, a workflow each for apps and plugins, decks and graphics, the brief template |
| `projects/` | One folder per run of their own |
| `examples/` | Worked examples, one per workflow. `bassline-8bit/` is the apps and plugins one |
| `kit/` | The tweaks panel (live controls for fine-tuning by eye) |
| `library/` | The inspiration library: `inbox/` for new screenshots, `index.html` to browse |
| `tools/` | `check-setup.mjs`, and `browser.mjs` (opens Edge or Chrome for screenshots) |
