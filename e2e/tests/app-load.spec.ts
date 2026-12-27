import { test, expect } from "./fixtures";
import { CircleOfFifthsPage } from "../pages/circle/CircleOfFifthsPage";
import { ChordPalettePage } from "../pages/palette/ChordPalettePage";
import { ProgressionBuilderPage } from "../pages/progression/ProgressionBuilderPage";

test.describe("App load", () => {
  test("loads cleanly with zero console or page errors", async ({
    healablePage,
    testData,
    consoleErrors,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const progression = new ProgressionBuilderPage(healablePage);

    await test.step("Open Chord Explorer", () => circle.navigate());

    await test.step("Verify the default C major workspace", async () => {
      await expect(healablePage.page).toHaveTitle(testData.app.title);
      await expect(circle.appHeading).toHaveText(testData.app.heading);
      await expect(circle.circle).toBeVisible();
      await expect(circle.centerTonic).toHaveText(testData.app.defaultTonic);
      await expect(circle.centerMode).toHaveText(testData.app.defaultModeLabel);
      await expect(circle.chordsHeading).toHaveText(testData.app.defaultChordsHeading);
      expect(await palette.chordNames()).toEqual(testData.app.defaultChords);
      await expect(progression.emptyMessage).toBeVisible();
      await expect(progression.emptyMessage).toContainText(testData.progression.emptyMessage);
      await expect(progression.playButtonLocator).toBeDisabled();
      await expect(progression.clearButtonLocator).toBeDisabled();
      await expect(circle.buildCommit).toHaveText(new RegExp(testData.build.commitPattern));
    });

    await test.step("Confirm the circle has twelve major and twelve minor wedges", async () => {
      expect(await circle.majorWedges().count()).toBe(12);
      expect(await circle.minorWedges().count()).toBe(12);
      await expect(circle.majorWedges().first()).toBeVisible();
      await expect(circle.minorWedges().nth(0)).toBeVisible();
    });

    await test.step("No console or page errors on first paint", async () => {
      expect(consoleErrors).toEqual([]);
    });
  });
});
