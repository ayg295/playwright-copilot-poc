import { expect } from "@playwright/test";
import { Given, Then, When } from "../../../support/utils/fixtures";

Then('I visit the inventory home page', async function ({ invHomePage, invLoginPage }) {
    await invHomePage.goToInventoryHomePage();
    const isSignedIn = await invLoginPage.signedIn();
    await expect(isSignedIn).toBeTruthy();
});
