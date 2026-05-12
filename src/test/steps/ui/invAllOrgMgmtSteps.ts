import { expect } from "@playwright/test";
import { When, Then } from "../../../support/utils/fixtures";


Then('I fill all mandatory fields and enter {string} name in the shop name field', async function ({shopFlyoutPage}, shopName: string) {
   await shopFlyoutPage.addDetailForShop(shopName);
});


Then('a {string} alert should be displayed', async function ({page}, alertMessage: string) {
    await page.getByText(alertMessage).waitFor();
    expect(await page.getByRole('alert').first().textContent()).toContain(alertMessage);
});


Then('I filter by {string} with {string}', async function ({invAllOrgManagementPage}, filterName: string, filterValue: string) { 
    await invAllOrgManagementPage.filterData(filterName,filterValue);
});

Then('I get only shops which are Approved and not pending', async function ({page}){
    const pendingOrgs= await page.getByRole('button', { name: 'Pending'}).count();
    expect(pendingOrgs).toBe(0);
});

Then('I see shop having Order and Support information pre populated', async function ({shopFlyoutPage}){
    await expect(shopFlyoutPage.orderEmailField).not.toHaveValue("");
    await expect(shopFlyoutPage.supportEmailField).not.toHaveValue("");
    await expect(shopFlyoutPage.supportPhoneField).not.toHaveValue("");
});


When('I see that there is no Inherited users toggle for distributor',  async function ({page}) {
    await expect(page.getByRole('switch')).not.toBeVisible();
});


Then('I see Add User to respective shop in its header', async function ({invHomePage, invAllOrgManagementPage}) {
    expect(await invAllOrgManagementPage.addUserHeading.textContent()).toContain('Add User to ' + invHomePage.selectedOrg);
});


When('I click on Edit icon for {string} user', async function ({page}, user :string) {
    await page.getByTestId('organizationUserCard').filter({hasText: user}).locator('button').click();
});


Then('the name and email fields will be disabled for editing', async function ({shopFlyoutPage,invAllOrgManagementPage}) {
    await expect(shopFlyoutPage.firstNameField).toBeDisabled();
    await expect(shopFlyoutPage.lastNameField).toBeDisabled();
    await expect(shopFlyoutPage.userEmailField).toBeDisabled();
    await expect(invAllOrgManagementPage.disabledUserFieldMessage()).toBeVisible();
    
});



