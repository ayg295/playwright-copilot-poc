import { DataTable } from "playwright-bdd";
import { When, Then } from "../../../support/utils/fixtures";
import { expect } from "@playwright/test";

When('I select {string} as my organization', async function({ invHomePage }, orgName: string) {
    await invHomePage.selectOrgFromHomePage(orgName);
});

When('I click on filter icon', async function({ invGenericPage }) {
    await invGenericPage.filter.click();
});

When('I select {string} option from the filter dropdown', async function({ invGenericPage }, option: string) {
    await invGenericPage.selectFilterOption(option);
});

When('I scroll to the bottom of the page', async function({ invGenericPage }) {
    await invGenericPage.scrollToBottomOfPage();
});

When('I scroll to the bottom of the drawer', async function({ invGenericPage }) {
    await invGenericPage.scrollToBottomOfDrawer();
});

When('I click on More Actions button', async function ({ invGenericPage }) {
    await invGenericPage.moreActionsButton.click();
});

Then('I see below more options', async function ({ page },data: DataTable) {
  const moreOptions = data.raw().flat();
  for (const option of moreOptions) {
        await expect(page.locator('li').filter({ hasText: option })).toBeVisible();
    }
    await page.keyboard.press('Escape');
});

Then('I will see the below dropdown options', async function ({ page }, data: DataTable) {
    const dropdownOptions = data.raw().flat();
    for(let i=0; i<dropdownOptions.length; i++){
        expect(await page.getByRole('option').nth(i).textContent()).toContain(dropdownOptions[i]);
    }
});

Then('I will see {int} separators in the actions bar', async function ({ page }, count: number) {
    expect(await page.locator('div.MuiDivider-vertical').count()).toBe(count);
});

Then('I see below bulk options', async function ({invGenericPage }, data: DataTable) {
  const expectedOptions = data.raw().flat();
  for (const option of expectedOptions) {
    await expect(invGenericPage.bulkActionsVisibility(option)).toBeVisible();
  }
});

When('I click on the Selected dropdown', async function ({ invGenericPage }) {
    await invGenericPage.selectedDropdown.click();
});