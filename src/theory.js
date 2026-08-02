const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const IONIAN = [0, 2, 4, 5, 7, 9, 11];
// Triad / seventh quality of each major-scale degree; modes are rotations.
const TRIAD_BY_DEGREE = ["maj", "min", "min", "maj", "maj", "min", "dim"];
const SEVENTH_BY_DEGREE = ["maj7", "m7", "m7", "maj7", "dom7", "m7", "m7b5"];

// Every mode is the major scale started from a different degree (offset).
export const MODES = {
  major: { label: "Major (Ionian)", offset: 0 },
  dorian: { label: "Dorian", offset: 1 },
  phrygian: { label: "Phrygian", offset: 2 },
  lydian: { label: "Lydian", offset: 3 },
  mixolydian: { label: "Mixolydian", offset: 4 },
  minor: { label: "Minor (Aeolian)", offset: 5 },
  locrian: { label: "Locrian", offset: 6 },
};

function modeSteps(mode) {
  const o = MODES[mode].offset;
  return IONIAN.map((_, i) => (IONIAN[(i + o) % 7] - IONIAN[o] + 12) % 12);
}

/** "major" or "minor" family, decided by the mode's 3rd. */
export function modeFamily(mode) {
  return modeSteps(mode)[2] === 4 ? "major" : "minor";
}

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII"];

function romanFor(degree, mode, triadQuality) {
  const alt = modeSteps(mode)[degree] - IONIAN[degree];
  const acc = alt < 0 ? "♭".repeat(-alt) : "♯".repeat(alt);
  let numeral = NUMERALS[degree];
  if (triadQuality !== "maj") numeral = numeral.toLowerCase();
  if (triadQuality === "dim") numeral += "°";
  return acc + numeral;
}

// Which scale degrees naturally follow each degree (0-indexed).
const MAJOR_NEXT = {
  0: [1, 2, 3, 4, 5, 6],
  1: [4, 6],
  2: [3, 5],
  3: [0, 1, 4],
  4: [0, 5],
  5: [1, 3, 4],
  6: [0, 2],
};
const MINOR_NEXT = {
  0: [1, 2, 3, 4, 5, 6],
  1: [4, 6],
  2: [3, 5],
  3: [0, 1, 4, 6],
  4: [0, 5],
  5: [1, 3, 6],
  6: [0, 2],
};

// Circle of fifths: outer ring majors, inner ring relative minors.
export const CIRCLE = [
  { major: "C", minor: "A" },
  { major: "G", minor: "E" },
  { major: "D", minor: "B" },
  { major: "A", minor: "F#" },
  { major: "E", minor: "C#" },
  { major: "B", minor: "G#" },
  { major: "F#", minor: "D#" },
  { major: "Db", minor: "Bb" },
  { major: "Ab", minor: "F" },
  { major: "Eb", minor: "C" },
  { major: "Bb", minor: "G" },
  { major: "F", minor: "D" },
];

function parseNote(name) {
  const letter = name[0];
  let acc = 0;
  for (const ch of name.slice(1)) {
    if (ch === "#") acc += 1;
    if (ch === "b") acc -= 1;
  }
  return { letter, acc, pc: (LETTER_PC[letter] + acc + 12) % 12 };
}

function accidentalStr(n) {
  if (n > 0) return "#".repeat(n);
  if (n < 0) return "b".repeat(-n);
  return "";
}

/** Correctly-spelled 7-note scale for a tonic + mode. */
export function getScale(tonic, mode) {
  const { letter, pc } = parseNote(tonic);
  const steps = modeSteps(mode);
  const startIdx = LETTERS.indexOf(letter);
  return steps.map((step, i) => {
    const l = LETTERS[(startIdx + i) % 7];
    const target = (pc + step) % 12;
    let diff = target - LETTER_PC[l];
    if (diff > 6) diff -= 12;
    if (diff < -6) diff += 12;
    return { name: l + accidentalStr(diff), pc: target };
  });
}

const TRIAD_OFFSETS = { maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6] };
const TRIAD_SUFFIX = { maj: "", min: "m", dim: "dim" };
const SEVENTH_OFFSETS = {
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  dom7: [0, 4, 7, 10],
  m7b5: [0, 3, 6, 10],
};
const SEVENTH_SUFFIX = { maj7: "maj7", m7: "m7", dom7: "7", m7b5: "m7♭5" };

/** Diatonic chords of a key. Each has name, roman, quality (triad family), noteNames and midi. */
export function getDiatonicChords(tonic, mode, sevenths = false) {
  const scale = getScale(tonic, mode);
  const o = MODES[mode].offset;
  return scale.map((root, i) => {
    const quality = TRIAD_BY_DEGREE[(i + o) % 7];
    const seventhQ = SEVENTH_BY_DEGREE[(i + o) % 7];
    const toneCount = sevenths ? 4 : 3;
    const tones = Array.from({ length: toneCount }, (_, k) => scale[(i + 2 * k) % 7]);
    // Build midi from root near C4, stacking upward.
    const base = 60 + root.pc - (root.pc > 7 ? 12 : 0);
    const offsets = sevenths ? SEVENTH_OFFSETS[seventhQ] : TRIAD_OFFSETS[quality];
    const suffix = sevenths ? SEVENTH_SUFFIX[seventhQ] : TRIAD_SUFFIX[quality];
    return {
      degree: i,
      name: root.name + suffix,
      roman: sevenths
        ? romanFor(i, mode, quality).replace("°", seventhQ === "m7b5" ? "ø" : "°") + "7"
        : romanFor(i, mode, quality),
      quality,
      noteNames: tones.map((t) => t.name),
      midi: offsets.map((off) => base + off),
    };
  });
}

/** Degrees that naturally follow the given degree. */
export function nextDegrees(degree, mode) {
  const table = modeFamily(mode) === "major" ? MAJOR_NEXT : MINOR_NEXT;
  return table[degree] ?? [];
}

/** Function label for a degree, for teaching purposes. */
export function degreeFunction(degree, mode) {
  const majorFns = ["Tonic", "Subdominant", "Tonic", "Subdominant", "Dominant", "Tonic", "Dominant"];
  const minorFns = ["Tonic", "Subdominant", "Tonic", "Subdominant", "Dominant", "Subdominant", "Dominant"];
  return (modeFamily(mode) === "major" ? majorFns : minorFns)[degree];
}

/** Pitch class of the parent major key (whose notes this mode borrows). */
export function parentMajorPc(tonic, mode) {
  return (parseNote(tonic).pc - IONIAN[MODES[mode].offset] + 12) % 12;
}

export function notePc(name) {
  return parseNote(name).pc;
}

export function midiToNoteName(midi) {
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return names[midi % 12] + (Math.floor(midi / 12) - 1);
}
