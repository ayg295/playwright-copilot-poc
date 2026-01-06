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

When('I click on other jobs button', async function () {
    await dashboardPage.clickOnOtherJobsButton();
});

When('I click on closed jobs button', async function () {
    await dashboardPage.clickOnClosedJobsButton();
});

When('I click on add new job button in UI', async function () {
    await dashboardPage.clickOnAddNewJobButtonInUI();
});

When('I click on add new job button in mobile', async function () {
    await dashboardPage.clickOnAddNewJobButtonInMobile();
});

Then('I should see view jobs button under Actions column', async function () {
   await dashboardPage.validateViewJobsButtonDisplayed();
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
    await dashboardPage.validatePaintHrsAndDeliveryDateInDashboardPage();
});

When('I click on view job button', async function (){
    await dashboardPage.clickOnViewJobButton();
});

Then('I should see job order details screen {string}', async function (orderDetailsText: string){
    await dashboardPage.assertOrderDetailsText(orderDetailsText);
});

When('I click on edit work order card view button', async function () {
    await dashboardPage.clickOnEditWorkOrderCardViewButton();
});   

Then('I {string} see new work order created with the given RO number for table view', async function (shouldOrShouldNot: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const roNumberToCheck = this.updatedRO || this.roNumber;
  const presentOrNot = await dashboardPage.isWorkOrderWithRONumberPresentInTableView(roNumberToCheck);

  if (shouldOrShouldNot === 'should') {
    expect(presentOrNot, `Work Order with RO number ${roNumberToCheck} not found`).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect(presentOrNot, `Work Order with RO number ${roNumberToCheck} was found`).toBeFalsy();
  }
});

Then('I {string} see new work order created with the given RO number for card view', async function (shouldOrShouldNot: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const roNumberToCheck = this.updatedRO || this.roNumber;
  const presentOrNot = await dashboardPage.isWorkOrderWithRONumberPresentInCardView(roNumberToCheck);

  if (shouldOrShouldNot === 'should') {
    expect(presentOrNot, `Work Order with RO number ${roNumberToCheck} not found`).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect(presentOrNot, `Work Order with RO number ${roNumberToCheck} was found`).toBeFalsy();
  }
});

Then('I {string} see view job button', async function (shouldOrShouldNot: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const presentOrNot = await dashboardPage.isViewJobButtonDisplayed();

  if (shouldOrShouldNot === 'should') {
    expect(presentOrNot, `View Job button not found`).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect(presentOrNot, `View Job button found`).toBeFalsy();
  }
});

When('I open the card view layout and wait for order details', async function () {
  await dashboardPage.openCardViewAndWaitForOrderDetails();
});

Then('I should not see action bar displayed', async function () {
  const isActionBarDisplayed = await dashboardPage.isActionBarDisplayed();
  expect(isActionBarDisplayed, 'Action bar displayed').toBeFalsy();
});


When('I click on closed work order button', async function () {
  await dashboardPage.clickOnClosedWorkOrderButton();
});

When('I click on order details form close button', async function () {
    await dashboardPage.clickOnOrderDetailsFormCloseButton();
}); 

When('I click on back to dashboard button', async function () {
    await dashboardPage.clickOnBackToDashboardButton();
});  

Then('I should see {string} message', async function (alertMessage: string) {
   await dashboardPage.verifyAlertMessage(alertMessage);
});