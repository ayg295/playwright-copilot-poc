import { Page } from "@playwright/test";
import { actionHelper } from "../../commands/getPages";

export default class JobDrawerBasePage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  public Elements = {
    //text
    colorCodeTextbox: '//label[text()="Color Code"]/following-sibling::div/input',
    deliveryDateTextbox: '//label[text()="Delivery Date"]/following-sibling::div/input',
    paintHoursTextbox: '//label[text()="Paint Hours"]/following-sibling::div/input',
    vinNumberTextbox: '//label[text()="VIN Number (last 10)"]/following-sibling::div/input',
    makeTextbox: '//label[text()="Make"]/following-sibling::div/input',
    modelTextbox: '//label[text()="Model"]/following-sibling::div/input',
    yearTextbox: '//label[text()="Year"]/following-sibling::div/input',
    assignPainterDropdown: '//label[contains(text(),"Assgn. Painter")]/following-sibling::div//div[@role="combobox"]',
    painterDropdownMenu: 'div.MuiPopover-paper ul[role="listbox"]',
    painterDropdownOptions: 'div.MuiPopover-paper ul[role="listbox"] > li[role="option"]',
    painterDropdownOption: (value: string) => `li[role="option"][data-value="${value}"]`,
    roNumberWarningMessage: '//label[text()="RO Number"]/following-sibling::p',
    yearWarningMessage: '//label[text()="Year"]/following-sibling::p',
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
    await actionHelper.waitForSelector(this.Elements.deliveryDateTextbox);
    await actionHelper.enterText(this.Elements.deliveryDateTextbox, formattedDate);
    await this.page.locator(this.Elements.deliveryDateTextbox).blur();
  }

  async enterColorCode(colorCode: string) {
    await actionHelper.enterText(this.Elements.colorCodeTextbox, colorCode);
  }

  async enterMake(make: string) {
    await actionHelper.enterText(this.Elements.makeTextbox, make);
  }

  async enterModel(model: string) {
    await actionHelper.enterText(this.Elements.modelTextbox, model);
  }

  async enterYear(year: string) {
    await actionHelper.waitForSelector(this.Elements.yearTextbox);
    await actionHelper.enterText(this.Elements.yearTextbox, year);
  }

  async enterPaintHrs(paintHrs: string) {
    // Clear the field and enter paint hours to test multiple combinations.
    await actionHelper.waitForSelector(this.Elements.paintHoursTextbox);
    await actionHelper.enterText(this.Elements.paintHoursTextbox, '');
    await actionHelper.enterText(this.Elements.paintHoursTextbox, paintHrs);
  }

  async enterVIN(vin: string) {
    await actionHelper.waitForSelector(this.Elements.vinNumberTextbox);
    await actionHelper.enterText(this.Elements.vinNumberTextbox, vin);
  }

  async enterPainter(assignee: string) {
    await actionHelper.waitForSelector(this.Elements.assignPainterDropdown);
    await actionHelper.clickByLocator(this.Elements.assignPainterDropdown);
    await actionHelper.waitForSelector(this.Elements.painterDropdownMenu, 30000);
    await actionHelper.clickByLocator(this.Elements.painterDropdownOption(assignee));
  }
}
