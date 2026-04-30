import { Page } from "@playwright/test";

export default class InvInvoicesPage {
    readonly editInvoiceHeader =  this.page.locator('p').filter({ hasText: 'Edit Invoice ' })

    constructor(private readonly page: Page) {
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

}
    