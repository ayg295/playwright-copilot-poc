import { Given, Then, When } from "../../../support/utils/fixtures";

When('I select {string} as my organization', async function({ invHomePage }, orgName: string) {
    await invHomePage.clickOnOrgFromHomePage(orgName);
});

Then('I select {string} main menu from the left navigation menu', async function({invGenericPage}, mainMenu: string) {
    await invGenericPage.clickOnMainMenu(mainMenu);
    if(mainMenu.toLowerCase() === "orders"){
        await invGenericPage.breadcrumbWithTextVisibility("View Orders");
        this.mainMenu = mainMenu;
    }
});

Then('I select {string} sub menu from the left navigation menu', async function({invGenericPage}, subMenu: string) {
    await invGenericPage.clickOnSubMenu(subMenu)
    console.log(`Selected ${subMenu} from main menu: ${this.mainMenu}`);
});

When('I click on {string} button', async function({invGenericPage}, buttonText: string) {
    await invGenericPage.clickOnButtonWithText(buttonText);
});
