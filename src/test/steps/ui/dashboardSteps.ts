import { expect } from "@playwright/test";
import { Given, Then, When } from "../../../support/utils/fixtures";


Given('I click on logout button', async function ({dashboardPage}) {
    await dashboardPage.clickLogoutButton();
});

When('I click on next page', async function ({dashboardPage}) {
    await dashboardPage.clickOnNextPageButton();
});

When('I click on card view toggle button', async function ({dashboardPage}) {
    await dashboardPage.clickOnCardViewToggleButton();
});

When('I click on table view toggle button', async function ({dashboardPage}) {
    await dashboardPage.clickOnTableViewToggleButton();
});

Then('I should see Collision core logo in Painters Hub Application', async function ({dashboardPage}) {
    const isLogoVisible = await dashboardPage.isCollisionCoreLogoVisible();
    expect(isLogoVisible).toBeTruthy();
});

Then('The user initials should match the logged-in user name {string}', async function ({dashboardPage}, loggedInUserName: string) {
    await dashboardPage.validateLoggedInUserDetails(loggedInUserName);
});

Then('I should see 3 job header tabs', async function ({dashboardPage}){
    await dashboardPage.validateJobHeaderTabsCountAndText();
});

Then('I should see default {int} work order for {string} view', async function ({dashboardPage}, work_order_count, work_order_view) {
  await dashboardPage.validateNumberOfWorkOrderForTableAndCardView(work_order_count, work_order_view);
});

Then('I should see {string} message when no work order created', async function ({dashboardPage}, message:string) {
    await dashboardPage.assertNoOpenJobsMessage(message);
});

When('I click on my jobs button', async function ({dashboardPage}) {
    await dashboardPage.clickOnMyJobsButton();
});

When('I click on other jobs button', async function ({dashboardPage}) {
    await dashboardPage.clickOnOtherJobsButton();
});

When('I click on closed jobs button', async function ({dashboardPage}) {
    await dashboardPage.clickOnClosedJobsButton();
});

When('I click on add new job button in UI', async function ({dashboardPage}) {
    await dashboardPage.clickOnAddNewJobButtonInUI();
});

When('I click on add new job button in mobile', async function ({dashboardPage}) {
    await dashboardPage.clickOnAddNewJobButtonInMobile();
});

Then('I should see view jobs button under Actions column', async function ({dashboardPage}) {
   await dashboardPage.validateViewJobsButtonDisplayed();
});

Then('I {string} see new work order created within work order list:', async function ({dashboardPage, workOrderContext}, shouldOrShouldNot, dataTable) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const jobDetails = dataTable.hashes();

  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }

  for (const jobDetail of jobDetails) {
    const colorCode = jobDetail['ColorCode'];
    const roNumber = workOrderContext.roNumber;
    const make = jobDetail['Make'];
    const year = jobDetail['Year'];

    const presentOrNot = await dashboardPage.workOrderPresent(colorCode, roNumber, make, year);

    if (shouldOrShouldNot === 'should') {
      expect.soft(presentOrNot, 'Work Order not created').toBeTruthy();
    } else if (shouldOrShouldNot === 'should not') {
      expect.soft(presentOrNot, 'Work Order created').toBeFalsy();
    }
  }
});

When('I save my jobs counts', async function ({dashboardPage, workOrderContext}){
    workOrderContext.initialJobCount = await dashboardPage.getJobCount();
});

Then('my jobs count should increment by 1', async function ({dashboardPage, workOrderContext}){
    if (workOrderContext.initialJobCount === undefined) {
        throw new Error('initialJobCount must be set by a previous step');
    }
    const newJobCount = await dashboardPage.getJobCount();
  expect.soft(newJobCount).toBe(workOrderContext.initialJobCount + 1);
});

Then('I should see RO number along with other fields in every card layout', async function ({dashboardPage, workOrderContext}){
    if (!workOrderContext.roNumber) {
        throw new Error('roNumber must be set by a previous step');
    }
    await dashboardPage.validateFirstCardFieldValues(workOrderContext.roNumber);
});

Then('I should see delivery date and paint hrs for the new job created', async function ({dashboardPage}) {
    await dashboardPage.validatePaintHrsAndDeliveryDateInDashboardPage();
});

When('I click on view job button', async function ({dashboardPage}){
    await dashboardPage.clickOnViewJobButton();
});

Then('I should see job order details screen {string}', async function ({dashboardPage}, orderDetailsText: string){
    await dashboardPage.assertOrderDetailsText(orderDetailsText);
});

When('I click on edit work order card view button', async function ({dashboardPage}) {
    await dashboardPage.clickOnEditWorkOrderCardViewButton();
});   

Then('I {string} see new work order created with the given RO number for table view', async function ({dashboardPage, workOrderContext}, shouldOrShouldNot: string) {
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

Then('I {string} see new work order created with the given RO number for card view', async function ({dashboardPage, workOrderContext}, shouldOrShouldNot: string) {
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

Then('I {string} see view job button', async function ({dashboardPage}, shouldOrShouldNot: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const presentOrNot = await dashboardPage.isViewJobButtonDisplayed();

  if (shouldOrShouldNot === 'should') {
    expect.soft(presentOrNot, `View Job button not found`).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect.soft(presentOrNot, `View Job button found`).toBeFalsy();
  }
});

When('I open the card view layout and wait for order details', async function ({dashboardPage}) {
  await dashboardPage.openCardViewAndWaitForOrderDetails();
});

Then('I should not see action bar displayed', async function ({dashboardPage}) {
  const isActionBarDisplayed = await dashboardPage.isActionBarDisplayed();
  expect.soft(isActionBarDisplayed, 'Action bar displayed').toBeFalsy();
});


When('I click on closed work order button', async function ({dashboardPage}) {
  await dashboardPage.clickOnClosedWorkOrderButton();
});

When('I click on order details form close button', async function ({dashboardPage}) {
    await dashboardPage.clickOnOrderDetailsFormCloseButton();
}); 

When('I click on back to dashboard button', async function ({dashboardPage}) {
    await dashboardPage.clickOnBackToDashboardButton();
});  

Then('I should see {string} message', async function ({dashboardPage}, alertMessage: string) {
   await dashboardPage.verifyAlertMessage(alertMessage);
});

When("I save the RO number for the first created WO", async function ({dashboardPage}) {
  const roFromUi = await dashboardPage.getFirstCardRoNumber();
  this.savedRoNumber = roFromUi;

  if (this.roNumber) expect.soft(this.savedRoNumber).toBe(this.roNumber);
});

Then("I should see only the master work order exists for the RO", async function ({dashboardPage}) {
  const roFromUi = await dashboardPage.getFirstCardRoNumber();
  expect.soft(roFromUi).toBe(this.savedRoNumber);
});

Then('I should not see the deselected work order in the dashboard page', async function ({ dashboardPage ,workOrderContext }) {
  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }
  await dashboardPage.expectRoNotPresent(workOrderContext.roNumber);
  workOrderContext.roNumber = this.savedRoNumber;
});

Then('I should see both the RO number as merge is cancelled', async function ({ dashboardPage, workOrderContext }) {
    await dashboardPage.expectBothRoNumbersDisplayed([this.savedRoNumber, workOrderContext.roNumber]);
});

Then('I should be able to delete the other RO number', async function ({ orderManagementApiPage }) {
    await orderManagementApiPage.deleteWorkOrder(this.savedRoNumber);
});

Then('I {string} see {string} BMS work order displayed with the given RO number for card view', async function ({dashboardPage, bmsWorkOrderContext}, shouldOrShouldNot: string, workOrderState: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const state = workOrderState.trim().toLowerCase();
  let ro: string | undefined;

  if (state === 'initial'){
    ro = bmsWorkOrderContext.initial?.expected?.repairOrderId!;
  } else if(state === 'updated'){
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

Then('Home page work order fields match the BMS request with {string} data', async ({ dashboardPage, bmsWorkOrderContext } , bmsData: string) => {
  const initialExpectedData = bmsWorkOrderContext.initial?.expected;
  const updatedExpectedData = bmsWorkOrderContext.updated?.expected;

  if(bmsData === 'Initial'){
    expect(initialExpectedData, 'bmsWorkOrderContext.initial?.expected is missing').toBeTruthy();

    await dashboardPage.assertBmsCardInfo({
      repairOrderId: initialExpectedData!.repairOrderId!,
      modelYear: initialExpectedData!.modelYear!,
      makeDesc: initialExpectedData!.makeDesc!,
      modelName: initialExpectedData!.modelName!,
      deliveryDateTime: initialExpectedData!.deliveryDateTime!,
      paintHours: initialExpectedData!.paintHours!,
    });
  } else if(bmsData === 'Updated'){
    expect(updatedExpectedData, 'bmsWorkOrderContext.updated?.expected is missing').toBeTruthy();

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
  await dashboardPage.assertOnlyOneWorkOrderCardForRO(ro!);
});