import { Page, Browser } from "@playwright/test";
import chalk from "chalk";
import { actionHelper, assertHelper, dashboardPage } from "../../commands/getPages";


export default class LoginPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private Elements = {

    //PCG
    loginButton: 'button[data-testid="loginButton"]',
    //CDC Login Elements
    usernameTextbox: /Email/i,
    passwordTextbox: /Password/i,
    selectPassButton: '[value="Password"]',
    mobileLoginButton: /Mobile Login/i,
    employeeLoginButton: '[title="Azure OIDC"]',
    selectPasswordButton: /Password/i,
    selectCodeButton: /Email Code/i,
    submitButton: /submit/i,
    loginFailure: "Invalid login or password",
    signOutButton: /Sign Out/i, //menuitem
    cookieBanner: '#ensBannerDescription',
    acceptCookie: '#ensAcceptBanner',
    rejectCookie: '#ensRejectBanner',
    doNotSell: '#doNotSell',
    confirmCookie: "Confirm Choices",
    cookieBannerPopUp: '#ensModalWrapper',
    userMenu: '[class*=gcp-user-menu]',
    errorMessage: '[class="gigya-error-msg gigya-form-error-msg gigya-error-code-403042 gigya-error-msg-active"]',
    fieldRequiredMessage: '//span[text()="This field is required"]',
    forgotPasswordButton: /Forgot password/i,
    resetEmailMessage: 'text="An email regarding your password change has been sent to your email address."',
    changeLoginMethodLink: 'text=Change login method',
    backToLoginScreenLink: "Back to login screen",
    emailCodeTextbox: '#gigya-textbox-email-otp-auth',
    userMenuDistributor: '[aria-controls="primary-user-account-menu"]',
  }


  async goToMsoLoginPage() {
    await actionHelper.navigateTo(process.env.login);
    await actionHelper.waitForSelector(this.Elements.loginButton, 30000);
    const isVisible = await assertHelper.isVisible(this.Elements.loginButton);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
    await actionHelper.clickByLocator(this.Elements.loginButton);
    await actionHelper.waitforLoadPage();
    await this.page.waitForURL(process.env.DarwinLogin, { waitUntil: 'commit', timeout: 30000 });
  }

  async goToMsoHomePage() {
    await actionHelper.navigateTo(process.env.BASEURL);
    await actionHelper.waitForSelector((await dashboardPage.getElements()).dashboardSidebarItem, 30000);
    await actionHelper.waitforLoadPage();
  }

  async checkUserFieldExist() {
    return await assertHelper.isVisibleByRole('textbox', this.Elements.usernameTextbox);
  }

  async checkDarwinUrl() {
    return await assertHelper.getContainURL(process.env.DarwinLogin)
  }

  async msoLogin(username: string, max_retries = 3) {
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
        await actionHelper.waitforLoadPage();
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
    await actionHelper.customWait(1);
    // Handle login failure
    if (await assertHelper.isVisible(this.Elements.errorMessage)) {
      await this.loginFailureMso();
      console.error(chalk.red("Unable to Login due to incorrect Username or Password"));
      throw new Error('Unable to Login due to incorrect Username or Password');
    }
    await actionHelper.waitforLoadPage();
    if (await assertHelper.isVisible(this.Elements.userMenu) === true) {
      await actionHelper.waitForSelector(this.Elements.userMenu, 30000);
      await this.msoCookie();
    }
    if (await assertHelper.isVisible(this.Elements.userMenuDistributor) === true) {
      await actionHelper.waitForSelector(this.Elements.userMenuDistributor, 30000);
    }
  }

  async loginFailureMso(message = "Invalid login or password") {
    await assertHelper.containsTextByRole('alert', '', message);
  }

  async msoCookie() {
    if (await assertHelper.isVisible(this.Elements.cookieBanner) === true) {
      await actionHelper.clickByLocator(this.Elements.acceptCookie)
      console.log(chalk.green("Cookie banner accepted."));
    }
  }

  async signedIn() {
    return await assertHelper.isVisible(this.Elements.userMenu);
  }

  async authenticateWithCredentials(username: string, password: string, max_retries = 3): Promise<'success' | 'invalid_credentials'> {
    for (let attempt = 1; attempt <= max_retries; attempt++) {
      try {
        console.log(chalk.green(`Attempt ${attempt}: Trying to log in...`));
        await this.enterMsoCredentials(username, password);
        await actionHelper.waitforLoadPage();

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
      } catch (error) {
        if (await this.isInvalidCredentialsErrorVisible()) {
          console.error(chalk.red('Invalid username or password (detected after error).'));
          return 'invalid_credentials';
        }
        console.error(chalk.red(`Login attempt ${attempt} failed: ${error.message}`));
      }
      // Optional: wait before retrying
      await actionHelper.customWait(1);
    }
    throw new Error(`Login failed after ${max_retries} attempts`);
  }

  async isInvalidCredentialsErrorVisible(): Promise<boolean> {
    return await assertHelper.isVisible(`text=${this.Elements.loginFailure}`);
  }

  async isLoginSuccessful(): Promise<boolean> {
    // Check for a reliable post-login element, e.g., user menu or dashboard
    return await assertHelper.isVisible(this.Elements.userMenu);
  }

  async isDistributorLoginSuccessful(): Promise<boolean> {
    // Check for a reliable post-login element, e.g., user menu or dashboard
    return await assertHelper.isVisible(this.Elements.userMenuDistributor);
  }

  async navigateToPreLoginScreen() {
    await actionHelper.navigateTo(process.env.login);
    await actionHelper.waitForSelector(this.Elements.loginButton);
  }

  async isLoginScreenVisible(): Promise<boolean> {
    await this.page.waitForSelector(this.Elements.loginButton);
    return await assertHelper.isVisible(this.Elements.loginButton);
  }

  async selectSubmitButton() {
    await assertHelper.isVisibleByRole('button', this.Elements.submitButton);
    await actionHelper.clickByRole('button', this.Elements.submitButton);
    await actionHelper.customWait(0.5);
  }

  async assertEmailRequiredWarning(message = "This field is required") {
    await assertHelper.toHaveText(this.Elements.fieldRequiredMessage, message);
  }

  async enterUsername(username: string) {
    await actionHelper.typeByRole('textbox', this.Elements.usernameTextbox, username);
    await actionHelper.clickByRole('button', this.Elements.submitButton);
    await actionHelper.customWait(1);
  }

  async enterPassword(password: string) {
    await actionHelper.customWait(1);
    if (await assertHelper.isVisible(this.Elements.selectPassButton)) {
      await actionHelper.clickByLocator(this.Elements.selectPassButton);
      await actionHelper.customWait(0.5);
    }
    await actionHelper.typeByRole('textbox', this.Elements.passwordTextbox, password);
    await actionHelper.clickByRole('button', this.Elements.submitButton);
    await actionHelper.customWait(0.5);
  }

  async selectForgotPassword(username: string) {
    if (await assertHelper.isVisible(this.Elements.selectPassButton)) {
      await actionHelper.clickByLocator(this.Elements.selectPassButton);
      await actionHelper.customWait(0.5);
    }
    await actionHelper.clickByRole('button', this.Elements.forgotPasswordButton);
    await actionHelper.typeByRole('textbox', this.Elements.usernameTextbox, username);
    await actionHelper.clickByRole('button', this.Elements.submitButton);
  }

  async initiateForgotPassword(username: string) {
    await this.enterUsername(username);
    await this.selectForgotPassword(username);
    await actionHelper.customWait(0.5);
  }

  async assertToastMessageForEmailSent(message = 'An email regarding your password change has been sent to your email address.') {
    await assertHelper.toHaveText(this.Elements.resetEmailMessage, message);
  }

  async selectChangeLoginMethod() {
    if (await assertHelper.isVisible(this.Elements.selectPassButton)) {
      await actionHelper.clickByLocator(this.Elements.selectPassButton);
      await actionHelper.customWait(0.5);
    }
    await this.page.waitForSelector(this.Elements.changeLoginMethodLink);
    await actionHelper.clickByLocator(this.Elements.changeLoginMethodLink);
    await actionHelper.customWait(0.5);
  }

  async initiateChangeLoginMethod(username: string) {
    await this.enterUsername(username);
    await this.selectChangeLoginMethod();
  }

  async clickOnEmailCodeOrPassword(method_type: string) {
    switch (method_type) {
      case 'email code':
        await actionHelper.clickByLocator(`text=${this.Elements.selectCodeButton.toString()}`);
        break;
      case 'password':
        await actionHelper.clickByLocator(this.Elements.selectPassButton);
        await actionHelper.customWait(0.5);
        break;
      default:
        throw new Error(`Unknown methodType: ${method_type}`);
    }
  }

  async isAuthTextboxDisplayed(text_box_type: string) {
    switch (text_box_type) {
      case 'email code':
        return await assertHelper.isVisible(this.Elements.emailCodeTextbox);
      case 'password':
        return await assertHelper.isVisibleByText(this.Elements.passwordTextbox);
      default:
        throw new Error(`Unknown textBoxType: ${text_box_type}`);
    }
  }

  async clickChangeLoginMethod() {
    await actionHelper.clickByLocator(this.Elements.changeLoginMethodLink);
  }

  async clickBackToLoginScreenLink() {
    await actionHelper.clickByText(this.Elements.backToLoginScreenLink);
  }

  async isUserNameTextboxDisplayed() {
    return await assertHelper.isVisibleByText(this.Elements.usernameTextbox);
  }

  async goToDistributorLoginPage() {
    await actionHelper.navigateTo(process.env.DistributorPreLogin);
    await actionHelper.waitforLoadPage();
    const isVisible = await assertHelper.isVisible(this.Elements.loginButton);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
    await actionHelper.clickByLocator(this.Elements.loginButton);
    await actionHelper.waitforLoadPage();
    await this.page.waitForURL(process.env.DistributorLogin, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  async isUserSignedInToDistributorApplication() {
    await this.page.waitForSelector(this.Elements.userMenuDistributor);
    return await assertHelper.isVisible(this.Elements.userMenuDistributor);
  }

  async clickEmployeeLoginButton() {
    await this.page.waitForSelector(this.Elements.employeeLoginButton);
    await actionHelper.clickByLocator(this.Elements.employeeLoginButton);
  }

  async verifyNewWindowTitle(expected_title) {
    await actionHelper.verifyNewWindowTitleAndCloseWindow(expected_title, this.Elements.employeeLoginButton);
  }
}