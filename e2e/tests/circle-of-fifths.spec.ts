import { test, expect } from "./fixtures";
import { CircleOfFifthsPage } from "../pages/circle/CircleOfFifthsPage";
import { ChordPalettePage } from "../pages/palette/ChordPalettePage";

test.describe("Circle of Fifths", () => {
  test("selecting a major key updates the displayed chords", async ({
    healablePage,
    testData,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const gMajor = testData.keys.g_major;

    await test.step("Open the app", () => circle.navigate());
    await test.step(`Select ${gMajor.tonic} major`, () =>
      circle.selectKey(gMajor.ring, gMajor.tonic));

    await test.step("Chords and center label follow G major", async () => {
      await expect(circle.centerTonic).toHaveText(gMajor.tonic);
      await expect(circle.centerMode).toHaveText(gMajor.modeLabel);
      await expect(circle.chordsHeading).toHaveText(gMajor.chordsHeading);
      expect(await palette.chordNames()).toEqual(gMajor.chords);
    });
  });

  test("selecting a minor key on the inner ring updates the displayed chords", async ({
    healablePage,
    testData,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const aMinor = testData.keys.a_minor;

    await test.step("Open the app", () => circle.navigate());
    await test.step(`Select ${aMinor.tonic} minor`, () =>
      circle.selectKey(aMinor.ring, aMinor.tonic));

    await test.step("Chords and center label follow A minor", async () => {
      await expect(circle.centerTonic).toHaveText(`${aMinor.tonic}m`);
      await expect(circle.centerMode).toHaveText(aMinor.modeLabel);
      await expect(circle.chordsHeading).toHaveText(aMinor.chordsHeading);
      expect(await palette.chordNames()).toEqual(aMinor.chords);
    });
  });

  test("mode buttons rewrite the palette while keeping the tonic", async ({
    healablePage,
    testData,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const dorian = testData.modes.dorian;

    await test.step("Open the app", () => circle.navigate());
    await test.step(`Switch to ${dorian.label}`, () => circle.selectMode(dorian.id));

    await test.step("C Dorian chords replace C major", async () => {
      await expect(circle.centerTonic).toHaveText(testData.app.defaultTonic);
      await expect(circle.centerMode).toHaveText(dorian.label);
      await expect(circle.chordsHeading).toHaveText(dorian.chordsHeading);
      expect(await palette.chordNames()).toEqual(dorian.chords);
    });
  });

  test("flat-key selection and seventh chords stay in sync", async ({
    healablePage,
    testData,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const fMajor = testData.keys.f_major;

    await test.step("Open the app", () => circle.navigate());
    await test.step("Select F major and enable sevenths", async () => {
      await circle.selectKey(fMajor.ring, fMajor.tonic);
      await circle.enableSevenths();
    });

    await test.step("F major seventh chords are shown", async () => {
      await expect(circle.chordsHeading).toHaveText(fMajor.chordsHeading);
      expect(await palette.chordNames()).toEqual([
        "Fmaj7",
        "Gm7",
        "Am7",
        "Bbmaj7",
        "C7",
        "Dm7",
        "Em7♭5",
      ]);
    });
  });
});
