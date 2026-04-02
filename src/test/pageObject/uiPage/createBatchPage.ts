import { expect } from "@playwright/test";
import { Page } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";

export default class CreateBatchPage {

  constructor(private readonly page: Page, private commands: ActionHelper) { }

  // Buttons
  readonly addAnotherROButton = this.page.locator('//button[normalize-space()="Add Another RO#"]');
  readonly applicationBoothEditButton = this.page.getByTestId('application-booth-icon-button');
  readonly cancelButtonInModal = this.page.locator('#split-batch-cancel-button');
  readonly confirmButtonInModal = this.page.locator('#split-batch-confirm-button');
  readonly editBatchDetailsButton = this.page.getByTestId('edit-batch-details');
  readonly editBatchDetailsDots = this.page.getByTestId('batch-action-menu-horizontal');
  readonly viewBatchDetailsButton = this.page.getByTestId('view-batch-details');
  readonly formulaDetailsButton = this.page.getByRole('button', { name: /DETAILS/i });
  readonly mixABatchButton = this.page.getByRole('button', { name: /MIX A BATCH/i });
  readonly mixBatchButton = this.page.getByRole('button', { name: /MIX BATCH/i });
  readonly mixBatchButtonOnMixBatch = this.page.getByTestId('mix-batch-button');
  mixMoreButton(){return this.page.getByRole('button', { name: new RegExp(`MIX MORE`, 'i') });}
  readonly removeAllSplits = this.page.locator('#remove-all-splits-button');
  readonly removeRowSymbol = this.page.getByTestId('remove-ro-button2');
  readonly splitBatchButton = this.page.getByTestId('split-batch-button');
  readonly unitOfMeasure = this.page.getByTestId('uom-icon-button');
  readonly adjustButton = this.page.getByTestId('adjust-button');
  readonly continueButton = this.page.getByTestId('continue-button');

  // Fields & Inputs
  readonly actionsButton = this.page.locator('.MuiDataGrid-row > [data-field="actions"] button');
  readonly amount = this.page.locator("//label[@id='«r5»-label']");
  readonly applicationBoothField = this.page.locator('//div[@data-testid="application-booth-outlined-input"]//input');
  readonly firstAmountInput = this.page.locator("div[data-testid=\"split-batch-dialog-amount-text-field0\"] input[type=\"number\"]");
  readonly firstRepairOrderOption = this.page.locator('//ul[@role="listbox"]/li[1]');
  readonly formulaName = this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[1]");
  readonly formulaNumber = this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[2]");
  readonly mixRatioInput = this.page.locator("#mix-ratio-outlined-input");
  readonly product = this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[3]");
  readonly repairOrderCombobox = this.page.locator('//div[@data-testid="split-batch-dialog-autocomplete0"]');
  readonly secondAmountInput = this.page.locator("div[data-testid=\"split-batch-dialog-amount-text-field1\"] input[type=\"number\"]");
  readonly secondRepairOrderCombobox = this.page.locator('//div[@data-testid="split-batch-dialog-autocomplete1"]');
  readonly secondRepairOrderOption = this.page.locator('//ul[@role="listbox"]/li[2]');
  readonly thirdAmountInput = this.page.locator("div[data-testid=\"split-batch-dialog-amount-text-field2\"] input[type=\"number\"]");
  readonly thirdRepairOrderCombobox = this.page.locator('//div[@data-testid="split-batch-dialog-autocomplete2"]');
  readonly totalAmountToMix = this.page.locator("//input[@class='MuiInputBase-input MuiOutlinedInput-input mui-1pk1fka']");
  readonly totalAmountToMixValue = this.page.locator("//input[@class='MuiInputBase-input MuiOutlinedInput-input Mui-disabled mui-1pk1fka']");
  readonly actualsField = this.page.getByRole('textbox', { name: /Enter amount in g/i });

  // Menus & Dialogs
  readonly actionsMenu = this.page.locator(".MuiMenu-paper.mui-d1xm6m");
  readonly formulaInfo = this.page.locator('[class="formula-info"]');

  // Sidebar
  readonly mixHistorySidebar = this.page.locator('span.gcp-sidebar-item[aria-label="Mix History"]');

  // Table Columns
  readonly actionsColumn = this.page.locator(".MuiDataGrid-row > [data-field='actions']");
  readonly batchColumn = this.page.locator(".MuiDataGrid-row > [data-field='batchNumber']");
  readonly roColumn = this.page.locator(".MuiDataGrid-row > [data-field='workOrders']");

  // Tabs
  readonly openBatchesTab = this.page.locator('//a[normalize-space()="Open Batches"]');

  // Text Elements
  readonly completedMixText = this.page.getByRole("heading", { name: "Completed Mix" });
  readonly mixBatchText = this.page.getByRole("heading", { name: "Mix Batch" });
  readonly mixHistoryHeading = this.page.getByRole("heading", { name: "Mix History" });
  readonly splitBatchAmountText = this.page.getByRole("heading", { name: "Orders Splitting Amount" });

  // ==================== NAVIGATION & CLICKS ====================

  async clickAddAnotherROButton() {
    await this.addAnotherROButton.click();
  }

  async clickApplicationBoothEditField() {
    await this.applicationBoothEditButton.click();
  }

  async clickConfirmInModal() {
    await this.confirmButtonInModal.waitFor();
    await this.confirmButtonInModal.click();
  }

  async clickEditBatchDetailsByBatchNumber(batchNumber: string) {
    await this.openBatchesTab.click();
    await this.batchColumn.first().waitFor();
    // Find the row containing the batch number
    const rowIndex = await this.commands.getRowIndexOfAnyObj(this.batchColumn, batchNumber);
    // Click the dots menu in the row
    await this.editBatchDetailsDots.nth(rowIndex).click();
    await this.editBatchDetailsButton.nth(rowIndex).click();
  }

  async clickMakeBatch() { // only use this method when making a batch after filling all required fields like amount and uom
    await this.mixBatchButton.click();
    await this.page.waitForLoadState('load');
    // Wait for the BFF batch create API call (POST) to complete, which may take up to 50 seconds
    // TO-DO Optional wait using bff
    // await this.page.waitForResponse(response =>
    //   response.url().includes("/api/batch/create") &&
    //   response.request().method() === "POST" &&
    //   response.status() === 200,
    //   { timeout: 50000 }
    // );
  }

  async clickMakeBatchOnMultipleOrders(RONumber: string) {
    await this.openBatchesTab.click();
    await this.batchColumn.first().waitFor();
    // Find the row containing the batch number
    const rowIndex = await this.commands.getRowIndexOfAnyObj(this.roColumn, RONumber);
    // Click the dots menu in the row
    await this.editBatchDetailsDots.nth(rowIndex).click();
    await this.editBatchDetailsButton.nth(rowIndex).click();
    await this.mixBatchButton.click();
  }

  async clickMixABatch() { 
    await this.mixABatchButton.click();
    await this.page.waitForLoadState('load');
    await this.mixBatchButtonOnMixBatch.waitFor();
  }

  async clickMixBatchByBatchNumber(batchNumber: string) {
    await this.openBatchesTab.click();
    await this.batchColumn.first().waitFor();
    const rowIndex = await this.commands.getRowIndexOfAnyObj(this.batchColumn, batchNumber);
    await this.mixBatchButtonOnMixBatch.nth(rowIndex).click();
  }

  async clickMixHistory() {
    await this.mixHistorySidebar.click();
  }

  async clickMixMoreByBatchNumber(batchNumber: string) {
    await this.batchColumn.first().waitFor();
    const rowIndex = await this.commands.getRowIndexOfAnyObj(this.batchColumn, batchNumber);
    await this.mixMoreButton().nth(rowIndex).click();
  }

  async clickSplitBatch() {
    await this.splitBatchButton.click();
  }

  async clickViewBatchDetailsByBatchNumber(batchNumber: string) {
    await this.batchColumn.first().waitFor();
    const rowIndex = await this.commands.getRowIndexOfAnyObj(this.batchColumn, batchNumber);
    await this.viewBatchDetailsButton.nth(rowIndex).click();
  }

  // ==================== FORM INPUT ====================

  async addTotalAmountToMix(amount: number) {
    await this.totalAmountToMix.fill(amount.toString());
  }

  async fillActualAmountsWithTargetAmounts() {
    const rows = this.page.locator('tbody tr');
    const rowCount = await rows.count();

    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      const row = rows.nth(rowIndex);
      const targetAmount = (await row.locator('td:nth-child(3)').innerText()).match(/\d+(?:\.\d+)?/)?.[0];
      if (!targetAmount) throw new Error(`Target amount not found in row ${rowIndex + 1}`);
      await row.getByRole('textbox', { name: /Enter amount in g/i }).fill(targetAmount);
    }
  }

  async selectApplicationBooth(boothName: string) {
    await this.page.getByRole('radio', { name: boothName, exact: true }).click();
  }

  async selectCodyPainterUserMenu() {
    await this.page.locator('//div[@aria-label="Open User Menu"]//*[name()="svg"]').click();
  }

  async selectRepairOrderAndEnterAmount(comboboxPosition: string, amount: string) {
    if (comboboxPosition === "first") {
      await this.repairOrderCombobox.click();
      await this.firstRepairOrderOption.click();
      await this.firstAmountInput.fill(amount);
    } else if (comboboxPosition === "second") {
      await this.secondRepairOrderCombobox.click();
      await this.secondRepairOrderOption.click();
      await this.secondAmountInput.fill(amount);
    }
  }

  async selectUOM(uom: string) {//"gal gallon", "kg kg"
    await this.unitOfMeasure.click();
    // Find the label containing a <p> with the UOM abbreviation (e.g., 'g', 'gal')
    const labelLocator = this.page.locator('label:has(p:text-is("' + uom + '"))');
    await labelLocator.first().waitFor({ state: 'visible', timeout: 5000 });
    // Find the associated radio input
    const inputId = await labelLocator.first().getAttribute('for');
    const radioInput = this.page.locator(`#${inputId}`);
    //const isChecked = await radioInput.isChecked();
    //if (!isChecked) {
    await labelLocator.first().click();
    // }
  }

  // ==================== VALIDATION ====================

  async saveBatchId() {
    const text = await this.page.locator('p.batch-complete-message').textContent();
    // Extract only the batch ID (e.g., 52867145) from the text
    const match = text?.match(/batch ID is #(\d+)/i);
    const batchId = match ? match[1] : null;
    console.log(`Batch ID saved: ${batchId}`);
  }

  async verifyAnotherROCombobox() {
    // Implementation for verifying another RO combobox with Amount and remove row symbol
    await expect(this.thirdRepairOrderCombobox).toBeVisible();
    await expect(this.thirdAmountInput).toBeVisible();
    await expect(this.removeRowSymbol).toBeVisible();
  }

  async verifyApplicationBoothEditField() {
    await expect(this.applicationBoothField).toBeVisible();
  }

  async verifyApplicationBoothFieldEditable() {
    await expect(this.applicationBoothField).toBeEnabled();
  }

  async verifyConfirmButtonIsDisabled() {
    await expect(this.confirmButtonInModal).toBeDisabled();
  }

  async verifyMixBatchFields(field: string, expText: string) {
    await expect(this[field]).toBeVisible();
    await expect(this[field]).toHaveText(expText);
  }

  async verifyMixBatchInputFields(field) {
    await expect(this[field]).toBeVisible();
    return await this[field].inputValue();
  }

  async verifyMixBatchText(msg: string) {
    // Use a generic locator for the mix batch text since the class changes dynamically
    const mixBatchTextLocator = this.page.locator("//p[contains(@class, 'mix-batch') and contains(text(), '" + msg + "')]");
    await expect(mixBatchTextLocator).toHaveText(msg);
  }


  async verifyMultipleROTabsInViewCompletedBatchDetails() {
    const roTabs = this.page.locator('[aria-label="Split batch tabs"] button');
    const tabCount = await roTabs.count();
    expect(tabCount).toBeGreaterThan(1);
  }

  async verifySplitBatchAmount(expectedAmount: string) {
    const value = await this.totalAmountToMixValue.inputValue();
    expect(value).toEqual(expectedAmount);
  }

  async verifySplitBatchText(expectedText: string) {
    await expect(this.page.locator(`text=${expectedText}`)).toBeVisible();
  }

  async getApplicationBoothCount(): Promise<number> {
    const boothOptions = this.page.locator('[data-testid="booth-radio-group"] label');
    return await boothOptions.count();
  }

  async getSelectedApplicationBooth(): Promise<string> {
    await this.batchColumn.waitFor()
    return await this.applicationBoothField.inputValue();
  }
}