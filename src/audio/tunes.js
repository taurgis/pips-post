/**
 * @file The written tunes: the start screen and the three areas. To correct a note, change it here.
 *
 * Tunes taken from music generated with Google Flow Music (AI), cleaned up with software and by AI. No
 * recording is used: the game plays these notes itself. We claim no rights in the tunes
 * (public/THIRD_PARTY_NOTICES.txt).
 *
 * Each has eight bars: a question of four bars that stays open on the V, and an answer of four bars that
 * comes home to the I. A bar is written as "step:note" pairs; a bar has 16 steps. A note lasts until the
 * next one, also over the bar line. `chords` are degrees of the major scale (0 = I, 4 = V), two for each
 * bar: before step 8 and from step 8 on.
 */

const PITCH = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };

const midiOf = (name) => {
  const [, pitch, octave] = /^([A-G][b#]?)(\d)$/.exec(name);
  return PITCH[pitch] + 12 * (Number(octave) + 1);
};

/** The written bars as notes `[step from the start, midi, length in steps]`. */
function notesOf(bars) {
  const written = bars.flatMap((bar, i) => bar.split(' ').map((token) => {
    const [step, name] = token.split(':');
    return [i * 16 + Number(step), midiOf(name)];
  }));
  const end = bars.length * 16;
  return written.map(([step, midi], i) => [step, midi, (written[i + 1]?.[0] ?? end) - step]);
}

const tune = ({ tonic, bpm, chords, bars }) => ({ tonic, bpm, beats: 4, chords, tune: notesOf(bars) });

export const TUNES = {
  // Morning Fox
  menu: tune({
    tonic: 60, bpm: 84,
    chords: [[3, 3], [2, 5], [1, 4], [0, 4], [3, 3], [2, 5], [1, 4], [0, 0]],
    bars: [
      '0:A5 6:C6 8:B5 10:A5 12:G5 14:E5', '0:D5 3:E5 8:C5 12:E5 14:C5', '0:F5 6:E5 8:D5 14:C5', '0:C5 4:E5 10:D5 12:E5 14:G5',
      '0:A5 4:A5 6:C6 8:B5 10:A5 12:G5 14:E5', '0:D5 3:E5 8:C5 12:E5 15:E5', '0:F5 6:E5 8:D5 12:B4 14:C5', '0:C5 4:E5 10:C5 12:E5 14:G5',
    ],
  }),
  // Village Stroll
  village: tune({
    tonic: 60, bpm: 90,
    chords: [[0, 0], [2, 2], [5, 1], [4, 4], [0, 0], [2, 2], [5, 1], [4, 0]],
    bars: [
      '0:D5 2:E5 10:C5 12:E5 14:E5', '0:F5 2:G5 5:B4 12:G5 15:G5', '0:C5 2:E5 6:C5 8:G5 10:F5 12:E5 14:D5', '0:D5 4:G5 7:D5 12:G5 14:D5',
      '0:D5 2:E5 10:C5 12:E5 14:E5', '0:F5 2:G5 5:B4 12:G5 15:G5', '0:C5 2:E5 6:C5 8:G5 10:F5 12:E5 14:D5', '0:D5 4:G5 8:E5 10:G5 12:C5',
    ],
  }),
  // Canal Waltz
  town: tune({
    tonic: 62, bpm: 90,
    chords: [[0, 0], [5, 5], [1, 1], [4, 4], [0, 0], [5, 5], [1, 4], [0, 0]],
    bars: [
      '0:F#5 2:G5 4:A5 6:F#5 8:D5 12:A5', '0:B5 4:F#5 12:F#5', '0:E5 2:F#5 4:G5 8:E5 11:F#5 12:G5 14:B5', '0:A5 8:C#5 12:E5',
      '0:F#5 2:G5 4:A5 6:F#5 8:D5 12:A5', '0:B5 2:C#6 4:D6 6:C#6 8:B5', '0:G5 4:F#5 6:E5 8:C#5 12:E5', '0:D5 8:A5 10:F#5 12:D5',
    ],
  }),
  // Postal Paws
  city: tune({
    tonic: 60, bpm: 96,
    chords: [[3, 1], [2, 5], [0, 2], [1, 4], [3, 1], [2, 5], [2, 4], [4, 0]],
    bars: [
      '0:F5 2:A5 4:A5 5:F5 7:A5 9:F5 10:D5', '0:G5 2:B5 4:B5 5:G5 7:G5 9:E5 10:C5 14:E5', '0:G5 4:E6 6:D6 8:C6 11:B5 14:G5', '0:F5 4:D6 6:C6 8:B5 11:A5 14:G5',
      '0:F5 2:A5 4:A5 5:F5 7:A5 9:F5 10:D5', '0:G5 2:B5 4:B5 5:G5 7:G5 9:E5 10:C5', '0:E5 2:G5 4:G5 5:E5 7:G5 9:D5 10:B4', '0:B4 2:D5 4:G5 5:E5 6:D5 8:C5 10:G5 12:C5',
    ],
  }),
};
