import { Page } from "@playwright/test";
import chalk from 'chalk';

export default class FlyoutPage {

  // Inputs & Dropdowns
  readonly make = this.page.getByRole('combobox', { name: new RegExp('make', 'i') });
  readonly model = this.page.getByRole('combobox', { name: new RegExp('model', 'i') });
  readonly assignPainterDropdown = this.page.locator('//label[contains(text(),"Assgn. Painter")]/following-sibling::div//div[@role="combobox"]');
  readonly painterDropdownMenu = this.page.locator('div.MuiPopover-paper ul[role="listbox"]');
  readonly addNewJobRoNumber = this.page.getByRole('textbox', { name: new RegExp('RO Number', 'i') });
  readonly roNumber = this.page.getByRole('combobox', { name: new RegExp('RO Number', 'i') });
  readonly colorCode = this.page.getByRole('textbox', { name: new RegExp('Color Code', 'i') });
  readonly deliveryDate = this.page.getByRole('textbox', { name: new RegExp('Delivery Date', 'i') });
  readonly paintHours = this.page.getByRole('textbox', { name: new RegExp('Paint Hours', 'i') });
  readonly vinNumber = this.page.getByRole('textbox', { name: new RegExp('vin', 'i') });
  readonly year = this.page.getByRole('textbox', { name: new RegExp('Year', 'i') });

  // Buttons
  readonly addNewJobCloseButton = this.page.locator('//h4[text()="Add a New Job"]/following-sibling::button');
  readonly addNewJobSubmitButton = this.page.locator('[aria-label*="Work Order Form"] [type="submit"]');
  readonly closeJobDrawerButton = this.page.locator('[aria-label="Close add job drawer"], [aria-label="Close edit job drawer"]');
  readonly orderDetailsCloseButton = this.page.locator('//h6[contains(text(),"Repair Order:")]/../following-sibling::div');
  readonly updateButton = this.page.getByRole('button', { name: /UPDATE/i });
  readonly cancelButton = this.page.getByRole('button', { name: /CANCEL/i });
  readonly replaceROButton = this.page.getByRole('button', { name: /REPLACE RO#/i });
  readonly confirmButton = this.page.locator('div[class*="MuiAlert-action"] button');
  readonly mergeButton = this.page.getByRole('button', { name: /MERGE/i });
  readonly reviewButton = this.page.locator('button:has-text("REVIEW")');
  readonly reOpenJobsButton = this.page.getByRole('button', { name: /Re-Open Job/i });

  // Text
  readonly addNewJobText = this.page.locator('text="Add a New Job"');
  readonly manualJobDeletedAfterMergeText = this.page.locator('div[class*="MuiAlert-message"]');
  readonly reviewMergeTableRowHeaders = this.page.locator('[class*="MuiDataGrid-cell"][data-field="label"]');

  // Checkbox
  readonly enteredROCheckbox = this.page.locator('[aria-label="Select Duplicate Column"]');

  // Dialog
  readonly flyoutDialog = this.page.getByRole('dialog');

  constructor(private readonly page: Page) { }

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
    await this.deliveryDate.waitFor();
    await this.deliveryDate.fill(formattedDate);
    await this.deliveryDate.blur();
  }

  async enterMake(makeValue: string) {
    await this.make.click();
    await this.make.clear();
    await this.make.fill(makeValue);
    await this.page.getByRole('option', { name: makeValue, exact: true }).click();
  }

  async enterModel(modelValue: string) {
    await this.model.click();
    await this.model.fill(modelValue);
    await this.page.getByRole('option', { name: modelValue, exact: true }).click();
  }

  async enterPainter(assignee: string) {
    await this.assignPainterDropdown.waitFor();
    await this.assignPainterDropdown.click();
    await this.page.getByRole('option', { name: assignee }).click();
  }

  async updateJobDetails(jobDetail: { [key: string]: string }) {
    await this.roNumber.waitFor();
    await this.enterPainter(jobDetail['Assignee']);
    await this.colorCode.fill(jobDetail['ColorCode']);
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
      await this.deliveryDate.clear();
      await this.deliveryDate.fill(formattedDate);
    }
    await this.paintHours.fill(jobDetail['PaintHrs']);
    await this.vinNumber.fill(jobDetail['VIN']);
    if (!jobDetail['Make']) {
      process.stdout.write(chalk.green("Leave make field blank"));
    } else {
      await this.enterMake(jobDetail['Make']);
    }
    if (!jobDetail['Model']) {
      process.stdout.write(chalk.green("Leave model field blank"));
    } else {
      await this.enterModel(jobDetail['Model']);
    }
    await this.year.fill(jobDetail['Year']);
  }

  async fillJobDetails(jobDetail: { [key: string]: string }) {
    await this.addNewJobRoNumber.waitFor();
    await this.addNewJobRoNumber.fill(jobDetail['RONumber']);
    await this.enterPainter(jobDetail['Assignee']);
    await this.colorCode.fill(jobDetail['ColorCode']);
    if (!jobDetail['Make']) {
      process.stdout.write(chalk.green("Leave make field blank"));
    } else {
      await this.enterMake(jobDetail['Make']);
    }
    if (!jobDetail['Model']) {
      process.stdout.write(chalk.green("Leave model field blank"));
    } else {
      await this.enterModel(jobDetail['Model']);
    }
    await this.year.fill(jobDetail['Year']);
  }

  async isDateInRange(dateStr: string): Promise<boolean> {
    // Input expected in 'MM/DD/YYYY' format
    const userDate = new Date(dateStr);
    const today = new Date();
    const oneYearAgo = new Date(today);
    const oneYearAhead = new Date(today);
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    oneYearAhead.setFullYear(today.getFullYear() + 1);

    userDate.setHours(0, 0, 0, 0);
    oneYearAgo.setHours(0, 0, 0, 0);
    oneYearAhead.setHours(0, 0, 0, 0);

    return userDate >= oneYearAgo && userDate <= oneYearAhead;
  }
}
