import { Given, Then, When } from "@cucumber/cucumber";
import { assertHelper, actionHelper, sharedPage } from "../../../support/commands/getPages";

Then('I am on {string} page', async function (page_name) {
  await assertHelper.toHaveTitle(page_name);
  await actionHelper.waitforLoadPage();
});

Then('the url contains {string}', async function (url: string) {
  await assertHelper.toContainURL(url)
})

Then('I should be seeing {string} Heading for {string} page', async function (message, locator) {
  await actionHelper.waitforLoadPage()
  await assertHelper.alertDialogHeading('heading', locator, message)
})

Given('I force wait for {int} ms', async function (int: number) {
  await actionHelper.customWait(int)
  await actionHelper.waitforLoadPage()
})

Given('I wait for the page to be loaded', async function () {
  await actionHelper.waitforLoadPage()
})

Then('I refresh browser', async function () {
  await actionHelper.reloadPage()
  await actionHelper.waitforLoadPage()
})

Then('I press {string} key', async function (press: string) {
  await actionHelper.pressKeyboard(press)
  await actionHelper.waitforLoadPage()
})

Then('I close any new tabs', async function () {
  await actionHelper.closeExtraTabs();
})

Then('I navigate to {string}', async function (url) {
  const toUrl = process.env[url];
  await actionHelper.navigateTo(toUrl);
  await actionHelper.waitforLoadPage();
})

When('I download the file using locator {string}', async function (locator) {
  await actionHelper.downloadFile(locator)
})

Given('I verify downloaded file {string}', async function (fileName) {
  await actionHelper.verifyFileDownload(fileName)
})

Then('I should be seeing following results Columns', async function (data) {
  await assertHelper.checkColumns(data)
})

// Then('I click the Favorites icon on the sidebar', async function () {
//   await actionHelper.clickByLocator((await sharedPage.getElements()).sidebarFavoritesButton)
// })

When('I click the {string} icon on the sidebar', async function (iconName) {
  await actionHelper.clickByLocator((await sharedPage.getElements())[`sidebar${iconName}Button`]);
  //ex:sidebarFavoritesButton
})

Then('I should be seeing {string} Heading', async function (message) {
  await actionHelper.waitforLoadPage();
  await assertHelper.alertDialogHeading('heading', message, message);
  await actionHelper.waitforLoadPage();
});
