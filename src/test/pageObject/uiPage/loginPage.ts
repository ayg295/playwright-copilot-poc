import { expect, Page } from "@playwright/test";
import chalk from "chalk";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";
import DashboardPage from "./dashboardPage";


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
    await this.actionHelper.navigateTo(process.env.login);
    await this.actionHelper.waitForSelector(this.Elements.loginButton, 30000);
    const isVisible = await this.assertHelper.isVisible(this.Elements.loginButton);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
    await this.actionHelper.click(this.Elements.loginButton);
    await this.page.waitForURL(process.env.DarwinRedirectLogin, { waitUntil: 'commit', timeout: 30000 });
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
    return await this.assertHelper.isContainURL(process.env.DarwinRedirectLogin)
  }

  async paintIQLogin(username: string, max_retries = 3) {
    let attempt = 0;
    const userName = process.env[username];
    const { CodyPass, CodyPass1 } = process.env;

    if (!userName) {
      throw new Error(`Environment variable for username "${username}" not found. Skipping login attempts.`);
    }

    while (attempt < max_retries) {
      try {
        console.log(chalk.green(`Attempt ${attempt + 1}: Trying to log in...`));
        // Fill in login form
        if (userName.startsWith('cody')) {
          await this.enterMsoCredentials(userName, CodyPass);
        } else {
          await this.enterMsoCredentials(userName, CodyPass1);
        }
        await this.actionHelper.waitforLoadPage();
        return; // Exit if successful
      } catch (error) {
        console.error(chalk.red(`Login attempt ${attempt + 1} failed:`, error.message));
        attempt++;
        if (attempt >= max_retries) {
          throw new Error(`Login failed after ${max_retries} attempts`);
        }
      }
    }
  }

  async enterMsoCredentials(username: string, password: string) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.page.waitForURL(process.env.BASEURL, { timeout: 30000 });
    await this.actionHelper.customWait(6);

    // Handle login failure
    if (await this.assertHelper.isVisible(this.Elements.errorMessage)) {
      await this.loginFailureMso();
      console.error(chalk.red("Unable to Login due to incorrect Username or Password"));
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
      await this.actionHelper.click(this.Elements.acceptCookie)
      console.log(chalk.green("Cookie banner accepted."));
    }
  }

  async signedIn() {
    return await this.assertHelper.isVisible(this.Elements.userMenu);
  }

  async authenticateWithCredentials(username: string, password: string, max_retries = 3): Promise<'success' | 'invalid_credentials'> {
    for (let attempt = 1; attempt <= max_retries; attempt++) {
      try {
        console.log(chalk.green(`Attempt ${attempt}: Trying to log in...`));
        await this.enterMsoCredentials(username, password);
        await this.actionHelper.waitforLoadPage();

        if (await this.isInvalidCredentialsErrorVisible()) {
          console.error(chalk.red('Invalid username or password.'));
          return 'invalid_credentials';
        }

        if (await this.isLoginSuccessful()) {
          console.log(chalk.green('Login successful.'));
          return 'success';
        }

        if (await this.isDistributorLoginSuccessful()) {
          console.log(chalk.green('Distributor Login successful.'));
          return 'success';
        }

        console.warn(chalk.yellow('Login not successful, retrying...'));
        await this.goToPaintIQLoginPage();
      } catch (error) {
        if (await this.isInvalidCredentialsErrorVisible()) {
          console.error(chalk.red('Invalid username or password (detected after error).'));
          return 'invalid_credentials';
        }
        console.error(chalk.red(`Login attempt ${attempt} failed: ${error.message}`));
        await this.goToPaintIQLoginPage();
      }
      // Optional: wait before retrying
      await this.actionHelper.customWait(1);
    }
    throw new Error(`Login failed after ${max_retries} attempts`);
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
    await this.actionHelper.navigateTo(process.env.login);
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

  async clickOnEmailCodeOrPassword(method_type: string) {
    switch (method_type) {
      case 'email code':
        await this.actionHelper.click(this.Elements.selectCodeButton);
        break;
      case 'password':
        await this.actionHelper.click(this.Elements.selectPassButton);
        await this.actionHelper.customWait(0.5);
        break;
      default:
        throw new Error(`Unknown methodType: ${method_type}`);
    }
  }

  async isAuthTextboxDisplayed(text_box_type: string) {
    switch (text_box_type) {
      case 'email code':
        return await this.assertHelper.isVisible(this.Elements.emailCodeTextbox);
      case 'password':
        return await this.assertHelper.isVisible(this.Elements.passwordTextbox);
      default:
        throw new Error(`Unknown textBoxType: ${text_box_type}`);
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
    await this.actionHelper.navigateTo(process.env.DistributorPreLogin);
    await this.actionHelper.waitforLoadPage();
    const isVisible = await this.assertHelper.isVisible(this.Elements.loginButton);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
    await this.actionHelper.click(this.Elements.loginButton);
    await this.actionHelper.waitforLoadPage();
    await this.page.waitForURL(process.env.DistributorLogin, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  async isUserSignedInToDistributorApplication() {
    await this.actionHelper.waitForSelector(this.Elements.userMenuDistributor);
    return await this.assertHelper.isVisible(this.Elements.userMenuDistributor);
  }

  async clickEmployeeLoginButton() {
    await this.actionHelper.waitForSelector(this.Elements.employeeLoginButton);
    await this.actionHelper.click(this.Elements.employeeLoginButton);
  }

  async verifyNewWindowTitle(expected_title) {
    await this.actionHelper.verifyNewWindowTitleAndCloseWindow(expected_title, this.Elements.employeeLoginButton);
  }

  async verifyUserMenuOptions() {
    const expectedOptions = ['My Profile', 'Support', 'Language', 'Logout'];
    const actualOptions = await this.page.locator('ul[role="menu"] li p').allTextContents();
    expect(actualOptions).toEqual(expectedOptions);
  }

  async clickLogout() {
    await this.Elements.logout.click();
  }
}