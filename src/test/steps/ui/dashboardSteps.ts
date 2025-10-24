import { Given, When, Then } from "@cucumber/cucumber";
import { dashboardPage } from "../../../support/commands/getPages";
import { expect } from "playwright/test";


Given('I click on logout button', async function () {
    await dashboardPage.clickLogoutButton();
});

When('I click on next page', async function () {
    await dashboardPage.clickOnNextPageButton();
});

When('I click on card view toggle button', async function () {
    await dashboardPage.clickOnCardViewToggleButton();
});

When('I click on table view toggle button', async function () {
    await dashboardPage.clickOnTableViewToggleButton();
});

Then('I should see {string} application name on page header', async function (application_name: string) {
    await dashboardPage.assertPainterHubApplicationName(application_name);
});

Then('I should see Collision core logo in Painters Hub Application', async function () {
    const isLogoVisible = await dashboardPage.isCollisionCoreLogoVisible();
    expect(isLogoVisible).toBeTruthy();
});

Then('The user initials should match the logged-in user name {string}', async function (loggedInUserName: string) {
    await dashboardPage.validateLoggedInUserDetails(loggedInUserName);
});

Then('I should see 3 job header tabs', async function (){
    await dashboardPage.validateJobHeaderTabsCountAndText();
});

Then('I should see default {int} work order for {string} view', async function (work_order_count, work_order_view) {
  await dashboardPage.validateNumberOfWorkOrderForTableAndCardView(work_order_count, work_order_view);
});

Then('I should see {string} message when no work order created', async function (message:string) {
    await dashboardPage.assertNoOpenJobsMessage(message);
});

When('I click on my jobs button', async function () {
    await dashboardPage.clickOnMyJobsButton();
});

When('I click on unassigned jobs button', async function () {
    await dashboardPage.clickOnUnassignedJobsButton();
});

When('I click on closed jobs button', async function () {
    await dashboardPage.clickOnClosedJobsButton();
});

When('I click on add new job button', async function () {
    await dashboardPage.clickOnAddNewJobButton();
});

Then('I should see view details button under Actions column', async function () {
   await dashboardPage.validateViewDetailsButtonDisplayed();
});

Then('I {string} see new work order created within work order list:', async function (shouldOrShouldNot, dataTable) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const jobDetails = dataTable.hashes();

  for (const jobDetail of jobDetails) {
    const colorCode = jobDetail['ColorCode'];
    const roNumber = this.roNumber;
    const make = jobDetail['Make'];
    const model = jobDetail['Model'];
    const year = jobDetail['Year'];

    const presentOrNot = await dashboardPage.workOrderPresent(colorCode, roNumber, make, model, year);

    if (shouldOrShouldNot === 'should') {
      expect(presentOrNot, 'Work Order not created').toBeTruthy();
    } else if (shouldOrShouldNot === 'should not') {
      expect(presentOrNot, 'Work Order created').toBeFalsy();
    }
  }
});

When('I save my jobs counts', async function (){
    this.initialJobCount = await dashboardPage.getJobCount();
});

Then('my jobs count should increment by 1', async function (){
    const newJobCount = await dashboardPage.getJobCount();
    expect(newJobCount).toBe(this.initialJobCount + 1);
});

Then('I should see RO number along with other fields in every card layout', async function (){
    await dashboardPage.validateFirstCardFieldValues(this.roNumber);
});

Then('I should see delivery date and paint hrs for the new job created', async function () {
    await dashboardPage.validatePaintHrsAndDeliveryDateForNewJob();
});

When('I click on start button', async function (){
    await dashboardPage.clickOnStartButton();
});

Then('I should see formula search results screen with header {string}', async function (formulaSearchResult: string){
    await dashboardPage.assertFormulaSearchResult(formulaSearchResult);
});

When('I click on edit work order card view button', async function () {
    await dashboardPage.clickOnEditWorkOrderCardViewButton();
});   

Then('I {string} see new work order created with the given RO number', async function (shouldOrShouldNot: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const presentOrNot = await dashboardPage.isWorkOrderWithRONumberPresent(this.roNumber);

  if (shouldOrShouldNot === 'should') {
    expect(presentOrNot, `Work Order with RO number ${this.roNumber} not found`).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect(presentOrNot, `Work Order with RO number ${this.roNumber} was found`).toBeFalsy();
  }
});