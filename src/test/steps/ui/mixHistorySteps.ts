import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";

// ============================================================================
// UTILITIES
// ============================================================================

// Enforce boundaries at the generator level for maximum safety
const getCharsOfLength = (length: number): string => {
  const allowed = [999, 1000, 1001];
  if (!allowed.includes(length)) {
    throw new Error(`BVA Violation: ${length} characters is not a valid boundary test.`);
  }
  return "a".repeat(length);
};

// ============================================================================
// BATCH TABS & ROWS
// ============================================================================

Then('there is at least one {string} batch', async function ({ page, mixHistoryPage }, batchTab: string) {
  const tab = page.getByRole('tab', { name: new RegExp(`${batchTab} BATCHES`, 'i') });
  await expect(tab).toBeVisible();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  await expect.poll(async () => await mixHistoryPage.batchRows.count()).toBeGreaterThan(0);
});

Then('I should see a list of cancelled batches or a message indicating there are no cancelled batches', async function ({ page, mixHistoryPage }) {
  await expect(page.getByRole('tab', { name: 'Cancelled Batches' })).toHaveAttribute('aria-selected', 'true');
  const batchRows = await mixHistoryPage.batchRows.count();
  batchRows > 0
    ? await expect(mixHistoryPage.viewDetailsLink).toHaveCount(batchRows)
    : await expect(mixHistoryPage.noCancelledBatchesMessage).toBeVisible();
});

// ============================================================================
// BATCH NOTES
// ============================================================================

Then('I should see the Batch Notes flyout', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.batchNoteTextbox).toBeVisible();
});

When('I enter {string} into the note input field', async function ({ mixHistoryPage }, note) {
  await mixHistoryPage.batchNoteTextbox.clear()
  await mixHistoryPage.batchNoteTextbox.fill(note);
});

When('I enter {int} characters into the note input field', async function ({ mixHistoryPage }, length) {
  await mixHistoryPage.batchNoteTextbox.clear();
  await mixHistoryPage.batchNoteTextbox.fill(getCharsOfLength(length));
});

Then('I should see {int} characters in the note input field', async function ({ mixHistoryPage }, length) {
  await expect.soft(mixHistoryPage.batchNoteTextbox).toHaveValue(getCharsOfLength(length));
});

Then('I should see {string} in the note field', async function ({ mixHistoryPage }, note) {
  await expect(mixHistoryPage.noteField(note)).toBeVisible();
});
