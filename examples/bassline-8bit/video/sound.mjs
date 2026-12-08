// The Bassline video's sound: the chip tune in music.js, built up section by section, with the
// scenes' sound effects on top. build.mjs calls this with the scene timings and cues.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { Mix, voice, drums, hz, lowpass, placeCues } from "../../../tools/video/audio.mjs";

export default function sound({ seconds, cues, folder }) {
  const ctx = {};
  vm.runInNewContext(readFileSync(join(folder, "music.js"), "utf8"), ctx);
  const M = ctx.MUSIC, B = M.beat, end = M.endBeat;
  const sec = (beat) => beat * B;

  const bass = new Mix(seconds), arp = new Mix(seconds), lead = new Mix(seconds), kit = new Mix(seconds), pad = new Mix(seconds);

  // Bass: 25% pulse, the line the keyboard shows.
  for (const n of M.bassNotes()) {
    const long = n.start >= end;
    const v = voice({ wave: "pulse", duty: 0.25, freq: hz(n.midi), dur: n.len * B, a: 0.003, d: long ? 1.5 : 0.12, s: long ? 0.35 : 0.55, r: long ? 1.2 : 0.04, vol: 0.5 });
    bass.add(lowpass(v, 2400), sec(n.start));
    if (long) bass.add(lowpass(voice({ wave: "tri", freq: hz(n.midi + 12), dur: 3, d: 2, s: 0.4, r: 1.5, vol: 0.35 }), 3000), sec(n.start));
  }

  // Arpeggio: chord tones in eighths (soft triangle) for the opening, then 16ths (thin pulse).
  const shape = [0, 1, 2, 3, 2, 1];
  for (let s16 = 0; s16 < end * 4; s16++) {
    const beat = s16 / 4, bar = Math.floor(beat / 4), ch = M.chords[M.chordOf(bar)];
    const notes = [...ch, ch[0] + 12];
    if (beat < 34) {
      if (s16 % 2) continue;   // eighths only
      const m = notes[shape[(s16 / 2) % shape.length]];
      const soft = beat < 10 ? 0.16 : 0.13;
      arp.add(voice({ wave: "tri", freq: hz(m + 12), dur: 0.16, a: 0.004, d: 0.12, s: 0.25, r: 0.08, vol: soft }), sec(beat), { pan: -0.25 });
    } else {
      const m = notes[shape[s16 % shape.length]];
      arp.add(lowpass(voice({ wave: "pulse", duty: 0.125, freq: hz(m + 12), dur: 0.07, a: 0.002, d: 0.06, s: 0.2, r: 0.04, vol: 0.12 }), 6000), sec(beat), { pan: -0.3 });
    }
  }

  // Drums from round 1 (beat 34): kick on 1 and 3, snare on 2 and 4, hats on the eighths (from beat 10).
  for (let e = 20; e < end * 2; e++) {
    const beat = e / 2;
    kit.add(drums.hat(e % 2 ? 0.1 : 0.14), sec(beat), { pan: 0.3 });
    if (beat < 34) continue;
    if (e % 4 === 0) kit.add(drums.kick(0.65), sec(beat));
    if (e % 4 === 2 && beat >= 36) kit.add(drums.snare(0.32), sec(beat), { pan: 0.05 });
    if (e % 8 === 7 && beat >= 58) kit.add(drums.kick(0.5), sec(beat));   // a push into the next bar
  }
  kit.add(drums.crash(0.22), sec(34));
  kit.add(drums.crash(0.22), sec(M.hookFrom));
  kit.add(drums.crash(0.3), sec(end));
  kit.add(drums.kick(0.9), sec(end));

  // A quiet counter-line under rounds 1 and 2, then the tune under the final measures.
  for (let beat = 34; beat < M.hookFrom; beat += 2) {
    const bar = Math.floor(beat / 4), m = M.counter[M.chordOf(bar)][(beat / 2) % 2];
    pad.add(voice({ wave: "pulse", duty: 0.25, freq: hz(m), dur: 1.7 * B, a: 0.05, d: 0.3, s: 0.5, r: 0.2, vol: beat < 58 ? 0.07 : 0.1, vibrato: { rate: 5, depth: 0.12, delay: 0.3 } }), sec(beat), { pan: 0.35 });
  }
  for (const [b, m, len] of M.hook) {
    lead.add(voice({ wave: "pulse", duty: 0.5, freq: hz(m), dur: len * B * 0.9, a: 0.004, d: 0.08, s: 0.6, r: 0.06, vol: 0.22, vibrato: { rate: 5.5, depth: 0.18, delay: 0.25 } }), sec(M.hookFrom + b), { pan: 0.1 });
  }
  // The last chord: held, ringing out.
  for (const m of M.chords.Dm) pad.add(voice({ wave: "tri", freq: hz(m), dur: 2.5, a: 0.01, d: 1.5, s: 0.45, r: 2, vol: 0.16 }), sec(end));
  lead.add(voice({ wave: "pulse", duty: 0.5, freq: hz(74), dur: 2, a: 0.004, d: 0.6, s: 0.5, r: 1.5, vol: 0.2, vibrato: { rate: 5.5, depth: 0.2, delay: 0.3 } }), sec(end));
  lead.echo(0.375, 0.35, 0.5);

  // The music bus: quiet under the captions, a little more where the screen has fewer words.
  const music = new Mix(seconds);
  music.addMix(bass, { gain: 0.9 }).addMix(arp).addMix(kit).addMix(pad).addMix(lead);
  const fx = placeCues(new Mix(seconds), cues, { gain: 0.9 });

  const out = new Mix(seconds);
  out.addMix(music, { gain: 0.34 });
  out.addMix(fx);
  return out.fades(0.01, 1.2).limit(0.89);
}
