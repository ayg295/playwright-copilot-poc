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
    login_button: 'LOGIN',
    //CDC Login Elements
    username_textbox: "Email",
    password_textbox: "Password *",
    mobileLogin_button: 'Mobile Login',
    employeeLogin_button: '#Azure OIDC_btn', //Sign in with', //Role image
    select_password_button: "Password",
    select_code_button: "Email Code",
    submit_button: "Submit",
    login_failure: "Invalid login or password",
    signout_button: "Sign Out", // await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    cookieBanner: '#ensBannerDescription',
    accept_cookie: '#ensAcceptBanner',
    reject_cookie: '#ensRejectBanner',
    do_not_sell: '#doNotSell',
    confirm_cookie: "Confirm Choices",
    cookieBannerPopUp: '#ensModalWrapper',
    userMenu: '[class*=gcp-user-menu]',
  }


  async goToMsoLoginPage() {
    await actionHelper.navigateTo(process.env.login);
    await assertHelper.isVisibleByRole('button', this.Elements.login_button, undefined, 5000);
  }

  async goToMsoHomePage() {
    await actionHelper.navigateTo(process.env.HomePage);
    await this.page.waitForTimeout(4000)
  }


  async checkUserFieldExist() {
    const exist = await this.page.getByRole('textbox', { name: this.Elements.username_textbox }).isVisible({ timeout: 3000 })
    return exist
  }

  async checkDarwinUrl() {
    return await assertHelper.getContainURL(process.env.DarwinLogin)
  }

   async msoLogin(username: string, password?: string, maxRetries = 3) {
    let attempt = 0;
    const { CodyPass } = process.env

    while (attempt < maxRetries) {
      try {
        console.log(chalk.green(`Attempt ${attempt + 1}: Trying to log in...`));
        // Go to login page
        if (await assertHelper.isVisibleByRole('button', this.Elements.login_button, undefined, 0) === false) {
          await this.goToMsoLoginPage()
        }
        await actionHelper.clickByRole('button', this.Elements.login_button)
        await actionHelper.customWait(5)
        //await this.waitforLoadPage()
        // **Check if user is already logged in**
        if (await this.checkUserFieldExist() === false && await assertHelper.isVisibleByRole('button', this.Elements.login_button) === true) {
          console.log(chalk.green('User is already logged in. Refreshing page...'));
          await this.page.reload();
          await actionHelper.waitforLoadPage()
          return;
        }
        if (await this.checkDarwinUrl() === true && await this.checkUserFieldExist() === true) {
          // Fill in login form
          if (username.startsWith('painterpete')) {
            await this.entermsoCredentials(username, CodyPass)
          }
          else {
            await this.entermsoCredentials(username, CodyPass)
          }
          await actionHelper.waitforLoadPage()
          return; // Exit if successful
        }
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
    await this.page.getByRole('textbox', { name: this.Elements.username_textbox }).fill(username);
    await actionHelper.clickByRole('button', this.Elements.submit_button) //submit button
    await this.page.waitForTimeout(500) // Extra buffer time
    if (await assertHelper.isVisible('[value="Password"]') === true) {
      await actionHelper.clickByLocator('[value="Password"]')
    } //Password Option button}
    await this.page.waitForTimeout(500) // Extra buffer time
    await actionHelper.typeByRole('textbox', this.Elements.password_textbox, password);
    await actionHelper.clickByRole('button', this.Elements.submit_button) //submit button
    await actionHelper.waitforLoadPage()
    if (await assertHelper.isVisible('[class="gigya-error-msg gigya-form-error-msg gigya-error-code-403042 gigya-error-msg-active"]') == true) {
      await this.loginFailureMso();
      console.error(chalk.red("Unable to Login due to incorrect Username or Password"))
      throw new Error('Unable to Login due to incorrect Username or Password')
    }
    await actionHelper.waitforLoadPage()
    await this.msoCookie()
    console.log(chalk.green('Login successful!'));
    // await this.page.waitForTimeout(2500) // Extra buffer time
    // await this.getTokenUI('output/msoToken')
  }

  async loginFailureMso(message = "Invalid login or password") {
    await assertHelper.toContainByRole('alert', '', message);
  }

  async msoCookie() {
    if (await assertHelper.isVisible(this.Elements.cookieBanner) === true) {
      await actionHelper.clickByLocator(this.Elements.accept_cookie)
    }
  }

  async signedIn() {
    if (await assertHelper.isVisible(this.Elements.userMenu) === true) {
      return true;
    }
    else {
      return false;
    }
  }

}