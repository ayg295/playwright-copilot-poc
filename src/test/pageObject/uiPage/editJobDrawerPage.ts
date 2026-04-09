import { Page, expect } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";
import JobDrawerBasePage from "./jobDrawerBasePage";
import { DataTable } from "playwright-bdd";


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
    roNumberTextbox: this.page.locator('//label[text()="RO Number"]/following-sibling::div/input'),
    roExistsReviewAndMergeText: this.page.locator('//label[text()="RO Number"]/following-sibling::p/span'),
    reviewAndMergeROsText: this.page.locator('h6:has-text("Review & Merge ROs")'),
    reviewAndMergeDetailedText: this.page.locator('//p[contains(text(),"Select a master RO")]'),
    enteredROCheckbox: this.page.locator('[aria-label="Select Duplicate Column"]'),
    manualJobDeletedAfterMergeText: this.page.locator('div[class*="MuiAlert-message"]'),
    confirmButton: this.page.locator('div[class*="MuiAlert-action"] button'),
    mergeCancelButton: this.page.locator('button:has-text("CANCEL")'),
    mergeButton: this.page.locator('button:has-text("MERGE")'),
    reviewMergeTableRowHeaders: this.page.locator('[class*="MuiDataGrid-cell"][data-field="label"]'),
    reviewButton: this.page.locator('button:has-text("REVIEW")'),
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
    await this.basePage.enterModel();
    await this.basePage.enterYear(jobDetail['Year']);
  }

  async isUpdateButtonEnabledOrDisabled(enabledOrDisabled: string) {
    const state = enabledOrDisabled.trim().toLowerCase();
    if (state === 'enabled') {
      return await this.assertHelper.isEnabled(this.Elements.updateButton);
    } else if (state === 'disabled') {
      return await this.Elements.updateButton.isDisabled();
    } else {
      throw new Error(`Invalid argument: "${enabledOrDisabled}". Expected "Enabled" or "Disabled".`)
    }
  }

  async clickOnUpdateButton() {
    await this.actionHelper.waitForSelector(this.Elements.updateButton);
    await this.actionHelper.click(this.Elements.updateButton);
  }

  async validateEditJobAutoPopulatedValues(expectedValue: { [key: string]: string }) {
    const colorCode = await this.actionHelper.getInputValue(this.basePage.Elements.colorCodeTextbox);
    expect.soft(colorCode).toBe(expectedValue['ColorCode']);

    const make = await this.actionHelper.getInputValue(this.basePage.Elements.makeTextbox);
    expect.soft(make).toBe(expectedValue['Make']);

    const model = await this.actionHelper.getInputValue(this.basePage.Elements.modelTextbox);
    expect.soft(model).toBe(expectedValue['Model']);

    const year = await this.actionHelper.getInputValue(this.basePage.Elements.yearTextbox);
    expect.soft(year).toBe(expectedValue['Year']);

    const assignee = await this.actionHelper.getText(this.basePage.Elements.assignPainterDropdown);
    expect.soft(assignee?.trim()).toBe(expectedValue['Assignee']);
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

  async isReplaceRONotificationMessageDisplayed(replaceRoNotificationMessage: string) {
    const normalizedExpected = replaceRoNotificationMessage.replace(/\s+/g, ' ').trim();
    const locator = await this.page.locator(`//p[contains(normalize-space(), "${normalizedExpected}")]`);
    if (!(await locator.isVisible())) return false;
    let actual = await locator.innerText();
    actual = actual.replace(/\s+/g, ' ').trim();
    const expected = normalizedExpected;
    return actual.includes(expected);
  }

  async isReplaceROWarningMessageDisplayed(replaceRoWarningMessage: string) {
    return await this.assertHelper.isVisible(this.page.getByText(replaceRoWarningMessage));
  }

  async selectRoFromDropdown(roNumber: string) {
    await this.actionHelper.click(this.Elements.roNumberTextbox);
    await this.actionHelper.clearTextIfPresent(this.Elements.roNumberTextbox);
    await this.actionHelper.type(this.Elements.roNumberTextbox, roNumber);
    const optionLocator = this.page.locator('li[role="option"]');
    await optionLocator.first().waitFor({ state: 'visible', timeout: 5000 });
    await this.page.keyboard.press("ArrowDown");
    await optionLocator.first().click(); 
  }

  async assertROExistsReviewAndMergeMessage(expectedRoExistReviewMergeText: string) {
    await this.assertHelper.toHaveText(this.Elements.roExistsReviewAndMergeText, expectedRoExistReviewMergeText);
  }

  async assertReviewAndMergeRoHeaderText(expectedReviewMergeRosText: string) {
    await this.actionHelper.waitForSelector(this.Elements.reviewAndMergeROsText);
    await this.assertHelper.toHaveText(this.Elements.reviewAndMergeROsText, expectedReviewMergeRosText);
  }

  async assertReviewAndMergeDetailedText(expectedReviewMergeDetailedText: string) {
    await this.assertHelper.toHaveText(this.Elements.reviewAndMergeDetailedText, expectedReviewMergeDetailedText);
  }

  async clickOnEnteredROCheckbox(){
    await this.Elements.enteredROCheckbox.scrollIntoViewIfNeeded();
    await this.actionHelper.click(this.Elements.enteredROCheckbox);
  }

  async assertManualJobDeletedAfterMergeText(expectedManualJobDeletedAfterMergeText: string) {
    await this.assertHelper.toHaveText(this.Elements.manualJobDeletedAfterMergeText, expectedManualJobDeletedAfterMergeText);
  }

  async clickOnConfirmButton(){
    await this.actionHelper.click(this.Elements.confirmButton);
  }

  async clickOnMergeCancelButton(){
    await this.actionHelper.click(this.Elements.mergeCancelButton);
  }

  async clickOnMergeButton(){
    await this.actionHelper.click(this.Elements.mergeButton);
  }

  async assertReviewMergeRowHeaders(dataTable: DataTable){
    await this.assertHelper.verifyColumnHeaders(this.Elements.reviewMergeTableRowHeaders, dataTable);
  }

  async clickOnReviewButton(){
    await this.actionHelper.click(this.Elements.reviewButton);
  }

  async assertEnabledOrDisabledWorkOrderFields(){
    await expect(this.basePage.Elements.colorCodeTextbox).toBeDisabled();
    await expect(this.basePage.Elements.deliveryDateTextbox).toBeDisabled();
    await expect(this.basePage.Elements.paintHoursTextbox).toBeDisabled();
    await expect(this.basePage.Elements.vinNumberTextbox).toBeDisabled();
    await expect(this.basePage.Elements.makeTextbox).toBeDisabled();
    await expect(this.basePage.Elements.modelTextbox).toBeDisabled();
    await expect(this.basePage.Elements.yearTextbox).toBeDisabled();
    await expect(this.Elements.roNumberTextbox).toBeDisabled();
    await expect(this.basePage.Elements.assignPainterDropdown).toBeEnabled();
  }

  async selectAsgnPainter(painter: string){
    await this.basePage.enterPainter(painter);
  }
}
