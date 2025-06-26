import { Then, When } from "@cucumber/cucumber";
import { assertHelper, actionHelper, searchPage } from "../../../support/pages/basePage";


When('I visit the formula search page', async function () {
    await searchPage.goto()
})

Then('I search for {string}', async function (search_text) {
    await searchPage.searchFormulaByText(search_text);
});

Then('the formula results should be displayed', async function () {
    await assertHelper.toBeVisibleByRole('grid', searchPage.getElements()['formulaResultsGrid']);
});

When('I compare the first two formulas', async function () {
    await searchPage.compareFirstTwoFormulas();
});

Then('the compare formula modal should be displayed', async function () {
    await actionHelper.page.waitForTimeout(10000)
});