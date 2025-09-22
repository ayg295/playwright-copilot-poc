import { Given, When, Then } from "@cucumber/cucumber";
import { actionHelper, dashboardPage } from "../../../support/commands/getPages";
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

Then('I should see {string} application name on page header', async function (applicationName: string) {
    await dashboardPage.assertPainterHubApplicationName(applicationName);
});

Then('I should see Collision core logo in Painters Hub Application', async function () {
    const isLogoVisible = await dashboardPage.isCollisionCoreLogoVisible();
    expect(isLogoVisible).toBeTruthy();
});

Then('The user initials should match the logged-in user name', async function () {
    await dashboardPage.loggedInUserInitials();
});

Then('I should see 3 job header tabs', async function (){
    await dashboardPage.validateJobHeaderTabsCountAndText();
});

Then('I should see default {int} work order for {string} view', async function (workOrderCount, workOrderView) {
  await dashboardPage.validateNumberOfWorkOrderForTableAndCardView(workOrderCount, workOrderView);
});

Then('I should see {string} message when no work order created', async function (message:string) {
    await dashboardPage.assertNoOpenJobsMessage(message);
});