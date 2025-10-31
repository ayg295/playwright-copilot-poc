import { Page } from "@playwright/test";
import { actionHelper } from "../../commands/getPages";
import { assertHelper } from "../../commands/getPages";

export default class NewJobDrawerPages {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private Elements = {
    //button
    addNewJobCloseButton: '//h4[text()="Add a New Job"]/following-sibling::button',
    addNewJobSubmitButton: '[role="form"] [type="submit"]',
    //text
    addNewJobText: 'text="Add a New Job"',
    roNumberTextbox: '//label[text()="RO Number"]/following-sibling::div/input',
    colorCodeTextbox: '//label[text()="Color Code"]/following-sibling::div/input',
    makeTextbox: '//label[text()="Make"]/following-sibling::div/input',
    modelTextbox: '//label[text()="Model"]/following-sibling::div/input',
    yearTextbox: '//label[text()="Year"]/following-sibling::div/input',
    roNumberWarningMessage: '//label[text()="RO Number"]/following-sibling::p',
    yearWarningMessage: '//label[text()="Year"]/following-sibling::p',
    assignPainterDropdown: '//label[contains(text(),"Assgn. Painter")]/following-sibling::div//div[@role="combobox"]',
    painterDropdownMenu: 'div.MuiPopover-paper ul[role="listbox"]',
    painterDropdownOptions: 'div.MuiPopover-paper ul[role="listbox"] > li[role="option"]',
    painterDropdownOption: (value: string) => `li[role="option"][data-value="${value}"]`,
  }

  async verifyAddNewJobHeaderText(expected_text: string){
    await assertHelper.verifyText(this.Elements.addNewJobText, expected_text);
  }

  async fillJobDetails(jobDetail: { [key: string]: string }) {
    await actionHelper.enterText(this.Elements.roNumberTextbox, jobDetail['RONumber']);
    await actionHelper.customWait(3);
    await actionHelper.clickByLocator(this.Elements.assignPainterDropdown);
    await actionHelper.waitForSelector(this.Elements.painterDropdownMenu, 30000);
    await actionHelper.clickByLocator(this.Elements.painterDropdownOption(jobDetail['Assignee']));
    await actionHelper.enterText(this.Elements.colorCodeTextbox, jobDetail['ColorCode']);
    await actionHelper.enterText(this.Elements.makeTextbox, jobDetail['Make']);
    await actionHelper.enterText(this.Elements.modelTextbox, jobDetail['Model']);
    await actionHelper.enterText(this.Elements.yearTextbox, jobDetail['Year']);
  }

  async assertRONumberWarningMessage(expected_text: string){
    await assertHelper.verifyText(this.Elements.roNumberWarningMessage, expected_text);
  }

  async assertYearWarningMessage(expected_text: string){
    await assertHelper.verifyText(this.Elements.yearWarningMessage, expected_text);
  }

  async isAddNewJobSubmitButtonEnabledOrDisabled(enabled_or_disabled:string){
    enabled_or_disabled = enabled_or_disabled.trim().toLowerCase();
    if(enabled_or_disabled === 'enabled'){
        return await assertHelper.isEnabled(this.Elements.addNewJobSubmitButton);
    } else if(enabled_or_disabled === 'disabled'){
        return await this.page.locator(this.Elements.addNewJobSubmitButton).isDisabled();
    } else {
        throw new Error(`Invalid argument: "${enabled_or_disabled}". Expected "Enabled" or "Disabled".`)
    } 
  }

  async clickOnAddNewJobSubmitButton(){
    await actionHelper.waitForSelector(this.Elements.addNewJobSubmitButton);
    await actionHelper.clickByLocator(this.Elements.addNewJobSubmitButton);
    await actionHelper.customWait(3);
    await actionHelper.waitforLoadPage();
  }

  async clickOnAddNewJobCloseButton(){
    await actionHelper.waitForSelector(this.Elements.addNewJobCloseButton);
    await actionHelper.clickByLocator(this.Elements.addNewJobCloseButton);
  }

  async isRoAlreadyExistsErrorMessagePresent(ro_already_exists: string){
    return await assertHelper.isVisibleByText(ro_already_exists);
  }

  async enterRONumber(roNumber: string) {
    // Clear the field and enter RO number to test multiple RO combinations.
    await actionHelper.enterText(this.Elements.roNumberTextbox, '');
    await actionHelper.enterText(this.Elements.roNumberTextbox, roNumber);
    await actionHelper.customWait(1); 
  }
}
