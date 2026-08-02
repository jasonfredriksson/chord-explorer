const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_STEPS = [0, 2, 3, 5, 7, 8, 10];

const MAJOR_QUALITIES = ["maj", "min", "min", "maj", "maj", "min", "dim"];
const MINOR_QUALITIES = ["min", "dim", "maj", "min", "min", "maj", "maj"];

const MAJOR_ROMANS = ["I", "ii", "iii", "IV", "V", "vi", "vii°"];
const MINOR_ROMANS = ["i", "ii°", "III", "iv", "v", "VI", "VII"];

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
  const steps = mode === "major" ? MAJOR_STEPS : MINOR_STEPS;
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

/** Diatonic triads of a key. Each has name, roman, quality, notes (names) and midi. */
export function getDiatonicChords(tonic, mode) {
  const scale = getScale(tonic, mode);
  const qualities = mode === "major" ? MAJOR_QUALITIES : MINOR_QUALITIES;
  const romans = mode === "major" ? MAJOR_ROMANS : MINOR_ROMANS;
  return scale.map((root, i) => {
    const quality = qualities[i];
    const tones = [scale[i], scale[(i + 2) % 7], scale[(i + 4) % 7]];
    // Build midi from root near C4, stacking upward.
    const base = 60 + root.pc - (root.pc > 7 ? 12 : 0);
    const midi = TRIAD_OFFSETS[quality].map((o) => base + o);
    const suffix = quality === "maj" ? "" : quality === "min" ? "m" : "dim";
    return {
      degree: i,
      name: root.name + suffix,
      roman: romans[i],
      quality,
      noteNames: tones.map((t) => t.name),
      midi,
    };
  });
}

/** Degrees that naturally follow the given degree. */
export function nextDegrees(degree, mode) {
  const table = mode === "major" ? MAJOR_NEXT : MINOR_NEXT;
  return table[degree] ?? [];
}

/** Function label for a degree, for teaching purposes. */
export function degreeFunction(degree, mode) {
  const majorFns = ["Tonic", "Subdominant", "Tonic", "Subdominant", "Dominant", "Tonic", "Dominant"];
  const minorFns = ["Tonic", "Subdominant", "Tonic", "Subdominant", "Dominant", "Subdominant", "Dominant"];
  return (mode === "major" ? majorFns : minorFns)[degree];
}

export function midiToNoteName(midi) {
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return names[midi % 12] + (Math.floor(midi / 12) - 1);
}
