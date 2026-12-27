import { Locator } from "@playwright/test";
import { HealablePage } from "playwright-self-healing";
import { BasePage } from "../base/BasePage";

export class ProgressionBuilderPage extends BasePage {
  constructor(healablePage: HealablePage) {
    super(healablePage);
  }

  // Interactive — healing active
  get playButton() {
    return this.healablePage.getByTestId("play-progression");
  }

  get clearButton() {
    return this.healablePage.getByTestId("clear-progression");
  }

  progressionChord(index: number) {
    return this.healablePage.getByTestId(`progression-chord-${index}`);
  }

  // Read-only — plain Locators for assertions, counts, and nth()
  get builder(): Locator {
    return this.page.getByTestId("progression-builder");
  }

  get emptyMessage(): Locator {
    return this.page.getByTestId("progression-empty");
  }

  get playButtonLocator(): Locator {
    return this.page.getByTestId("play-progression");
  }

  get clearButtonLocator(): Locator {
    return this.page.getByTestId("clear-progression");
  }

  progressionChords(): Locator {
    return this.page.locator('[data-testid^="progression-chord-"]');
  }

  progressionChordName(index: number): Locator {
    return this.page.getByTestId(`progression-chord-${index}`).locator(".font-bold");
  }

  async progressionNames(): Promise<string[]> {
    const chords = this.progressionChords();
    const count = await chords.count();
    const names: string[] = [];
    for (let i = 0; i < count; i++) {
      names.push((await chords.nth(i).locator(".font-bold").innerText()).trim());
    }
    return names;
  }

  async clear() {
    await this.clearButton.click();
  }

  async play() {
    await this.playButton.click();
  }

  async removeChord(index: number) {
    await this.progressionChord(index).click();
  }

  async moveChord(index: number, direction: "left" | "right") {
    await this.progressionChord(index).focus();
    await this.progressionChord(index).press(direction === "left" ? "ArrowLeft" : "ArrowRight");
  }
}
