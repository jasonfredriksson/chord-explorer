import { describe, expect, it } from "vitest";
import {
  CIRCLE,
  MODES,
  degreeFunction,
  getDiatonicChords,
  getScale,
  midiToNoteName,
  modeFamily,
  nextDegrees,
  notePc,
  parentMajorPc,
} from "./theory.js";

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const MODE_KEYS = Object.keys(MODES);

function scaleNames(tonic, mode) {
  return getScale(tonic, mode).map((n) => n.name);
}

function chordNames(tonic, mode, sevenths = false) {
  return getDiatonicChords(tonic, mode, sevenths).map((c) => c.name);
}

function romans(tonic, mode, sevenths = false) {
  return getDiatonicChords(tonic, mode, sevenths).map((c) => c.roman);
}

describe("MODES and CIRCLE", () => {
  it("exposes the seven diatonic modes with major-scale offsets", () => {
    expect(MODE_KEYS).toEqual([
      "major",
      "dorian",
      "phrygian",
      "lydian",
      "mixolydian",
      "minor",
      "locrian",
    ]);
    expect(MODES.major).toEqual({ label: "Major (Ionian)", offset: 0 });
    expect(MODES.minor).toEqual({ label: "Minor (Aeolian)", offset: 5 });
    expect(MODES.locrian.offset).toBe(6);
  });

  it("lists twelve fifth-related major/minor pairs around the circle", () => {
    expect(CIRCLE).toHaveLength(12);
    expect(CIRCLE[0]).toEqual({ major: "C", minor: "A" });
    expect(CIRCLE.map((slot) => slot.major)).toEqual([
      "C",
      "G",
      "D",
      "A",
      "E",
      "B",
      "F#",
      "Db",
      "Ab",
      "Eb",
      "Bb",
      "F",
    ]);
    for (const slot of CIRCLE) {
      expect(notePc(slot.minor)).toBe((notePc(slot.major) + 9) % 12);
    }
  });
});

describe("note spelling and enharmonics", () => {
  it("maps natural, sharp, and flat names to pitch classes", () => {
    expect(notePc("C")).toBe(0);
    expect(notePc("B")).toBe(11);
    expect(notePc("C#")).toBe(1);
    expect(notePc("Db")).toBe(1);
    expect(notePc("F#")).toBe(6);
    expect(notePc("Gb")).toBe(6);
    expect(notePc("E#")).toBe(5);
    expect(notePc("Fb")).toBe(4);
    expect(notePc("Cb")).toBe(11);
    expect(notePc("B#")).toBe(0);
  });

  it("treats enharmonic tonics as the same pitch class with different spellings", () => {
    expect(notePc("F#")).toBe(notePc("Gb"));
    expect(scaleNames("F#", "major")).toEqual(["F#", "G#", "A#", "B", "C#", "D#", "E#"]);
    expect(scaleNames("Gb", "major")).toEqual(["Gb", "Ab", "Bb", "Cb", "Db", "Eb", "F"]);
    expect(getScale("F#", "major").map((n) => n.pc)).toEqual(
      getScale("Gb", "major").map((n) => n.pc)
    );
  });

  it("spells midi notes with sharps and scientific octave numbers", () => {
    expect(midiToNoteName(60)).toBe("C4");
    expect(midiToNoteName(61)).toBe("C#4");
    expect(midiToNoteName(69)).toBe("A4");
    expect(midiToNoteName(0)).toBe("C-1");
    expect(midiToNoteName(127)).toBe("G9");
    expect(midiToNoteName(59)).toBe("B3");
  });
});

describe("getScale", () => {
  it("builds the C major scale with natural spellings", () => {
    expect(scaleNames("C", "major")).toEqual(["C", "D", "E", "F", "G", "A", "B"]);
    expect(getScale("C", "major").map((n) => n.pc)).toEqual([0, 2, 4, 5, 7, 9, 11]);
  });

  it("spells every C mode with one letter per degree", () => {
    expect(scaleNames("C", "dorian")).toEqual(["C", "D", "Eb", "F", "G", "A", "Bb"]);
    expect(scaleNames("C", "phrygian")).toEqual(["C", "Db", "Eb", "F", "G", "Ab", "Bb"]);
    expect(scaleNames("C", "lydian")).toEqual(["C", "D", "E", "F#", "G", "A", "B"]);
    expect(scaleNames("C", "mixolydian")).toEqual(["C", "D", "E", "F", "G", "A", "Bb"]);
    expect(scaleNames("C", "minor")).toEqual(["C", "D", "Eb", "F", "G", "Ab", "Bb"]);
    expect(scaleNames("C", "locrian")).toEqual(["C", "Db", "Eb", "F", "Gb", "Ab", "Bb"]);
  });

  it("uses flats in flat keys and sharps in sharp keys", () => {
    expect(scaleNames("F", "major")).toEqual(["F", "G", "A", "Bb", "C", "D", "E"]);
    expect(scaleNames("Bb", "major")).toEqual(["Bb", "C", "D", "Eb", "F", "G", "A"]);
    expect(scaleNames("Eb", "major")).toEqual(["Eb", "F", "G", "Ab", "Bb", "C", "D"]);
    expect(scaleNames("G", "major")).toEqual(["G", "A", "B", "C", "D", "E", "F#"]);
    expect(scaleNames("D", "major")).toEqual(["D", "E", "F#", "G", "A", "B", "C#"]);
    expect(scaleNames("B", "major")).toEqual(["B", "C#", "D#", "E", "F#", "G#", "A#"]);
  });

  it("spells theoretical keys that need E# or Cb", () => {
    expect(scaleNames("F#", "major")).toContain("E#");
    expect(scaleNames("Db", "major")).toEqual(["Db", "Eb", "F", "Gb", "Ab", "Bb", "C"]);
    expect(scaleNames("D#", "minor")).toEqual(["D#", "E#", "F#", "G#", "A#", "B", "C#"]);
  });

  it("returns seven notes whose letters walk the musical alphabet", () => {
    for (const slot of CIRCLE) {
      for (const tonic of [slot.major, slot.minor]) {
        for (const mode of MODE_KEYS) {
          const scale = getScale(tonic, mode);
          expect(scale).toHaveLength(7);
          const start = LETTERS.indexOf(tonic[0]);
          scale.forEach((note, i) => {
            expect(note.name[0]).toBe(LETTERS[(start + i) % 7]);
            expect(note.pc).toBeGreaterThanOrEqual(0);
            expect(note.pc).toBeLessThan(12);
          });
          expect(new Set(scale.map((n) => n.pc)).size).toBe(7);
        }
      }
    }
  });

  it("starts every scale on the requested tonic pitch class", () => {
    for (const tonic of ["C", "F#", "Db", "A", "Bb", "G#"]) {
      for (const mode of MODE_KEYS) {
        const scale = getScale(tonic, mode);
        expect(scale[0].pc).toBe(notePc(tonic));
        expect(scale[0].name[0]).toBe(tonic[0]);
      }
    }
  });
});

describe("modes", () => {
  it("classifies modes by the quality of the third", () => {
    expect(modeFamily("major")).toBe("major");
    expect(modeFamily("lydian")).toBe("major");
    expect(modeFamily("mixolydian")).toBe("major");
    expect(modeFamily("dorian")).toBe("minor");
    expect(modeFamily("phrygian")).toBe("minor");
    expect(modeFamily("minor")).toBe("minor");
    expect(modeFamily("locrian")).toBe("minor");
  });

  it("finds the parent major key whose notes a mode borrows", () => {
    expect(parentMajorPc("C", "major")).toBe(0);
    expect(parentMajorPc("C", "dorian")).toBe(notePc("Bb"));
    expect(parentMajorPc("C", "phrygian")).toBe(notePc("Ab"));
    expect(parentMajorPc("C", "lydian")).toBe(notePc("G"));
    expect(parentMajorPc("C", "mixolydian")).toBe(notePc("F"));
    expect(parentMajorPc("C", "minor")).toBe(notePc("Eb"));
    expect(parentMajorPc("C", "locrian")).toBe(notePc("Db"));
    expect(parentMajorPc("A", "minor")).toBe(0);
    expect(parentMajorPc("F#", "minor")).toBe(notePc("A"));
  });

  it("shares pitch-class content between a mode and its parent major", () => {
    const parent = getScale("C", "major").map((n) => n.pc).sort((a, b) => a - b);
    expect(getScale("D", "dorian").map((n) => n.pc).sort((a, b) => a - b)).toEqual(parent);
    expect(getScale("E", "phrygian").map((n) => n.pc).sort((a, b) => a - b)).toEqual(parent);
    expect(getScale("F", "lydian").map((n) => n.pc).sort((a, b) => a - b)).toEqual(parent);
    expect(getScale("G", "mixolydian").map((n) => n.pc).sort((a, b) => a - b)).toEqual(parent);
    expect(getScale("A", "minor").map((n) => n.pc).sort((a, b) => a - b)).toEqual(parent);
    expect(getScale("B", "locrian").map((n) => n.pc).sort((a, b) => a - b)).toEqual(parent);
  });
});

describe("diatonic chords", () => {
  it("builds C major triads with qualities and note names", () => {
    const chords = getDiatonicChords("C", "major");
    expect(chords).toHaveLength(7);
    expect(chordNames("C", "major")).toEqual(["C", "Dm", "Em", "F", "G", "Am", "Bdim"]);
    expect(chords.map((c) => c.quality)).toEqual([
      "maj",
      "min",
      "min",
      "maj",
      "maj",
      "min",
      "dim",
    ]);
    expect(chords[0].noteNames).toEqual(["C", "E", "G"]);
    expect(chords[6].noteNames).toEqual(["B", "D", "F"]);
    expect(chords.map((c) => c.degree)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("builds C natural minor triads", () => {
    expect(chordNames("C", "minor")).toEqual([
      "Cm",
      "Ddim",
      "Eb",
      "Fm",
      "Gm",
      "Ab",
      "Bb",
    ]);
  });

  it("builds characteristic chords for the other C modes", () => {
    expect(chordNames("C", "dorian")).toEqual(["Cm", "Dm", "Eb", "F", "Gm", "Adim", "Bb"]);
    expect(chordNames("C", "phrygian")).toEqual([
      "Cm",
      "Db",
      "Eb",
      "Fm",
      "Gdim",
      "Ab",
      "Bbm",
    ]);
    expect(chordNames("C", "lydian")).toEqual(["C", "D", "Em", "F#dim", "G", "Am", "Bm"]);
    expect(chordNames("C", "mixolydian")).toEqual([
      "C",
      "Dm",
      "Edim",
      "F",
      "Gm",
      "Am",
      "Bb",
    ]);
    expect(chordNames("C", "locrian")).toEqual([
      "Cdim",
      "Db",
      "Ebm",
      "Fm",
      "Gb",
      "Ab",
      "Bbm",
    ]);
  });

  it("builds seventh chords and half-diminished spellings", () => {
    expect(chordNames("C", "major", true)).toEqual([
      "Cmaj7",
      "Dm7",
      "Em7",
      "Fmaj7",
      "G7",
      "Am7",
      "Bm7♭5",
    ]);
    expect(chordNames("C", "minor", true)).toEqual([
      "Cm7",
      "Dm7♭5",
      "Ebmaj7",
      "Fm7",
      "Gm7",
      "Abmaj7",
      "Bb7",
    ]);
    expect(getDiatonicChords("C", "major", true)[0].noteNames).toEqual(["C", "E", "G", "B"]);
    expect(getDiatonicChords("C", "major", true)[4].midi).toHaveLength(4);
  });

  it("places chord midi notes near middle C and stacks upward", () => {
    const chords = getDiatonicChords("C", "major");
    expect(chords[0].midi).toEqual([60, 64, 67]);
    expect(chords[1].midi).toEqual([62, 65, 69]);
    expect(chords[5].midi).toEqual([57, 60, 64]);
    expect(chords[6].midi).toEqual([59, 62, 65]);
    for (const chord of chords) {
      expect(chord.midi[0] % 12).toBe(notePc(chord.noteNames[0]));
      expect(chord.midi[1]).toBeGreaterThan(chord.midi[0]);
      expect(chord.midi[2]).toBeGreaterThan(chord.midi[1]);
    }
  });

  it("keeps relative major and minor sharing the same pitch collection", () => {
    const cMajorPcs = new Set(getScale("C", "major").map((n) => n.pc));
    const aMinorPcs = new Set(getScale("A", "minor").map((n) => n.pc));
    expect(aMinorPcs).toEqual(cMajorPcs);
    expect(chordNames("A", "minor")).toEqual(["Am", "Bdim", "C", "Dm", "Em", "F", "G"]);
  });

  it("spells diatonic chords in sharp and flat circle keys", () => {
    expect(chordNames("G", "major")).toEqual(["G", "Am", "Bm", "C", "D", "Em", "F#dim"]);
    expect(chordNames("F", "major")).toEqual(["F", "Gm", "Am", "Bb", "C", "Dm", "Edim"]);
    expect(chordNames("F#", "major")).toEqual([
      "F#",
      "G#m",
      "A#m",
      "B",
      "C#",
      "D#m",
      "E#dim",
    ]);
    expect(chordNames("Db", "major")).toEqual([
      "Db",
      "Ebm",
      "Fm",
      "Gb",
      "Ab",
      "Bbm",
      "Cdim",
    ]);
  });
});

describe("roman numerals", () => {
  it("labels C major triads with standard case and the diminished mark", () => {
    expect(romans("C", "major")).toEqual(["I", "ii", "iii", "IV", "V", "vi", "vii°"]);
  });

  it("uses flats for modal degrees that sit below the major scale", () => {
    expect(romans("C", "minor")).toEqual(["i", "ii°", "♭III", "iv", "v", "♭VI", "♭VII"]);
    expect(romans("C", "dorian")).toEqual(["i", "ii", "♭III", "IV", "v", "vi°", "♭VII"]);
    expect(romans("C", "phrygian")).toEqual(["i", "♭II", "♭III", "iv", "v°", "♭VI", "♭vii"]);
    expect(romans("C", "lydian")).toEqual(["I", "II", "iii", "♯iv°", "V", "vi", "vii"]);
    expect(romans("C", "mixolydian")).toEqual(["I", "ii", "iii°", "IV", "v", "vi", "♭VII"]);
    expect(romans("C", "locrian")).toEqual(["i°", "♭II", "♭iii", "iv", "♭V", "♭VI", "♭vii"]);
  });

  it("appends 7 and uses ø for half-diminished sevenths", () => {
    expect(romans("C", "major", true)).toEqual([
      "I7",
      "ii7",
      "iii7",
      "IV7",
      "V7",
      "vi7",
      "viiø7",
    ]);
    expect(romans("C", "minor", true)).toEqual([
      "i7",
      "iiø7",
      "♭III7",
      "iv7",
      "v7",
      "♭VI7",
      "♭VII7",
    ]);
    expect(romans("C", "locrian", true)[0]).toBe("iø7");
  });

  it("keeps roman analysis independent of tonic spelling", () => {
    expect(romans("G", "major")).toEqual(romans("C", "major"));
    expect(romans("F#", "minor")).toEqual(romans("A", "minor"));
    expect(romans("Bb", "dorian")).toEqual(romans("C", "dorian"));
  });
});

describe("next-chord suggestions", () => {
  it("suggests every other degree after the tonic in major and minor families", () => {
    expect(nextDegrees(0, "major")).toEqual([1, 2, 3, 4, 5, 6]);
    expect(nextDegrees(0, "minor")).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("follows common-practice major motion, including V resolving to I or vi", () => {
    expect(nextDegrees(1, "major")).toEqual([4, 6]);
    expect(nextDegrees(2, "major")).toEqual([3, 5]);
    expect(nextDegrees(3, "major")).toEqual([0, 1, 4]);
    expect(nextDegrees(4, "major")).toEqual([0, 5]);
    expect(nextDegrees(5, "major")).toEqual([1, 3, 4]);
    expect(nextDegrees(6, "major")).toEqual([0, 2]);
  });

  it("uses the minor table for minor-family modes, including iv going to VII", () => {
    expect(nextDegrees(3, "minor")).toEqual([0, 1, 4, 6]);
    expect(nextDegrees(5, "minor")).toEqual([1, 3, 6]);
    expect(nextDegrees(4, "dorian")).toEqual([0, 5]);
    expect(nextDegrees(3, "lydian")).toEqual([0, 1, 4]);
    expect(nextDegrees(5, "mixolydian")).toEqual([1, 3, 4]);
    expect(nextDegrees(3, "locrian")).toEqual([0, 1, 4, 6]);
  });

  it("returns an empty list for degrees outside 0–6", () => {
    expect(nextDegrees(7, "major")).toEqual([]);
    expect(nextDegrees(-1, "minor")).toEqual([]);
    expect(nextDegrees(99, "dorian")).toEqual([]);
  });
});

describe("degree functions", () => {
  it("labels tonic, subdominant, and dominant differently in major and minor", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => degreeFunction(d, "major"))).toEqual([
      "Tonic",
      "Subdominant",
      "Tonic",
      "Subdominant",
      "Dominant",
      "Tonic",
      "Dominant",
    ]);
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => degreeFunction(d, "minor"))).toEqual([
      "Tonic",
      "Subdominant",
      "Tonic",
      "Subdominant",
      "Dominant",
      "Subdominant",
      "Dominant",
    ]);
    expect(degreeFunction(5, "lydian")).toBe("Tonic");
    expect(degreeFunction(5, "dorian")).toBe("Subdominant");
  });
});

describe("edge cases", () => {
  it("returns undefined functions for out-of-range degrees", () => {
    expect(degreeFunction(7, "major")).toBeUndefined();
    expect(degreeFunction(-1, "minor")).toBeUndefined();
  });

  it("builds sevenths without changing triad quality or roman accidentals", () => {
    const triads = getDiatonicChords("C", "lydian");
    const sevenths = getDiatonicChords("C", "lydian", true);
    expect(sevenths.map((c) => c.quality)).toEqual(triads.map((c) => c.quality));
    expect(sevenths[3].roman).toBe("♯ivø7");
    expect(sevenths.every((c) => c.noteNames.length === 4)).toBe(true);
  });

  it("keeps every circle key's major scale diatonic and uniquely spelled", () => {
    for (const slot of CIRCLE) {
      const names = scaleNames(slot.major, "major");
      expect(new Set(names).size).toBe(7);
      expect(getDiatonicChords(slot.major, "major")).toHaveLength(7);
      expect(getDiatonicChords(slot.minor, "minor")).toHaveLength(7);
    }
  });
});
