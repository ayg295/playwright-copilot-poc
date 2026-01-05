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
    totalAmountToMix: "//input[@class='MuiInputBase-input MuiOutlinedInput-input mui-1pk1fka']",
    amount: "//label[@id='«r5»-label']",
    unitOfMeasure: "uom-icon-button", // testI
    completedMixText: "//p[normalize-space()='Completed Mix']",
    applicationBoothField: '//div[@data-testid="application-booth-outlined-input"]//input',
    applicationBoothEditButton: '//button[@data-testid="application-booth-icon-button"]',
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
    editBatchDetailsDots:'//button[@data-testid="mix-batch-button"]/following-sibling::button',
    editBatchDetailsButton: '//span[normalize-space()="Edit Batch Details"]',
// split batch elements
    splitBatchButton: '//button[@data-testid="split-batch-button"]',
    splitBatchAmountText: '//p[normalize-space()="Orders Splitting Amount"]',
    confirmButtonInModal: '#split-batch-confirm-button',
    cancelButtonInModal: '#split-batch-cancel-button',
    removeAllSplits: '#remove-all-splits-button',
    repairOrderCombobox:'//div[@data-testid="split-batch-dialog-autocomplete0"]',
    firstRepairOrderOption:'//ul[@role="listbox"]/li[1]',
    firstAmountInput: "div[data-testid=\"split-batch-dialog-amount-text-field0\"] input[type=\"number\"]",
    secondRepairOrderCombobox:'//div[@data-testid="split-batch-dialog-autocomplete1"]',
    thirdRepairOrderCombobox:'//div[@data-testid="split-batch-dialog-autocomplete2"]',
    secondRepairOrderOption:'//ul[@role="listbox"]/li[2]',
    secondAmountInput: "div[data-testid=\"split-batch-dialog-amount-text-field1\"] input[type=\"number\"]",
    thirdAmountInput: "div[data-testid=\"split-batch-dialog-amount-text-field2\"] input[type=\"number\"]",
    totalAmountToMixValue: "//input[@class='MuiInputBase-input MuiOutlinedInput-input Mui-disabled mui-1pk1fka']",
    addAnotherROButton: '//button[normalize-space()="Add Another RO#"]',
    removeRowSymbol: '//button[@data-testid="remove-ro-button2"]',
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
    await assertHelper.toHaveText(this.Elements.completedMixText, status);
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
    await actionHelper.enterTextByLocator(this.Elements.totalAmountToMix, amount.toString());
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
    const rowIndex = await actionHelper.getRowIndexByLocatorAndObj(this.Elements.batchColumn, batch_number);
    // Click the dots menu in the row
    await actionHelper.clickByLocator(this.Elements.editBatchDetailsDots, rowIndex);
    await actionHelper.clickByLocator(this.Elements.editBatchDetailsButton, rowIndex);
  }
  async clickSplitBatch() {
    await actionHelper.clickByLocator(this.Elements.splitBatchButton);
  }

  async clickConfirmInModal() {
    await actionHelper.waitForSelector(this.Elements.confirmButtonInModal);
    await actionHelper.clickByLocator(this.Elements.confirmButtonInModal);
  }
  async verifySplitBatchAmount(expectedAmount: string) {
    const locator = this.page.locator(this.Elements.totalAmountToMixValue).first();
    await locator.waitFor({ state: 'visible'});
    const value = await locator.inputValue();
    expect(value).toEqual(expectedAmount);
  }
  async verifySplitBatchText(expectedText: string) {
    await assertHelper.toBeVisible(`text=${expectedText}`);
  }
  async selectRepairOrderAndEnterAmount(comboboxPosition: string, amount: string) {
    if (comboboxPosition === "first") {
      await actionHelper.clickByLocator(this.Elements.repairOrderCombobox);
      await actionHelper.clickByLocator(this.Elements.firstRepairOrderOption);
      await actionHelper.enterTextByLocator(this.Elements.firstAmountInput, amount);
    } else if (comboboxPosition === "second") {
      await actionHelper.clickByLocator(this.Elements.secondRepairOrderCombobox);
      await actionHelper.clickByLocator(this.Elements.secondRepairOrderOption);
      await actionHelper.enterTextByLocator(this.Elements.secondAmountInput, amount);
    }
  }
  async clickAddAnotherROButton() {
    await actionHelper.clickByLocator(this.Elements.addAnotherROButton);
  }
  async verifyAnotherROCombobox() {
    // Implementation for verifying another RO combobox with Amount and remove row symbol
    await assertHelper.toBeVisible(this.Elements.thirdRepairOrderCombobox);
    await assertHelper.toBeVisible(this.Elements.thirdAmountInput);
    await assertHelper.toBeVisible(this.Elements.removeRowSymbol);
  }

  async verifyConfirmButtonIsDisabled() {
    await assertHelper.toBeDisabled(this.Elements.confirmButtonInModal);
  }
  async verifyApplicationBoothEditField() {
    await assertHelper.toBeVisible(this.Elements.applicationBoothField);
  }
  async getSelectedApplicationBooth(): Promise<string> {
    return await actionHelper.getInputValueByLocator(this.Elements.applicationBoothField);
  }

  async verifyApplicationBoothFieldEditable() {
    await assertHelper.toBeEnabled(this.Elements.applicationBoothField);
  }

  async selectApplicationBooth(boothName: string) {
    await actionHelper.clickByRole('radio', boothName, true);
  }
  async getApplicationBoothCount(): Promise<number> {
    const boothOptions = this.page.locator('[data-testid="booth-radio-group"] label');
    return await boothOptions.count();
  }
  async clickApplicationBoothEditField() {
    await actionHelper.clickByLocator(this.Elements.applicationBoothEditButton);
  }
}
