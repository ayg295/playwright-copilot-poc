import { Page, expect } from "@playwright/test";
import chalk from "chalk";
import invGenericPage from "./invGenericPage";

export default class InvOrdersPage {
 
    readonly createOrderSearchBar = this.page.locator('#ProductSearch');
    readonly editDraftHeader = this.page.locator('p:has-text("Edit Draft:")');
    readonly orderSavedNotification = this.page.locator('.MuiAlert-message span');
    readonly saveAsDraftButton = this.page.locator('button[data-testid="saveDraftButton"]');
    readonly submitOrderButton = this.page.locator('button[data-testid="submitOrderButton"]');
    readonly clearOrderButton = this.page.locator('button[data-testid="clearOrderButton"]');
    readonly unsavedChangesPopup = this.page.getByRole('heading', { name: /Unsaved Changes/i });
    readonly impNoticePopup = this.page.getByRole('heading', { name: /Important Notice Regarding Your Order/i });
    readonly inactiveProductNote = this.page.getByText('This product is no longer active in your catalog. Update its status to add it back to your order.');
    readonly removedProductNote = this.page.getByText('This product has been removed and will not be included in the order.');
    readonly productsSearchBar = this.page.getByRole('textbox', { name: /Search PO#/i })
    readonly createOrderButton = this.page.getByRole('button', { name: /Create Order/i })


    constructor(private readonly page: Page, private genericPage: invGenericPage) {
  }

  productFromSuggestionList(productName: string) {
      return this.page.locator(`div[role="button"]:has(b:has-text("${productName}"))`);
  }
  orderNumber(orderNumber: string) {
      return this.page.locator(`a:has(p:text-is("${orderNumber}"))`);
  }
   
  async addProductToOrder(productName: string) {
    await this.page.waitForLoadState('load');
    await this.genericPage.fillInputInTextBox(this.createOrderSearchBar, productName);
    try{
      await this.productFromSuggestionList(productName).waitFor({ state: 'visible', timeout: 5000 });
      await this.productFromSuggestionList(productName).click()
    }
    catch(error){
        // Intentionally empty: for products without suggestion
    }
    await expect(this.page.locator('div.MuiPaper-elevation', {has: this.page.locator('p', { hasText: productName })}).first()).toBeVisible();
  }

  async clickOnOrder(orderNumber: string) {
     await this.orderNumber(orderNumber).click();
  }

  async checkOrderStatus(orderStatus: string) {
    await this.orderSavedNotification.waitFor();
    const notificationText = await this.orderSavedNotification.textContent();
    if (!notificationText) {
      throw new Error('Order saved notification text is empty');
    }
    const orderNumber = notificationText.split(" ")[2];
    process.stdout.write(chalk.blue(`Extracted order number: ${orderNumber}\n`));
    await expect(this.page.locator(`a:has(p:text-is("PO#${orderNumber}")) span:text-is("${orderStatus}")`)).toBeVisible();
  }

  async submitOrderAs(submitOption: string) {
    if(submitOption.toLowerCase() === "save draft") {
        await this.saveAsDraftButton.click();
    } else if(submitOption.toLowerCase() === "submit order") {
        await this.submitOrderButton.click();
    } else {
        throw new Error(`Invalid submit option: ${submitOption}. Expected "save draft" or "submit order".`);
    }
  }
  
  async popupVisibility(popupName: string) {
    if(popupName.toLowerCase() === "unsaved changes") {
       await expect(this.unsavedChangesPopup).toBeVisible();
    } else if(popupName.toLowerCase() === "important notice") {
        await expect(this.impNoticePopup).toBeVisible();
    } else {
        throw new Error(`Invalid popup name: ${popupName}. Expected "Unsaved Changes" or "Important Notice".`);
    } 
  }

  async clickDialogButton(buttonName: string) {
    await this.page.getByRole('button', { name: buttonName, exact: true }).click();
  }

  async checkOrderPageHeader(expectedPage: string) {
    await expect(this.page.locator(`div[data-testid="shadow-box"] p:has-text("${expectedPage}")`)).toBeVisible();
   }  

  async checkForRemovedOrInactiveProduct(productStatus: string) {
    if(productStatus.toLowerCase() === "inactive") {
      await expect(this.inactiveProductNote).toBeVisible();
    } else if(productStatus.toLowerCase() === "removed") {
      await expect(this.removedProductNote).toBeVisible();
    } else {
      throw new Error(`Invalid product status: ${productStatus}. Expected "Inactive" or "Removed".`);
    }
   }

    async clickCreateOrderButton() {  
      await this.page.waitForLoadState('load');
      await this.createOrderButton.waitFor();
      await this.createOrderButton.click();
      expect(await this.genericPage.breadcrumbWithTextVisibility("Create Order"));

    }
}