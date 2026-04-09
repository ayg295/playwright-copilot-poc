import { expect, Page } from "@playwright/test";
import chalk from "chalk";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";


export default class LoginPage {


  constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper) {
  }

  private Elements = {

    //PCG
    loginButton: this.page.locator('button[data-testid="loginButton"]'),
    //CDC Login Elements
    usernameTextbox: this.page.getByRole('textbox', { name: /Email/i }),
    passwordTextbox: this.page.getByRole('textbox', { name: /Password/i }),
    selectPassButton: this.page.locator('[value="Password"]'),
    mobileLoginButton: this.page.getByRole('button', { name: /Mobile Login/i }),
    employeeLoginButton: this.page.locator('[title="Azure OIDC"]'),
    selectPasswordButton: this.page.getByRole('button', { name: /Password/i }),
    selectCodeButton: this.page.getByRole('button', { name: /Email Code/i }),
    submitButton: this.page.getByRole('button', { name: /submit/i }),
    loginFailure: this.page.getByText("Invalid login or password"),
    signOutButton: this.page.getByRole('menuitem', { name: /Sign Out/i }),
    cookieBanner: this.page.locator('#ensBannerDescription'),
    acceptCookie: this.page.locator('#ensAcceptBanner'),
    rejectCookie: this.page.locator('#ensRejectBanner'),
    doNotSell: this.page.locator('#doNotSell'),
    confirmCookie: this.page.getByRole('button', { name: "Confirm Choices" }),
    cookieBannerPopUp: this.page.locator('#ensModalWrapper'),
    userMenu: this.page.locator('[class*=gcp-user-menu]'),
    errorMessage: this.page.locator('[class="gigya-error-msg gigya-form-error-msg gigya-error-code-403042 gigya-error-msg-active"]'),
    fieldRequiredMessage: this.page.locator('//span[text()="This field is required"]'),
    forgotPasswordButton: this.page.getByRole('button', { name: /Forgot password/i }),
    resetEmailMessage: this.page.getByText('An email regarding your password change has been sent to your email address.'),
    changeLoginMethodLink: this.page.getByText('Change login method'),
    backToLoginScreenLink: this.page.getByText("Back to login screen"),
    emailCodeTextbox: this.page.locator('#gigya-textbox-email-otp-auth'),
    userMenuDistributor: this.page.locator('[aria-controls="primary-user-account-menu"]'),
    logout: this.page.locator('//p[normalize-space()="Logout"]')
  }


  async goToPaintIQLoginPage() {
    const loginUrl = process.env.login;
    const darwinRedirectUrl = process.env.DarwinRedirectLogin;
    if (!loginUrl) {
      throw new Error('Environment variable login is not set');
    }
    if (!darwinRedirectUrl) {
      throw new Error('Environment variable DarwinRedirectLogin is not set');
    }
    await this.actionHelper.navigateTo(loginUrl);
    await this.actionHelper.waitForSelector(this.Elements.loginButton, 30000);
    const isVisible = await this.assertHelper.isVisible(this.Elements.loginButton);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
    await this.actionHelper.click(this.Elements.loginButton);
    await this.page.waitForURL(darwinRedirectUrl, { waitUntil: 'commit', timeout: 30000 });
  }

  async goToPaintIQHomePage() {
    await this.page.goto('');
    await this.page.locator('span.gcp-sidebar-item[aria-label="Dashboard"]').waitFor();
    await this.page.waitForLoadState('load');
  }

  async checkUserFieldExist() {
    return await this.assertHelper.isVisible(this.Elements.usernameTextbox);
  }

  async checkDarwinUrl() {
    const darwinRedirectUrl = process.env.DarwinRedirectLogin;
    if (!darwinRedirectUrl) {
      throw new Error('Environment variable DarwinRedirectLogin is not set');
    }
    return await this.assertHelper.isContainURL(darwinRedirectUrl);
  }

  async paintIQLogin(username: string, maxRetries = 3) {
    let attempt = 0;
    const userName = process.env[username];
    const { CodyPass, CodyPass1 } = process.env;

    if (!userName) {
      throw new Error(`Environment variable for username "${username}" not found. Skipping login attempts.`);
    }

    if (!CodyPass) {
      throw new Error('Environment variable CodyPass is not set');
    }

    if (!CodyPass1) {
      throw new Error('Environment variable CodyPass1 is not set');
    }

    while (attempt < maxRetries) {
      try {
        process.stdout.write(chalk.green(`Attempt ${attempt + 1}: Trying to log in...\n`));
        // Fill in login form
        if (userName.startsWith('cody')) {
          await this.enterMsoCredentials(userName, CodyPass);
        } else {
          await this.enterMsoCredentials(userName, CodyPass1);
        }
        await this.actionHelper.waitforLoadPage();
        return; // Exit if successful
      } catch (error) {
        process.stderr.write(chalk.red(`Login attempt ${attempt + 1} failed: ${(error as Error).message}\n`));
        attempt++;
        if (attempt >= maxRetries) {
          throw new Error(`Login failed after ${maxRetries} attempts`);
        }
      }
    }
  }

  async enterMsoCredentials(username: string, password: string) {
    const baseUrl = process.env.BASEURL;
    if (!baseUrl) {
      throw new Error('Environment variable BASEURL is not set');
    }
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.page.waitForURL(baseUrl, { timeout: 30000 });
    await this.actionHelper.customWait(6);

    // Handle login failure
    if (await this.assertHelper.isVisible(this.Elements.errorMessage)) {
      await this.loginFailureMso();
      process.stderr.write(chalk.red("Unable to Login due to incorrect Username or Password\n"));
      throw new Error('Unable to Login due to incorrect Username or Password');
    }
    //await this.actionHelper.waitforLoadPage();
    if (await this.assertHelper.isVisible(this.Elements.userMenu) === true) {
      //await this.actionHelper.waitForSelector(this.Elements.userMenu, 30000);
      await this.msoCookie();
    }
    if (await this.assertHelper.isVisible(this.Elements.userMenuDistributor) === true) {
      //await this.actionHelper.waitForSelector(this.Elements.userMenuDistributor, 30000);
    }
  }

  async loginFailureMso(message = "Invalid login or password") {
    await this.assertHelper.containsText(this.Elements.loginFailure, message);
  }

  async msoCookie() {
    if (await this.assertHelper.isVisible(this.Elements.cookieBanner) === true) {
      await this.actionHelper.click(this.Elements.acceptCookie);
      process.stdout.write(chalk.green("Cookie banner accepted.\n"));
    }
  }

  async signedIn() {
    return await this.assertHelper.isVisible(this.Elements.userMenu);
  }

  async authenticateWithCredentials(username: string, password: string, maxRetries = 3): Promise<'success' | 'invalid_credentials'> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        process.stdout.write(chalk.green(`Attempt ${attempt}: Trying to log in...\n`));
        await this.enterMsoCredentials(username, password);
        await this.actionHelper.waitforLoadPage();

        if (await this.isInvalidCredentialsErrorVisible()) {
          process.stderr.write(chalk.red('Invalid username or password.\n'));
          return 'invalid_credentials';
        }

        if (await this.isLoginSuccessful()) {
          process.stdout.write(chalk.green('Login successful.\n'));
          return 'success';
        }

        if (await this.isDistributorLoginSuccessful()) {
          process.stdout.write(chalk.green('Distributor Login successful.\n'));
          return 'success';
        }

        process.stdout.write(chalk.yellow('Login not successful, retrying...\n'));
        await this.goToPaintIQLoginPage();
      } catch (error) {
        if (await this.isInvalidCredentialsErrorVisible()) {
          process.stderr.write(chalk.red('Invalid username or password (detected after error).\n'));
          return 'invalid_credentials';
        }
        process.stderr.write(chalk.red(`Login attempt ${attempt} failed: ${(error as Error).message}\n`));
        await this.goToPaintIQLoginPage();
      }
      // Optional: wait before retrying
      await this.actionHelper.customWait(1);
    }
    throw new Error(`Login failed after ${maxRetries} attempts`);
  }

  async isInvalidCredentialsErrorVisible(): Promise<boolean> {
    return await this.assertHelper.isVisible(this.Elements.loginFailure);
  }

  async isLoginSuccessful(): Promise<boolean> {
    // Check for a reliable post-login element, e.g., user menu or dashboard
    return await this.assertHelper.isVisible(this.Elements.userMenu);
  }

  async isDistributorLoginSuccessful(): Promise<boolean> {
    // Check for a reliable post-login element, e.g., user menu or dashboard
    return await this.assertHelper.isVisible(this.Elements.userMenuDistributor);
  }

  async navigateToPreLoginScreen() {
    const loginUrl = process.env.login;
    if (!loginUrl) {
      throw new Error('Environment variable login is not set');
    }
    await this.actionHelper.navigateTo(loginUrl);
    await this.actionHelper.waitForSelector(this.Elements.loginButton);
  }

  async isLoginScreenVisible(): Promise<boolean> {
    await this.actionHelper.waitForSelector(this.Elements.loginButton);
    return await this.assertHelper.isVisible(this.Elements.loginButton);
  }

  async selectSubmitButton() {
    await this.assertHelper.isVisible(this.Elements.submitButton);
    await this.actionHelper.click(this.Elements.submitButton);
    await this.actionHelper.customWait(0.5);
  }

  async assertEmailRequiredWarning(message = "This field is required") {
    await this.assertHelper.toHaveText(this.Elements.fieldRequiredMessage, message);
  }

  async enterUsername(username: string) {
    await this.actionHelper.type(this.Elements.usernameTextbox, username);
    await this.actionHelper.click(this.Elements.submitButton);
    await this.actionHelper.customWait(1);
  }

  async enterPassword(password: string) {
    await this.actionHelper.customWait(1);
    if (await this.assertHelper.isVisible(this.Elements.selectPassButton)) {
      await this.actionHelper.click(this.Elements.selectPassButton);
    }
    await this.actionHelper.type(this.Elements.passwordTextbox, password);
    await this.actionHelper.click(this.Elements.submitButton);
  }

  async selectForgotPassword(username: string) {
    if (await this.assertHelper.isVisible(this.Elements.selectPassButton)) {
      await this.actionHelper.click(this.Elements.selectPassButton);
      await this.actionHelper.customWait(0.5);
    }
    await this.actionHelper.click(this.Elements.forgotPasswordButton);
    await this.actionHelper.type(this.Elements.usernameTextbox, username);
    await this.actionHelper.click(this.Elements.submitButton);
  }

  async initiateForgotPassword(username: string) {
    await this.enterUsername(username);
    await this.selectForgotPassword(username);
    await this.actionHelper.customWait(0.5);
  }

  async assertToastMessageForEmailSent(message = 'An email regarding your password change has been sent to your email address.') {
    await this.assertHelper.toHaveText(this.Elements.resetEmailMessage, message);
  }

  async selectChangeLoginMethod() {
    if (await this.assertHelper.isVisible(this.Elements.selectPassButton)) {
      await this.actionHelper.click(this.Elements.selectPassButton);
      await this.actionHelper.customWait(0.5);
    }
    await this.actionHelper.waitForSelector(this.Elements.changeLoginMethodLink);
    await this.actionHelper.click(this.Elements.changeLoginMethodLink);
    await this.actionHelper.customWait(0.5);
  }

  async initiateChangeLoginMethod(username: string) {
    await this.enterUsername(username);
    await this.selectChangeLoginMethod();
  }

  async clickOnEmailCodeOrPassword(methodType: string) {
    switch (methodType) {
      case 'email code':
        await this.actionHelper.click(this.Elements.selectCodeButton);
        break;
      case 'password':
        await this.actionHelper.click(this.Elements.selectPassButton);
        await this.actionHelper.customWait(0.5);
        break;
      default:
        throw new Error(`Unknown methodType: ${methodType}`);
    }
  }

  async isAuthTextboxDisplayed(textBoxType: string) {
    switch (textBoxType) {
      case 'email code':
        return await this.assertHelper.isVisible(this.Elements.emailCodeTextbox);
      case 'password':
        return await this.assertHelper.isVisible(this.Elements.passwordTextbox);
      default:
        throw new Error(`Unknown textBoxType: ${textBoxType}`);
    }
  }

  async clickChangeLoginMethod() {
    await this.actionHelper.click(this.Elements.changeLoginMethodLink);
  }

  async clickBackToLoginScreenLink() {
    await this.actionHelper.click(this.Elements.backToLoginScreenLink);
  }

  async isUserNameTextboxDisplayed() {
    return await this.assertHelper.isVisible(this.Elements.usernameTextbox);
  }

  async goToDistributorLoginPage() {
    const distributorPreLoginUrl = process.env.DistributorPreLogin;
    const distributorLoginUrl = process.env.DistributorLogin;
    if (!distributorPreLoginUrl) {
      throw new Error('Environment variable DistributorPreLogin is not set');
    }
    if (!distributorLoginUrl) {
      throw new Error('Environment variable DistributorLogin is not set');
    }
    await this.actionHelper.navigateTo(distributorPreLoginUrl);
    await this.actionHelper.waitforLoadPage();
    const isVisible = await this.assertHelper.isVisible(this.Elements.loginButton);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
    await this.actionHelper.click(this.Elements.loginButton);
    await this.actionHelper.waitforLoadPage();
    await this.page.waitForURL(distributorLoginUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  async isUserSignedInToDistributorApplication() {
    await this.actionHelper.waitForSelector(this.Elements.userMenuDistributor);
    return await this.assertHelper.isVisible(this.Elements.userMenuDistributor);
  }

  async clickEmployeeLoginButton() {
    await this.actionHelper.waitForSelector(this.Elements.employeeLoginButton);
    await this.actionHelper.click(this.Elements.employeeLoginButton);
  }

  async verifyNewWindowTitle(expectedTitle: string) {
    await this.actionHelper.verifyNewWindowTitleAndCloseWindow(expectedTitle, this.Elements.employeeLoginButton);
  }

  async verifyUserMenuOptions() {
    const expectedOptions = ['My Profile', 'Support', 'Language', 'Logout'];
    const actualOptions = await this.page.locator('ul[role="menu"] li p').allTextContents();
    expect.soft(actualOptions).toEqual(expectedOptions);
  }

  async clickLogout() {
    await this.Elements.logout.click();
  }
}