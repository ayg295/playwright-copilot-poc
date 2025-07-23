import { Then, When } from "@cucumber/cucumber";
import { createBatchPage} from "../../../support/commands/getPages";
// import batchPage from "../../../support/pages/uiPage/batchPage";

Then('I click on "record as mixed" button', async function () {
  await createBatchPage.selectRecordAsMixed();
});

Then("I verify the success message as {string}", async function (msg: string) {
  await createBatchPage.verifyCloseBatchMSG(msg);
});

Then('I select Mix Batch for {string} formula number', async function  (formula: string) {
  await createBatchPage.clickMixBatchByUFN(formula)
})

Then('I should see {string} text on create batch page and verify the fields', async function (msg: string) {
  await createBatchPage.verifyMixBatchText(msg)
  await createBatchPage.verifyMixBatchFields();
})

When('I click on Cody Painter user icon on right corner side', async function () {
 await createBatchPage.selectCodyPainterUserMenu();
});

Then('I should see user menu options are My Profile, Support, Language, Logout', async function () {
  await createBatchPage.verifyusermenuOptions();
})


