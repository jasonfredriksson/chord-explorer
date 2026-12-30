import { Locator } from "@playwright/test";
import { HealablePage } from "playwright-self-healing";
import { BasePage } from "../base/BasePage";

export class ChordPalettePage extends BasePage {
  constructor(healablePage: HealablePage) {
    super(healablePage);
  }

  // Interactive — healing active
  chordCard(degree: number) {
    return this.healablePage.getByTestId(`chord-card-${degree}`);
  }

  presetButton(testId: string) {
    return this.healablePage.getByTestId(testId);
  }

  // Read-only — plain Locators; .nth()/.count() are not on HealableLocator
  chordCards(): Locator {
    return this.page.locator('[data-testid^="chord-card-"]');
  }

  chordName(degree: number): Locator {
    return this.page.getByTestId(`chord-card-${degree}`).locator(".text-lg");
  }

  suggestedCards(): Locator {
    return this.page.locator('[data-testid^="chord-card-"][data-suggested="true"]');
  }

  async chordNames(): Promise<string[]> {
    const cards = this.chordCards();
    const count = await cards.count();
    const names: string[] = [];
    for (let i = 0; i < count; i++) {
      names.push((await cards.nth(i).locator(".text-lg").innerText()).trim());
    }
    return names;
  }

  async clickChord(degree: number) {
    await this.chordCard(degree).click();
  }

  async loadPreset(testId: string) {
    await this.presetButton(testId).click();
  }

  async cardLabels(): Promise<{ visible: string; accessible: string }[]> {
    return this.chordCards().evaluateAll((cards) =>
      cards.map((card) => ({
        visible: (card.textContent || "").trim().split(/\s+/).join(" "),
        accessible: (card.getAttribute("aria-label") || "").trim().split(/\s+/).join(" "),
      })),
    );
  }
}
