import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";
import { DataTable } from "playwright-bdd";
import devData from "../../../fixtures/input/devData.json" with { type: 'json' };

When('I click on add new job submit button', async function ({ flyoutPage }) {
  await flyoutPage.addNewJobSubmitButton.click();
});

When('I click on add new job close button', async function ({ flyoutPage }) {
  await flyoutPage.addNewJobCloseButton.click();
});

When('I enter new job details:', async function ({ flyoutPage, workOrderContext }, dataTable: DataTable) {
  const jobDetails = dataTable.hashes();

  for (const jobDetail of jobDetails) {
    if (typeof jobDetail['RONumber'] === 'string' &&
      jobDetail['RONumber'].trim().startsWith('<') &&
      jobDetail['RONumber'].trim().endsWith('>')) {
      const generatedRONumber = Math.floor(10000 + Math.random() * 90000).toString();
      jobDetail['RONumber'] = generatedRONumber;
      workOrderContext.roNumber = generatedRONumber;
    } else {
      workOrderContext.roNumber = jobDetail['RONumber'];
    }
    await flyoutPage.fillJobDetails(jobDetail);
  }
});

Then('I should see {string} header', async function ({ flyoutPage }, expectedHeaderText: string) {
  await expect(flyoutPage.addNewJobText).toHaveText(expectedHeaderText);
});

Then('I should see add new job submit button is enabled', async function ({ flyoutPage }) {
  await expect(flyoutPage.addNewJobSubmitButton).toBeEnabled();
});

Then('I should see add new job submit button is disabled', async function ({ flyoutPage }) {
  await expect(flyoutPage.addNewJobSubmitButton).toBeDisabled();
});

When('I enter a substring of the RO number', async function ({ flyoutPage, workOrderContext }) {
  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }
  await flyoutPage.addNewJobRoNumber.fill(workOrderContext.roNumber.substring(0, 4));
});

When('I enter a superstring of the RO number', async function ({ flyoutPage, workOrderContext }) {
      if (!workOrderContext.roNumber) {
      throw new Error('roNumber must be set by a previous step');
    }
  await flyoutPage.addNewJobRoNumber.fill(workOrderContext.roNumber + '7');
});

Then('I should see VIN, Paint hrs and delivery date field added to the drawer', async function ({ flyoutPage }) {
  await expect(flyoutPage.deliveryDate).toBeVisible();
  await expect(flyoutPage.paintHours).toBeVisible();
  await expect(flyoutPage.vinNumber).toBeVisible();
});

Then('RO Number field should have the required attribute', async function ({ flyoutPage }) {
  expect(await flyoutPage.addNewJobRoNumber.getAttribute('required')).not.toBeNull();
});

When('I enter the following RO number {string}', async function ({ flyoutPage, page, workOrderContext }, roNumber: string) {
  if (roNumber.includes('added ro')) {
    if (!workOrderContext.roNumber) {
      throw new Error('roNumber must be set by a previous step');
    }
    const roNumberInput = flyoutPage.addNewJobRoNumber.or(flyoutPage.roNumber);
    await roNumberInput.fill(workOrderContext.roNumber);
    await page.keyboard.press("Tab");
  } else if (roNumber.includes('merge ro')) {
    if (!this.savedRoNumber) {
      throw new Error('roNumber must be set by a previous step');
    }
    const roNumberInput = flyoutPage.addNewJobRoNumber.or(flyoutPage.roNumber);
    await roNumberInput.fill(this.savedRoNumber);
    await page.keyboard.press("Tab");
  } else {
    workOrderContext.roNumber = roNumber;
    const roNumberInput = flyoutPage.addNewJobRoNumber.or(flyoutPage.roNumber);
    await roNumberInput.fill(roNumber);
    await page.keyboard.press("Tab");
  }
});

When('I enter paint hours {string}', async function ({ flyoutPage }, paintHrs: string) {
  await flyoutPage.paintHours.fill(paintHrs);
});

Then('I should see {string} dropdown options', async function ({ page }, devDataKey: keyof typeof devData) {
  const expectedOptions = devData[devDataKey] as string[];
  await expect(page.getByRole('option')).toHaveText(expectedOptions); 
})

When('I enter year {string}', async function ({ flyoutPage }, year: string) {
  await flyoutPage.year.fill(year);
});

When('I enter VIN {string}', async function ({ flyoutPage }, vin: string) {
  await flyoutPage.vinNumber.fill(vin);
});

When('I enter delivery date {string}', async function ({ flyoutPage }, deliveryDate: string) {
  await flyoutPage.enterDeliveryDate(deliveryDate);
});

When('I type {string} in the Make field', async function ({ flyoutPage }, input: string) {
  await flyoutPage.make.fill(input);
});

When('I type {string} in the Make field and select from dropdown option', async function ({ flyoutPage }, input: string) {
  await flyoutPage.enterMake(input);
});

When('I type {string} in the Model field', async function ({ flyoutPage }, input: string) {
  await flyoutPage.model.fill(input);
});

Then('The Model selection should be reset', async function ({ flyoutPage }) {
  await expect(flyoutPage.model).toHaveValue('');
});

Then('I should see make field as {string}', async function ({ flyoutPage }, expectedMake: string) {
  await expect(flyoutPage.make).toHaveValue(expectedMake);
});

Then('I should not see {string} in model options', async function ({ flyoutPage }, expectedModel: string) {
  await flyoutPage.model.click();
  await expect(flyoutPage.model.getByRole('option').filter({ hasText: expectedModel })).not.toBeVisible();
});

When('I click on close drawer button', async function ({ flyoutPage }) {
  await flyoutPage.closeJobDrawerButton.click();
});

When('I type {string} in the Model field and select from dropdown option', async function ({ flyoutPage }, input: string) {
  await flyoutPage.enterModel(input);
});

When('I click on update button', async function ({ flyoutPage }) {
  await flyoutPage.updateButton.click();
});

When('I update job details:', async function ({ flyoutPage }, dataTable: DataTable) {
  const jobDetails = dataTable.hashes();

  for (const jobDetail of jobDetails) {
    await flyoutPage.updateJobDetails(jobDetail);
  }
});

Then('I should see update button is enabled', async function ({ flyoutPage }) {
  await expect(flyoutPage.updateButton).toBeEnabled();
});

Then('I should see job details auto-populated:', async function ({ flyoutPage }, dataTable: DataTable) {
  await flyoutPage.colorCode.waitFor();
  const data = dataTable.hashes();
  for (const row of data) {
    await expect(flyoutPage.colorCode).toHaveValue(row['ColorCode']);
    await expect(flyoutPage.make).toHaveValue(row['Make']);
    await expect(flyoutPage.model).toHaveValue(row['Model']);
    await expect(flyoutPage.year).toHaveValue(row['Year']);
    await expect(flyoutPage.assignPainterDropdown).toHaveText(row['Assignee']);
  }
});

Then('I should see update and cancel button', async function ({ flyoutPage }) {
  await expect(flyoutPage.updateButton).toHaveText('UPDATE');
  await expect(flyoutPage.cancelButton).toHaveText('CANCEL');
});

When('I click on cancel button', async function ({ flyoutPage }) {
  await flyoutPage.cancelButton.click();
});

When('I click on replace RO button', async function ({ flyoutPage }) {
  await flyoutPage.replaceROButton.click();
});

When('I click on order details close button', async function ({ flyoutPage }) {
  await flyoutPage.orderDetailsCloseButton.click();
});

Then('I should see review & merge detailed text as {string}', async function ({ page }, reviewDetailedText: string) {
  await expect(page.getByText(reviewDetailedText)).toBeVisible();
});

When('I click on confirm button', async function ({ flyoutPage }) {
  await flyoutPage.confirmButton.click();
});

When('I click on merge button', async function ({ flyoutPage }) {
  await flyoutPage.mergeButton.click();
});

When('I click on entered RO checkbox', async function ({ flyoutPage }) {
  await flyoutPage.enteredROCheckbox.click();
});

Then('I should see manual deleted job text as {string}', async function ({ flyoutPage }, deletedJobText: string) {
  await expect(flyoutPage.manualJobDeletedAfterMergeText).toHaveText(deletedJobText);
});

Then("I should see these row headers for review and merge table", async function ({ page }, dataTable: DataTable) {
  for (const nameOf of dataTable.hashes()) {
    await expect(page.getByRole('row').filter({ hasText: nameOf.Header })).toBeVisible();
  }
});

When('I click on review button', async function ({ flyoutPage }) {
  await flyoutPage.reviewButton.click();
});

Then('I should see only Asgn. painter field is enabled', async function ({ flyoutPage }) {
  await expect(flyoutPage.colorCode).toBeDisabled();
  await expect(flyoutPage.deliveryDate).toBeDisabled();
  await expect(flyoutPage.paintHours).toBeDisabled();
  await expect(flyoutPage.vinNumber).toBeDisabled();
  await expect(flyoutPage.make).toBeDisabled();
  await expect(flyoutPage.model).toBeDisabled();
  await expect(flyoutPage.year).toBeDisabled();
  await expect(flyoutPage.roNumber).toBeDisabled();
  await expect(flyoutPage.assignPainterDropdown).toBeEnabled();
});

When('I select assignee as {string}', async function ({ flyoutPage }, painterName: string) {
  await flyoutPage.enterPainter(painterName);
});

Then('I should see order details field as read-only', async function ({ flyoutPage }) {
  await expect(flyoutPage.flyoutDialog.getByText('Painter', { exact: true })).toBeVisible();
  await expect(flyoutPage.flyoutDialog.getByText('Order Details')).toBeVisible();
  await expect(flyoutPage.flyoutDialog.getByText('Vehicle')).toBeVisible();
  await expect(flyoutPage.flyoutDialog.getByText('Color Code')).toBeVisible();
  await expect(flyoutPage.flyoutDialog.getByText('VIN (last 10)')).toBeVisible();
  await expect(flyoutPage.flyoutDialog.getByText('Delivery')).toBeVisible();
  await expect(flyoutPage.flyoutDialog.getByText('Paint Hours')).toBeVisible();
});

Then('I should see re-open jobs button', async function ({ flyoutPage }) {
  await expect(flyoutPage.reOpenJobsButton).toBeVisible();
});

When('I click on re-open jobs button', async function ({ flyoutPage }) {
  await flyoutPage.reOpenJobsButton.click();
});

Then('I should not see re-open jobs button for that work order', async function ({ flyoutPage }) {
  await expect(flyoutPage.reOpenJobsButton).not.toBeVisible();
});
