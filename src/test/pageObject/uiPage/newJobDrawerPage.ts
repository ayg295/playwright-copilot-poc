import { Page, expect } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";
import JobDrawerBasePage from "./jobDrawerBasePage";

export default class NewJobDrawerPage {


  constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper, private basePage: JobDrawerBasePage) {
  }

  private Elements = {

    make: this.page.getByRole('combobox', { name: 'make' }),
    model: this.page.getByRole('combobox', { name: 'model' }),
    //button
    addNewJobCloseButton: this.page.locator('//h4[text()="Add a New Job"]/following-sibling::button'),
    addNewJobSubmitButton: this.page.locator('[aria-label*="Work Order Form"] [type="submit"]'),
    closeJobDrawerButton: this.page.locator('[aria-label="Close add job drawer"], [aria-label="Close edit job drawer"]'),
    //text
    addNewJobText: this.page.locator('text="Add a New Job"'),
    roNumberTextbox: this.page.locator('//label[text()="RO Number"]/following-sibling::div/input'),
    roNumberWarningMessage: this.page.locator('//label[text()="RO Number"]/following-sibling::p'),
    yearWarningMessage: this.page.locator('//label[text()="Year"]/following-sibling::p'),
    makeTextbox: this.page.locator('//input[@name="make"]'),
    modelTextbox: this.page.locator('//input[@name="model"]'),
  }
  
  async verifyMakeDropdownList(characters: string, expectedOptions: string[]) {
    await this.actionHelper.click(this.Elements.make);
    await this.actionHelper.clearTextIfPresent(this.Elements.makeTextbox);
    await this.actionHelper.type(this.Elements.makeTextbox, characters);
    const optionLocator = this.page.locator('li[role="option"]');
    await optionLocator.first().waitFor({ state: 'visible', timeout: 5000 });
    const actualOptions = (await optionLocator.allTextContents()).map(opt => opt.trim());
    expect.soft(actualOptions).toEqual(expect.arrayContaining(expectedOptions));
  }

  async enterMakeText(make: string) {
    await this.actionHelper.click(this.Elements.make);
    await this.actionHelper.clearTextIfPresent(this.Elements.makeTextbox);
    await this.actionHelper.type(this.Elements.makeTextbox, make);
  }

  async selectMakeByTypingAndChooseFromDropdown(make: string) {
    await this.actionHelper.click(this.Elements.make);
    await this.actionHelper.clearTextIfPresent(this.Elements.makeTextbox);
    await this.actionHelper.type(this.Elements.makeTextbox, make);
    await this.page.keyboard.press('ArrowDown');
    await this.page.keyboard.press('Enter');
    await this.actionHelper.customWait(.5);
  }

  async selectTopModelFromDropdown() {
    await this.actionHelper.click(this.Elements.model);
    await this.page.keyboard.press('ArrowDown');
    await this.page.keyboard.press('Enter');
    await this.actionHelper.customWait(.5);
  }

  async expectModelFieldToBeReset() {
    const modelInput = this.Elements.modelTextbox;
    const value = await modelInput.inputValue();
    expect.soft(value).toBe('');
  }

  async assertMakeOrModelValue(makeOrModel: string, expectedValue: string) {
    if (makeOrModel.toLowerCase() === "make") {
      const makeValue = await this.actionHelper.getInputValue(this.Elements.make);
      expect.soft(makeValue).toBe(expectedValue);
    } else {
      const modelValue = await this.actionHelper.getInputValue(this.Elements.model);
      expect.soft(modelValue).toBe(expectedValue);
    }
  }

  async getModelValueAndSave() {
    const selectedModelValue = await this.actionHelper.getInputValue(this.Elements.modelTextbox);
    return selectedModelValue;
  }

  async assertModelOptionDoesNotContain(value: string) {
    await this.actionHelper.click(this.Elements.model);
    const modelOptions = await this.page.locator('li[role="option"]').allTextContents();
    expect.soft(modelOptions.map(opt => opt.trim())).not.toContain(value.trim());
  }

  async clickOnCloseDrawerButton() {
    await this.actionHelper.click(this.Elements.closeJobDrawerButton);
  }

  async verifyAddNewJobHeaderText(expectedText: string) {
    await this.assertHelper.toHaveText(this.Elements.addNewJobText, expectedText);
  }

  async fillJobDetails(jobDetail: { [key: string]: string }) {
    await this.actionHelper.waitForSelector(this.Elements.roNumberTextbox);
    await this.actionHelper.type(this.Elements.roNumberTextbox, jobDetail['RONumber']);
    await this.basePage.enterPainter(jobDetail['Assignee']);
    await this.basePage.enterColorCode(jobDetail['ColorCode']);
    await this.basePage.enterMake(jobDetail['Make']);
    await this.basePage.enterModel();
    await this.basePage.enterYear(jobDetail['Year']);
  }

  async assertRONumberWarningMessage(expectedText: string) {
    await this.assertHelper.toHaveText(this.Elements.roNumberWarningMessage, expectedText);
  }

  async assertYearWarningMessage(expectedText: string) {
    await this.assertHelper.toHaveText(this.Elements.yearWarningMessage, expectedText);
  }

  async isAddNewJobSubmitButtonEnabledOrDisabled(enabledOrDisabled: string) {
    const state = enabledOrDisabled.trim().toLowerCase();
    if (state === 'enabled') {
      return await this.assertHelper.isEnabled(this.Elements.addNewJobSubmitButton);
    } else if (state === 'disabled') {
      return await this.Elements.addNewJobSubmitButton.isDisabled();
    } else {
      throw new Error(`Invalid argument: "${enabledOrDisabled}". Expected "Enabled" or "Disabled".`)
    }
  }

  async clickOnAddNewJobSubmitButton() {
    await this.actionHelper.waitForSelector(this.Elements.addNewJobSubmitButton);
    await this.actionHelper.click(this.Elements.addNewJobSubmitButton);
    await this.actionHelper.customWait(3);
    await this.actionHelper.waitforLoadPage();
  }

  async clickOnAddNewJobCloseButton() {
    await this.actionHelper.waitForSelector(this.Elements.addNewJobCloseButton);
    await this.actionHelper.click(this.Elements.addNewJobCloseButton);
  }

  async isRoAlreadyExistsErrorMessagePresent(roAlreadyExists: string) {
    return await this.assertHelper.isVisible(this.page.getByText(roAlreadyExists));
  }

  async enterRONumber(roNumber: string) {
    // Clear the field and enter RO number to test multiple RO combinations.
    await this.actionHelper.waitForSelector(this.Elements.roNumberTextbox);
    await this.actionHelper.type(this.Elements.roNumberTextbox, '');
    await this.actionHelper.type(this.Elements.roNumberTextbox, roNumber);
    await this.actionHelper.customWait(1);
  }

  async isDateInRange(dateStr: string) {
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

  async isDeliveryDateTextboxVisible() {
    await this.actionHelper.waitForSelector(this.basePage.Elements.deliveryDateTextbox);
    return await this.assertHelper.isVisible(this.basePage.Elements.deliveryDateTextbox);
  }

  async isPaintHoursTextboxVisible() {
    return await this.assertHelper.isVisible(this.basePage.Elements.paintHoursTextbox);
  }

  async isVINTextboxVisible() {
    return await this.assertHelper.isVisible(this.basePage.Elements.vinNumberTextbox);
  }

  async verifyROAsMandatoryField() {
    const roInput = this.Elements.roNumberTextbox;
    const isRequired = await roInput.getAttribute('required');
    expect.soft(isRequired).not.toBeNull();
  }

  async isPaintHoursWarningMessagePresent(paintHoursWarning: string) {
    return await this.assertHelper.isVisible(this.page.getByText(paintHoursWarning));
  }

  async isDeliveryDateWarningMessagePresent(deliveryDateWarning: string) {
    return await this.assertHelper.isVisible(this.page.getByText(deliveryDateWarning));
  }

  async isVinWarningMessagePresent(vinWarning: string) {
    return await this.assertHelper.isVisible(this.page.getByText(vinWarning));
  }

  async isYearWarningMessagePresent(yearWarning: string) {
    return await this.assertHelper.isVisible(this.page.getByText(yearWarning));
  }

  async typeInModelField(value: string) {
    await this.actionHelper.click(this.Elements.model);
    await this.actionHelper.clearTextIfPresent(this.Elements.modelTextbox);
    await this.actionHelper.type(this.Elements.modelTextbox, value);
    const optionLocator = this.page.locator('li[role="option"]');
    await optionLocator.first().waitFor({ state: "visible", timeout: 5000 });
  }

  async typeSavedModelValueInCase(savedModelValue: string, caseType: string) {
    const normalized = caseType.trim().toLowerCase();
    let typedValue: string;

    switch (normalized) {
      case "lowercase":
      case "lower":
        typedValue = savedModelValue.toLowerCase();
        break;

      case "uppercase":
      case "upper":
        typedValue = savedModelValue.toUpperCase();
        break;

      case "pascalcase":
      case "pascal":
        typedValue = savedModelValue
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(" ");
        break;

      default:
        throw new Error(`Unsupported caseType: "${caseType}"`);
    }

    await this.typeInModelField(typedValue);
  }

  async assertModelDropdownContainsValue(expectedValue: string) {
    const optionLocator = this.page.locator('li[role="option"]');
    await optionLocator.first().waitFor({ state: "visible", timeout: 5000 });

    const options = (await optionLocator.allTextContents())
      .map(t => t.trim())
      .filter(Boolean);

    expect.soft(options).toContain(expectedValue.trim());
  }
}
