import { expect, Page } from "@playwright/test";

export default class InvInvoicesPage {

    // Textbox and checkbox
    readonly repairOrderNumberTextbox = this.page.locator('#repairOrderNumber')
    readonly productSearchTextbox = this.page.locator('#orderProductSearchTextField')
    readonly statusOptions =  this.page.locator("//h6[contains(text(),'Status')]//../../../..//div//label/span")

    // Header
    readonly invoicesHeader = this.page.locator('p').filter({ hasText: 'Invoices' })

    constructor(private readonly page: Page) {
    }

    // "Getter-Style" Dynamic Selector (The Hybrid)
    // We use a method here because TS getters don't allow parameters.
    getEditInvoiceHeader(invoiceNumber: string | number) {
        const normalizedInvoiceNumber = invoiceNumber.toString().replace(/^RO\s*#?/i, '').trim();
        return this.page.getByText(`Edit Invoice ${normalizedInvoiceNumber}`, { exact: true });
    }

    async selectInvoiceWithUsageLocation() {
        const productCard = await this.page.locator('div.MuiPaper-root',{has: this.page.locator('.MuiChip-deleteIconMedium')}).first()
        await productCard.locator('input').first().click();
    }

    async selectInvoiceWithoutUsageLocation() {
        const productCards = this.page.locator('div.MuiPaper-root', {has: this.page.locator('button', { hasText: 'Add Usage Location' })});
        await productCards.first().waitFor();
        const cards = await productCards.all();

        for (const product of cards) {
            const hasDeleteIcon = await product.locator('.MuiChip-deleteIconMedium').isVisible();
            if (!hasDeleteIcon) {
                await product.locator('input').first().click();
            }
        }
    }

    async validateStatusOptions(expectedOptions: string[]) {
        await expect(this.statusOptions.first()).toBeVisible();

        const actualOptions = (await this.statusOptions.allTextContents())
        .map(text => text.trim())
        .filter(Boolean);

        for (const expectedOption of expectedOptions) {
            expect(actualOptions, `Expected status option '${expectedOption}' was not found. Actual options: ${actualOptions.join(', ')}`).toContain(expectedOption);
        }
    }
}
    