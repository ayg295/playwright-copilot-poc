import { expect } from "@playwright/test";
import { Given, Then, When } from "../../../support/utils/fixtures";
import { DataTable } from "playwright-bdd";


Given('I click on logout button', async function ({ dashboardPage, loginPage }) {
  if (!(await loginPage.userMenu.isVisible())) {
    throw new Error("User is not logged in.");
  }
  await dashboardPage.userMenuButton.click();
  await expect(dashboardPage.logoutMenuItem).toBeVisible({ timeout: 15000 });
  await dashboardPage.logoutMenuItem.click();
  await expect(loginPage.loginButton).toBeVisible({ timeout: 25000 });
});

When('I click on next page', async function ({ dashboardPage }) {
  await dashboardPage.nextPageButton.click();
});

When('I click on card view toggle button', async function ({ dashboardPage, page }) {
  await dashboardPage.cardViewToggleButton.click();
  await page.locator('.MuiGrid-root').first().waitFor();
});

When('I click on table view toggle button', async function ({ dashboardPage, page }) {
  await dashboardPage.tableViewToggleButton.click();
  await page.getByRole('table').waitFor();
});

Then('I should see Collision core logo in PaintIQ Application', async function ({ dashboardPage }) {
  await expect(dashboardPage.collisionCoreLogo).toBeVisible();
});

Then('The user initials should match the logged-in user name {string}', async function ({ dashboardPage }, loggedInUserName: string) {
  await dashboardPage.validateLoggedInUserDetails(loggedInUserName);
});

Then('I should see 3 job header tabs', async function ({ dashboardPage }) {
  await dashboardPage.validateJobHeaderTabsCountAndText();
});

Then('I should see default {int} work order', async function ({ page }, workOrderCount: number) {
  await expect(page.getByRole('combobox', { name: /Jobs per page: /i })).toHaveValue(workOrderCount.toString());
});

Then('I should see {string} message when no work order created', async function ({ dashboardPage }, message: string) {
  await expect(dashboardPage.noOpenJobsToDisplay_message).toHaveText(message);
});

When('I click on my jobs button', async function ({ dashboardPage }) {
  await dashboardPage.myJobsButton.click();
});

When('I click on other jobs button', async function ({ dashboardPage }) {
  await dashboardPage.otherJobsButton.click();
});

When('I click on more jobs button', async function ({ dashboardPage }) {
  await dashboardPage.moreButton.click();
});

When('I click on closed jobs button', async function ({ dashboardPage }) {
  await dashboardPage.closedJobsButton.click();
});

When('I click on add new job button', async function ({ dashboardPage }) {
  await dashboardPage.newJobButton.click();
});

Then('I should see view jobs button under Actions column', async function ({ dashboardPage }) {
  await dashboardPage.validateViewJobsButtonDisplayed();
});

Then('I should see new work order created within work order list:', async function ({ page, workOrderContext }, dataTable: DataTable) {
  const jobDetails = dataTable.hashes();

  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }

  for (const jobDetail of jobDetails) {
    const row = page.locator('tr', { has: page.getByText(workOrderContext.roNumber) });
    await expect(row.locator('td').nth(1)).toHaveText(jobDetail['ColorCode']); // Column 2
    await expect(row.locator('td').nth(3)).toHaveText(jobDetail['Make']); // Column 4
    await expect(row.locator('td').nth(4)).toHaveText(jobDetail['Model']); // Column 5
    await expect(row.locator('td').nth(5)).toHaveText(jobDetail['Year']);  // Column 6
  }
});

Then('I should not see new work order created within work order list:', async function ({ page, workOrderContext }, dataTable: DataTable) {
  const jobDetails = dataTable.hashes();

  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }

  for (const jobDetail of jobDetails) {
    const colorCode = jobDetail['ColorCode'];
    const roNumber = workOrderContext.roNumber;
    const make = jobDetail['Make'];
    const model = jobDetail['Model'];
    const year = jobDetail['Year'];

    const row = page.getByRole('row').filter({ hasText: roNumber });
    await expect(row.locator('td')).not.toHaveText([colorCode, roNumber, make, model, year]);
  }
});

Then('I should see RO number along with other fields in every card layout', async function ({ dashboardPage, workOrderContext }) {
  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }
  await dashboardPage.validateOrderExistsInCards(workOrderContext.roNumber);
});

Then('I should see delivery date and paint hrs for the new job created', async function ({ dashboardPage }) {
  await dashboardPage.validatePaintHrsAndDeliveryDateInDashboardPage();
});

When('I click on view job button', async function ({ dashboardPage }) {
  await dashboardPage.viewJobButton.first().click();
});

Then('I should see job order details screen {string}', async function ({ dashboardPage }, orderDetailsText: string) {
  await expect(dashboardPage.orderDetailsText).toContainText(orderDetailsText.trim());
});

When('I click on edit work order card view button', async function ({ dashboardPage }) {
  await dashboardPage.editDetailsButton.click();
});

Then('I {string} see new work order created with the given RO number for table view', async function ({ dashboardPage, workOrderContext }, shouldOrShouldNot: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const roNumberToCheck = workOrderContext.updatedRO || workOrderContext.roNumber;
  if (!roNumberToCheck) {
    throw new Error('roNumber or updatedRO must be set by a previous step');
  }
  const presentOrNot = await dashboardPage.isWorkOrderWithRONumberPresentInTableView(roNumberToCheck);

  if (shouldOrShouldNot === 'should') {
    expect.soft(presentOrNot, `Work Order with RO number ${roNumberToCheck} not found`).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect.soft(presentOrNot, `Work Order with RO number ${roNumberToCheck} was found`).toBeFalsy();
  }
});

Then('I {string} see new work order created with the given RO number for card view', async function ({ dashboardPage, workOrderContext }, shouldOrShouldNot: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const roNumberToCheck = workOrderContext.updatedRO || workOrderContext.roNumber;
  if (!roNumberToCheck) {
    throw new Error('roNumber or updatedRO must be set by a previous step');
  }
  const presentOrNot = await dashboardPage.isWorkOrderWithRONumberPresentInCardView(roNumberToCheck);

  if (shouldOrShouldNot === 'should') {
    expect.soft(presentOrNot, `Work Order with RO number ${roNumberToCheck} not found`).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect.soft(presentOrNot, `Work Order with RO number ${roNumberToCheck} was found`).toBeFalsy();
  }
});

Then('I see view job button', async function ({ dashboardPage }) {
  await expect(dashboardPage.viewJobButton.first()).toBeVisible();
});

Then('I do not see view job button', async function ({ dashboardPage }) {
  await expect(dashboardPage.viewJobButton).not.toBeVisible();
});

When('I click on {string} card for details', async function ({ dashboardPage, page, workOrderContext, bmsWorkOrderContext }, roNumber: string) {
  // Handles default click on first order
  if (roNumber.match('first')) {
    await dashboardPage.roNumberCardView.first().click();
  }
  // Handles orders that were created as part of the test and storing the RO Number in workOrderContext
  else if (roNumber.startsWith('<') && roNumber.endsWith('>')) {
    await page.getByRole('heading').filter({ hasText: workOrderContext.roNumber }).click();
  }
  // Handles bms initial
  else if (roNumber.match('bms initial')) {
    await page.getByRole('heading').filter({ hasText: bmsWorkOrderContext.initial?.expected?.repairOrderId }).click();
  }
  // Handles bms updated
  else if (roNumber.match('bms updated')) {
    await page.getByRole('heading').filter({ hasText: bmsWorkOrderContext.updated?.expected?.repairOrderId }).click();
  }
  // Handles bms closed
  else if (roNumber.match('bms closed')) {
    await page.getByRole('heading').filter({ hasText: bmsWorkOrderContext.closed?.expected?.repairOrderId }).click();
  }
  // Handles passing in specific RO Number
  else {
    await page.getByRole('heading').filter({ hasText: roNumber }).click();
  }
});

Then('I should not see action bar displayed', async function ({ dashboardPage }) {
  await expect.soft(dashboardPage.addFavoriteButton).not.toBeVisible();
  await expect.soft(dashboardPage.addFormulaButton).not.toBeVisible();
  await expect.soft(dashboardPage.editDetailsButton).not.toBeVisible();
});


When('I click on closed work order button', async function ({ dashboardPage, page }) {
  await dashboardPage.closedWorkOrderButton.click();
  await page.waitForTimeout(2000);
});

When('I click on order details form close button', async function ({ dashboardPage }) {
  await dashboardPage.orderDetailsFormCloseButton.click();
});

When('I click on back to dashboard button', async function ({ dashboardPage }) {
  await dashboardPage.backToDashboardButton.waitFor();
  await dashboardPage.backToDashboardButton.click();
});

Then('I should see {string} message', async function ({ dashboardPage }, alertMessage: string) {
  await dashboardPage.alertMessageText.waitFor();
  const alertText = await dashboardPage.alertMessageText.innerText();
  expect((alertText ?? '').trim()).toBe(alertMessage);
  await dashboardPage.editDrawerDialogBox.waitFor({ state: 'hidden', timeout: 30000 });
});

When("I save the RO number for the first created WO", async function ({ workOrderContext }) {
  this.savedRoNumber = workOrderContext.roNumber;
});

Then("I should see only the master work order exists after merging", async function ({ page, workOrderContext }) {
  await expect(page.getByRole('heading', { name: "RO #" + this.savedRoNumber, level: 6 })).toBeVisible();
  await expect(page.getByRole('heading', { name: "RO #" + workOrderContext.roNumber, level: 6 })).not.toBeVisible();
});

Then('I should see both the RO number as merge is cancelled', async function ({ dashboardPage, workOrderContext }) {
  await dashboardPage.expectBothRoNumbersDisplayed([this.savedRoNumber, workOrderContext.roNumber]);
});

Then('I should be able to delete the other RO number', async function ({ orderManagementApiPage }) {
  await orderManagementApiPage.deleteWorkOrder(this.savedRoNumber);
});

Then('I {string} see {string} BMS work order displayed with the given RO number for card view', async function ({ dashboardPage, bmsWorkOrderContext }, shouldOrShouldNot: string, workOrderState: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const state = workOrderState.trim().toLowerCase();
  let ro: string | undefined;

  if (state === 'initial') {
    ro = bmsWorkOrderContext.initial?.expected?.repairOrderId!;
  } else if (state === 'updated') {
    ro = bmsWorkOrderContext.updated?.expected?.repairOrderId!;
  } else {
    throw new Error(`Invalid workOrderState: "${workOrderState}" (use "initial" or "updated")`);
  }

  expect(ro, `repairOrderId not found in bmsWorkOrderContext for workOrderState "${workOrderState}"`).toBeTruthy();

  const presentOrNot = await dashboardPage.isWorkOrderWithRONumberPresentInCardView(ro!);

  if (shouldOrShouldNot === 'should') {
    expect.soft(presentOrNot, `Work Order with RO number ${ro} not found`).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect.soft(presentOrNot, `Work Order with RO number ${ro} was found`).toBeFalsy();
  } else {
    throw new Error(`Invalid shouldOrShouldNot value: "${shouldOrShouldNot}" (use "should" or "should not")`);
  }
});

Then('Home page work order fields match the BMS request with {string} data', async ({ dashboardPage, bmsWorkOrderContext }, bmsData: string) => {
  const initialExpectedData = bmsWorkOrderContext.initial?.expected;
  const updatedExpectedData = bmsWorkOrderContext.updated?.expected;

  if (bmsData === 'Initial') {
    expect(initialExpectedData, 'bmsWorkOrderContext initial data is missing').toBeTruthy();

    await dashboardPage.assertBmsCardInfo({
      repairOrderId: initialExpectedData!.repairOrderId!,
      modelYear: initialExpectedData!.modelYear!,
      makeDesc: initialExpectedData!.makeDesc!,
      modelName: initialExpectedData!.modelName!,
      deliveryDateTime: initialExpectedData!.deliveryDateTime!,
      paintHours: initialExpectedData!.paintHours!,
    });
  } else if (bmsData === 'Updated') {
    expect(updatedExpectedData, 'bmsWorkOrderContext updated data is missing').toBeTruthy();

    await dashboardPage.assertBmsCardInfo({
      repairOrderId: updatedExpectedData!.repairOrderId!,
      modelYear: updatedExpectedData!.modelYear!,
      makeDesc: updatedExpectedData!.makeDesc!,
      modelName: updatedExpectedData!.modelName!,
      deliveryDateTime: updatedExpectedData!.deliveryDateTime!,
      paintHours: updatedExpectedData!.paintHours!,
    });
  } else {
    throw new Error(`Invalid BMS data value: "${bmsData}" (use "Initial" or "Updated")`);
  }
});

Then('I should see only one work order card for the RO', async ({ dashboardPage, bmsWorkOrderContext }) => {
  const ro =
    bmsWorkOrderContext.updated?.expected?.repairOrderId ??
    bmsWorkOrderContext.initial?.expected?.repairOrderId;

  expect(ro, 'repairOrderId not found in bmsWorkOrderContext').toBeTruthy();
  await expect(dashboardPage.cardByRo(ro!), `Expected exactly 1 work order card for RO ${ro!}`).toHaveCount(1);

});