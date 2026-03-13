import { Page } from "@playwright/test";

export default class InvLoginPage {
  readonly greetText = this.page.locator('p:has-text("Welcome,")');
  
  constructor(private page: Page) {
  }

  async signedIn() {
    await this.page.waitForLoadState('load');
    await this.greetText.waitFor();
    return await this.greetText.isVisible();
  }
}