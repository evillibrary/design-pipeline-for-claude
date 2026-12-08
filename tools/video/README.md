# Video tools

Short vertical videos (1080 × 1920, for Shorts, Reels and TikTok), made for free on this computer.
Each scene is a web page that draws itself for any moment you ask for. Edge takes a picture of
every frame, ffmpeg joins the pictures with a soundtrack made in code (no samples, nothing
downloaded), and out comes an MP4. The same build always gives the same video.

## What you need

- Node.js and `npm install` in the Design Pipeline folder (the screenshot tools).
- Edge or Chrome.
- **ffmpeg**, on the PATH. On Windows: `winget install Gyan.FFmpeg`, then open a new terminal.

## How to make a video

Everything runs from the Design Pipeline folder. The Bassline video is the worked example:
`examples/bassline-8bit/video/`.

1. **Make a `video` folder** in the run, with a `scenes` folder inside.
2. **Write the scenes**, one web page each (copy one of the Bassline scenes to start). A scene
   loads `tools/video/scene.css` and `scene.js`, puts its words and pictures inside
   `<main id="stage">`, and calls `Scene.define` with a `render(t)` that sets everything for the
   moment `t` (seconds). Nothing may move on its own: no CSS animations or timers, only what
   `render(t)` sets. The helpers `Scene.range`, `tween`, `keys` and `show` cover most movement.
   Sound effects go in the scene's `cues`, at the second they should play.

   A scene can show a run's own live page in an `<iframe>` (the gig poster's tweaks scene does).
   If the page takes a moment to redraw, have `render(t)` return a promise that settles once it
   has; the frame isn't taken until then.

   To show someone working in a chat with Claude, add `chat.css` and `chat.js`: `Chat.make` draws
   a chat window (typed or pasted messages, a "Working…" line, one line per step it takes, its
   replies), and `Chat.stages` draws a progress bar of the method's stages. Keep what the chat
   shows true: the real request, steps the method really takes, the run's real file names. It
   has a generic chat look with no Claude or Anthropic logo, and it should stay that way.
3. **Look at a scene while you make it.** Either take stills:

   ```
   node tools/video/still.mjs examples/bassline-8bit/video/scenes/2-understand.html 1 5.5 11
   ```

   (pictures go to the video folder's `build/stills/`), or run `node tools/video/serve.mjs` and
   open the address it prints plus the scene's path: the scene plays in a loop with a scrubber,
   and a **safe area** tick box shades the parts the apps cover with their buttons and captions.
   Keep words out of the shaded parts.
4. **Write the timing file**, `video.json`: the scenes in order and how many seconds each lasts,
   the output file's name, and the sound module.

   ```json
   { "output": "my-video.mp4", "size": [1080, 1920], "fps": 30, "audio": "sound.mjs",
     "scenes": [ { "page": "scenes/1-hook.html", "seconds": 5 }, ... ] }
   ```

5. **Write the sound**, `sound.mjs`: music and effects made with `tools/video/audio.mjs`
   (chip-style voices, drums, effects like `tick`, `pop`, `flick`, `chime`, a mixer that stops
   anything clipping). The Bassline one is a short original chip tune; copy it and change the
   notes. Keep the music quiet under the captions.
6. **Build it:**

   ```
   node tools/video/build.mjs examples/bassline-8bit/video
   ```

   A 60-second video takes a few minutes. Add `--only 3` to re-shoot just scene 3 (the others are
   kept), `--audio-only` to remake only the sound, `--frames` to keep every frame as a picture.
7. **Check it:**

   ```
   node tools/video/check.mjs examples/bassline-8bit/video/bassline-60s.mp4
   ```

   It prints the length, size and sound levels (and warns if the sound clips), and saves a contact
   sheet, one still every 3 seconds, next to the video. Then watch the video itself.

Working files (frames, scene clips, the sound file, stills) go in the video folder's `build/`,
which git ignores. Commit the scenes, `video.json`, `sound.mjs` and the finished MP4.

## The files

| File | What |
|---|---|
| `build.mjs` | Builds a video from a folder: captures every scene, makes the sound, joins them |
| `check.mjs` | Length, size, sound levels, and a contact sheet of stills |
| `still.mjs` | Stills of one scene at chosen moments |
| `serve.mjs` | A small local web server for previewing scenes (build and stills use it too) |
| `scene.js`, `scene.css` | What every scene page loads: the stage, the clock, captions, the safe area |
| `chat.js`, `chat.css` | A chat window and a progress bar of stages, for scenes that show the method at work |
| `audio.mjs` | Sound in code: voices, drums, effects, mixing, WAV |
| `fonts/` | Noto Sans and Noto Serif (the chat's replies), under the SIL Open Font Licence (`OFL.txt`) |

## Rules every video keeps

- Words big enough for a phone (captions 42 px and up), inside the safe area: clear of the top
  160 px, the bottom fifth and the right-hand 128 px.
- Only fonts with open licences: Noto Sans and Noto Serif here, or a pixel font drawn in code.
- No product logos or wordmarks (Claude's or anyone's).
- South African / British spelling in every word on screen.
- No samples or downloaded sound; music written for the video, not imitating an existing tune.
