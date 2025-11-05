import { expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { actionHelper, assertHelper, createBatchPage } from "../../commands/getPages";

export default class CreateBatchPage {
  constructor(private page: Page) { }

  private Elements = {

    mixBatchButton: /MIX BATCH/i, // button
    mixABatchButton: /mix-a-batch/i, // button
    formulaDetailsButton: /DETAILS/i, // button

    // User Menu
    usermenu: '//div[@aria-label="Open User Menu"]//*[name()="svg"]',
    logout: '//p[normalize-space()="Logout"]',

    // Messages
    successMessageText: "//p[normalize-space()='Completed Mix']", // text
    mixBatchText: "//p[@class='MuiTypography-root MuiTypography-body1 mix-batch mui-whyfdd']", // text

    // Fields
    formulaName: "//div[@class='MuiBox-root mui-45mq27']//h6[1]",
    formulaNumber: "//div[@class='MuiBox-root mui-45mq27']//h6[2]",
    product: "//div[@class='MuiBox-root mui-45mq27']//h6[3]",
    mixRatioInput: "#mix-ratio-outlined-input",
    totalAmounttoMix: "[type='number']",
    amount: "//label[@id='«r5»-label']",
    unitOfMeasure: "uom-icon-button", // testI
    //Mix history Page fields
    mixHistorySidebar: 'span.gcp-sidebar-item[aria-label="Mix History"]',
    mixHistoryHeading: "//h1[normalize-space()='Mix History']",
    batchColumn: ".MuiDataGrid-row > [data-field='batchNumber']",
    actionsColumn: ".MuiDataGrid-row > [data-field='actions']",
    actionsMenu: ".MuiMenu-paper.mui-d1xm6m",
    actionsButton: '.MuiDataGrid-row > [data-field="actions"] button',
    mixMoreButton: 'img[alt="Mix More"]',
    openBatchesTab: '//a[normalize-space()="Open Batches"]',
    mixBatchButtonOnOpenBatch: '//button[@data-testid="mix-batch-button"]',
    editBatchDetailsDots: '.MuiButtonBase-root.MuiIconButton-root.MuiIconButton-sizeSmall.mui-xz9haa',
    editBatchDetailsButton: '//span[normalize-space()="Edit Batch Details"]',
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
    await this.page.waitForSelector('[data-testid="mix-batch-button"]', { timeout: 30000 });
  }

  async verifyCloseBatchMSG(msg: string) {
    await assertHelper.toHaveText(this.Elements.successMessageText, msg, undefined, 10000);
  }

  async verifyMixBatchText(msg: string) {
    // Use a generic locator for the mix batch text since the class changes dynamically
    const mixBatchTextLocator = "//p[contains(@class, 'mix-batch') and contains(text(), '" + msg + "')]";
    await assertHelper.toHaveText(mixBatchTextLocator, msg);
  }

  async verifyMixHistoryText(msg: string) {
    await assertHelper.toHaveText(this.Elements.mixHistoryHeading, msg);
  }

  async verifyCompletedMix(status: string, formula: string) {
    await assertHelper.toContainByLocator('[class="completed-mix"]', status);
    await assertHelper.toContainByLocator('[class="formula-info"]', formula);
  }

  async verifyMixBatchFields(field, exp_text) {
    await assertHelper.toBeVisible(this.Elements[field]);
    await assertHelper.toHaveText(this.Elements[field], exp_text);
  }

  async verifyMixBatchInputFields(field) {
    await assertHelper.toBeVisible(this.Elements[field]);
    return await actionHelper.getInputValueByLocator(this.Elements[field]);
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

  async clickMixHistory() {
    await actionHelper.clickByLocator(this.Elements.mixHistorySidebar);
  }

  async clickActionsByBatchNumber(batch_number: string) {
    // const locator = this.Elements.mixHistoryActionsByFormula(formulaNumber);
    await actionHelper.waitForSelector(this.Elements.batchColumn);
    const rowIndex = await actionHelper.getRowIndexByLocatorAndObj(this.Elements.batchColumn, batch_number);
    await actionHelper.clickByLocator(this.Elements.actionsButton, rowIndex);
  }

  async clickMixMoreByBatchNumber(batch_number: string) {
    await actionHelper.waitForSelector(this.Elements.batchColumn);
    const rowIndex = await actionHelper.getRowIndexByLocatorAndObj(this.Elements.batchColumn, batch_number);
    await actionHelper.clickByLocator(this.Elements.mixMoreButton, rowIndex);
  }

  async clickMixBatchByBatchNumber(batch_number: string) {
    await actionHelper.clickByLocator(this.Elements.openBatchesTab);
    await actionHelper.waitForSelector(this.Elements.batchColumn);
    const rowIndex = await actionHelper.getRowIndexByLocatorAndObj(this.Elements.batchColumn, batch_number);
    await actionHelper.clickByLocator(this.Elements.mixBatchButtonOnOpenBatch, rowIndex);
  }

  async clickEditBatchDetailsByBatchNumber(batch_number: string) {
    await actionHelper.clickByLocator(this.Elements.openBatchesTab);
    await actionHelper.waitForSelector(this.Elements.batchColumn);
    // Find the row containing the batch number
    const rowLocator = this.page.locator(`//tr[td[contains(text(), "${batch_number}")]]`);
    // Click the dots menu in the row
    await rowLocator.locator(this.Elements.editBatchDetailsDots).click();
    // Click the 'Edit Batch Details' button within the row's menu
    await rowLocator.locator(this.Elements.editBatchDetailsButton).click();
  }
}