import { Page, expect } from "@playwright/test";
import JobDrawerBasePage from "./jobDrawerBasePage";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";


export default class EditJobDrawerPage {


  constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper, private basePage: JobDrawerBasePage) {

  }

  private Elements = {
    //button
    updateButton: this.page.locator('[class*="MuiDrawer-root"] [type="submit"]'),
    cancelButton: this.page.locator('text="CANCEL"'),
    replaceROButton: this.page.locator('//button[contains(text(),"REPLACE")]'),
    orderDetailsCloseButton: this.page.locator('//h6[contains(text(),"Repair Order:")]/../following-sibling::div'),
    //text
    deliveryDateTextbox: this.page.locator('//label[text()="Delivery Date"]/following-sibling::div/input'),
    replaceROWarningTextMessage: this.page.locator('p[class*="Mui-required"] span'),
  }

  toInputDateFormat(dateStr: string): string {
    const [month, day, year] = dateStr.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  async clickOnOrderDetailsCloseButton() {
    await this.actionHelper.click(this.Elements.orderDetailsCloseButton);
  }

  async updateJobDetails(jobDetail: { [key: string]: string }) {
    await this.actionHelper.customWait(3);
    await this.basePage.enterPainter(jobDetail['Assignee']);
    await this.basePage.enterColorCode(jobDetail['ColorCode']);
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
      await this.actionHelper.type(this.Elements.deliveryDateTextbox, formattedDate);
    }

    await this.basePage.enterPaintHrs(jobDetail['PaintHrs']);
    await this.basePage.enterVIN(jobDetail['VIN']);
    await this.basePage.enterMake(jobDetail['Make']);
    await this.basePage.enterModel(jobDetail['Model']);
    await this.basePage.enterYear(jobDetail['Year']);
  }

  async isUpdateButtonEnabledOrDisabled(enabled_or_disabled: string) {
    enabled_or_disabled = enabled_or_disabled.trim().toLowerCase();
    if (enabled_or_disabled === 'enabled') {
      return await this.assertHelper.isEnabled(this.Elements.updateButton);
    } else if (enabled_or_disabled === 'disabled') {
      return await this.Elements.updateButton.isDisabled();
    } else {
      throw new Error(`Invalid argument: "${enabled_or_disabled}". Expected "Enabled" or "Disabled".`)
    }
  }

  async clickOnUpdateButton() {
    await this.actionHelper.waitForSelector(this.Elements.updateButton);
    await this.actionHelper.click(this.Elements.updateButton);
  }

  async validateEditJobAutoPopulatedValues(expected_value: { [key: string]: string }) {
    const colorCode = await this.actionHelper.getInputValue(this.basePage.Elements.colorCodeTextbox);
    expect(colorCode).toBe(expected_value['ColorCode']);

    const make = await this.actionHelper.getInputValue(this.basePage.Elements.makeTextbox);
    expect(make).toBe(expected_value['Make']);

    const model = await this.actionHelper.getInputValue(this.basePage.Elements.modelTextbox);
    expect(model).toBe(expected_value['Model']);

    const year = await this.actionHelper.getInputValue(this.basePage.Elements.yearTextbox);
    expect(year).toBe(expected_value['Year']);

    const assignee = await this.actionHelper.getText(this.basePage.Elements.assignPainterDropdown);
    expect(assignee?.trim()).toBe(expected_value['Assignee']);
  }

  async assertUpdateAndCancelButton() {
    await this.assertHelper.toHaveText(this.Elements.updateButton, 'UPDATE');
    await this.assertHelper.toHaveText(this.Elements.cancelButton, 'CANCEL');
  }

  async clickOnCancelButton() {
    await this.actionHelper.waitForSelector(this.Elements.cancelButton);
    await this.actionHelper.click(this.Elements.cancelButton);
  }

  async clickOnReplaceROButton() {
    await this.actionHelper.waitForSelector(this.Elements.replaceROButton);
    await this.actionHelper.click(this.Elements.replaceROButton);
  }

  async isReplaceRONotificationMessageDisplayed(replace_ro_notification_message: string) {
    const normalizedExpected = replace_ro_notification_message.replace(/\s+/g, ' ').trim();
    const locator = await this.page.locator(`//p[contains(normalize-space(), "${normalizedExpected}")]`);
    if (!(await locator.isVisible())) return false;
    let actual = await locator.innerText();
    actual = actual.replace(/\s+/g, ' ').trim();
    const expected = normalizedExpected;
    return actual.includes(expected);
  }

  async isReplaceROWarningMessageDisplayed(replace_ro_warning_message: string) {
    return await this.assertHelper.isVisible(this.page.getByText(replace_ro_warning_message));
  }
}
