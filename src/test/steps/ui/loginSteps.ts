import { expect } from "@playwright/test";
import { Given, Then, When } from "../../../support/utils/fixtures";


Given('I login with {string} into mso', async function ({ loginPage }, username: string) {
    if (await loginPage.signedIn() === false) {
        await loginPage.paintIQLogin(username);
    }
})

Then('I should see user menu options are My Profile, Support, Language, Logout', async function ({ loginPage }) {
  await loginPage.verifyUserMenuOptions();
});

Given('I visit the paintiq home page', async function ({ loginPage }) {
    await loginPage.goToPaintIQHomePage();
});

Given('I am on the Painters Hub login page', async function ({ loginPage }) {
    await loginPage.goToPaintIQLoginPage();
});

When('I click on submit button', async function ({ loginPage }) {
    await loginPage.selectSubmitButton();
});

When('I enter the username {string} and click on forgot password', async function ({ loginPage }, username: string) {
    const userName = process.env[username];
    if (!userName) {
        throw new Error(`Environment variable ${username} is not set`);
    }
    await loginPage.initiateForgotPassword(userName);
});

When('I enter the username {string} and password {string}', async function ({ loginPage }, username: string, password: string) {
    const userName = process.env[username];
    const { CodyPass, DistributorPass } = process.env;

    let passwordToUse: string;
    if (password === 'CodyPass') {
        if (!CodyPass) throw new Error('Environment variable CodyPass is not set. Please define it in your environment.');
        passwordToUse = CodyPass;

    } else if (password === 'DistributorPass') {
        if (!DistributorPass) throw new Error('Environment variable DistributorPass is not set. Please define it in your environment.');
        passwordToUse = DistributorPass;
    } else {
        passwordToUse = password;
    }
    if (!userName) {
        throw new Error(`Environment variable ${username} is not set`);
    }
    this.loginStatus = await loginPage.authenticateWithCredentials(userName, passwordToUse);
});

When('I enter the username {string} and click on change login method', async function ({ loginPage }, username: string) {
    const userName = process.env[username];
    if (!userName) {
        throw new Error(`Environment variable ${username} is not set`);
    }
    await loginPage.initiateChangeLoginMethod(userName);
});

When('I select {string} method', async function ({ loginPage }, methodType: string) {
    await loginPage.clickOnEmailCodeOrPassword(methodType);
});

When('I click on change login method', async function ({ loginPage }) {
    await loginPage.clickChangeLoginMethod();
});

When('I click on Back to login screen link', async function ({ loginPage }) {
    await loginPage.clickBackToLoginScreenLink();
});

When('I navigate to Distributor login page', async function ({ loginPage }) {
    await loginPage.goToDistributorLoginPage();
});

When('I click on Employee login button', async function ({ loginPage }) {
    await loginPage.clickEmployeeLoginButton();
});

Then('user should be signed in successfully', async function ({ loginPage }) {
    const isSignedIn = await loginPage.signedIn();
    expect(isSignedIn).toBeTruthy();
});

Then('I should see an error message for invalid login', async function ({ loginPage }) {
    if (this.loginStatus === 'invalid_credentials') {
        await loginPage.loginFailureMso();
    } else {
        throw new Error('Expected invalid credentials error, but got: ' + this.loginStatus);
    }
});

Then('I should see the login screen', async function ({ loginPage }) {
    const isLoginVisible = await loginPage.isLoginScreenVisible();
    if (!isLoginVisible) {
        throw new Error('Login screen is not visible after logout.');
    }
});

Then('I should see a warning message for required field', async function ({ loginPage }) {
    await loginPage.assertEmailRequiredWarning();
});

Then('I should see a toast message for email sent', async function ({ loginPage }) {
    await loginPage.assertToastMessageForEmailSent();
});

Then('I should see textbox for {string}', async function ({ loginPage }, textBoxType: string) {
    const isTextboxDisplayed = await loginPage.isAuthTextboxDisplayed(textBoxType);
    expect(isTextboxDisplayed).toBeTruthy();
});

Then('I should see user name text box', async function ({ loginPage }) {
    const isUserNameTextboxDisplayed = await loginPage.isUserNameTextboxDisplayed();
    expect(isUserNameTextboxDisplayed).toBeTruthy();
});

Then('user should be signed in to distributor successfully', async function ({ loginPage }) {
    const isSignedIn = await loginPage.isUserSignedInToDistributorApplication();
    expect(isSignedIn).toBeTruthy();
});

Then('I should see a new window with {string} title', async function ({ loginPage }, title: string) {
    await loginPage.verifyNewWindowTitle(title);
});
