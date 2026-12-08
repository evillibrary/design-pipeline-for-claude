// The gig poster video's music, as data: an original chip tune in A minor at 120 beats a minute (a
// beat is half a second, a bar two seconds). The same family as the Bassline and deck videos'
// tunes (the same voices and the same build-up), with its own key, chords, bass line and melody:
// a darker, garage-psych turn, with E major pulling back to A minor.
(function (g) {
  const M = {
    bpm: 120,
    beat: 0.5,
    // One chord a bar, round and round: A minor, F, G, E (bar 22, where the tune starts, and bar
    // 26 land on A minor).
    chordOf: (bar) => ["G", "E", "Am", "F"][bar % 4],
    roots: { Am: 45, F: 41, G: 43, E: 40 },                      // bass roots: A2, F2, G2, E2
    chords: { Am: [64, 69, 72], F: [65, 69, 72], G: [62, 67, 71], E: [64, 68, 71] },
    bassSteps: [0, 7, 12, 7, 0, 7, 10, 12],                       // eighth notes above the root
    bassFrom: 20,                                                 // the bass comes in at 10 s, with the method
    drumsFrom: 40,                                                // drums from 20 s (round 1's designs)
    endBeat: 108,                                                 // the last chord, at 54 s
    // The tune (beats from its start, MIDI note, length in beats): five bars, A minor, F, G, E,
    // A minor.
    hook: [
      [0, 76, 0.5], [0.5, 72, 0.5], [1, 69, 0.5], [1.5, 72, 0.5], [2, 76, 1], [3, 74, 0.5], [3.5, 72, 0.5],
      [4, 72, 1], [5, 69, 0.5], [5.5, 72, 0.5], [6, 77, 1.5], [7.5, 76, 0.5],
      [8, 74, 0.5], [8.5, 71, 0.5], [9, 67, 1], [10, 71, 0.5], [10.5, 74, 0.5], [11, 79, 1],
      [12, 80, 1], [13, 76, 0.5], [13.5, 74, 0.5], [14, 71, 1], [15, 68, 1],
      [16, 69, 1.5], [17.5, 71, 0.5], [18, 72, 1], [19, 76, 1],
    ],
    hookFrom: 88,                                                 // 44 s, under the before and after
    // A quiet line of long notes under the rounds: two notes a bar.
    counter: { Am: [72, 69], F: [72, 77], G: [71, 74], E: [68, 71] },
    // The end: A minor, held, with A5 on top.
    endChord: "Am",
    endNote: 81,
  };

  // Every bass note between two beats: { midi, start, len } (beats).
  M.bassNotes = (from = 0, to = M.endBeat + 8) => {
    const out = [];
    for (let e = Math.max(M.bassFrom * 2, Math.ceil(from * 2)); e < to * 2; e++) {
      const beat = e / 2;
      if (beat >= M.endBeat) break;
      const bar = Math.floor(beat / 4), root = M.roots[M.chordOf(bar)];
      // The last half bar climbs E, G, G sharp into the final A.
      const midi = beat >= M.endBeat - 2 ? [40, 43, 44, 44][e % 4] : root + M.bassSteps[e % 8];
      out.push({ midi, start: beat, len: 0.42 });
    }
    if (to > M.endBeat) out.push({ midi: M.roots[M.endChord], start: M.endBeat, len: 6 });
    return out;
  };

  g.MUSIC = M;
})(typeof window !== "undefined" ? window : globalThis);
