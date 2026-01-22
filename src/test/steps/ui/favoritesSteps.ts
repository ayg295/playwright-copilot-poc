import { Then, When } from "../../../support/utils/fixtures";


When('I should be on the Favorites page', async function ({assertHelper, favoritesPage}) {
    await assertHelper.toBeVisible((await favoritesPage.getElements()).favoritesTabs);
});

When('I click the My Favorites tab', async function ({actionHelper, favoritesPage}) {
    await actionHelper.click((await favoritesPage.getElements()).favoritesTabs, 1);
});

Then ('the favorites table should be displayed', async function ({assertHelper, favoritesPage}) {
    await assertHelper.toBeVisible((await favoritesPage.getElements()).favoritesGrid);
});

When ('I enter {string} into the favorite name filter', async function ({favoritesPage}, filter_text) {
    await favoritesPage.filterFavorites(filter_text);
});

When ('the formula favorite should be present in the results', async function ({favoritesPage}, data) {
    await favoritesPage.validateFavoriteTableRow(data);
});

When ('I filter the favorites by the {string} category', async function ({favoritesPage}, category) {
    await favoritesPage.filterCategory(category);
});

Then ('the favorite filter results should be empty', async function ({assertHelper, page}) {
    await assertHelper.isVisible(page.getByText('No rows'));
});