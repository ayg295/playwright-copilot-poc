import { Then, When } from "../../../support/utils/fixtures";


Then('I should see order details field as read-only', async function ({closedWorkOrderPage}) {
  await closedWorkOrderPage.assertOrderDetailsFields();
});

Then('I should see re-open jobs button', async function ({closedWorkOrderPage}) {
  await closedWorkOrderPage.assertReOpenJobsButton();
});

When('I click on work order back button', async function ({closedWorkOrderPage}) {
  await closedWorkOrderPage.clickOnWorkOrderBackButton();
});

When('I click on re-open jobs button', async function ({closedWorkOrderPage}) {
  await closedWorkOrderPage.clickOnReOpenJobsButton();
});

Then('I should not see re-open jobs button for that work order', async function ({ closedWorkOrderPage}) {
  await closedWorkOrderPage.expectNoReOpenButton();
});

