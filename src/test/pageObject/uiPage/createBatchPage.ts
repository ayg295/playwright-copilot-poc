import { expect } from "@playwright/test";
import { Page } from "@playwright/test";
import AssertHelper from "../../../support/commands/assertHelper";
import ActionHelper from "../../../support/commands/actionHelper";

export default class CreateBatchPage {

  constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper) { }

  private Elements = {

    mixBatchButton: this.page.getByRole('button', { name: /MIX BATCH/i }), // button
    mixABatchButton: this.page.getByRole('button', { name: /MIX A BATCH/i }), // button
    formulaDetailsButton: this.page.getByRole('button', { name: /DETAILS/i }), // button
    formulaInfo: this.page.locator('[class="formula-info"]'),

    // User Menu
    usermenu: this.page.locator('//div[@aria-label="Open User Menu"]//*[name()="svg"]'),
    logout: this.page.locator('//p[normalize-space()="Logout"]'),

    // Messages
    successMessageText: this.page.locator("//p[normalize-space()='Completed Mix']"), // text
    mixBatchText: this.page.locator("//p[@class='MuiTypography-root MuiTypography-body1 mix-batch mui-whyfdd']"), // text

    // Fields
    formulaName: this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[1]"),
    formulaNumber: this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[2]"),
    product: this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[3]"),
    mixRatioInput: this.page.locator("#mix-ratio-outlined-input"),
    totalAmountToMix: this.page.locator("//input[@class='MuiInputBase-input MuiOutlinedInput-input mui-1pk1fka']"),
    amount: this.page.locator("//label[@id='«r5»-label']"),
    unitOfMeasure: this.page.locator("[data-testid='uom-icon-button']"), // testI
    completedMixText: this.page.locator("//p[normalize-space()='Completed Mix']"),
    applicationBoothField: this.page.locator('//div[@data-testid="application-booth-outlined-input"]//input'),
    applicationBoothEditButton: this.page.locator('//button[@data-testid="application-booth-icon-button"]'),
    //Mix history Page fields
    mixHistorySidebar: this.page.locator('span.gcp-sidebar-item[aria-label="Mix History"]'),
    mixHistoryHeading: this.page.locator("//h1[normalize-space()='Mix History']"),
    batchColumn: this.page.locator(".MuiDataGrid-row > [data-field='batchNumber']"),
    roColumn: this.page.locator(".MuiDataGrid-row > [data-field='workOrders']"),
    actionsColumn: this.page.locator(".MuiDataGrid-row > [data-field='actions']"),
    actionsMenu: this.page.locator(".MuiMenu-paper.mui-d1xm6m"),
    actionsButton: this.page.locator('.MuiDataGrid-row > [data-field="actions"] button'),
    mixMoreButton: this.page.locator('img[alt="Mix More"]'),
    openBatchesTab: this.page.locator('//a[normalize-space()="Open Batches"]'),
    mixBatchButtonOnOpenBatch: this.page.locator('//button[@data-testid="mix-batch-button"]'),
    editBatchDetailsDots: this.page.locator('//button[@data-testid="mix-batch-button"]/following-sibling::button'),
    editBatchDetailsButton: this.page.locator('//span[normalize-space()="Edit Batch Details"]'),
    // split batch elements
    splitBatchButton: this.page.locator('//button[@data-testid="split-batch-button"]'),
    splitBatchAmountText: this.page.locator('//p[normalize-space()="Orders Splitting Amount"]'),
    confirmButtonInModal: this.page.locator('#split-batch-confirm-button'),
    cancelButtonInModal: this.page.locator('#split-batch-cancel-button'),
    removeAllSplits: this.page.locator('#remove-all-splits-button'),
    repairOrderCombobox: this.page.locator('//div[@data-testid="split-batch-dialog-autocomplete0"]'),
    firstRepairOrderOption: this.page.locator('//ul[@role="listbox"]/li[1]'),
    firstAmountInput: this.page.locator("div[data-testid=\"split-batch-dialog-amount-text-field0\"] input[type=\"number\"]"),
    secondRepairOrderCombobox: this.page.locator('//div[@data-testid="split-batch-dialog-autocomplete1"]'),
    thirdRepairOrderCombobox: this.page.locator('//div[@data-testid="split-batch-dialog-autocomplete2"]'),
    secondRepairOrderOption: this.page.locator('//ul[@role="listbox"]/li[2]'),
    secondAmountInput: this.page.locator("div[data-testid=\"split-batch-dialog-amount-text-field1\"] input[type=\"number\"]"),
    thirdAmountInput: this.page.locator("div[data-testid=\"split-batch-dialog-amount-text-field2\"] input[type=\"number\"]"),
    totalAmountToMixValue: this.page.locator("//input[@class='MuiInputBase-input MuiOutlinedInput-input Mui-disabled mui-1pk1fka']"),
    addAnotherROButton: this.page.locator('//button[normalize-space()="Add Another RO#"]'),
    removeRowSymbol: this.page.locator('//button[@data-testid="remove-ro-button2"]'),
  };

  async getElements() {
    return this.Elements;
  }

  async goto() {
    await this.actionHelper.navigateTo(process.env.create_batch);
  }

  async clickMakeBatch() { // only use this method when making a batch after filling all required fields like amount and uom
    await this.actionHelper.click(this.Elements.mixBatchButton);
    await this.actionHelper.waitforLoadPage();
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
    await this.actionHelper.click(this.Elements.mixABatchButton);
    await this.actionHelper.waitforLoadPage();
    await this.page.waitForSelector('[data-testid="mix-batch-button"]', { timeout: 30000 });
  }

  async verifyCloseBatchMSG(msg: string) {
    await this.assertHelper.toHaveText(this.Elements.successMessageText, msg, undefined, 10000);
  }

  async verifyMixBatchText(msg: string) {
    // Use a generic locator for the mix batch text since the class changes dynamically
    const mixBatchTextLocator = this.page.locator("//p[contains(@class, 'mix-batch') and contains(text(), '" + msg + "')]");
    await this.assertHelper.toHaveText(mixBatchTextLocator, msg);
  }

  async verifyMixHistoryText(msg: string) {
    await this.assertHelper.toHaveText(this.Elements.mixHistoryHeading, msg);
  }

  async verifyCompletedMix(status: string, formula: string) {
    await this.assertHelper.toHaveText(this.Elements.completedMixText, status);
    await this.assertHelper.containsText(this.Elements.formulaInfo, formula);
  }

  async verifyMixBatchFields(field, exp_text) {
    await this.assertHelper.toBeVisible(this.Elements[field]);
    await this.assertHelper.toHaveText(this.Elements[field], exp_text);
  }

  async verifyMixBatchInputFields(field) {
    await this.assertHelper.toBeVisible(this.Elements[field]);
    return await this.actionHelper.getInputValue(this.Elements[field]);
  }

  async verifyUserMenuOptions() {
    const expectedOptions = ['My Profile', 'Support', 'Language', 'Logout'];
    const actualOptions = await this.page.locator('ul[role="menu"] li p').allTextContents();
    expect(actualOptions).toEqual(expectedOptions);
  }

  async clickLogout() {
    await this.actionHelper.click(this.Elements.logout);
  }

  async selectCodyPainterUserMenu() {
    await this.actionHelper.click(this.page.locator('//div[@aria-label="Open User Menu"]//*[name()="svg"]'));
  }

  async addTotalAmountToMix(amount: number) {
    await this.actionHelper.type(this.Elements.totalAmountToMix, amount.toString());
  }

  async selectUOM(uom: string = 'g') {//"gal gallon", "kg kg"
    await this.actionHelper.click(this.Elements.unitOfMeasure);
    await this.actionHelper.customWait(2)
    await this.actionHelper.click(this.page.getByRole('option', { name: uom }));
  }

  async saveBatchId() {
    const text = await this.page.locator('p.batch-complete-message').textContent();
    // Extract only the batch ID (e.g., 52867145) from the text
    const match = text?.match(/batch ID is #(\d+)/i);
    const batchId = match ? match[1] : null;
    console.log(`Batch ID saved: ${batchId}`);
  }

  async clickMixHistory() {
    await this.actionHelper.click(this.Elements.mixHistorySidebar);
  }

  async clickActionsByBatchNumber(batch_number: string) {
    await this.actionHelper.waitForSelector(this.Elements.batchColumn);
    const rowIndex = await this.actionHelper.getRowIndexOfAnyObj(this.Elements.batchColumn, batch_number);
    await this.actionHelper.click(this.Elements.actionsButton, rowIndex);
  }

  async clickMixMoreByBatchNumber(batch_number: string) {
    await this.actionHelper.waitForSelector(this.Elements.batchColumn);
    const rowIndex = await this.actionHelper.getRowIndexOfAnyObj(this.Elements.batchColumn, batch_number);
    await this.actionHelper.click(this.Elements.mixMoreButton, rowIndex);
  }

  async clickMixBatchByBatchNumber(batch_number: string) {
    await this.actionHelper.click(this.Elements.openBatchesTab);
    await this.actionHelper.waitForSelector(this.Elements.batchColumn);
    const rowIndex = await this.actionHelper.getRowIndexOfAnyObj(this.Elements.batchColumn, batch_number);
    await this.actionHelper.click(this.Elements.mixBatchButtonOnOpenBatch, rowIndex);
  }

  async clickEditBatchDetailsByBatchNumber(batch_number: string) {
    await this.actionHelper.click(this.Elements.openBatchesTab);
    await this.actionHelper.waitForSelector(this.Elements.batchColumn);
    // Find the row containing the batch number
    const rowIndex = await this.actionHelper.getRowIndexOfAnyObj(this.Elements.batchColumn, batch_number);
    // Click the dots menu in the row
    await this.actionHelper.click(this.Elements.editBatchDetailsDots, rowIndex);
    await this.actionHelper.click(this.Elements.editBatchDetailsButton, rowIndex);
  }

  async clickSplitBatch() {
    await this.actionHelper.click(this.Elements.splitBatchButton);
  }

  async clickConfirmInModal() {
    await this.actionHelper.waitForSelector(this.Elements.confirmButtonInModal);
    await this.actionHelper.click(this.Elements.confirmButtonInModal);
  }

  async verifySplitBatchAmount(expectedAmount: string) {
    const value = await this.actionHelper.getInputValue(this.Elements.totalAmountToMixValue)
    expect(value).toEqual(expectedAmount);
  }

  async verifySplitBatchText(expectedText: string) {
    await this.assertHelper.toBeVisible(this.page.locator(`text=${expectedText}`));
  }

  async selectRepairOrderAndEnterAmount(comboboxPosition: string, amount: string) {
    if (comboboxPosition === "first") {
      await this.actionHelper.click(this.Elements.repairOrderCombobox);
      await this.actionHelper.click(this.Elements.firstRepairOrderOption);
      await this.actionHelper.type(this.Elements.firstAmountInput, amount);
    } else if (comboboxPosition === "second") {
      await this.actionHelper.click(this.Elements.secondRepairOrderCombobox);
      await this.actionHelper.click(this.Elements.secondRepairOrderOption);
      await this.actionHelper.type(this.Elements.secondAmountInput, amount);
    }
  }

  async clickAddAnotherROButton() {
    await this.actionHelper.click(this.Elements.addAnotherROButton);
  }

  async verifyAnotherROCombobox() {
    // Implementation for verifying another RO combobox with Amount and remove row symbol
    await this.assertHelper.toBeVisible(this.Elements.thirdRepairOrderCombobox);
    await this.assertHelper.toBeVisible(this.Elements.thirdAmountInput);
    await this.assertHelper.toBeVisible(this.Elements.removeRowSymbol);
  }

  async verifyConfirmButtonIsDisabled() {
    await this.assertHelper.toBeDisabled(this.Elements.confirmButtonInModal);
  }

  async verifyApplicationBoothEditField() {
    await this.assertHelper.toBeVisible(this.Elements.applicationBoothField);
  }

  async getSelectedApplicationBooth(): Promise<string> {
    return await this.actionHelper.getInputValue(this.Elements.applicationBoothField);
  }

  async verifyApplicationBoothFieldEditable() {
    await this.assertHelper.toBeEnabled(this.Elements.applicationBoothField);
  }

  async selectApplicationBooth(boothName: string) {
    await this.actionHelper.click(this.page.getByRole('radio', { name: boothName, exact: true }));
  }

  async getApplicationBoothCount(): Promise<number> {
    const boothOptions = this.page.locator('[data-testid="booth-radio-group"] label');
    return await boothOptions.count();
  }

  async clickApplicationBoothEditField() {
    await this.actionHelper.click(this.Elements.applicationBoothEditButton);
  }

  async clickMakeBatchOnMultipleOrders(RONumber: string) {
    await this.actionHelper.click(this.Elements.openBatchesTab);
    await this.actionHelper.waitForSelector(this.Elements.batchColumn);
    // Find the row containing the batch number
    const rowIndex = await this.actionHelper.getRowIndexOfAnyObj(this.Elements.roColumn, RONumber);
    // Click the dots menu in the row
    await this.actionHelper.click(this.Elements.editBatchDetailsDots, rowIndex);
    await this.actionHelper.click(this.Elements.editBatchDetailsButton, rowIndex);
    await this.actionHelper.click(this.Elements.mixBatchButton);
    await this.actionHelper.waitforLoadPage();
  }

  async verifyMultipleROTabsInViewCompletedBatchDetails() {
    const roTabs = this.page.locator('[aria-label="Split batch tabs"] button');
    const tabCount = await roTabs.count();
    expect(tabCount).toBeGreaterThan(1);
  }

  async clickViewBatchDetailsByBatchNumber(batch_number: string) {
    await this.actionHelper.waitForSelector(this.Elements.batchColumn);
    const rowIndex = await this.actionHelper.getRowIndexOfAnyObj(this.Elements.batchColumn, batch_number);
    await this.actionHelper.click(this.page.locator('//button[@data-testid="view-batch-details"]'), rowIndex);
  }
}
