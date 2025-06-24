import { Given, Then, When } from "@cucumber/cucumber";
import { assertPage, loginPage, wrapperPage, searchPage } from "../../../support/pages/basePage";
import { expect } from "@playwright/test";


When('I visit the formula search page', async function () {
    await searchPage.goto()
    await searchPage.waitforLoadPage()
})

Then('I search for {string}', async function (search_text) {
    await searchPage.searchFormulaByText(search_text);
});

Then('the formula results should be displayed', async function () {
    await expect(searchPage.formulaResultsGrid).toBeVisible();
});

When('I compare the first two formulas', async function () {
    await searchPage.compareFirstTwoFormulas();
});

Then('the compare formula modal should be displayed', async function () {
    await searchPage.page.waitForTimeout(10000)
});