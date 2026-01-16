import { Page, expect} from "@playwright/test";
import { actionHelper} from "../../commands/getPages";
import { assertHelper, jobDrawerBasePage } from "../../commands/getPages";
import JobDrawerBasePage from "./jobDrawerBasePage";


export default class EditJobDrawerPage {
  page: Page;
  basePage: JobDrawerBasePage;

  constructor(page: Page) {
    this.page = page;
    this.basePage = new JobDrawerBasePage(page);
  }

  private Elements = {
    //button
    updateButton: '[class*="MuiDrawer-root"] [type="submit"]',
    cancelButton: 'text="CANCEL"',
    replaceROButton: '//button[contains(text(),"REPLACE")]',
    orderDetailsCloseButton: '//h6[contains(text(),"Repair Order:")]/../following-sibling::div',
    //text
    deliveryDateTextbox: '//label[text()="Delivery Date"]/following-sibling::div/input',
    replaceROWarningTextMessage: 'p[class*="Mui-required"] span',
  }

  toInputDateFormat(dateStr: string): string {
    const [month, day, year] = dateStr.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  async updateJobDetails(jobDetail: { [key: string]: string }) {
    await actionHelper.customWait(3);
    await jobDrawerBasePage.enterPainter(jobDetail['Assignee']);
    await jobDrawerBasePage.enterColorCode(jobDetail['ColorCode']);
    let deliveryDate = jobDetail['DeliveryDate'];
    if (!deliveryDate) {
      // Get today's date as MM/DD/YYYY
      const today = new Date();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const yyyy = today.getFullYear();
      deliveryDate = `${mm}/${dd}/${yyyy}`;
    }

    if (deliveryDate) {
      const formattedDate = this.toInputDateFormat(deliveryDate);
      await actionHelper.enterText(this.Elements.deliveryDateTextbox, formattedDate);
    }

    await jobDrawerBasePage.enterPaintHrs(jobDetail['PaintHrs']);
    await jobDrawerBasePage.enterVIN(jobDetail['VIN']);
    await jobDrawerBasePage.enterMake(jobDetail['Make']);
    await jobDrawerBasePage.enterModel(jobDetail['Model']);
    await jobDrawerBasePage.enterYear(jobDetail['Year']);
  }

  async isUpdateButtonEnabledOrDisabled(enabled_or_disabled:string){
    enabled_or_disabled = enabled_or_disabled.trim().toLowerCase();
    if(enabled_or_disabled === 'enabled'){
        return await assertHelper.isEnabled(this.Elements.updateButton);
    } else if(enabled_or_disabled === 'disabled'){
        return await this.page.locator(this.Elements.updateButton).isDisabled();
    } else {
        throw new Error(`Invalid argument: "${enabled_or_disabled}". Expected "Enabled" or "Disabled".`)
    } 
  }

  async clickOnUpdateButton(){
    await actionHelper.waitForSelector(this.Elements.updateButton);
    await actionHelper.clickByLocator(this.Elements.updateButton);
  }

  async validateEditJobAutoPopulatedValues(expected_value: { [key: string]: string }){
    const colorCode = await actionHelper.getInputValueByLocator(this.basePage.Elements.colorCodeTextbox);
    expect(colorCode).toBe(expected_value['ColorCode']);

    const make = await actionHelper.getInputValueByLocator(this.basePage.Elements.makeTextbox);
    expect(make).toBe(expected_value['Make']);

    const model = await actionHelper.getInputValueByLocator(this.basePage.Elements.modelTextbox);
    expect(model).toBe(expected_value['Model']);

    const year = await actionHelper.getInputValueByLocator(this.basePage.Elements.yearTextbox);
    expect(year).toBe(expected_value['Year']);

    const assignee = await actionHelper.getTextByLocator(this.basePage.Elements.assignPainterDropdown);
    expect(assignee?.trim()).toBe(expected_value['Assignee']);
  }

  async assertUpdateAndCancelButton(){
    await assertHelper.toHaveText(this.Elements.updateButton, 'UPDATE');
    await assertHelper.toHaveText(this.Elements.cancelButton, 'CANCEL');
  }

  async clickOnCancelButton(){
    await actionHelper.waitForSelector(this.Elements.cancelButton);
    await actionHelper.clickByLocator(this.Elements.cancelButton);
  }

  async clickOnReplaceROButton(){
    await actionHelper.waitForSelector(this.Elements.replaceROButton);
    await actionHelper.clickByLocator(this.Elements.replaceROButton);
  }

  async isReplaceRONotificationMessageDisplayed(replace_ro_notification_message: string) {
    const normalizedExpected = replace_ro_notification_message.replace(/\s+/g, ' ').trim();
    const locator = await actionHelper.getByLocator(`//p[contains(normalize-space(), "${normalizedExpected}")]`);
    if (!(await locator.isVisible())) return false;
    let actual = await locator.innerText();
    actual = actual.replace(/\s+/g, ' ').trim();
    const expected = normalizedExpected;
    return actual.includes(expected);
  }

  async isReplaceROWarningMessageDisplayed(replace_ro_warning_message: string){
   return await assertHelper.isVisibleByText(replace_ro_warning_message);
  }

  async clickOnOrderDetailsCloseButton(){
    await actionHelper.clickByLocator(this.Elements.orderDetailsCloseButton);
  }
}
