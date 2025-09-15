import { Page } from "@playwright/test";
import { actionHelper, loginPage } from "../../commands/getPages";
import { assertHelper } from "../../commands/getPages";

export default class DashboardPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private Elements = {
    //button
    usermenu_button: 'div.gcp-user-menu--chevron[aria-label="Open User Menu"]',
    logout_menu_item: 'li.MuiMenuItem-root:has(.filled-icon:has-text("logout"))',
    //text
    painterHub_text: 'text="Painter Hub"',
    painterHub_paragraph: 'p.MuiTypography-root.MuiTypography-body1.mui-1hw2ll9'
  }

  async clickLogoutButton() {
    if (!(await loginPage.isLoginSuccessful())) {
      throw new Error("User is not logged in.");
    }
    await actionHelper.clickByLocator(this.Elements.usermenu_button);
    await actionHelper.customWait(1);
    await this.page.waitForSelector(this.Elements.logout_menu_item, { timeout: 30000 });
    await actionHelper.clickByLocator(this.Elements.logout_menu_item);
    await actionHelper.customWait(5);
    //To-Do//await this.page.waitForURL(/https:\/\/pcg-automotive-paintershub-jx-staging\.np-collisioncore\.shwaks\.com\//, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  async assertPainterHubApplicationName(applicationName){
    await assertHelper.verifyText(this.Elements.painterHub_paragraph, applicationName);
  }
}
