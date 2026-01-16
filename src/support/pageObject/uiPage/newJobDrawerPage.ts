import { Page, expect } from "@playwright/test";
import { actionHelper, jobDrawerBasePage } from "../../commands/getPages";
import { assertHelper } from "../../commands/getPages";
import JobDrawerBasePage from "./jobDrawerBasePage";

export default class NewJobDrawerPages {
  page: Page;
  basePage: JobDrawerBasePage;

  constructor(page: Page) {
    this.page = page;
    this.basePage = new JobDrawerBasePage(page);
  }

  private Elements = {
    //button
    addNewJobCloseButton: '//h4[text()="Add a New Job"]/following-sibling::button',
    addNewJobSubmitButton: '[aria-label*="Work Order Form"] [type="submit"]',
    closeJobDrawerButton: '[aria-label="Close add job drawer"], [aria-label="Close edit job drawer"]',
    //text
    addNewJobText: 'text="Add a New Job"',
    roNumberTextbox: '//label[text()="RO Number"]/following-sibling::div/input',
    roNumberWarningMessage: '//label[text()="RO Number"]/following-sibling::p',
    yearWarningMessage: '//label[text()="Year"]/following-sibling::p',
    makeTextbox: '//input[@name="make"]',
    modelTextbox: '//input[@name="model"]',
  }

  async verifyAddNewJobHeaderText(expected_text: string){
    await assertHelper.verifyText(this.Elements.addNewJobText, expected_text);
  }

  async fillJobDetails(jobDetail: { [key: string]: string }) {
    await actionHelper.waitForSelector(this.Elements.roNumberTextbox);
    await actionHelper.enterText(this.Elements.roNumberTextbox, jobDetail['RONumber']);
    await jobDrawerBasePage.enterPainter(jobDetail['Assignee']);
    await jobDrawerBasePage.enterColorCode(jobDetail['ColorCode']);
    await jobDrawerBasePage.enterMake(jobDetail['Make']);
    await jobDrawerBasePage.enterModel(jobDetail['Model']);
    await jobDrawerBasePage.enterYear(jobDetail['Year']);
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
    await actionHelper.waitForSelector(this.Elements.roNumberTextbox);
    await actionHelper.enterText(this.Elements.roNumberTextbox, '');
    await actionHelper.enterText(this.Elements.roNumberTextbox, roNumber);
    await actionHelper.customWait(1); 
  }

  async isDateInRange(dateStr) {
    // Input expected in 'MM/DD/YYYY' format
    const userDate = new Date(dateStr);
    const today = new Date();
    const oneYearAgo = new Date(today);
    const oneYearAhead = new Date(today);
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    oneYearAhead.setFullYear(today.getFullYear() + 1);

    userDate.setHours(0,0,0,0);
    oneYearAgo.setHours(0,0,0,0);
    oneYearAhead.setHours(0,0,0,0);

    return userDate >= oneYearAgo && userDate <= oneYearAhead;
  }

  async isDeliveryDateTextboxVisible() {
    await actionHelper.waitForSelector(this.basePage.Elements.deliveryDateTextbox);
    return await assertHelper.isVisible(this.basePage.Elements.deliveryDateTextbox);
  }

  async isPaintHoursTextboxVisible() {
    return await assertHelper.isVisible(this.basePage.Elements.paintHoursTextbox);
  }

  async isVINTextboxVisible() {
    return await assertHelper.isVisible(this.basePage.Elements.vinNumberTextbox);
  }

  async verifyROAsMandatoryField(){
    const roInput = await actionHelper.getByLocator(this.Elements.roNumberTextbox);
    const isRequired = await roInput.getAttribute('required');
    expect(isRequired).not.toBeNull();
  }

  async isPaintHoursWarningMessagePresent(paintHours_warning: string){
    return await assertHelper.isVisibleByText(paintHours_warning);
  }

  async isDeliveryDateWarningMessagePresent(deliverydate_warning: string){
    return await assertHelper.isVisibleByText(deliverydate_warning);
  }

  async isVinWarningMessagePresent(vin_warning: string){
    return await assertHelper.isVisibleByText(vin_warning);
  }

  async isYearWarningMessagePresent(year_warning: string){
    return await assertHelper.isVisibleByText(year_warning);
  }

  async verifyMakeDropdownList(characters, expectedOptions) {
    await actionHelper.clickByRole('combobox', 'make');
    await actionHelper.enterTextByLocator(this.Elements.makeTextbox, characters);
    const optionLocator = this.page.locator('li[role="option"]');
    await optionLocator.first().waitFor({ state: 'visible', timeout: 5000 });
    const actualOptions = (await optionLocator.allTextContents()).map(opt => opt.trim());
    expect(actualOptions).toEqual(expect.arrayContaining(expectedOptions));
  }

  async enterMakeText(make) {
    await actionHelper.clickByRole('combobox', 'make');
    await actionHelper.clearTextIfPresent(this.Elements.makeTextbox);
    await actionHelper.enterTextByLocator(this.Elements.makeTextbox, make);
  }

  async selectMakeByTypingAndChooseFromDropdown(make) {
    await actionHelper.clickByRole('combobox', 'make');
    await actionHelper.clearTextIfPresent(this.Elements.makeTextbox);
    await actionHelper.enterTextByLocator(this.Elements.makeTextbox, make);
    await this.page.keyboard.press('ArrowDown');
    await this.page.keyboard.press('Enter');
    await actionHelper.customWait(.5);
  }

  async selectTopModelFromDropdown() {
    await actionHelper.clickByRole('combobox', 'model');
    await this.page.keyboard.press('ArrowDown');
    await this.page.keyboard.press('Enter');
    await actionHelper.customWait(.5);
  }

  async expectModelFieldToBeReset() {
    const modelInput = this.page.locator(this.Elements.modelTextbox);
    const value = await modelInput.inputValue();
    expect(value).toBe(''); 
  }

  async assertMakeOrModelValue(makeOrModel, expectedValue){
    if(makeOrModel.toLowerCase() === "make"){
      const makeValue = await actionHelper.getInputValueByRole('combobox', 'make');
      expect(makeValue).toBe(expectedValue);
    }else{
      const modelValue = await actionHelper.getInputValueByRole('combobox', 'model');
      expect(modelValue).toBe(expectedValue);
    }
  }

  async getModelValueAndSave() {
    const selectedModelValue = await actionHelper.getInputValueByLocator(this.Elements.modelTextbox);
    return selectedModelValue; 
  }

  async assertModelOptionDoesNotContain(value: string) {
    await actionHelper.clickByRole('combobox', 'model');
    const modelOptions = await this.page.locator('li[role="option"]').allTextContents();
    expect(modelOptions.map(opt => opt.trim())).not.toContain(value.trim());
  }

  async clickOnCloseDrawerButton(){
    await actionHelper.clickByLocator(this.Elements.closeJobDrawerButton);
  }
}
