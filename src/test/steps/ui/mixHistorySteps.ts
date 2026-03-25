import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";
import devData from "../../../fixtures/input/devData.json"



When('I click the Mix Batch button', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getMixBatchButton().click();
});

Then('I check to see if there is a note', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getBatchNoteTextbox()).toBeVisible();
  });

Then('I should be on the Completed Batches tab', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getMixHistoryHeading()).toBeVisible();
});

Then('there is at least one completed batch', async function ({ page, mixHistoryPage }) {
  //Use an API wait for this grid when the backend is available
  await page.waitForTimeout(5000);
  expect(await mixHistoryPage.getCompletedBatchRows().count()).toBeGreaterThan(0);
});

When('I click the action button on a completed batch', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getActionsButtonInRow(0).click();
});

When("I click {string} from the actions button dropdown", async function ({ mixHistoryPage }, option) {
  await mixHistoryPage.getActionButtonOption(option).click();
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
  await mixHistoryPage.getBatchNoteTextbox().fill(devData.thousandChars);
});

When('I enter 999 characters into the note input field', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getBatchNoteTextbox().clear()
  await mixHistoryPage.getBatchNoteTextbox().fill(devData.nineHundredNinetyNineChars);
});

When('I enter 1001 characters into the note input field', async function ({ mixHistoryPage }) {
  await mixHistoryPage.getBatchNoteTextbox().clear()
  await mixHistoryPage.getBatchNoteTextbox().fill(devData.thousandOneChars);
});

Then('I should see 1000 characters in the note input field', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getBatchNoteTextbox()).toContainText(devData.thousandChars);
});

Then('I should see 999 characters in the note input field', async function ({ mixHistoryPage }) {
  await expect(mixHistoryPage.getBatchNoteTextbox()).toContainText(devData.nineHundredNinetyNineChars);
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




