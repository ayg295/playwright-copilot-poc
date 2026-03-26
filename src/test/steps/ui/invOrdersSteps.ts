import { Given, Then, When } from "../../../support/utils/fixtures"

When('add {string} product to the order', async ({invOrdersPage}, product) => {
    await invOrdersPage.addProductToOrder(product);
});

Then('I should see the order in the orders list with status as {string}', async function({invOrdersPage}, state){
    await invOrdersPage.checkOrderStatus(state.toUpperCase());
});

Then('I submit the order with {string} option', async function ({invOrdersPage}, submitOption: string) {
    await invOrdersPage.submitOrderAs(submitOption);
});

Then('I will see {string} popup', async function({invOrdersPage}, popupName: string) {
    await invOrdersPage.popupVisibility(popupName);
});

When('I click on {string} option from the pop up', async function({invOrdersPage}, popupButton: string) {
    await invOrdersPage.clickDialogButton(popupButton);
});

Then('I click on {string} from the orders list', async function ({invOrdersPage,invGenericPage}, orderNo: string) {
    await invGenericPage.fillInputInTextBox(invOrdersPage.productsSearchBar, orderNo.split("#")[1]);
    await invOrdersPage.clickOnOrder(orderNo);
});

Then('I should land on {string} order page', async function({invOrdersPage}, page) {
    await invOrdersPage.checkOrderPageHeader(page);
});

When('I see {string} product in the order details with notification text', async function({invOrdersPage}, productStatus: string) {
    await invOrdersPage.checkForRemovedOrInactiveProduct(productStatus);
});

Then('I will click on Create Order button in orders page', async function({invOrdersPage}) {
    await invOrdersPage.clickCreateOrderButton();
});
