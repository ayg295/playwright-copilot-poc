import { Given, When, Then } from "@cucumber/cucumber";
import { dashboardPage } from "../../../support/commands/getPages";


Given('I click on logout button', async function () {
    await dashboardPage.clickLogoutButton();
});

Then('I should see {string} application name on page header', async function (applicationName: string) {
    await dashboardPage.assertPainterHubApplicationName(applicationName);
});
