import { When } from "../../../support/utils/fixtures";

When('I select a repair kit', async function ({ invKitsPage }) {
    await invKitsPage.selectKit.click();
});