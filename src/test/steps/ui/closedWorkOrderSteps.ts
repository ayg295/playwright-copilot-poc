import { Then } from "@cucumber/cucumber";
import { closedWorkOrderPage } from "../../../support/commands/getPages";


Then('I should see order details field as read-only', async function () {
  await closedWorkOrderPage.assertOrderDetailsFields();
});

Then('I should see re-open jobs button', async function () {
  await closedWorkOrderPage.assertReOpenJobsButton();
});

