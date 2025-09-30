import { APIRequestContext } from '@playwright/test';
import chalk from 'chalk';
 
export default class OrderManagementApiPage {
  private organizationId: string;
 
  constructor() {
    this.organizationId = process.env.NapaOrganizationId;
  }
 
  /**
   * Fetches the workOrderId for a given RO number.
   * Retries if the work order is not immediately available via API.
   */
  async getWorkOrderId(
    request: APIRequestContext,
    roNumber: string | number,
    retries: number = 3,
    delayMs: number = 1000
  ): Promise<string | undefined> {
    roNumber = roNumber.toString().trim();
 
    for (let attempt = 1; attempt <= retries; attempt++) {
      const response = await request.get(
        `${process.env.WorkOrderAPIUrl}/api/v1/work-order/organization/${this.organizationId}`,
        {
          params: { status: 'OPEN', sort: 'createdDate,desc', size: '20' },
          headers: { 'Content-Type': 'application/json' },
        }
      );
 
      const body = await response.json();
      const workOrders = body._embedded?.work_orders || [];
      const matchedOrder = workOrders.find(
        (order: any) =>
          order.orderNumber != null &&
          order.orderNumber.toString().trim() === roNumber
      );
 
      if (matchedOrder) {
        return matchedOrder.workOrderId;
      }
 
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
    console.warn(chalk.yellow(`Work order with RO ${roNumber} not found after ${retries} attempts.`));
    return undefined;
  }
 
  /**
   * Deletes a work order by RO number.
   */
  async deleteWorkOrder(request: APIRequestContext, roNumber: string | number): Promise<void> {
    const workOrderId = await this.getWorkOrderId(request, roNumber);
 
    if (!workOrderId) {
      throw new Error(`No work order ID found for RO: ${roNumber}`);
    }
 
    const deleteResponse = await request.delete(
      `${process.env.WorkOrderAPIUrl}/api/v1/work-order/${workOrderId}`,
      {
        headers: { 'Content-Type': 'application/json' },
        data: {
          applicationName: ['MSO_PAINTERS_HUB'],
          organizationId: this.organizationId,
        },
      }
    );
 
    if (deleteResponse.status() !== 200) {
      throw new Error(`Delete failed with status ${deleteResponse.status()}`);
    }
  }
}
 