import { expect } from "@playwright/test";
import { DataTable } from "playwright-bdd";
import { Then, When } from "../../../support/utils/fixtures";


//Then ('the favorites table should be displayed', async function ({favoritesPage}) {
    //await expect((favoritesPage.getElements()).favoritesGrid).toBeVisible();
//}); Fix on Friday..

When ('I enter {string} into the favorite name filter', async function ({favoritesPage}, filterText: string) {
    await favoritesPage.filterInput.fill(filterText);
});

When ('the formula favorite should be present in the results', async function ({favoritesPage}, data:DataTable) {
    await favoritesPage.validateFavoriteTableRow(data);
});

When ('I filter the favorites by the {string} category', async function ({favoritesPage}, category: string) {
    await favoritesPage.filterCategory(category);
});

Then ('the favorite filter results should be empty', async function ({page}) {
    await expect(page.getByText('No rows')).toBeVisible();
});