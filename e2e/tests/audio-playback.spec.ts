import { test, expect } from "./fixtures";
import { CircleOfFifthsPage } from "../pages/circle/CircleOfFifthsPage";
import { ChordPalettePage } from "../pages/palette/ChordPalettePage";
import { ProgressionBuilderPage } from "../pages/progression/ProgressionBuilderPage";

async function oscillatorStarts(page: { evaluate: (fn: () => number) => Promise<number> }) {
  return page.evaluate(() => window.__oscillatorStarts ?? 0);
}

test.describe("Audio playback", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__oscillatorStarts = 0;
      const original = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        window.__oscillatorStarts = (window.__oscillatorStarts ?? 0) + 1;
        return original.apply(this, args);
      };
    });
  });

  test("stop cancels chords that have not started yet", async ({ healablePage }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const progression = new ProgressionBuilderPage(healablePage);

    await test.step("Open the app and load the pop preset", async () => {
      await circle.navigate();
      await palette.loadPreset("preset-0-4-5-3-major");
    });

    await test.step("Start playback, then stop before the progression finishes", async () => {
      await progression.play();
      await expect(progression.playButtonLocator).toHaveAttribute("aria-label", "Stop progression");
      await healablePage.page.waitForTimeout(400);
      const startsAfterPlay = await oscillatorStarts(healablePage.page);
      expect(startsAfterPlay).toBeGreaterThan(0);
      await progression.play();
      await expect(progression.playButtonLocator).toHaveAttribute("aria-label", "Play progression");
      await healablePage.page.waitForTimeout(1800);
      const startsAfterStop = await oscillatorStarts(healablePage.page);
      expect(startsAfterStop).toBe(startsAfterPlay);
    });
  });

  test("clear during playback stops audio and restores the Play button", async ({
    healablePage,
  }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    const progression = new ProgressionBuilderPage(healablePage);

    await test.step("Open the app and load the pop preset", async () => {
      await circle.navigate();
      await palette.loadPreset("preset-0-4-5-3-major");
    });

    await test.step("Clear while the progression is playing", async () => {
      await progression.play();
      await expect(progression.playButtonLocator).toHaveAttribute("aria-label", "Stop progression");
      await healablePage.page.waitForTimeout(300);
      const startsAfterPlay = await oscillatorStarts(healablePage.page);
      await progression.clear();
      await expect(progression.emptyMessage).toBeVisible();
      await expect(progression.playButtonLocator).toHaveAttribute("aria-label", "Play progression");
      await expect(progression.playButtonLocator).toBeDisabled();
      await healablePage.page.waitForTimeout(1800);
      expect(await oscillatorStarts(healablePage.page)).toBe(startsAfterPlay);
    });
  });
});
