import { When } from "../../../support/utils/fixtures";

When('I click on {string} invoice from the list', async function ({ page, invInvoicesPage }, invoiceNumber: string) {
    await page.locator(`p:has-text("${invoiceNumber}")`).click();
    await invInvoicesPage.editInvoiceHeader.waitFor();
});

When('I select an invoice with usage location available', async function ({ invInvoicesPage }) {
    await invInvoicesPage.selectInvoiceWithUsageLocation();
});

When('I select an invoice without usage location available', async function ({ invInvoicesPage }) {
    await invInvoicesPage.selectInvoiceWithoutUsageLocation();
});
