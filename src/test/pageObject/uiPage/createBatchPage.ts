import { expect } from "@playwright/test";
import { Page } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";

export default class CreateBatchPage {

  constructor(private readonly page: Page, private commands: ActionHelper) { }

  // Buttons
  readonly attachROButton = this.page.getByTestId('add-repair-order');
  readonly addAnotherROButton = this.page.locator('//button[normalize-space()="Add Another RO#"]');
  readonly cancelButtonInModal = this.page.locator('#split-batch-cancel-button');
  readonly confirmButtonInModal = this.page.locator('#split-batch-confirm-button');
  readonly editBatchDetailsButton = this.page.getByTestId('edit-batch-details');
  readonly editBatchDetailsDots = this.page.getByTestId('batch-action-menu-horizontal');
  readonly viewBatchDetailsButton = this.page.getByTestId('view-batch-details');
  readonly formulaDetailsButton = this.page.getByRole('button', { name: /DETAILS/i });
  readonly mixABatchButton = this.page.getByRole('button', { name: /MIX A BATCH/i });
  readonly manualMixButton = this.page.getByRole('button', { name: /MANUAL MIX/i });
  readonly mixBatchButtonOnMixBatch = this.page.getByTestId('mix-batch-button');
  readonly selectBatchAction = this.page.getByRole('button', { name: /SELECT BATCH ACTION/i });
  readonly sendToScaleButton = this.page.getByRole('button', { name: /SEND TO SCALE/i });
  readonly mixMoreButton = this.page.getByRole('button', { name: new RegExp(`MIX MORE`, 'i') });
  readonly removeAllSplits = this.page.locator('#remove-all-splits-button');
  readonly removeRowSymbol = this.page.getByTestId('remove-ro-button2');
  readonly splitBatchButton = this.page.getByTestId('split-batch-button');
  readonly unitOfMeasure = this.page.getByTestId('uom-outlined-input');
  readonly adjustButton = this.page.getByTestId('adjust-button');
  readonly continueButton = this.page.getByTestId('continue-button');
  readonly mixRatioButton = this.page.getByTestId('mix-ratio-outlined-input');
  readonly mixRatioConfirm = this.page.getByTestId('responsive-modal-submit-button');
  readonly mixRatioCancel = this.page.getByTestId('responsive-modal-cancel-button');
  readonly mixLaterButton = this.page.getByTestId('mix-later-button');

  // Fields & Inputs
  readonly actionsButton = this.page.locator('.MuiDataGrid-row > [data-field="actions"] button');
  readonly applicationBoothField = this.page.locator('#application-booth-select');
  readonly firstAmountInput = this.page.getByTestId('split-batch-dialog-amount-text-field0').locator('input');
  readonly firstRepairOrderOption = this.page.locator('//ul[@role="listbox"]/li[1]');
  readonly formulaName = this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[1]");
  readonly formulaNumber = this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[2]");
  readonly product = this.page.locator("//div[@class='MuiBox-root mui-45mq27']//h6[3]");
  readonly repairOrder = this.page.getByTestId('split-batch-dialog-autocomplete0');
  readonly secondAmountInput = this.page.getByTestId('split-batch-dialog-amount-text-field1').locator('input');
  readonly secondRepairOrder = this.page.getByTestId('split-batch-dialog-autocomplete1');
  readonly secondRepairOrderOption = this.page.locator('//ul[@role="listbox"]/li[2]');
  readonly thirdAmountInput = this.page.getByTestId('split-batch-dialog-amount-text-field2').locator('input');
  readonly thirdRepairOrder = this.page.getByTestId('split-batch-dialog-autocomplete2');
  readonly totalAmountToMix = this.page.locator("//input[@class='MuiInputBase-input MuiOutlinedInput-input mui-1pk1fka']");
  readonly totalAmountToMixValue = this.page.locator("//input[@class='MuiInputBase-input MuiOutlinedInput-input Mui-disabled mui-1pk1fka']");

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
  readonly openBatchesTab = this.page.getByRole('tab', { name: 'Open Batches' });

  // Text Elements
  readonly completedMixText = this.page.getByRole("heading", { name: "Completed Mix" });
  readonly mixBatchText = this.page.getByRole("heading", { name: "Mix Batch" });
  readonly mixHistoryHeading = this.page.getByRole("heading", { name: "Mix History" });
  readonly splitBatchAmountText = this.page.getByRole("heading", { name: "Orders Splitting Amount" });
  readonly splitBatchRoComboboxes = this.page
    .locator('[data-testid^="split-batch-dialog-work-order-text-field"]')
    .getByRole('combobox', { name: 'RO#' });
  readonly splitBatchAmountSpinbuttons = this.page
    .locator('[data-testid^="split-batch-dialog-amount-text-field"]')
    .getByRole('spinbutton');


  selectOption(uom: string) {
    return this.page.getByRole('option', { name: uom, exact: true });
  }

  /**
   * @param ratio  '16 : 16 : 1', '16 : 16 : 2'
   * @returns 
   */
  selectMixRatio(ratio: string) {
    return this.page.getByRole('radio', { name: new RegExp(ratio, 'i') });
  }

  // ==================== NAVIGATION & CLICKS ====================

  async clickAddAnotherROButton() {
    await this.addAnotherROButton.click();
  }

  async clickApplicationBoothEditField() {
    await this.applicationBoothField.click();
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

  async clickMakeBatchOnMultipleOrders(roNumber: string) {
    await this.openBatchesTab.click();
    await this.batchColumn.first().waitFor();
    // Find the row containing the batch number
    const rowIndex = await this.commands.getRowIndexOfAnyObj(this.roColumn, roNumber);
    // Click the dots menu in the row
    await this.editBatchDetailsDots.nth(rowIndex).click();
    await this.editBatchDetailsButton.nth(rowIndex).click();
    await this.manualMixButton.click();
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

  async clickMixMoreByBatchNumber(batchNumber: string) {
    await this.batchColumn.first().waitFor();
    const rowIndex = await this.commands.getRowIndexOfAnyObj(this.batchColumn, batchNumber);
    await this.mixMoreButton.nth(rowIndex).click();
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
    await this.page.getByRole('option', { name: boothName, exact: true }).click();
  }

  async selectCodyPainterUserMenu() {
    await this.page.locator('//div[@aria-label="Open User Menu"]//*[name()="svg"]').click();
  }

  async selectRepairOrderAndEnterAmount(comboboxPosition: string, amount: string) {
    if (comboboxPosition === "first") {
      await this.repairOrder.click();
      await this.firstRepairOrderOption.click();
      await this.firstAmountInput.fill(amount);
    } else if (comboboxPosition === "second") {
      await this.secondRepairOrder.click();
      await this.secondRepairOrderOption.click();
      await this.secondAmountInput.fill(amount);
    }
  }

  async selectUOM(uom: string) {//"gal gallon", "kg kg"
    await this.unitOfMeasure.click();
    await this.selectOption(uom).click();
  }

  // ==================== VALIDATION ====================

  async saveBatchId() {
    const text = await this.page.locator('p.batch-complete-message').textContent();
    // Extract only the batch ID (e.g., 52867145) from the text
    const match = text?.match(/batch ID is #(\d+)/i);
    const batchId = match ? match[1] : null;
    process.stdout.write(`Batch ID saved: ${batchId}\n`);
  }

  async verifyAnotherROCombobox() {
    // Implementation for verifying another RO combobox with Amount and remove row symbol
    await expect(this.thirdRepairOrder).toBeVisible();
    await expect(this.thirdAmountInput).toBeVisible();
    await expect(this.removeRowSymbol).toBeVisible();
  }

  async verifyApplicationBoothEditField() {
    await expect(this.applicationBoothField).toBeVisible();
  }

  async verifyConfirmButtonIsDisabled() {
    await expect(this.confirmButtonInModal).toBeDisabled();
  }

  async verifyMixBatchText(msg: string) {
    // Use a generic locator for the mix batch text since the class changes dynamically
    const mixBatchTextLocator = this.page.locator("//p[contains(@class, 'mix-batch') and contains(text(), '" + msg + "')]");
    await expect.soft(mixBatchTextLocator).toHaveText(msg);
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

 async fillSplitBatchAmount(index: number, amount: string) {
    const amountField = this.splitBatchAmountSpinbuttons.nth(index);
    await amountField.click();
    await amountField.fill(amount);
  }

  async clickSplitBatchRoCombobox(index: number) {
    await this.splitBatchRoComboboxes.nth(index).click();
  }


}