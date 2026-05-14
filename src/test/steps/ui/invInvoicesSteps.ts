import { DataTable } from "playwright-bdd";
import { When, Then } from "../../../support/utils/fixtures";
import { expect } from "@playwright/test";

When('I click on {string} invoice from the list', async function ({ page, invInvoicesPage }, invoiceNumber: string) {
    await page.locator(`p:has-text("${invoiceNumber}")`).click();
    await invInvoicesPage.getEditInvoiceHeader(invoiceNumber).waitFor({ state: 'visible' });
});

When('I select an invoice with usage location available', async function ({ invInvoicesPage }) {
    await invInvoicesPage.selectInvoiceWithUsageLocation();
});

When('I select an invoice without usage location available', async function ({ invInvoicesPage }) {
    await invInvoicesPage.selectInvoiceWithoutUsageLocation();
});

When('I type invoice repair order number {string}', async ({ invInvoicesPage, invoiceDeleteContext }, roNumber: string) => {
    invoiceDeleteContext.roNumber = roNumber;
    await invInvoicesPage.repairOrderNumberTextbox.fill(roNumber);
});

When('I type product mfg {string} in product search box', async function ({ invInvoicesPage }, product: string) {
    await invInvoicesPage.productSearchTextbox.fill(product);
});

Then('I should be on {string} list page', async function ({ invInvoicesPage }, invoicesHeader: string) {
    await invInvoicesPage.invoicesHeader.waitFor();
    await expect(invInvoicesPage.invoicesHeader).toHaveText(invoicesHeader);
});

Then('I should see below status options', async function ({ invInvoicesPage }, dataTable: DataTable) {
    const expectedOptions = dataTable.raw().flat().map(option => option.trim());
    await invInvoicesPage.validateStatusOptions(expectedOptions);
});

