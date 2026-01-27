import { Given, Then, When } from "../../../support/utils/fixtures";

Then('I am on {string} page', async function ({ assertHelper, actionHelper }, page_name) {
  await assertHelper.toHaveTitle(page_name);
  await actionHelper.waitforLoadPage();
});

Then('the url contains {string}', async function ({ assertHelper }, url: string) {
  await assertHelper.toContainURL(url)
})

Then('I should be seeing {string} Heading for {string} page', async function ({ page, assertHelper, actionHelper }, message, locator) {
  await actionHelper.waitforLoadPage()
  await assertHelper.toHaveText(page.getByRole('heading', { name: locator }), message)
})

Given('I force wait for {int} ms', async function ({ actionHelper }, int: number) {
  await actionHelper.customWait(int)
  await actionHelper.waitforLoadPage()
})

Given('I wait for the page to be loaded', async function ({ actionHelper }) {
  await actionHelper.waitforLoadPage()
})

Then('I refresh browser', async function ({ actionHelper }) {
  await actionHelper.reloadPage()
  await actionHelper.waitforLoadPage()
})

Then('I press {string} key', async function ({ actionHelper }, press: string) {
  await actionHelper.pressKeyboard(press)
  await actionHelper.waitforLoadPage()
})

Then('I close any new tabs', async function ({ actionHelper }) {
  await actionHelper.closeExtraTabs();
})

Then('I navigate to {string}', async function ({ actionHelper }, url) {
  const toUrl = process.env[url];
  await actionHelper.navigateTo(toUrl);
  await actionHelper.waitforLoadPage();
})

When('I download the file using locator {string}', async function ({ actionHelper }, locator) {
  await actionHelper.downloadFile(locator)
})

Given('I verify downloaded file {string}', async function ({ actionHelper }, fileName) {
  await actionHelper.verifyFileDownload(fileName)
})

Then('I should be seeing following results Columns', async function ({ assertHelper }, data) {
  await assertHelper.verifyColumnHeadersByRole(data)
})

// Then('I click the Favorites icon on the sidebar', async function () {
//   await actionHelper.click((await sharedPage.getElements()).sidebarFavoritesButton)
// })

When('I click the {string} icon on the sidebar', async function ({ actionHelper, sharedPage }, icon_name) {
  await actionHelper.click((await sharedPage.getElements())[`sidebar${icon_name}Button`]);
  // await actionHelper.click(this.Elements.preferencesSidebarButton)
  //ex:sidebarFavoritesButton
})

