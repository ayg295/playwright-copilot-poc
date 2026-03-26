import { Given, Then, When } from "../../../support/utils/fixtures";

When('I select {string} as my organization', async function({ invHomePage }, org_name){
    await invHomePage.clickOnOrgFromHomePage(org_name);
});

Then('I select {string} main menu from the left navigation menu', async function({invGenericPage}, main_menu){
    await invGenericPage.clickOnMainMenu(main_menu);
    if(main_menu.toLowerCase() === "orders"){
        await invGenericPage.breadcrumbWithTextVisibility("View Orders");
        this.mainMenu = main_menu;
    }
});

Then('I select {string} sub menu from the left navigation menu', async function({invGenericPage}, sub_menu) {
    await invGenericPage.clickOnSubMenu(sub_menu)
    console.log(`Selected ${sub_menu} from main menu: ${this.mainMenu}`);
});

When('I click on {string} button', async function({invGenericPage}, button_text){
    await invGenericPage.clickOnButtonWithText(button_text);
});
