import { expect, Page } from "@playwright/test";


export default class InvHomePage {
    readonly greetText = this.page.locator('p:has-text("Welcome,")');
    readonly supportInfoText = this.page.getByText('Support Information');
   
  constructor(private page: Page) {
  }

  //For Dynamic locators, using method as TS getters are not allowing parameters.
  organization(org_name: string) {
    return this.page.getByText(org_name, { exact: true });
  }
  pagePaths() {
    return this.page.locator('li');
  }
  orgPageHeader(org_name: string) {
    return this.page.locator('li').filter({ hasText: org_name });
  }

  async goToInventoryHomePage() {
    await this.page.goto(`${process.env.BASEURL}/selectorganization`);
  }

  async clickOnOrgFromHomePage(org_name: string) {
    await this.page.waitForLoadState('load');
    await this.organization(org_name).click();
    await expect(this.page).not.toHaveURL(/.*selectOrganization/);
    await this.page.waitForLoadState('networkidle');
  }

  async confirmTheOrgPage(org_name: string) {
    await this.page.waitForLoadState('load');
    await expect(this.orgPageHeader(org_name)).toBeVisible();
  }

}