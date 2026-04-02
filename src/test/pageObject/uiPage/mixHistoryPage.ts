import { Locator, Page } from "@playwright/test";


export default class MixHistoryPage {

  constructor(private page: Page) { }
  
  readonly mixHistorySidebar = this.page.getByRole('link', { name: /Mix History/i })
  readonly mixHistoryHeading = this.page.getByRole('heading', { name: /Mix History/i })
  readonly openBatchesTab = this.page.getByRole('tab', { name: /Open Batches/i })
  readonly completedBatchesTab = this.page.getByRole('tab', { name: /Completed Batches/i })
  readonly cancelledBatchesTab = this.page.getByRole('tab', { name: /Cancelled Batches/i })

  getMixHistoryHeading() {
    return this.mixHistoryHeading;
  }
  getViewBatchDetailsOption() {
    return this.page.getByRole('menuitem', { name: /View Batch Details/i });
  }
  getViewLabelOption() {
    return this.page.getByRole('menuitem', { name: /View Label/i });
  }
  getViewBatchDetailsButton() {
    return this.page.getByRole('button', { name: /View Batch Details/i });
  }
  getMixMoreButton() {
    return this.page.getByRole('button', { name: /Mix More/i });
  }
  getCreateBatchPageHeading() {
    return this.page.getByRole('heading', { name: /Create Batch/i });
  }
  getMixRatioLabel() {
    return this.page.getByText(/mix ratio/i);
  }
  getRoLabel() {
    return this.page.getByText(/RO/i);
  }
  getTotalAmountInput() {
    return this.page.getByRole('spinbutton', { name: /Total Amount/i });
  }
  getMixBatchButton() {
    return this.page.getByRole('button', { name: /Mix Batch/i });
  }

  getMixHistoryLink(){
    return this.page.getByRole('link', { name: /Mix History/i });
  }
  
  getCompletedMixLabel(formula: string) {
  return this.page.getByText('Completed Mix', { exact: false }).filter({ hasText: formula });
  } 

  getBatchNoteTextbox() {
    return this.page.getByRole('textbox', { name: /Add a comment/i });
  }

  getBatchRows() {
    return this.page.locator('.MuiDataGrid-row');
  }

  getNoCancelledBatchesMessage() {
    return this.page.getByText(/no cancelled batches/i);
  }

  getActionButtonOption(option: string) {
    return this.page.getByRole('menuitem', { name: new RegExp(option, 'i') });
  }

  getSaveNoteButton() {
    return this.page.getByRole('button', { name: /Save/i });
  }

  getNoteField(note: string) {
    return this.page.getByText(note);
  }
  getActionsButtonInRow(rowIndex: number) {
    return this.page.locator('.MuiDataGrid-row').nth(rowIndex).locator("[data-field='actions'] button");
  }

  async clickMixHistory() {
    await this.mixHistorySidebar.click();
  }

  resolveDownloadTrigger(downloadTarget: string): Locator | null {
    const normalizedTarget = downloadTarget.trim().toLowerCase();
    const row = this.getBatchRows().first();

    switch (normalizedTarget) {
      case "actions button":
        // explicit empty accessible-name match
        return row.getByRole("button", { name: /^$/ }).first();

      case "mix more button":
        return row.getByRole("button", { name: /mix more/i }).first();

      default:
        return null;
      }
  }
}