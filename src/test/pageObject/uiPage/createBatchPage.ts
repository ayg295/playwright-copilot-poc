import { expect, Page } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";

export default class CreateBatchPage {

  constructor(private readonly page: Page, private actionHelper: ActionHelper) { }

  // Buttons
  readonly attachROButton = this.page.getByTestId('add-repair-order');
  readonly addAnotherROButton = this.page.getByTestId('add-ro-button');
  readonly cancelBatchButton = this.page.getByTestId('cancel-batches-button');
  readonly editBatchDetailsButton = this.page.getByTestId('edit-batch-details');
  readonly actionButton = this.page.getByTestId('batch-action-menu-horizontal');
  readonly mixABatchButton = this.page.getByRole('button', { name: /MIX A BATCH/i });
  readonly manualMixButton = this.page.getByRole('button', { name: /MANUAL MIX/i });
  readonly mixBatchButtonOnMixBatch = this.page.getByTestId('mix-batch-button');
  readonly sendToScaleButton = this.page.getByRole('button', { name: /SEND TO SCALE/i });
  readonly mixMoreButton = this.page.getByRole('button', { name: new RegExp(`MIX MORE`, 'i') });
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
  readonly applicationBoothDropdown = this.page.locator('#application-booth-select');
  readonly formulaComments = this.page.getByTestId('formula-comments-container').locator('textarea:not([tabindex="-1"])');
  readonly totalAmountToMix = this.page.locator("//input[@class='MuiInputBase-input MuiOutlinedInput-input mui-1pk1fka']");
  readonly totalAmountToMixValue = this.page.locator("//input[@class='MuiInputBase-input MuiOutlinedInput-input Mui-disabled mui-1pk1fka']");
  readonly splitBatchRoComboboxes = this.page.locator('[data-testid^="split-batch-dialog-autocomplete"]');


  // Table Columns
  readonly actionsColumn = this.page.locator(".MuiDataGrid-row > [data-field='actions']");
  readonly batchColumn = this.page.locator(".MuiDataGrid-row > [data-field='batchNumber']");
  readonly roColumn = this.page.locator(".MuiDataGrid-row > [data-field='workOrders']");


  readonly batchStandardLabel = this.page.getByRole('heading', { name: 'Standard', level: 6 });
  readonly standardColorName = this.page.locator('h6:text-is("Standard") + p');

  // Text Elements
  readonly completedMixText = this.page.getByRole("heading", { name: "Completed Mix" });
  readonly mixBatchText = this.page.getByRole("heading", { name: "Mix Batch" });
  readonly splitBatchAmountText = this.page.getByRole("heading", { name: "Orders Splitting Amount" });
  readonly splitBatchAmountSpinButtons = this.page.locator('[data-testid^="split-batch-dialog-amount-text-field"]').getByRole('spinbutton');


  selectOption(optionName: string, exact: boolean = true) {
    return this.page.getByRole('option', { name: optionName, exact });
  }

  /** Returns the value element adjacent to a labelled field. Works for p:label and h6:label patterns. */
  formulaDetailValue(label: string) {
    // Handle both "Label:" (for p tags) and "Label" (for h6 tags like Standard)
    return this.page.locator(`p:text-is("${label}:") + p, h6:text-is("${label}") + p`);
  }

  /** Verifies a formula detail field has the expected value. */
  async verifyFormulaDetail(field: string, value: string): Promise<void> {
    if (field === 'Formula Comments') {
      await expect(this.formulaComments).toContainText(value);
    } else {
      await expect(this.formulaDetailValue(field)).toHaveText(value);
    }
  }

  /** Returns the RO input field locator in the split batch dialog for a given index. */
  splitBatchDialogROField(index: number) {
    return this.page.getByTestId(`split-batch-dialog-work-order-text-field${index}`);
  }

  /**
   * Selects a mix ratio option in the mix ratio modal.
   * @param ratio  '16 : 16 : 1', '16 : 16 : 2'
   * @returns The locator for the selected mix ratio option.
   */
  selectMixRatio(ratio: string) {
    return this.page.getByRole('radio', { name: new RegExp(ratio, 'i') });
  }

  // ==================== NAVIGATION & CLICKS ====================

  /** Clicks the Mix Batch action for a given RO number from the batch table. Navigates to the mix batch page. */
  async clickMixBatchByRONumber(roNumber: string) {
    const row = this.actionHelper.rowByValue('workOrders', roNumber);
    await expect(row).toBeVisible();
    await row.getByTestId('batch-action-menu-horizontal').click();
    await this.editBatchDetailsButton.click();
    await this.mixBatchButtonOnMixBatch.click();
  }

  /** Clicks the cancel batch button and waits for the bff call to finish, indicating the batch has been cancelled. */
  async cancelBatch() {
    await this.cancelBatchButton.click();
    await this.page.waitForResponse(response => response.url().endsWith('batch/mix-history/open') && response.request().method() === 'POST' && response.status() === 200, { timeout: 10000 });
  }

  // ==================== FORM INPUT ====================

  /**
   * Fills the actual amount fields in the split batch dialog with the corresponding target amounts from the table.
   */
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

  /**
   * Selects a repair order and enters the corresponding amount in the split batch dialog.
   * @param index The index of the split batch row.
   * @param roNumber The repair order number to select.
   * @param amount The amount to enter for the selected repair order.
   */
  async selectRepairOrderAndEnterAmount(index: number, roNumber: string, amount: number) {
    const roInput = this.splitBatchDialogROField(index);
    const amountInput = this.page.getByTestId(`split-batch-dialog-amount-text-field${index}`).locator('input');

    await roInput.click();
    await roInput.locator('input').fill(roNumber);
    await this.selectOption(roNumber, false).click();
    await amountInput.fill(amount.toString());
  }

  async selectUOM(uom: string) {//"gal gallon", "kg kg"
    await this.unitOfMeasure.click();
    await this.selectOption(uom).click();
  }

  // ==================== VALIDATION ====================

  /**
   * Saves the batch ID from the batch complete message or URL.
   * @returns The batch ID if found, otherwise null.
   */
  async saveBatchId(): Promise<string | null> {
    const messageLocator = this.page.locator('p.batch-complete-message');
    if (await messageLocator.isVisible()) {
      const text = await messageLocator.textContent();
      const match = text?.match(/batch ID is #(\d+)/i);
      const batchId = match ? match[1] : null;
      process.stdout.write(`Batch ID saved (from message): ${batchId}\n`);
      return batchId;
    }
    const urlMatch = this.page.url().match(/\/batch\/(\d+)/);
    const batchId = urlMatch ? urlMatch[1] : null;
    process.stdout.write(`Batch ID saved (from URL): ${batchId}\n`);
    return batchId;
  }

}