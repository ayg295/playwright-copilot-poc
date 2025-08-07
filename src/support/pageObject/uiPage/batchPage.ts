import { expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { actionHelper, assertHelper, createBatchPage } from "../../commands/getPages";

export default class CreateBatchPage {
  constructor(private page: Page) { }

  private Elements = {
    
    mixBatchButton: "MIX BATCH", // button
    mixABatchButton: "MIX A BATCH", // button

    // User Menu
    usermenu: '//div[@aria-label="Open User Menu"]//*[name()="svg"]',
    logout: '//p[normalize-space()="Logout"]',

    // Messages
    successMessageText: "//p[normalize-space()='Completed Mix']", // text
    mixBatchText: "//p[@class='MuiTypography-root MuiTypography-body1 mix-batch mui-fyswvn']", // text

    // Fields
    formulaName: "//div[@class='MuiBox-root mui-45mq27']//h6[1]",
    formulaNumber: "//div[@class='MuiBox-root mui-45mq27']//h6[2]",
    product: "//div[@class='MuiBox-root mui-45mq27']//h6[3]",
    mixRatio: "//label[@id='«r2»-label']",
    totalAmounttoMix: "[type='number']",
    amount: "//label[@id='«r5»-label']",
    unitOfMeasure: "uom-icon-button", // testId

  };

  async getElements() {
    return this.Elements;
  }

  async goto() {
    await actionHelper.navigateTo(process.env.create_batch);
  }

  async clickMakeBatch() { // only use this method when making a batch after filling all required fields like amount and uom
    await actionHelper.clickByRole("button", this.Elements.mixBatchButton);
    // Wait for the BFF batch create API call (POST) to complete, which may take up to 50 seconds
    await this.page.waitForResponse(response =>
      response.url().includes("/api/batch/create") &&
      response.request().method() === "POST" &&
      response.status() === 200,
      { timeout: 50000 }
    );
  }

  async verifyCloseBatchMSG(msg: string) {
    await assertHelper.toHaveText(this.Elements.successMessageText, msg, undefined, 10000);
  }

  async clickMixBatchByUFN(ufn) {
    await this.page.locator(`[data-id="${ufn}"]`).getByRole("button", { name: this.Elements.mixABatchButton }).click();
    // Wait for the BFF batch initiate API call (POST) to complete, 
    await this.page.waitForResponse(response =>
      response.url().includes("/api/batch/initiateBatch") &&
      response.request().method() === "POST" &&
      response.status() === 200,
      { timeout: 10000 }
    );
  }

  async verifyMixBatchText(msg: string) {
    await assertHelper.toHaveText(this.Elements.mixBatchText, msg);
  }

  async verifyCompletedMix(status: string, formula: string) {
    await assertHelper.toContainByLocator('[class="completed-mix"]', status);
    await assertHelper.toContainByLocator('[class="formula-info"]', formula);
  }

  // async verifyMixBatchFields() {
  //   const elements = await this.getElements();
  //   await assertHelper.toBeVisible(this.Elements.formulaName);
  //   await assertHelper.toBeVisible(this.Elements.formulaNumber);
  //   await assertHelper.toBeVisible(this.Elements.product);
  //   // await assertHelper.toBeVisible(this.Elements.mixRatio);
  //   await assertHelper.toBeVisible(this.Elements.totalAmounttoMix);
  //   // await assertHelper.toBeVisible(this.Elements.amount);
  //   // await assertHelper.toBeVisible(this.Elements.unitOfMeasure);
  // }

  async verifyusermenuOptions() {
    const expectedOptions = ['My Profile', 'Support', 'Language', 'Logout'];
    // await this.page.waitForTimeout(10000);
    const actualOptions = await this.page.locator('ul[role="menu"] li p').allTextContents();
    expect(actualOptions).toEqual(expectedOptions);
  }

  async clickLogout() {
    await this.page.click(this.Elements.logout);
  }

  async selectCodyPainterUserMenu() {
    // await actionHelper.clickByRole("button", this.Elements.usermenu,undefined,undefined,10000);
    await this.page.click('//div[@aria-label="Open User Menu"]//*[name()="svg"]');
  }

  async addTotalAmountToMix(amount: number) {
    await actionHelper.enterTextByLocator(this.Elements.totalAmounttoMix, amount.toString());
  }

  async selectUOM(uom: string = 'g') {//"gal", "kg"
    await actionHelper.clickByTestId(this.Elements.unitOfMeasure);
    await actionHelper.clickByRole('button', uom);
  }

  async saveBatchId() {
    const text = await this.page.locator('p.batch-complete-message').textContent();
    // Extract only the batch ID (e.g., 52867145) from the text
    const match = text?.match(/batch ID is #(\d+)/i);
    const batchId = match ? match[1] : null;
    console.log(`Batch ID saved: ${batchId}`);
  }

}