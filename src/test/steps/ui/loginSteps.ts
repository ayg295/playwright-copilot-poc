import { expect } from "@playwright/test";
import { Given, Then, When } from "../../../support/utils/fixtures";

function resolveEnv(key: string): string {
    const value = process.env[key];
    if (!value) throw new Error(`Environment variable "${key}" is not set.`);
    return value;
}

Given('I am on the PaintIQ home page', async function ({ loginPage }) {
    await loginPage.goToPaintIQHomePage();
});

Then('I should see user menu options are My Profile, Support, Language, Logout', async function ({ loginPage }) {
    const expectedOptions = ['My Profile', 'Support', 'Language', 'Logout'];
    const actualOptions = await loginPage.userMenuOptions.allTextContents();
    expect.soft(actualOptions).toEqual(expectedOptions);
});

Given('I am on the PaintIQ login page', async function ({ loginPage }) {
    await loginPage.goToPaintIQLoginPage();
});

Given('I am on the inventory home page', async function ({ invHomePage }) {
    await invHomePage.goToInventoryHomePage();
    const isSignedIn = await invHomePage.signedIn();
    expect(isSignedIn).toBeTruthy();
});

When('I click on submit button', async function ({ loginPage }) {
    await loginPage.submitButton.click();
});

When('I enter the username {string} and click on forgot password', async function ({ loginPage }, username: string) {
    const userName = resolveEnv(username);
    await loginPage.enterUsername(userName);
    await loginPage.selectForgotPassword(userName);
});

When('I enter the username {string} and password {string}', async function ({ loginPage }, username: string, password: string) {
    const userName = resolveEnv(username);
    const passwordToUse = process.env[password] ?? password;
    this.loginStatus = await loginPage.authenticateWithCredentials(userName, passwordToUse);
});

Then('I should see an error message for invalid login', async function ({ loginPage }) {
    if (this.loginStatus === 'invalid_credentials') {
        await expect(loginPage.loginFailure).toContainText('Invalid login or password');
    } else {
        throw new Error('Expected invalid credentials error, but got: ' + this.loginStatus);
    }
});

When('I enter the username {string} and click on change login method', async function ({ loginPage }, username: string) {
    const userName = resolveEnv(username);
    await loginPage.enterUsername(userName);
    await loginPage.selectChangeLoginMethod();
});

When('I select {string} method', async function ({ loginPage }, methodType: string) {
    await loginPage.clickOnEmailCodeOrPassword(methodType);
});

When('I click on change login method', async function ({ loginPage }) {
    await loginPage.changeLoginMethodLink.click();
});

When('I click on Back to login screen link', async function ({ loginPage }) {
    await loginPage.backToLoginScreenLink.click();
});

/** Clicks Employee login button and captures the newPage for subsequent title assertion. */
When('I click on Employee login button', async function ({ loginPage, actionHelper }) {
    this.newPage = await actionHelper.clickAndCaptureNewPage(loginPage.employeeLoginButton);
});

Then('user should be signed in successfully', async function ({ loginPage }) {
    await expect(loginPage.userMenu).toBeVisible();
});

Then('I should see the login screen', async function ({ loginPage }) {
    await expect(loginPage.loginButton).toBeVisible();
});

Then('I should see a toast message for email sent', async function ({ loginPage }) {
    await expect(loginPage.resetEmailMessage).toHaveText('An email regarding your password change has been sent to your email address.');
});

Then('I should see textbox for {string}', async function ({ loginPage }, textBoxType: string) {
    await expect(loginPage.getAuthTextbox(textBoxType)).toBeVisible();
});

Then('I should see user name text box', async function ({ loginPage }) {
    await expect(loginPage.usernameTextbox).toBeVisible();
});

Then('user should be signed in to distributor successfully', async function ({ loginPage }) {
    await expect(loginPage.userMenu).toBeVisible();
    await expect(loginPage.loggedInUserName).toContainText('Distributor');
});

When('I click on User icon', async function ({ dashboardPage }) {
    await dashboardPage.userMenuButton.click();
});

Given('I am on the Admin page', async function ({ adminPage, page }) {
    await page.goto(resolveEnv('AdminFRS'));
    await expect(adminPage.addHomeButton).toBeVisible();
});