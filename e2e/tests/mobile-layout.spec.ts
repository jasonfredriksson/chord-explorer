import { test, expect } from "./fixtures";
import { CircleOfFifthsPage } from "../pages/circle/CircleOfFifthsPage";
import { ChordPalettePage } from "../pages/palette/ChordPalettePage";
import { ProgressionBuilderPage } from "../pages/progression/ProgressionBuilderPage";

test.describe("Mobile layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("playback controls stay reachable after adding a chord", async ({
    healablePage,
    testData,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const progression = new ProgressionBuilderPage(healablePage);

    await test.step("Open the app on a phone-sized viewport", () => circle.navigate());

    await test.step("Add the tonic chord", () => palette.clickChord(0));

    await test.step("Play stays in view with the new progression chip", async () => {
      await expect(progression.playButtonLocator).toBeVisible();
      await expect(progression.playButtonLocator).toBeInViewport();
      await expect(progression.progressionChordName(0)).toHaveText(
        testData.progression.firstChord
      );
      await expect(progression.builder).toBeInViewport();
    });
  });
});
