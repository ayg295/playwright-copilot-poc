import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";

const generateStringOfLength = (length: number): string => "a".repeat(length);
const NINE_HUNDRED_NINETY_NINE_CHARS = generateStringOfLength(999);
const ONE_THOUSAND_CHARS = generateStringOfLength(1000);
const ONE_THOUSAND_ONE_CHARS = generateStringOfLength(1001);



When('I click the Mix Batch button', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getMixBatchButton().click();
});

Then('I check to see if there is a note', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getBatchNoteTextbox()).toBeVisible();
  });

Then('I should be on the Completed Batches tab', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getMixHistoryHeading()).toBeVisible();
});

Then('there is at least one completed batch', async function ({ mixHistoryPage }) {
  //Use an API wait for this grid when the backend is available
  await expect.poll(async () => await mixHistoryPage.getCompletedBatchRows().count()).toBeGreaterThan(0);
});

When('I click the action button on a completed batch', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getActionsButtonInRow(0).click();
});

When("I click {string} from the actions button dropdown", async function ({ mixHistoryPage }, option) {
  await mixHistoryPage.getActionButtonOption(option).click();
});

When("I click the action button for batch number {string}", async function ({ createBatchPage }, batchNumber) {
  await createBatchPage.clickActionsByBatchNumber(batchNumber);
});

Then('I should see the Batch Notes flyout', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getBatchNoteTextbox()).toBeVisible();
});

When('I enter {string} into the note input field', async function ({ mixHistoryPage }, note) {
  await mixHistoryPage.getBatchNoteTextbox().clear()
  await mixHistoryPage.getBatchNoteTextbox().fill(note);
});

When('I enter 1000 characters into the note input field', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getBatchNoteTextbox().clear()
  await mixHistoryPage.getBatchNoteTextbox().fill(ONE_THOUSAND_CHARS);
});

When('I enter 999 characters into the note input field', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getBatchNoteTextbox().clear()
  await mixHistoryPage.getBatchNoteTextbox().fill(NINE_HUNDRED_NINETY_NINE_CHARS);
});

When('I enter 1001 characters into the note input field', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getBatchNoteTextbox().clear()
  await mixHistoryPage.getBatchNoteTextbox().fill(ONE_THOUSAND_ONE_CHARS);
});

Then('I should see 1000 characters in the note input field', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getBatchNoteTextbox()).toHaveValue(ONE_THOUSAND_CHARS);
});

Then('I should see 999 characters in the note input field', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getBatchNoteTextbox()).toHaveValue(NINE_HUNDRED_NINETY_NINE_CHARS);
});

When("I click the 'Save' button", async function ({ mixHistoryPage }) {
  await mixHistoryPage.getSaveNoteButton().click();
});

Then('I should see {string} in the note field', async function ({ mixHistoryPage }, note) {
  await expect(mixHistoryPage.getNoteField(note)).toBeVisible();
});

When('I click Mix History from the sidebar', async function ({ mixHistoryPage }) {
  await mixHistoryPage.clickMixHistory();
});

Then('I should see a list of cancelled batches or a message indicating there are no cancelled batches', async function ({ page, mixHistoryPage }) {
  await expect(page.getByRole('tab', { name: 'Cancelled Batches' })).toHaveAttribute('aria-selected', 'true'); 
  //Verifies Cancelled batches tab is selected
  const batchRows = await mixHistoryPage.getCancelledBatchRows().count();
  if (batchRows > 0) {
    await expect(mixHistoryPage.getViewBatchDetailsButton()).toHaveCount(batchRows);
    //If there are rows, verify that the same number of View Details buttons are visible 
  } else {
    await expect(mixHistoryPage.getNoCancelledBatchesMessage()).toBeVisible();
  }
});
