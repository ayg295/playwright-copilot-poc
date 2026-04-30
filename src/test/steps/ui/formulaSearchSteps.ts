import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";
import { DataTable } from "playwright-bdd";


Then('I search for {string}', async function ({ searchPage }, searchText: string) {
    await searchPage.enterAndSearchByColorCode(searchText);
});

Then('the formula results should be displayed', async function ({ searchPage }, data: DataTable) {
    await searchPage.validateFormulaResultTable(data);
});

When('I select formula number {string} from the result', async function ({ searchPage }, formulaNumber: string) {
    await searchPage.selectDetailsByFormulaNumber(formulaNumber);
});

When('I select the {string} variant tile', async function ({ searchPage, page }, variantName: string) {
    await page.getByRole('heading', { name: variantName, level: 6 }).click();
    await searchPage.mixABatchButton.first().waitFor();
});

Then('the formula drawer should be displayed', async function ({ searchPage }) {
    await expect(searchPage.mixABatchButton).toBeVisible();
});

Then('I should see {string} on formula drawer', async function ({ searchPage }, colorName: string) {
    await expect(searchPage.headingName(colorName)).toBeVisible();
});

When('I close the drawer', async function ({ searchPage }) {
    await searchPage.closeDrawerButton.click();
});

When('I close the modal', async function ({ searchPage }) {
    await searchPage.closeModalButton.click();
});

When('I compare the formulas {string} and {string}', async function ({ searchPage }, variantName1: string, variantName2: string) {
    await searchPage.selectCheckboxByVariantName(variantName1);
    await searchPage.selectCheckboxByVariantName(variantName2);
    await searchPage.selectCompare();
});

When('I select compare formula', async function ({ searchPage }) {
    await searchPage.selectCompare();
});


Then('the compare formula modal should be displayed', async function ({ searchPage }) {
    await expect(searchPage.mixABatchButton.nth(0)).toBeVisible();
    await expect(searchPage.mixABatchButton.nth(1)).toBeVisible();
});

When('I add the repair order {string} from the header', async function ({ searchPage }, repairOrder: string) {
    await searchPage.addRepairOrder(repairOrder);
});

Then('I select Mix Batch button on first formula', async function ({ searchPage }) {
    await searchPage.mixABatchButton.nth(0).click();
});

Then('I select Formula Result {string}', async function ({ searchPage }, viewType: string) {
    if (viewType === 'Tile View') {
        await searchPage.tileViewButton.click();
    } else if (viewType === 'Detail View') {
        await searchPage.detailViewButton.click();
    }
});

Then('the tile view should be displayed', async function ({ searchPage }) {
    await expect(searchPage.formulaTile.first()).toBeVisible();
});

Then('I should see {string} in the repair order header', async function ({ searchPage }, orderText: string) {
    await expect(searchPage.repairOrderTitle).toContainText(orderText);
});

Then('I should see {string} in the mobile repair order header', async function ({ searchPage }, orderText: string) {
    await expect(searchPage.repairOrderTitleMobile).toContainText(orderText);
});

Then('I remove the repair order', async function ({ searchPage }) {
    await searchPage.removeRepairOrder();
});

When("I click Add to Favorites", async function ({ searchPage }) {
    await searchPage.addFavoriteButton.click();
});

When('I add the favorite with the following details', async function ({ searchPage }, data: DataTable) {
    await searchPage.addFavorite(data);
});

Then('the favorite should be successfully added', async function ({ page }) {
    await expect(page.getByText('Saved to Favorites!')).toBeVisible();
});

When('I click the See All Favorites button', async function ({ page }) {
    await expect(page.getByRole('button', { name: 'SEE ALL FAVORITES' })).toBeVisible();
    await page.getByRole('button', { name: 'SEE ALL FAVORITES' }).click();
});

When('I select filter {string} with value {string}', async function ({ searchPage }, filter: "Make" | "Model" | "Years", value: string) {
    await searchPage.selectFilter(filter, value);
});

Then('there should be {int} formula tiles present in the results', async function ({ searchPage }, expectedCount: number) {
    await expect(searchPage.formulaTile).toHaveCount(expectedCount);
});

Then('the search button should be disabled', async function ({ searchPage }) {
    await expect(searchPage.searchButton).toBeDisabled();
});

Then('the variant picker should be displayed', async function ({ searchPage }) {
    await expect(searchPage.numberBadge.first()).toBeVisible();
});

Then('the variant picker key should be displayed', async function ({ searchPage }) {
    await expect(searchPage.variantKeyDialog).toBeVisible();
});

Then('the mobile variant picker key should be displayed', async function ({ searchPage }) {
    await expect(searchPage.variantKeyDialogMobile).toBeVisible();
});

When('I click the variant picker key link', async function ({ searchPage }) {
    await searchPage.variantKeyButton.click();
});

Then('the variants should be in the order, {string}, {string}, {string}, {string}', async function ({ searchPage }, variantName1: string, variantName2: string, variantName3: string, variantName4: string) {
    await searchPage.validateVariantOrder(variantName1, variantName2, variantName3, variantName4);
});

When('I select {string} from the sort by filter', async function ({ searchPage }, sortOption: string) {
    await searchPage.selectSort(sortOption);
});

When('I switch to the {string} tab', async function ({ page, searchPage }, tabName: string) {
    if (tabName === 'Flop') {
        await searchPage.flopTab.click();
    } else if (tabName === 'Face') {
        await searchPage.faceTab.click();
    } else {
        throw new Error(`Unknown tab name: ${tabName}. Expected 'Flop' or 'Face'.`);
    }
    await page.waitForTimeout(500);
});

When('I click the Spectro Reading button', async function ({ searchPage }) {
    await searchPage.spectroReadingButton.click();
});

When('I click the Edit Reading button', async function ({ searchPage }) {
    await searchPage.spectroEditButton.click();
});

Then('the panel library table should be displayed', async function ({ searchPage }) {
    await expect(searchPage.readingName.first()).toBeVisible();
    await expect(searchPage.readingDate.first()).toBeVisible();
    await expect(searchPage.selectButton.first()).toBeVisible();
});

When('I select panel {string} from the panel library', async function ({ page }, panelName: string) {
    const rowLocator = await page.getByRole('row').filter({ hasText: panelName });
    await rowLocator.getByRole('button', { name: /SELECT/i }).click();
});

Then('the panel should be attached to the search', async function ({ searchPage }) {
    await expect(searchPage.spectroRemoveButton).toBeVisible();
});

When('I click the Remove Reading button', async function ({ searchPage }) {
    await searchPage.spectroRemoveButton.click();
});

Then('there should be no panel attached to the search', async function ({ searchPage }) {
    await expect(searchPage.spectroReadingButton).toBeVisible();
});