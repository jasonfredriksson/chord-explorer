import { test, expect } from "./fixtures";
import { CircleOfFifthsPage } from "../pages/circle/CircleOfFifthsPage";
import { ChordPalettePage } from "../pages/palette/ChordPalettePage";

test("chord card accessible names contain the visible card text", async ({ healablePage }) => {
  const circle = new CircleOfFifthsPage(healablePage);
  const palette = new ChordPalettePage(healablePage);
  await circle.navigate();
  await expect(palette.chordCards()).toHaveCount(7);
  for (const { visible, accessible } of await palette.cardLabels()) {
    expect(visible.length).toBeGreaterThan(0);
    expect(accessible.startsWith(visible)).toBe(true);
  }
});
