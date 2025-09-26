import { Given, When, Then } from "@cucumber/cucumber";
import { loginPage } from "../../../support/commands/getPages";
import { expect } from "playwright/test";


Given('I login with {string} into mso', async function (username: string) {
    const userName = process.env[username];
    if (await loginPage.signedIn() === false) {
        await loginPage.msoLogin(userName);
    };
})

Given('I visit the mso home page', async function () {
    await loginPage.goToMsoHomePage();
});

Given('I am on the Painters Hub login page', async function () {
    await loginPage.goToMsoLoginPage();
});

When('I click on submit button', async function () {
    await loginPage.selectSubmitButton();
});

When('I enter the username {string} and click on forgot password', async function (username: string) {
    const userName = process.env[username];
    await loginPage.initiateForgotPassword(userName);
});

When('I enter the username {string} and password {string}', async function (username: string, password: string) {
    const userName = process.env[username];
    const { CodyPass, DistributorPass } = process.env;

    let passwordToUse: string;
    if (password === 'CodyPass') {
        if (!CodyPass) throw new Error('Environment variable CodyPass is not set. Please define it in your environment.');
        passwordToUse = CodyPass;
        console.log("Using provided CodyPass for authentication");

    } else if (password === 'DistributorPass') {
        if (!DistributorPass) throw new Error('Environment variable DistributorPass is not set. Please define it in your environment.');
        passwordToUse = DistributorPass;
        console.log("Using provided DistributorPass for authentication");
    } else {
        passwordToUse = password;
        console.log("Using provided password for authentication");
    }
    this.loginStatus = await loginPage.authenticateWithCredentials(userName, passwordToUse);
});

When('I enter the username {string} and click on change login method', async function (username: string) {
    const userName = process.env[username];
    await loginPage.initiateChangeLoginMethod(userName);
});

When('I select {string} method', async function (method_type: string) {
    await loginPage.clickOnEmailCodeOrPassword(method_type);
});

When('I click on change login method', async function () {
    await loginPage.clickChangeLoginMethod();
});

When('I click on Back to login screen link', async function () {
    await loginPage.clickBackToLoginScreenLink();
});

When('I navigate to Distributor login page', async function () {
    await loginPage.goToDistributorLoginPage();
});

When('I click on Employee login button', async function () {
    await loginPage.clickEmployeeLoginButton();
});

Then('user should be signed in successfully', async function () {
    const isSignedIn = await loginPage.signedIn();
    expect(isSignedIn).toBeTruthy();
});

Then('I should see an error message for invalid login', async function () {
    if (this.loginStatus === 'invalid_credentials') {
        await loginPage.loginFailureMso();
    } else {
        throw new Error('Expected invalid credentials error, but got: ' + this.loginStatus);
    }
});

Then('I should see the login screen', async function () {
    const isLoginVisible = await loginPage.isLoginScreenVisible();
    if (!isLoginVisible) {
        throw new Error('Login screen is not visible after logout.');
    }
});

Then('I should see a warning message for required field', async function () {
    await loginPage.assertEmailRequiredWarning();
});

Then('I should see a toast message for email sent', async function () {
    await loginPage.assertToastMessageForEmailSent();
});

Then('I should see textbox for {string}', async function (text_box_type: string) {
    const isTextboxDisplayed = await loginPage.isAuthTextboxDisplayed(text_box_type);
    expect(isTextboxDisplayed).toBeTruthy();
});

Then('I should see user name text box', async function () {
    const isUserNameTextboxDisplayed = await loginPage.isUserNameTextboxDisplayed();
    expect(isUserNameTextboxDisplayed).toBeTruthy();
});

Then('user should be signed in to distributor successfully', async function () {
    const isSignedIn = await loginPage.isUserSignedInToDistributorApplication();
    expect(isSignedIn).toBeTruthy();
});

Then('I should see a new window with {string} title', async function (title: string) {
    await loginPage.verifyNewWindowTitle(title);
});
