// The video's music, as data: an original chip tune in D minor at 120 beats a minute (a beat is
// half a second, a bar two seconds). Used twice: sound.mjs plays it, and the scenes light the
// plugin's keys with the bass line, so the keyboard on screen plays what you hear.
(function (g) {
  const M = {
    bpm: 120,
    beat: 0.5,
    // One chord a bar, round and round: B flat, F, C, D minor (so the last bar lands on D minor).
    chordOf: (bar) => ["Bb", "F", "C", "Dm"][bar % 4],
    roots: { Dm: 38, Bb: 46, F: 41, C: 48 },                  // bass roots: D2, B flat 2, F2, C3
    chords: { Dm: [62, 65, 69], Bb: [58, 62, 65], F: [60, 65, 69], C: [60, 64, 67] },
    bassSteps: [0, 0, 12, 0, 7, 0, 12, 7],                       // eighth notes above the root
    bassFrom: 10,                                                // the bass comes in at 5 s
    endBeat: 108,                                                // the last chord, at 54 s
    // The tune (beats from the start of a four-bar phrase, MIDI note, length in beats). It starts
    // on a D minor bar.
    hook: [
      [0, 69, 1], [1, 74, 0.5], [1.5, 72, 0.5], [2, 69, 1], [3, 65, 1],
      [4, 74, 1.5], [5.5, 77, 0.5], [6, 74, 0.5], [6.5, 72, 0.5], [7, 70, 1],
      [8, 72, 1], [9, 69, 0.5], [9.5, 72, 0.5], [10, 77, 1], [11, 76, 0.5], [11.5, 77, 0.5],
      [12, 79, 1.5], [13.5, 76, 0.5], [14, 72, 1], [15, 67, 1],
    ],
    hookFrom: 92,                                                // 46 s, under the final measures
    // A quiet line of long notes under rounds 1 and 2: two notes a bar.
    counter: { Dm: [69, 65], Bb: [65, 62], F: [69, 72], C: [67, 64] },
  };

  // Every bass note between two beats: { midi, start, len } (beats).
  M.bassNotes = (from = 0, to = M.endBeat + 8) => {
    const out = [];
    for (let e = Math.max(M.bassFrom * 2, Math.ceil(from * 2)); e < to * 2; e++) {
      const beat = e / 2;
      if (beat >= M.endBeat) break;
      const bar = Math.floor(beat / 4), root = M.roots[M.chordOf(bar)];
      // The last half bar runs up D, E, F, A into the final D.
      const midi = beat >= M.endBeat - 2 ? 38 + [0, 2, 3, 7][e % 4] : root + M.bassSteps[e % 8];
      out.push({ midi, start: beat, len: 0.42 });
    }
    if (to > M.endBeat) out.push({ midi: M.roots.Dm, start: M.endBeat, len: 6 });
    return out;
  };

  // The keys held, and a meter level, at a moment (seconds into the whole video).
  M.keysAt = (seconds) => {
    const beat = seconds / M.beat, keys = new Set();
    let since = Infinity;
    for (const n of M.bassNotes(beat - 8, beat + 1)) {
      if (beat >= n.start && beat < n.start + n.len) keys.add(n.midi);
      if (beat >= n.start) since = Math.min(since, (beat - n.start) * M.beat);
    }
    return { keys, level: since === Infinity ? 0 : 0.78 * Math.exp(-since * 2.2) };
  };

  g.MUSIC = M;
})(typeof window !== "undefined" ? window : globalThis);
