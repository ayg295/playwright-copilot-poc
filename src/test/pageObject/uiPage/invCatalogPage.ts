import { Page } from "@playwright/test";

export default class InvCatalogPage {

    readonly activeStatusDropdown = this.page.getByTestId('ProductProvisioningSelect');
    readonly selectProduct = this.page.getByRole('button', { name: /SELECT/i }).first();

    constructor(private readonly page: Page) {
    }

    async chooseActiveStatusFilterOption(status: string) {
        await this.page.getByRole('option').filter({ hasText: status }).click();
    }
    

}