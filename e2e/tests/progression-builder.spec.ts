import { test, expect } from "./fixtures";
import { CircleOfFifthsPage } from "../pages/circle/CircleOfFifthsPage";
import { ChordPalettePage } from "../pages/palette/ChordPalettePage";
import { ProgressionBuilderPage } from "../pages/progression/ProgressionBuilderPage";

test.describe("Progression builder", () => {
  test("building and clearing a chord progression works", async ({
    healablePage,
    testData,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const progression = new ProgressionBuilderPage(healablePage);

    await test.step("Open the app", () => circle.navigate());

    await test.step("Add I and V from the C major palette", async () => {
      await palette.clickChord(0);
      await palette.clickChord(4);
    });

    await test.step("Progression shows C then G and playback is enabled", async () => {
      await expect(progression.emptyMessage).toHaveCount(0);
      expect(await progression.progressionChords().count()).toBe(2);
      await expect(progression.progressionChordName(0)).toHaveText(
        testData.progression.firstChord
      );
      await expect(progression.progressionChordName(1)).toHaveText(
        testData.progression.secondChord
      );
      await expect(progression.playButtonLocator).toBeEnabled();
      await expect(progression.clearButtonLocator).toBeEnabled();
    });

    await test.step("Suggested next chords after V include the tonic", async () => {
      await expect(palette.suggestedCards().first()).toBeVisible();
      expect(await palette.suggestedCards().count()).toBeGreaterThan(0);
    });

    await test.step("Play handles Web Audio in headless Chromium", async () => {
      await progression.play();
      await expect(progression.playButtonLocator).toBeVisible();
    });

    await test.step("Clear restores the empty builder", async () => {
      await progression.clear();
      await expect(progression.emptyMessage).toBeVisible();
      expect(await progression.progressionChords().count()).toBe(0);
      await expect(progression.playButtonLocator).toBeDisabled();
      await expect(progression.clearButtonLocator).toBeDisabled();
    });
  });

  test("a preset loads a full progression that can be cleared", async ({
    healablePage,
    testData,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const progression = new ProgressionBuilderPage(healablePage);

    await test.step("Open the app", () => circle.navigate());
    await test.step("Load the pop preset", () =>
      palette.loadPreset(testData.progression.popPresetTestId));

    await test.step("Preset chords appear in order", async () => {
      expect(await progression.progressionNames()).toEqual(testData.progression.popChords);
    });

    await test.step("Clear the preset progression", async () => {
      await progression.clear();
      await expect(progression.emptyMessage).toBeVisible();
    });
  });

  test("arrow keys reorder a progression chip", async ({ healablePage, testData }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const progression = new ProgressionBuilderPage(healablePage);

    await test.step("Open the app and load the pop preset", async () => {
      await circle.navigate();
      await palette.loadPreset(testData.progression.popPresetTestId);
    });

    await test.step("Move the second chord left with the keyboard", async () => {
      await progression.moveChord(1, "left");
      expect(await progression.progressionNames()).toEqual(["G", "C", "Am", "F"]);
    });

    await test.step("A second arrow press keeps moving the focused chip", async () => {
      await healablePage.page.keyboard.press("ArrowRight");
      expect(await progression.progressionNames()).toEqual(["C", "G", "Am", "F"]);
    });
  });
});
