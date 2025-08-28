import { Page } from "@playwright/test";
import chalk from "chalk";
import { actionHelper, assertHelper } from "../../commands/getPages";


export default class LoginPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private Elements = {

    //PCG
    login_button: /LOGIN/i,
    //CDC Login Elements
    username_textbox: /Email/i,
    password_textbox: /Password/i,
    selectPass_button: '[value="Password"]',
    mobileLogin_button: /Mobile Login/i,
    employeeLogin_button: '#Azure OIDC_btn',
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

  }


  async goToMsoLoginPage() {
    await actionHelper.navigateTo(process.env.login);
    await this.page.waitForSelector('button.MuiButtonBase-root[type="button"]')
    const isVisible = await assertHelper.isVisibleByRole('button', this.Elements.login_button);
    if (!isVisible) {
      throw new Error("Login button is not visible on the page.");
    }
  }

  async goToMsoHomePage() {
    await actionHelper.navigateTo(process.env.BASEURL);
    await this.page.waitForSelector('button[type="submit"]', { timeout: 30000 });
  }


  async checkUserFieldExist() {
    try {
      return await this.page.getByRole('textbox', { name: this.Elements.username_textbox }).isVisible({ timeout: 10000 });
    } catch {
      return false;
    }
  }

  async checkDarwinUrl() {
    return await assertHelper.getContainURL(process.env.DarwinLogin)
  }

  async msoLogin(username: string, maxRetries = 3) {
    let attempt = 0;
    const user_name = process.env[username];
    const { CodyPass, CodyPass1 } = process.env

    while (attempt < maxRetries) {
      try {
        console.log(chalk.green(`Attempt ${attempt + 1}: Trying to log in...`));
        // Fill in login form
        if (user_name.startsWith('cody')) {
          await this.entermsoCredentials(user_name, CodyPass)
        }
        else {
          await this.entermsoCredentials(user_name, CodyPass1)
        }
        await actionHelper.waitforLoadPage()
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

  async entermsoCredentials(username: string, password: string) {

    //await this.page.goto(process.env.BASEURL, { timeout: 60000 });
    await this.goToMsoLoginPage()
    await actionHelper.clickByRole('button', this.Elements.login_button);
    //Enter User Name
    await actionHelper.typeByRole('textbox', this.Elements.username_textbox, username);

    // Submit username
    await actionHelper.clickByRole('button', this.Elements.submit_button);
    await this.page.waitForTimeout(500);

    // Select password option if available
    if (await assertHelper.isVisible(this.Elements.selectPass_button)) {
      await actionHelper.clickByLocator(this.Elements.selectPass_button);
      await this.page.waitForTimeout(500);
    }

    // Fill password
    await actionHelper.typeByRole('textbox', this.Elements.password_textbox, password);

    // Submit password
    await actionHelper.clickByRole('button', this.Elements.submit_button);
    await actionHelper.waitforLoadPage();

    // Handle login failure
    if (await assertHelper.isVisible(this.Elements.error_message)) {
      await this.loginFailureMso();
      console.error(chalk.red("Unable to Login due to incorrect Username or Password"));
      throw new Error('Unable to Login due to incorrect Username or Password');
    }

    await this.page.waitForSelector(this.Elements.userMenu, { timeout: 30000 });
    await this.msoCookie();
    console.log(chalk.green('Login successful!'));
    // await this.page.waitForTimeout(2500) // Extra buffer time
    // await this.getTokenUI('output/msoToken')
  }

  async loginFailureMso(message = "Invalid login or password") {
    await assertHelper.containsTextByRole('alert', '', message);
  }

  async msoCookie() {
    if (await assertHelper.isVisible(this.Elements.cookieBanner) === true) {
      await actionHelper.clickByLocator(this.Elements.accept_cookie)
    }
  }

  async signedIn() {
    return await assertHelper.isVisible(this.Elements.userMenu);
  }

}