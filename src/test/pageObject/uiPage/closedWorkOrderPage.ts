import { Page, expect } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";

export default class ClosedWorkOrderPage {


  constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper) {
    this.page = page;
  }

  private Elements = {
    //text
    orderDetailsText: this.page.locator('h6:has-text("Order Details")'),
    repairOrderText: this.page.locator('h6:has(span:has-text("Repair Order:"))'),
    vehicleText: this.page.locator('span:has-text("Vehicle")'),
    colorCodeText: this.page.locator('span:has-text("Color Code")'),
    vinText: this.page.locator('span:has-text("VIN (last 10)")'),
    painterText: this.page.locator('span:has-text("Painter")'),
    deliveryText: this.page.locator('span:has-text("Delivery")'),
    paintHoursText: this.page.locator('span:has-text("Paint Hours")'),
    //button
    reOpenJobsButton: this.page.locator('button[data-testid="reopen-workorder-button"]'),
    workOrderBackButton: this.page.locator('[class*="WorkOrderTabs_backButton"]'),
  }

  async assertOrderDetailsFields() {
    await this.actionHelper.customWait(1);
    const orderDetailsHeader = await this.actionHelper.getInnerText(this.Elements.orderDetailsText);
    const vehicleHeader = await this.actionHelper.getInnerText(this.Elements.vehicleText);
    const colorCodeHeader = await this.actionHelper.getInnerText(this.Elements.colorCodeText);
    const vinHeader = await this.actionHelper.getInnerText(this.Elements.vinText);
    const deliveryHeader = await this.actionHelper.getInnerText(this.Elements.deliveryText);
    const paintHoursHeader = await this.actionHelper.getInnerText(this.Elements.paintHoursText);
    const painterHeader = await this.page.getByText('Painter', { exact: true });
    expect.soft(orderDetailsHeader).toBe('Order Details');
    expect.soft(vehicleHeader).toBe('Vehicle');
    expect.soft(colorCodeHeader).toBe('Color Code');
    expect.soft(vinHeader).toBe('VIN (last 10)');
    expect.soft(deliveryHeader).toBe('Delivery');
    expect.soft(paintHoursHeader).toBe('Paint Hours');
    await expect(painterHeader).toBeVisible();
  }

  async assertReOpenJobsButton() {
    try {
      if (!this.page.isClosed()) {
        await this.Elements.reOpenJobsButton.scrollIntoViewIfNeeded();
      }
    } catch (e) {
      console.log('Ignored error in scrolling: ', e instanceof Error ? e.message : String(e));
    }
    const isReOpenJobsVisible = await this.assertHelper.isVisible(this.Elements.reOpenJobsButton);
    expect(isReOpenJobsVisible).toBeTruthy();
  }

  async clickOnWorkOrderBackButton() {
    await this.actionHelper.waitForSelector(this.Elements.workOrderBackButton);
    await this.actionHelper.click(this.Elements.workOrderBackButton);
  }

  async clickOnReOpenJobsButton() {
    await this.actionHelper.waitForSelector(this.Elements.reOpenJobsButton);
    await this.actionHelper.click(this.Elements.reOpenJobsButton);
  }

  async expectNoReOpenButton(){
    await expect(this.Elements.reOpenJobsButton).toBeHidden();
  }
}