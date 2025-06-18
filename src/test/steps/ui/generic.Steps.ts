import { Given, Then, When } from "@cucumber/cucumber";
import { assertPage, loginPage, wrapperPage } from "../../../support/pages/basePage";


Then('I am on {string} page', async function (page_name) {
  await assertPage.toHaveTitle(page_name);
  await wrapperPage.waitforLoadPage();
});

Then('the url contains {string}', async function (url: string) {
  await assertPage.toContainURL(url)
})

Then('I should be seeing {string} Heading for {string} page', async function (message, locator) {
  await wrapperPage.waitforLoadPage()
  await assertPage.alertDialogHeading('heading', locator, message)
})

Given('I force wait for {int} ms', async function (int: number) {
  await wrapperPage.forceWait(int)
  await loginPage.waitforLoadPage()
})

Given('I wait for the page to be loaded', async function () {
  await loginPage.waitforLoadPage()
})

Then('I refresh browser', async function () {
  await wrapperPage.reloadPage()
  await loginPage.waitforLoadPage()
})

Then('I press {string} key', async function (press: string) {
  await wrapperPage.pressKeyboard(press)
  await loginPage.waitforLoadPage()
})

Then('I close any new tabs', async function () {
  await wrapperPage.closeExtraTabs();
})

Then('I navigate to {string}', async function (url) {
  const toUrl = process.env[url];
  await wrapperPage.navigateTo(toUrl);
  await wrapperPage.waitforLoadPage();
})

When('I download the file using locator {string}', async function (locator) {
await wrapperPage.downloadFile(locator)
})

Given('I verify downloaded file {string}', async function (fileName) {
  await wrapperPage.verifyFileDownload(fileName)
})

Then('I should be seeing following results Columns', async function (data) {
  await assertPage.checkColumns(data)
})
