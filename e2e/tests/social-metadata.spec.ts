import { test, expect } from "./fixtures";
import { CircleOfFifthsPage } from "../pages/circle/CircleOfFifthsPage";
import { ChordPalettePage } from "../pages/palette/ChordPalettePage";

test.describe("Social metadata", () => {
  test("publishes Open Graph tags and descriptive chord names", async ({ healablePage }) => {
    const circle = new CircleOfFifthsPage(healablePage);
    const palette = new ChordPalettePage(healablePage);
    await circle.navigate();

    await expect(circle.meta('meta[property="og:title"]')).toHaveAttribute("content", "Chord Explorer");
    await expect(circle.meta('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://jasonautomates.com/screenshots/chord-explorer/home.webp",
    );
    await expect(circle.meta('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://chord-explorer.jasonautomates.com/",
    );
    await expect(circle.meta('meta[name="description"]')).toHaveAttribute("content", /circle of fifths/);

    const label = await palette.chordCards().first().getAttribute("aria-label");
    expect(label).toContain("Add to progression");
    expect(label ?? "").toMatch(/^[IViv]/);
  });
});
