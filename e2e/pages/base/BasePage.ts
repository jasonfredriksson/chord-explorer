import { Page } from "@playwright/test";
import { HealablePage } from "playwright-self-healing";

export class BasePage {
  protected readonly healablePage: HealablePage;
  protected readonly page: Page;
  protected readonly baseUrl: string;

  constructor(healablePage: HealablePage) {
    this.healablePage = healablePage;
    this.page = healablePage.page;
    this.baseUrl = process.env.BASE_URL ?? "/";
  }

  async navigate() {
    await this.healablePage.goto(this.baseUrl);
    await this.healablePage.waitForLoadState("networkidle");
  }
}
