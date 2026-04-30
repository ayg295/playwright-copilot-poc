import { Locator, Page } from "@playwright/test";


export default class MixHistoryPage {

  constructor(private readonly page: Page) { }
  
  readonly mixHistorySidebar = this.page.getByRole('link', { name: /Mix History/i })
  readonly mixHistoryHeading = this.page.getByRole('heading', { name: /Mix History/i })
  readonly openBatchesTab = this.page.getByRole('tab', { name: /Open Batches/i })
  readonly completedBatchesTab = this.page.getByRole('tab', { name: /Completed Batches/i })
  readonly cancelledBatchesTab = this.page.getByRole('tab', { name: /Cancelled Batches/i })
  readonly viewBatchDetailsOption = this.page.getByRole('menuitem', { name: /View Batch Details/i })
  readonly viewLabelOption = this.page.getByRole('menuitem', { name: /View Label/i })
  readonly viewDetailsLink = this.page.getByRole('link', { name: /View Details/i })
  readonly mixMoreButton = this.page.getByRole('button', { name: /Mix More/i })
  readonly createBatchPageHeading = this.page.getByRole('heading', { name: /Create Batch/i })
  readonly mixRatioLabel = this.page.getByText(/mix ratio/i)
  readonly roLabel = this.page.getByText(/RO/i)
  readonly totalAmountInput = this.page.getByRole('spinbutton', { name: /Total Amount/i })
  readonly mixBatchButton = this.page.getByRole('button', { name: /Mix Batch/i })
  readonly batchNoteTextbox = this.page.getByRole('textbox', { name: /Add a comment/i })
  readonly batchRows = this.page.locator('.MuiDataGrid-row')
  readonly noCancelledBatchesMessage = this.page.getByText(/no cancelled batches/i)
  readonly saveNoteButton = this.page.getByRole('button', { name: /Save/i })

  completedMixLabel(formula: string) {
    return this.page.getByText('Completed Mix', { exact: false }).filter({ hasText: formula });
  }

  noteField(note: string) {
    return this.page.getByText(note);
  }

  actionsButtonInRow(rowIndex: number) {
    return this.page.locator('.MuiDataGrid-row').nth(rowIndex).locator("[data-field='actions'] button");
  }

  // No Callers; will create an issue to remove after talking to the Chris H 
  // resolveDownloadTrigger(downloadTarget: string): Locator | null {
  //   const normalizedTarget = downloadTarget.trim().toLowerCase();
  //   const row = this.batchRows.first();

  //   switch (normalizedTarget) {
  //     case "actions button":
  //       return row.getByRole("button", { name: /^$/ }).first();

  //     case "mix more button":
  //       return row.getByRole("button", { name: /mix more/i }).first();

  //     default:
  //       return null;
  //     }
  // }
}