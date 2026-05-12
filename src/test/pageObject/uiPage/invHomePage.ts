import { expect, Page } from "@playwright/test";


export default class InvHomePage {
  readonly greetText = this.page.locator('p:has-text("Welcome,")');
  readonly supportInfoText = this.page.getByText('Support Information');
  selectedOrg: string = "";

  constructor(private readonly page: Page) {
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
    await expect(this.page).not.toHaveURL(/selectorganization/i, { timeout: 15000 });
    await this.page.waitForLoadState('load');
    this.selectedOrg = orgName;
  }

  async confirmTheOrgPage(orgName: string) {
    await this.page.waitForLoadState('load');
    await expect(this.orgPageHeader(orgName)).toBeVisible();
  }

}