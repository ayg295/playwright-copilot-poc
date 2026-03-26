import { expect } from "@playwright/test";
import fs from "fs";
import path from "path";
import { Given, Then, When } from "../../../support/utils/fixtures";

Then('I am on {string} page', async function ({ page }, page_name) {
  await page.waitForLoadState('load');
  await expect(page).toHaveTitle(page_name);
});

Then('the url contains {string}', async function ({ page }, url: string) {
  await page.waitForLoadState('load');
  expect(page.url()).toContain(url)
})

Then('I should see a {string} heading', async function ({ page }, message) {
  await page.waitForLoadState('load');
  await expect(page.getByRole('heading', { name: message })).toHaveText(message)
});

Given('I wait for {int} seconds', async function ({ page }, seconds: number) {
  await page.waitForTimeout(seconds * 1000);
})

Given('I wait for the page to be loaded', async function ({ page }) {
  await page.waitForLoadState('load');
})

Then('I refresh browser', async function ({ page }) {
  await page.reload();
  await page.waitForLoadState('load');
})

Then('I press {string} key', async function ({ page }, key: string) {
  await page.keyboard.press(key);
  await page.waitForLoadState('load');
})

Then('I close any new tabs', async function ({ actionHelper }) {
  await actionHelper.closeExtraTabs();
})

When('I navigate to {string}', async function ({ page }, url) {
  const toUrl = process.env[url];
  await page.goto(toUrl);
  await page.waitForLoadState('load');
})

When('I click the {string} button, a file is downloaded', async function ({ page, downloadState, downloadTargetResolver }, buttonName: string) {
  const downloadButton = downloadTargetResolver(buttonName)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    downloadButton.click(),
  ])
  const filePath = path.join('downloads', download.suggestedFilename())
  await download.saveAs(filePath)
  downloadState.lastDownloadedFilePath = filePath
  console.log('[AUT] Download completed: ' + filePath)
})

Given('I verify a file was downloaded', async function ({ downloadState }) {
  const filePath = downloadState.lastDownloadedFilePath

  if (!filePath) {
    throw new Error('No file download was captured in this test.')
  }

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`)
  }
  
  const fileStats = fs.statSync(filePath)
  
  if (fileStats.size <= 0) {
    throw new Error(`Downloaded file is empty: ${filePath}`)
  }

  console.log('[AUT]', `File found: ${filePath} (${fileStats.size} bytes)`)
})

Then('I should be seeing following results Columns', async function ({ assertHelper }, data) {
  await assertHelper.verifyColumnHeadersByRole(data)
})

When('I click the {string} icon on the sidebar', async function ({ sharedPage }, icon_name) {
  await sharedPage.clickSidebarIcon(icon_name);
  //ex:sidebarFavoritesButton
})

When('I click the {string} tab', async function ({ page }, tabName: string) {
  await page.getByRole('tab', { name: new RegExp(tabName, 'i') }).click();  
})

When('I click the {string} link on the navbar', async function ({ page }, name) {
  await page.getByRole('link', { name: new RegExp(name, 'i') }).click();
})

Then('I verify {string} button to be exist {string}', async function ({ page }, button: string, status: string) {
  const isExist = status.toLowerCase() === "true";
  if (isExist) {
    await expect(page.getByRole('button', { name: button })).toBeVisible();
  } else {
    await expect(page.getByRole('button', { name: button })).not.toBeVisible();
  }
})
