import { Page } from "@playwright/test";

export default class ShopFlyoutPage {
    // Shop flyout fields
    readonly shopNameField = this.page.getByRole('textbox', { name: /Shop Name/i });
    readonly businessAddress1Field = this.page.getByRole('textbox', { name: /Business Address 1/i });
    readonly businessCityField = this.page.getByRole('textbox', { name: /Business City/i });
    readonly zipCodeField = this.page.getByRole('textbox', { name: /Zip Code/i });
    readonly firstNameField = this.page.getByRole('textbox', { name: /First Name/i });
    readonly lastNameField = this.page.getByRole('textbox', { name: /Last Name/i });
    readonly shopEmailField = this.page.getByRole('textbox', { name: /Main Contact Email/i });
    readonly userEmailField = this.page.getByRole('textbox', { name: /User Email/i });
    readonly businessStateDropdown = this.page.getByRole('combobox', {name: new RegExp('Business State/Province/Region', 'i')});
    readonly orderEmailField = this.page.getByRole('textbox', { name: /Order Email/i });
    readonly supportEmailField = this.page.getByRole('textbox', { name: /Support Email/i });
    readonly supportPhoneField = this.page.getByRole('textbox', { name: /Support Phone Number/i });

    constructor(private readonly page: Page) {}

    async addDetailForShop(shopName: string): Promise<void> {
        if(shopName === "existing"){
            await this.shopNameField.fill("Berry Bodyshop");
        } else {
           await this.shopNameField.fill(shopName);
        }
        await this.businessAddress1Field.fill("test address");
        await this.businessCityField.fill("test city");
        await this.zipCodeField.fill("33133");
        await this.firstNameField.fill("testName");
        await this.lastNameField.fill("lastName");
        await this.shopEmailField.fill("test@example.com");
        await this.businessStateDropdown.click();
        await this.page.getByRole('option', { name: /Florida/i }).click();
    }

}