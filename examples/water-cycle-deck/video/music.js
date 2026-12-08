// The deck video's music, as data: an original chip tune in E minor at 120 beats a minute (a beat
// is half a second, a bar two seconds). The same family as the Bassline video's tune (the same
// voices and the same build-up), with its own key, chords, bass line and melody.
(function (g) {
  const M = {
    bpm: 120,
    beat: 0.5,
    // One chord a bar, round and round: E minor, A minor, D, G (bar 22, where the tune starts, and
    // bar 26 land on E minor).
    chordOf: (bar) => ["D", "G", "Em", "Am"][bar % 4],
    roots: { Em: 40, Am: 45, D: 38, G: 43 },                     // bass roots: E2, A2, D2, G2
    chords: { Em: [64, 67, 71], Am: [64, 69, 72], D: [62, 66, 69], G: [62, 67, 71] },
    bassSteps: [0, 12, 0, 7, 0, 12, 10, 7],                       // eighth notes above the root
    bassFrom: 18,                                                 // the bass comes in at 9 s, with the method
    drumsFrom: 36,                                                // drums from 18 s (round 1)
    endBeat: 108,                                                 // the last chord, at 54 s
    // The tune (beats from its start, MIDI note, length in beats): five bars, E minor, A minor,
    // D, G, E minor.
    hook: [
      [0, 71, 0.5], [0.5, 76, 0.5], [1, 74, 0.5], [1.5, 71, 0.5], [2, 67, 1], [3, 71, 1],
      [4, 72, 0.5], [4.5, 71, 0.5], [5, 69, 1], [6, 76, 1.5], [7.5, 74, 0.5],
      [8, 74, 0.5], [8.5, 78, 0.5], [9, 81, 1], [10, 78, 0.5], [10.5, 76, 0.5], [11, 74, 1],
      [12, 71, 1], [13, 74, 0.5], [13.5, 79, 1.5], [15, 78, 1],
      [16, 76, 1.5], [17.5, 74, 0.5], [18, 71, 1], [19, 67, 1],
    ],
    hookFrom: 88,                                                 // 44 s, under the before and after
    // A quiet line of long notes under the rounds: two notes a bar.
    counter: { Em: [71, 67], Am: [72, 76], D: [69, 66], G: [67, 74] },
  };

  // Every bass note between two beats: { midi, start, len } (beats).
  M.bassNotes = (from = 0, to = M.endBeat + 8) => {
    const out = [];
    for (let e = Math.max(M.bassFrom * 2, Math.ceil(from * 2)); e < to * 2; e++) {
      const beat = e / 2;
      if (beat >= M.endBeat) break;
      const bar = Math.floor(beat / 4), root = M.roots[M.chordOf(bar)];
      // The last half bar climbs B, D, D sharp into the final E.
      const midi = beat >= M.endBeat - 2 ? [35, 38, 39, 38][e % 4] : root + M.bassSteps[e % 8];
      out.push({ midi, start: beat, len: 0.42 });
    }
    if (to > M.endBeat) out.push({ midi: M.roots.Em, start: M.endBeat, len: 6 });
    return out;
  };

  g.MUSIC = M;
})(typeof window !== "undefined" ? window : globalThis);
