import { expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { actionHelper, assertHelper } from "../../commands/getPages";

export default class CreateBatchPage {
  constructor(private page: Page) { }

  private Elements = {
    //buttons
    recordAsMixedButton: "record as mixed", //button
    mixBatchButton: "MIX A BATCH", //button

    usermenu: '//div[@aria-label="Open User Menu"]//*[name()="svg"]',

    //messages
    successMessageText: "//p[normalize-space()='Completed Mix']",//text
    mixBatchText: '[class="MuiTypography-root MuiTypography-body1 mix-batch mui-fyswvn"]', //
    
    //fields
    formulaName: "//div[@class='MuiBox-root mui-45mq27']//h6[1]",
    formulaNumber: "//div[@class='MuiBox-root mui-45mq27']//h6[2]",
    product: "//div[@class='MuiBox-root mui-45mq27']//h6[3]",
    mixRatio: "//label[@id='«r2»-label']",
    totalAmounttoMix: "//h6[@class='MuiTypography-root MuiTypography-h6 mui-1vhlvpd']",
    amount:"//label[@id='«r5»-label']",
    unitOfMeasure:"//label[@id='«r7»-label']"

  };

  async getElements() {
    return this.Elements;
  }

  async goto() {
    await actionHelper.navigateTo(process.env.create_batch);
  }

  async selectRecordAsMixed() {
    await actionHelper.clickByRole("button", this.Elements.recordAsMixedButton, undefined, undefined, 10000);
  }

  async verifyCloseBatchMSG(msg: string) {
    await assertHelper.toHaveText(this.Elements.successMessageText, msg, undefined, 10000);
  }

  async clickMixBatchByUFN(ufn) {
    await (await this.page.locator(`[data-id="${ufn}"]`))
      .getByRole("button", { name: this.Elements.mixBatchButton })
      .click();
  }
  async verifyMixBatchText(msg: string) {
    await assertHelper.toHaveText(this.Elements.mixBatchText, msg);
  }

  async verifyMixBatchFields() {
    const elements = await this.getElements();
    await assertHelper.toBeVisible(this.Elements.formulaName);
    await assertHelper.toBeVisible(this.Elements.formulaNumber);
    await assertHelper.toBeVisible(this.Elements.product);
    // await assertHelper.toBeVisible(this.Elements.mixRatio);
    await assertHelper.toBeVisible(this.Elements.totalAmounttoMix);
    // await assertHelper.toBeVisible(this.Elements.amount);
    // await assertHelper.toBeVisible(this.Elements.unitOfMeasure);
  }

  async verifyusermenuOptions() {
    const expectedOptions = ['My Profile', 'Support', 'Language', 'Logout'];
    // await this.page.waitForTimeout(10000);
    const actualOptions = await this.page.locator('ul[role="menu"] li p').allTextContents();
    expect(actualOptions).toEqual(expectedOptions);
  }

  async selectCodyPainterUserMenu() {
    // await actionHelper.clickByRole("button", this.Elements.usermenu,undefined,undefined,10000);
    await this.page.click('//div[@aria-label="Open User Menu"]//*[name()="svg"]');
  }

}