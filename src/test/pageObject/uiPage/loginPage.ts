import { Page, expect } from "@playwright/test";
import chalk from "chalk";

export default class LoginPage {

  // Buttons
  readonly acceptCookie = this.page.locator('#ensAcceptBanner');
  readonly confirmCookie = this.page.getByRole('button', { name: "Confirm Choices" });
  readonly employeeLoginButton = this.page.locator('[title="Azure OIDC"]');
  readonly forgotPasswordButton = this.page.getByRole('button', { name: /Forgot password/i });
  readonly loginButton = this.page.getByTestId('loginButton');
  readonly mobileLoginButton = this.page.getByRole('button', { name: /Mobile Login/i });
  readonly rejectCookie = this.page.locator('#ensRejectBanner');
  readonly selectCodeButton = this.page.getByRole('button', { name: /Email Code/i });
  readonly selectPassButton = this.page.locator('[value="Password"]');
  readonly selectPasswordButton = this.page.getByRole('button', { name: /Password/i });
  readonly signOutButton = this.page.getByRole('menuitem', { name: /Sign Out/i });
  readonly submitButton = this.page.getByRole('button', { name: /submit/i });

  // Input Fields
  readonly emailCodeTextbox = this.page.locator('#gigya-textbox-email-otp-auth');
  readonly passwordTextbox = this.page.getByRole('textbox', { name: /Password/i });
  readonly usernameTextbox = this.page.getByRole('textbox', { name: /Email/i });

  // Links
  readonly backToLoginScreenLink = this.page.getByText("Back to login screen");
  readonly changeLoginMethodLink = this.page.getByText('Change login method');
  readonly doNotSell = this.page.locator('#doNotSell');

  // Messages & Banners
  readonly cookieBanner = this.page.locator('#ensBannerDescription');
  readonly cookieBannerPopUp = this.page.locator('#ensModalWrapper');
  readonly errorMessage = this.page.locator('[class="gigya-error-msg gigya-form-error-msg gigya-error-code-403042 gigya-error-msg-active"]');
  readonly fieldRequiredMessage = this.page.getByText('This field is required');
  readonly loginFailure = this.page.getByText("Invalid login or password");
  readonly resetEmailMessage = this.page.getByText('An email regarding your password change has been sent to your email address.');

  // User Menu
  readonly loggedInUserName = this.page.locator('span.gcp-user-menu--name');
  readonly userMenu = this.page.locator('[class="gcp-user-menu--button"]').or(this.page.locator('[class*=gcp-user-menu]')).first();
  readonly userMenuOptions = this.page.locator('ul[role="menu"] li p');

  constructor(private readonly page: Page) { }

  // ==================== NAVIGATION ====================

  async goToPaintIQHomePage() {
    await this.page.goto('');
    await this.page.waitForTimeout(1500); // Wait for any post-login redirects to complete
    await this.page.waitForLoadState('load');
  }

  async goToPaintIQLoginPage() {
    if (!process.env.login) throw new Error('[LoginPage] process.env.login is not set. Check your .env file.');
    if (!process.env.DarwinRedirectLogin) throw new Error('[LoginPage] process.env.DarwinRedirectLogin is not set. Check your .env file.');
    await this.page.goto(process.env.login, { waitUntil: 'commit' });
    await expect(this.loginButton).toBeVisible();
    await this.loginButton.click();
    await this.page.waitForURL(process.env.DarwinRedirectLogin, { waitUntil: 'commit' });
  }

  // ==================== AUTHENTICATION ====================

  async authenticateWithCredentials(username: string, password: string, maxRetries = 3): Promise<'success' | 'invalid_credentials'> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      process.stdout.write(chalk.green(`Attempt ${attempt}: Trying to log in...\n`));
      try {
        await this.enterMsoCredentials(username, password);
      } catch (e) {
        process.stderr.write(chalk.red(`Login attempt ${attempt} failed: ${e instanceof Error ? e.message : String(e)}\n`));
      }

      if (await this.loginFailure.isVisible()) return 'invalid_credentials';
      if (await this.userMenu.isVisible()) return 'success';

      await this.goToPaintIQLoginPage();
    }
    throw new Error(`Login failed after ${maxRetries} attempts`);
  }

  async enterMsoCredentials(username: string, password: string): Promise<void> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await Promise.race([
      expect(this.userMenu).toBeVisible({ timeout: 30000 }),
      this.loginFailure.waitFor({ timeout: 30000 })
    ]);
    if (await this.cookieBanner.isVisible()) {
      await this.acceptCookie.click();
    }
  }

  async enterPassword(password: string): Promise<void> {
    await this.selectPassButton.or(this.passwordTextbox).waitFor();
    if (await this.selectPassButton.isVisible()) {
      await this.selectPassButton.click();
    }
    await this.passwordTextbox.fill(password);
    await this.submitButton.click();
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameTextbox.fill(username);
    await this.submitButton.click();
    await this.page.waitForLoadState();
  }

  // ==================== LOGIN METHOD SELECTION ====================

  async clickOnEmailCodeOrPassword(methodType: string): Promise<void> {
    switch (methodType) {
      case 'email code':
        await this.selectCodeButton.click();
        break;
      case 'password':
        await this.selectPassButton.click();
        break;
      default:
        throw new Error(`Unknown methodType: ${methodType}`);
    }
  }

  async selectChangeLoginMethod(): Promise<void> {
    await this.selectPassButton.or(this.changeLoginMethodLink).waitFor();
    if (await this.selectPassButton.isVisible()) {
      await this.selectPassButton.click();
    }
    await this.changeLoginMethodLink.click();
  }

  // ==================== PASSWORD RESET ====================

  async selectForgotPassword(username: string): Promise<void> {
    await this.selectPassButton.or(this.forgotPasswordButton).waitFor();
    if (await this.selectPassButton.isVisible()) {
      await this.selectPassButton.click();
    }
    await this.forgotPasswordButton.click();
    await this.usernameTextbox.fill(username);
    await this.submitButton.click();
  }

  // ==================== VALIDATION ====================

  getAuthTextbox(textBoxType: string): import('@playwright/test').Locator {
    switch (textBoxType) {
      case 'email code':
        return this.emailCodeTextbox;
      case 'password':
        return this.passwordTextbox;
      default:
        throw new Error(`Unknown textBoxType: ${textBoxType}`);
    }
  }
}