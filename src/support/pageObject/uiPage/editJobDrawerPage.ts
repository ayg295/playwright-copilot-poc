import { Page, expect} from "@playwright/test";
import { actionHelper } from "../../commands/getPages";
import { assertHelper } from "../../commands/getPages";

export default class EditJobDrawerPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private Elements = {
    //button
    updateButton: '[class*="MuiDrawer-root"] [type="submit"]',
    startButton: 'button:has-text("START")',
    //text
    colorCodeTextbox: '//label[text()="Color Code"]/following-sibling::div/input',
    deliveryDateTextbox: '//label[text()="Delivery Date"]/following-sibling::div/input',
    paintHoursTextbox: '//label[text()="Paint Hours"]/following-sibling::div/input',
    vinNumberTextbox: '//label[text()="VIN Number (last 8)"]/following-sibling::div/input',
    makeTextbox: '//label[text()="Make"]/following-sibling::div/input',
    modelTextbox: '//label[text()="Model"]/following-sibling::div/input',
    yearTextbox: '//label[text()="Year"]/following-sibling::div/input',
    assignPainterDropdown: '//label[contains(text(),"Assgn. Painter")]/following-sibling::div//div[@role="combobox"]',
    painterDropdownMenu: 'div.MuiPopover-paper ul[role="listbox"]',
    painterDropdownOptions: 'div.MuiPopover-paper ul[role="listbox"] > li[role="option"]',
    painterDropdownOption: (value: string) => `li[role="option"][data-value="${value}"]`,
  }

  toInputDateFormat(dateStr: string): string {
    const [month, day, year] = dateStr.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  async updateJobDetails(jobDetail: { [key: string]: string }) {
    await actionHelper.customWait(3);
    await actionHelper.clickByLocator(this.Elements.assignPainterDropdown);
    await actionHelper.waitForSelector(this.Elements.painterDropdownMenu, 30000);
    await actionHelper.clickByLocator(this.Elements.painterDropdownOption(jobDetail['Assignee']));
    await actionHelper.enterText(this.Elements.colorCodeTextbox, jobDetail['ColorCode']);
    if (jobDetail['DeliveryDate']) {
    const formattedDate = this.toInputDateFormat(jobDetail['DeliveryDate']);
    await actionHelper.enterText(this.Elements.deliveryDateTextbox, formattedDate);
    }
    await actionHelper.enterText(this.Elements.paintHoursTextbox, jobDetail['PaintHrs']);
    await actionHelper.enterText(this.Elements.vinNumberTextbox, jobDetail['VIN']);
    await actionHelper.enterText(this.Elements.makeTextbox, jobDetail['Make']);
    await actionHelper.enterText(this.Elements.modelTextbox, jobDetail['Model']);
    await actionHelper.enterText(this.Elements.yearTextbox, jobDetail['Year']); 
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

  async isStartButtonVisible(): Promise<boolean>{
    return await assertHelper.isVisible(this.Elements.startButton);
  }

  async clickOnUpdateButton(){
    await actionHelper.waitForSelector(this.Elements.updateButton);
    await actionHelper.clickByLocator(this.Elements.updateButton);
  }

  async validateEditJobAutoPopulatedValues(expected_value: { [key: string]: string }){
    const colorCode = await actionHelper.getInputValueByLocator(this.Elements.colorCodeTextbox);
    expect(colorCode).toBe(expected_value['ColorCode']);

    const make = await actionHelper.getInputValueByLocator(this.Elements.makeTextbox);
    expect(make).toBe(expected_value['Make']);

    const model = await actionHelper.getInputValueByLocator(this.Elements.modelTextbox);
    expect(model).toBe(expected_value['Model']);

    const year = await actionHelper.getInputValueByLocator(this.Elements.yearTextbox);
    expect(year).toBe(expected_value['Year']);

    const assignee = await actionHelper.getTextByLocator(this.Elements.assignPainterDropdown);
    expect(assignee?.trim()).toBe(expected_value['Assignee']);
  }

  async getDeliveryDateInputValue(): Promise<string> {
    return await actionHelper.getInputValueByLocator(this.Elements.deliveryDateTextbox);
  }

  async assertDeliveryDateIsCurrentPlusSevenDays() {
    const actual = await this.getDeliveryDateInputValue();
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const expectedDate = new Date(now);
    expectedDate.setDate(now.getDate() + 7);
    const pad = (n: number) => n.toString().padStart(2, "0");
    const expected = `${expectedDate.getFullYear()}-${pad(expectedDate.getMonth() + 1)}-${pad(expectedDate.getDate())}`;
    expect(actual).toBe(expected);
  }
 
  async assertDeliveryDateEquals(baseline: string) {
    const actual = await this.getDeliveryDateInputValue();
    expect(actual).toBe(baseline);
  }
}
