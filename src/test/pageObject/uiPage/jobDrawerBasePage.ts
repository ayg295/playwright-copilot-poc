import { Page } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";

export default class JobDrawerBasePage {
  

  constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper) {
  }

  public Elements = {
    make: this.page.getByRole('combobox', { name: 'make' }),
    model: this.page.getByRole('combobox', { name: 'model' }),

    //text
    colorCodeTextbox: this.page.locator('//label[text()="Color Code"]/following-sibling::div/input'),
    deliveryDateTextbox: this.page.locator('//label[text()="Delivery Date"]/following-sibling::div/input'),
    paintHoursTextbox: this.page.locator('//label[text()="Paint Hours"]/following-sibling::div/input'),
    vinNumberTextbox: this.page.locator('//label[text()="VIN Number (last 10)"]/following-sibling::div/input'),
    makeTextbox: this.page.locator('//label[text()="Make"]/following-sibling::div/input'),
    modelTextbox: this.page.locator('//label[text()="Model"]/following-sibling::div/input'),
    yearTextbox: this.page.locator('//label[text()="Year"]/following-sibling::div/input'),
    assignPainterDropdown: this.page.locator('//label[contains(text(),"Assgn. Painter")]/following-sibling::div//div[@role="combobox"]'),
    painterDropdownMenu: this.page.locator('div.MuiPopover-paper ul[role="listbox"]'),
    painterDropdownOptions: this.page.locator('div.MuiPopover-paper ul[role="listbox"] > li[role="option"]'),
    painterDropdownOption: (value: string) => this.page.locator(`li[role="option"][data-value="${value}"]`),
    roNumberWarningMessage: this.page.locator('//label[text()="RO Number"]/following-sibling::p'),
    yearWarningMessage: this.page.locator('//label[text()="Year"]/following-sibling::p'),
  }

  toInputDateFormat(dateStr: string): string {
    const [month, day, year] = dateStr.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  async enterDeliveryDate(date: string) {
    let formattedDate = date;

    // If date is blank or null, use today's date in YYYY-MM-DD
    if (!date || date.trim() === '') {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      formattedDate = `${year}-${month}-${day}`;
    } else {
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
        const [month, day, year] = date.split('/');
        formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }
    }
    await this.actionHelper.waitForSelector(this.Elements.deliveryDateTextbox);
    await this.actionHelper.type(this.Elements.deliveryDateTextbox, formattedDate);
    await this.Elements.deliveryDateTextbox.blur();
  }

  async enterColorCode(colorCode: string) {
    await this.actionHelper.type(this.Elements.colorCodeTextbox, colorCode);
  }

  async enterMake(make: string) {
    await this.actionHelper.click(this.Elements.make);
    await this.actionHelper.clearTextIfPresent(this.Elements.makeTextbox);
    await this.actionHelper.type(this.Elements.makeTextbox, make);
    await this.actionHelper.selectDropdownOption(1 , 'ArrowDown');
  }

  async enterModel() {
    await this.actionHelper.click(this.Elements.model);
    await this.actionHelper.selectDropdownOption(1 , 'ArrowDown');
  }

  async enterYear(year: string) {
    await this.actionHelper.waitForSelector(this.Elements.yearTextbox);
    await this.actionHelper.type(this.Elements.yearTextbox, year);
  }

  async enterPaintHrs(paintHrs: string) {
    // Clear the field and enter paint hours to test multiple combinations.
    await this.actionHelper.waitForSelector(this.Elements.paintHoursTextbox);
    await this.actionHelper.type(this.Elements.paintHoursTextbox, '');
    await this.actionHelper.type(this.Elements.paintHoursTextbox, paintHrs);
  }

  async enterVIN(vin: string) {
    await this.actionHelper.waitForSelector(this.Elements.vinNumberTextbox);
    await this.actionHelper.type(this.Elements.vinNumberTextbox, vin);
  }

  async enterPainter(assignee: string) {
    await this.actionHelper.waitForSelector(this.Elements.assignPainterDropdown);
    await this.actionHelper.click(this.Elements.assignPainterDropdown);
    await this.actionHelper.waitForSelector(this.Elements.painterDropdownMenu, 30000);
    await this.actionHelper.click(this.Elements.painterDropdownOption(assignee));
  }
}
