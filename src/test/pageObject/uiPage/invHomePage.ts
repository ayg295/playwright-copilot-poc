import { expect, Page } from "@playwright/test";


export default class InvHomePage {
  readonly greetText = this.page.locator('p:has-text("Welcome,")');
  readonly supportInfoText = this.page.getByText('Support Information');

  constructor(private page: Page) {
  }

  //For Dynamic locators, using method as TS getters are not allowing parameters.
  organization(orgName: string) {
    return this.page.getByText(orgName, { exact: true });
  }

  pagePaths() {
    return this.page.locator('li');
  }

  orgPageHeader(orgName: string) {
    return this.page.locator('li').filter({ hasText: orgName });
  }
  
  async signedIn(): Promise<boolean> {
    await this.greetText.waitFor();
    return await this.greetText.isVisible();
  }

  async goToInventoryHomePage() {
    await this.page.goto('selectorganization');
    await this.page.waitForURL('**/selectorganization');
  }

  async selectOrgFromHomePage(orgName: string) {
    await this.organization(orgName).click();
    await this.page.waitForURL('');
    await expect(this.page).not.toHaveURL(/selectorganization/i);
    await this.page.waitForLoadState();
  }

  async confirmTheOrgPage(orgName: string) {
    await this.page.waitForLoadState('load');
    await expect(this.orgPageHeader(orgName)).toBeVisible();
  }

}