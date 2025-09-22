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
    login_button: 'button[data-testid="loginButton"]',
    //CDC Login Elements
    username_textbox: /Email/i,
    password_textbox: /Password/i,
    selectPass_button: '[value="Password"]',
    mobileLogin_button: /Mobile Login/i,
    employeeLogin_button: '[title="Azure OIDC"]',
    select_password_button: /Password/i,
    select_code_button: /Email Code/i,
    submit_button: /submit/i,
    login_failure: "Invalid login or password",
    signout_button: /Sign Out/i, //menuitem
    cookieBanner: '#ensBannerDescription',
    accept_cookie: '#ensAcceptBanner',
    reject_cookie: '#ensRejectBanner',
    do_not_sell: '#doNotSell',
    confirm_cookie: "Confirm Choices",
    cookieBannerPopUp: '#ensModalWrapper',
    userMenu: '[class*=gcp-user-menu]',
    error_message: '[class="gigya-error-msg gigya-form-error-msg gigya-error-code-403042 gigya-error-msg-active"]',
    fieldRequired_message: '//span[text()="This field is required"]',
    forgotPassword_button: /Forgot password/i,
    resetEmail_message: 'text="An email regarding your password change has been sent to your email address."',
    changeLoginMethod_link: 'text=Change login method',
    backToLoginScreen_link: "Back to login screen",
    emailCode_textbox: '#gigya-textbox-email-otp-auth',
    userMenu_distributor: '[aria-controls="primary-user-account-menu"]',
  }


  async goToMsoLoginPage() {
    await actionHelper.navigateTo(process.env.login);
    await actionHelper.waitForSelector(this.Elements.login_button, 30000);
    const isVisible = await assertHelper.isVisible(this.Elements.login_button);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
    await actionHelper.clickByLocator(this.Elements.login_button);
    await actionHelper.waitforLoadPage();
    await this.page.waitForURL(process.env.DarwinLogin, { waitUntil: 'commit', timeout: 30000 });
  }

  async goToMsoHomePage() {
    await actionHelper.navigateTo(process.env.BASEURL);
    await actionHelper.waitForSelector((await dashboardPage.getElements()).dashboardSidebarItem, 30000);
  }

  async checkUserFieldExist() {
    return await assertHelper.isVisibleByRole('textbox', this.Elements.username_textbox);
  }

  async checkDarwinUrl() {
    return await assertHelper.getContainURL(process.env.DarwinLogin)
  }

  async msoLogin(username: string, maxRetries = 3) {
    let attempt = 0;
    const userName = process.env[username];
    const { CodyPass, CodyPass1 } = process.env;

    if (!userName) {
      throw new Error(`Environment variable for username "${username}" not found. Skipping login attempts.`);
    }

    while (attempt < maxRetries) {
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
        if (attempt >= maxRetries) {
          throw new Error(`Login failed after ${maxRetries} attempts`);
        }
      }
    }
  }

  async enterMsoCredentials(username: string, password: string) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await actionHelper.customWait(1);
    // Handle login failure
    if (await assertHelper.isVisible(this.Elements.error_message)) {
      await this.loginFailureMso();
      console.error(chalk.red("Unable to Login due to incorrect Username or Password"));
      throw new Error('Unable to Login due to incorrect Username or Password');
    }
    await actionHelper.waitforLoadPage();
    if (await assertHelper.isVisible(this.Elements.userMenu) === true) {
      await actionHelper.waitForSelector(this.Elements.userMenu, 30000);
      await this.msoCookie();
    }
    if (await assertHelper.isVisible(this.Elements.userMenu_distributor) === true) {
      await actionHelper.waitForSelector(this.Elements.userMenu_distributor, 30000);
    }
  }

  async loginFailureMso(message = "Invalid login or password") {
    await assertHelper.containsTextByRole('alert', '', message);
  }

  async msoCookie() {
    if (await assertHelper.isVisible(this.Elements.cookieBanner) === true) {
      await actionHelper.clickByLocator(this.Elements.accept_cookie)
      console.log(chalk.green("Cookie banner accepted."));
    }
  }

  async signedIn() {
    return await assertHelper.isVisible(this.Elements.userMenu);
  }

  async authenticateWithCredentials(username: string, password: string, maxRetries = 3): Promise<'success' | 'invalid_credentials'> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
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
    throw new Error(`Login failed after ${maxRetries} attempts`);
  }

  async isInvalidCredentialsErrorVisible(): Promise<boolean> {
    return await assertHelper.isVisible(`text=${this.Elements.login_failure}`);
  }

  async isLoginSuccessful(): Promise<boolean> {
    // Check for a reliable post-login element, e.g., user menu or dashboard
    return await assertHelper.isVisible(this.Elements.userMenu);
  }

  async isDistributorLoginSuccessful(): Promise<boolean> {
    // Check for a reliable post-login element, e.g., user menu or dashboard
    return await assertHelper.isVisible(this.Elements.userMenu_distributor);
  }

  async navigateToPreLoginScreen() {
    await actionHelper.navigateTo(process.env.login);
    await actionHelper.waitForSelector(this.Elements.login_button);
  }

  async isLoginScreenVisible(): Promise<boolean> {
    await this.page.waitForSelector(this.Elements.login_button);
    return await assertHelper.isVisible(this.Elements.login_button);
  }

  async selectSubmitButton() {
    await assertHelper.isVisibleByRole('button', this.Elements.submit_button);
    await actionHelper.clickByRole('button', this.Elements.submit_button);
    await actionHelper.customWait(0.5);
  }

  async assertEmailRequiredWarning(message = "This field is required") {
    await assertHelper.toHaveText(this.Elements.fieldRequired_message, message);
  }

  async enterUsername(username: string) {
    await actionHelper.typeByRole('textbox', this.Elements.username_textbox, username);
    await actionHelper.clickByRole('button', this.Elements.submit_button);
    await actionHelper.customWait(1);
  }

  async enterPassword(password: string) {
    await actionHelper.customWait(1);
    if (await assertHelper.isVisible(this.Elements.selectPass_button)) {
      await actionHelper.clickByLocator(this.Elements.selectPass_button);
      await actionHelper.customWait(0.5);
    }
    await actionHelper.typeByRole('textbox', this.Elements.password_textbox, password);
    await actionHelper.clickByRole('button', this.Elements.submit_button);
    await actionHelper.customWait(0.5);
  }

  async selectForgotPassword(username: string) {
    if (await assertHelper.isVisible(this.Elements.selectPass_button)) {
      await actionHelper.clickByLocator(this.Elements.selectPass_button);
      await actionHelper.customWait(0.5);
    }
    await actionHelper.clickByRole('button', this.Elements.forgotPassword_button);
    await actionHelper.typeByRole('textbox', this.Elements.username_textbox, username);
    await actionHelper.clickByRole('button', this.Elements.submit_button);
  }

  async initiateForgotPassword(username: string) {
    await this.enterUsername(username);
    await this.selectForgotPassword(username);
    await actionHelper.customWait(0.5);
  }

  async assertToastMessageForEmailSent(message = 'An email regarding your password change has been sent to your email address.') {
    await assertHelper.toHaveText(this.Elements.resetEmail_message, message);
  }

  async selectChangeLoginMethod() {
    if (await assertHelper.isVisible(this.Elements.selectPass_button)) {
      await actionHelper.clickByLocator(this.Elements.selectPass_button);
      await actionHelper.customWait(0.5);
    }
    await this.page.waitForSelector(this.Elements.changeLoginMethod_link);
    await actionHelper.clickByLocator(this.Elements.changeLoginMethod_link);
    await actionHelper.customWait(0.5);
  }

  async initiateChangeLoginMethod(username: string) {
    await this.enterUsername(username);
    await this.selectChangeLoginMethod();
  }

  async clickOnEmailCodeOrPassword(methodType: string) {
    switch (methodType) {
      case 'email code':
        await actionHelper.clickByLocator(`text=${this.Elements.select_code_button.toString()}`);
        break;
      case 'password':
        await actionHelper.clickByLocator(this.Elements.selectPass_button);
        await actionHelper.customWait(0.5);
        break;
      default:
        throw new Error(`Unknown methodType: ${methodType}`);
    }
  }

  async isAuthTextboxDisplayed(textBoxType: string) {
    switch (textBoxType) {
      case 'email code':
        return await assertHelper.isVisible(this.Elements.emailCode_textbox);
      case 'password':
        return await assertHelper.isVisibleByText(this.Elements.password_textbox);
      default:
        throw new Error(`Unknown textBoxType: ${textBoxType}`);
    }
  }

  async clickChangeLoginMethod() {
    await actionHelper.clickByLocator(this.Elements.changeLoginMethod_link);
  }

  async clickBackToLoginScreenLink() {
    await actionHelper.clickByText(this.Elements.backToLoginScreen_link);
  }

  async isUserNameTextboxDisplayed() {
    return await assertHelper.isVisibleByText(this.Elements.username_textbox);
  }

  async goToDistributorLoginPage() {
    await actionHelper.navigateTo(process.env.DistributorPreLogin);
    await actionHelper.waitforLoadPage();
    const isVisible = await assertHelper.isVisible(this.Elements.login_button);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
    await actionHelper.clickByLocator(this.Elements.login_button);
    await actionHelper.waitforLoadPage();
    await this.page.waitForURL(process.env.DistributorLogin, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  async isUserSignedInToDistributorApplication() {
    await this.page.waitForSelector(this.Elements.userMenu_distributor);
    return await assertHelper.isVisible(this.Elements.userMenu_distributor);
  }

  async clickEmployeeLoginButton() {
    await this.page.waitForSelector(this.Elements.employeeLogin_button);
    await actionHelper.clickByLocator(this.Elements.employeeLogin_button);
  }

  async verifyNewWindowTitle(expectedTitle) {
    await actionHelper.verifyNewWindowTitleAndCloseWindow(expectedTitle, this.Elements.employeeLogin_button);
  }
}