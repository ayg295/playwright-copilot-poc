import { Given, Then, When } from "../../../support/utils/fixtures"

When('add {string} product to the order', async ({invOrdersPage}, product) => {
    await invOrdersPage.addProductToOrder(product);
});

Then('I should see the order in the orders list with status as {string}', async function({invOrdersPage}, state){
    await invOrdersPage.checkOrderStatus(state.toUpperCase());
});

Then('I submit the order with {string} option', async function ({invOrdersPage}, submit_option) {
    await invOrdersPage.submitOrderAs(submit_option);
});

Then('I will see {string} popup', async function({invOrdersPage}, popup_name) {
    await invOrdersPage.popupVisibility(popup_name);
});

When('I click on {string} option from the pop up', async function({invOrdersPage}, popup_button) {
    await invOrdersPage.clickDialogButton(popup_button);
});

Then('I click on {string} from the orders list', async function ({invOrdersPage,invGenericPage}, order_no) {
    await invGenericPage.fillInputInTextBox(invOrdersPage.productsSearchBar, order_no.split("#")[1]);
    await invOrdersPage.clickOnOrder(order_no);
});

Then('I should land on {string} order page', async function({invOrdersPage}, page) {
    await invOrdersPage.checkOrderPageHeader(page);
});

When('I see {string} product in the order details with notification text', async function({invOrdersPage}, product_status) {
    await invOrdersPage.checkForRemovedOrInactiveProduct(product_status);
});

Then('I will click on Create Order button in orders page', async function({invOrdersPage}) {
    await invOrdersPage.clickCreateOrderButton();
});
