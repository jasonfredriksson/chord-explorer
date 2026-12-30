import { Locator } from "@playwright/test";
import { HealablePage } from "playwright-self-healing";
import { BasePage } from "../base/BasePage";

export class CircleOfFifthsPage extends BasePage {

  meta(selector: string) {
    return this.page.locator(selector);
  }

  constructor(healablePage: HealablePage) {
    super(healablePage);
  }

  // Interactive — healing active
  keyWedge(ring: "major" | "minor", tonic: string) {
    return this.healablePage.getByTestId(`circle-key-${ring}-${tonic}`);
  }

  modeButton(modeId: string) {
    return this.healablePage.getByTestId(`mode-${modeId}`);
  }

  get seventhsToggle() {
    return this.healablePage.getByTestId("sevenths-toggle");
  }

  // Read-only — plain Locators for expect() and .count()/.first()/.nth()
  get circle(): Locator {
    return this.page.getByTestId("circle-of-fifths");
  }

  get centerTonic(): Locator {
    return this.page.getByTestId("circle-center-tonic");
  }

  get centerMode(): Locator {
    return this.page.getByTestId("circle-center-mode");
  }

  get chordsHeading(): Locator {
    return this.page.getByTestId("chords-heading");
  }

  get appHeading(): Locator {
    return this.page.getByTestId("app-heading");
  }

  get buildCommit(): Locator {
    return this.page.getByTestId("build-commit");
  }

  majorWedges(): Locator {
    return this.page.locator('[data-testid^="circle-key-major-"]');
  }

  minorWedges(): Locator {
    return this.page.locator('[data-testid^="circle-key-minor-"]');
  }

  async selectKey(ring: "major" | "minor", tonic: string) {
    await this.keyWedge(ring, tonic).click();
  }

  async selectMode(modeId: string) {
    await this.modeButton(modeId).click();
  }

  async enableSevenths() {
    await this.seventhsToggle.check();
  }
}
