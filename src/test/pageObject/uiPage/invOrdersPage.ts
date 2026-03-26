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

  productFromSuggestionList(product_name: string) {
      return this.page.locator(`div[role="button"]:has(b:has-text("${product_name}"))`);
  }
  orderNumber(order_number: string) {
      return this.page.locator(`a:has(p:text-is("${order_number}"))`);
  }
   
  async addProductToOrder(product_name: string) {
    await this.page.waitForLoadState('load');
    await this.genericPage.fillInputInTextBox(this.createOrderSearchBar, product_name);
    try{
      await this.productFromSuggestionList(product_name).waitFor({ state: 'visible', timeout: 5000 });
      await this.productFromSuggestionList(product_name).click()
    }
    catch(error){
        // Intentionally empty: for products without suggestion
    }
    await expect(this.page.locator('div.MuiPaper-elevation', {has: this.page.locator('p', { hasText: product_name })}).first()).toBeVisible();
  }

  async clickOnOrder(order_number: string) {
     await this.orderNumber(order_number).click();
  }

  async checkOrderStatus(order_status: string) {
    await this.orderSavedNotification.waitFor();
    const orderNumber = (await this.orderSavedNotification.textContent()).split(" ")[2];
    console.log(chalk.blue(`Extracted order number: ${orderNumber}`));
    await expect(this.page.locator(`a:has(p:text-is("PO#${orderNumber}")) span:text-is("${order_status}")`)).toBeVisible();
  }

  async submitOrderAs(submit_option: string) {
    if(submit_option.toLowerCase() === "save draft") {
        await this.saveAsDraftButton.click();
    } else if(submit_option.toLowerCase() === "submit order") {
        await this.submitOrderButton.click();
    } else {
        throw new Error(`Invalid submit option: ${submit_option}. Expected "save draft" or "submit order".`);
    }
  }
  
  async popupVisibility(popup_name: string) {
    if(popup_name.toLowerCase() === "unsaved changes") {
       await expect(this.unsavedChangesPopup).toBeVisible();
    } else if(popup_name.toLowerCase() === "important notice") {
        await expect(this.impNoticePopup).toBeVisible();
    } else {
        throw new Error(`Invalid popup name: ${popup_name}. Expected "Unsaved Changes" or "Important Notice".`);
    } 
  }

  async clickDialogButton(button_name: string) {
    await this.page.getByRole('button', { name: button_name, exact: true }).click();
  }

  async checkOrderPageHeader(expected_page: string) {
    await expect(this.page.locator(`div[data-testid="shadow-box"] p:has-text("${expected_page}")`)).toBeVisible();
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