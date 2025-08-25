import { expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { actionHelper, assertHelper, createBatchPage } from "../../commands/getPages";

export default class CreateBatchPage {
  constructor(private page: Page) { }

  private Elements = {

    mixBatchButton: "MIX BATCH", // button
    mixABatchButton: "mix-a-batch", // button
    formulaDetailsButton: "DETAILS", // button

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
    await actionHelper.waitforLoadPage();
    // Wait for the BFF batch create API call (POST) to complete, which may take up to 50 seconds
    // TO-DO Optional wait using bff
    // await this.page.waitForResponse(response =>
    //   response.url().includes("/api/batch/create") &&
    //   response.request().method() === "POST" &&
    //   response.status() === 200,
    //   { timeout: 50000 }
    // );
  }

  async clickMixABatch() { // only use this method when making a batch after filling all required fields like amount and uom
    await actionHelper.clickByRole("button", this.Elements.mixABatchButton);
    await actionHelper.waitforLoadPage();
  }

  async verifyCloseBatchMSG(msg: string) {
    await assertHelper.toHaveText(this.Elements.successMessageText, msg, undefined, 10000);
  }

  async selectDetailsByUFN(ufn) {
    await this.page.locator(`[data-id="${ufn}"]`).getByRole("button", { name: this.Elements.formulaDetailsButton }).click();
    await actionHelper.customWait(4);
    await this.page.waitForSelector('button[aria-label="mix-a-batch"]', { timeout: 25000 });
    // TO-DO Optional Wait for the BFF Formula Details API call (GET) to complete,
    // await this.page.waitForResponse(response =>
    //   response.url().includes("/formulas/") &&
    //   response.request().method() === "GET" &&
    //   response.status() === 200,
    //   { timeout: 15000 }
    // );
  }

  async verifyMixBatchText(msg: string) {
    await assertHelper.toHaveText(this.Elements.mixBatchText, msg);
  }

  async verifyCompletedMix(status: string, formula: string) {
    await assertHelper.toContainByLocator('[class="completed-mix"]', status);
    await assertHelper.toContainByLocator('[class="formula-info"]', formula);
  }

  async verifyMixBatchFields(field, expText) {
    await assertHelper.toBeVisible(this.Elements[field]);
    await assertHelper.toHaveText(this.Elements[field], expText);
  }

  async verifyusermenuOptions() {
    const expectedOptions = ['My Profile', 'Support', 'Language', 'Logout'];
    const actualOptions = await this.page.locator('ul[role="menu"] li p').allTextContents();
    expect(actualOptions).toEqual(expectedOptions);
  }

  async clickLogout() {
    await this.page.click(this.Elements.logout);
  }

  async selectCodyPainterUserMenu() {
    await this.page.click('//div[@aria-label="Open User Menu"]//*[name()="svg"]');
  }

  async addTotalAmountToMix(amount: number) {
    await actionHelper.enterTextByLocator(this.Elements.totalAmounttoMix, amount.toString());
  }

  async selectUOM(uom: string = 'g') {//"gal gallon", "kg kg"
    await actionHelper.clickByTestId(this.Elements.unitOfMeasure);
    await actionHelper.customWait(2)
    await actionHelper.clickByRole('option', uom);
  }

  async saveBatchId() {
    const text = await this.page.locator('p.batch-complete-message').textContent();
    // Extract only the batch ID (e.g., 52867145) from the text
    const match = text?.match(/batch ID is #(\d+)/i);
    const batchId = match ? match[1] : null;
    console.log(`Batch ID saved: ${batchId}`);
  }

}