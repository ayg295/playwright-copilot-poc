import { APIRequestContext } from '@playwright/test';
import chalk from 'chalk';
import ApiHelper from '../../../support/commands/apiHelper';

/**
 * OrderManagementApiPage - API helper for work order operations
 * 
 * Handles CRUD operations for work orders via the Work Order Management API.
 * Used by fixtures to create test data before UI tests and cleanup after.
 */
export default class OrderManagementApiPage {
  private organizationId: string;
  private baseUrl: string;
  private userInfo: { name: string; uid: string; email: string };

  constructor(private request: APIRequestContext, private apiHelper: ApiHelper) {
    // Validate and set config in constructor (fail fast)
    if (!process.env.NapaOrganizationId) {
      throw new Error("Environment variable 'NapaOrganizationId' is required but not set.");
    }
    if (!process.env.WorkOrderManagement) {
      throw new Error("Environment variable 'WorkOrderManagement' is required but not set.");
    }

    this.organizationId = process.env.NapaOrganizationId;
    this.baseUrl = `${process.env.WorkOrderManagement}/api/v1/work-order`;
    this.userInfo = {
      name: process.env.CodyName || "Cody Painter",
      uid: process.env.CodyUid || "a5ee8e1636b44ab19b5619e9c1b75727",
      email: process.env.CodyUser || "cody.painter@mailinator.com"
    };
  }

  /**
   * Fetches the workOrderId for a given RO number.
   * Retries with delay to handle eventual consistency.
   */
  async getWorkOrderId(
    roNumber: string | number,
    statuses: string[] = ['OPEN', 'CLOSED'],
    retries = 3,
    delayMs = 2000
  ): Promise<string | undefined> {
    const roStr = roNumber.toString().trim();

    for (const status of statuses) {
      for (let attempt = 1; attempt <= retries; attempt++) {
        try {
          const response = await this.request.get(
            `${this.baseUrl}/organization/${this.organizationId}`,
            { params: { status, sort: 'createdDate,desc', size: '50' } }
          );

          if (!response.ok()) {
            process.stderr.write(chalk.yellow(`[API] Get work orders failed: ${response.status()}`) + '\n');
            continue;
          }

          const body = await response.json();
          const workOrders = body._embedded?.work_orders || [];
          const matched = workOrders.find(
            (order: any) => order.repairOrderNumber?.toString().trim() === roStr
          );

          if (matched) {
            process.stdout.write(chalk.green(`[API] Found work order ID: ${matched.workOrderId} for RO: ${roStr}`) + '\n');
            return matched.workOrderId;
          }

          if (attempt < retries) {
            process.stdout.write(chalk.yellow(`[API] Work order RO ${roStr} not found (attempt ${attempt}/${retries}), retrying...`) + '\n');
            await new Promise(r => setTimeout(r, delayMs));
          }
        } catch (error) {
          process.stderr.write(chalk.red(`[API] Error fetching work orders: ${error instanceof Error ? error.message : String(error)}`) + '\n');
        }
      }
    }

    process.stderr.write(chalk.yellow(`[API] Work order RO ${roStr} not found after ${retries} attempts`) + '\n');
    return undefined;
  }

  /**
   * Waits for work order to be available in the system (eventual consistency).
   * Uses getWorkOrderId with higher retry count.
   */
  async waitForWorkOrder(roNumber: string, maxRetries = 10): Promise<string> {
    const workOrderId = await this.getWorkOrderId(roNumber, ['OPEN'], maxRetries, 1000);
    if (!workOrderId) {
      throw new Error(`Work order RO ${roNumber} not available after ${maxRetries} retries`);
    }
    return workOrderId;
  }

  /**
   * Deletes a work order by RO number.
   */
  async deleteWorkOrder(roNumber: string | number): Promise<void> {
    const workOrderId = await this.getWorkOrderId(roNumber, ['OPEN', 'CLOSED'], 3, 1000);

    if (!workOrderId) {
      process.stderr.write(chalk.yellow(`[API] No work order found for RO: ${roNumber} - may already be deleted`) + '\n');
      return;
    }

    const response = await this.request.delete(`${this.baseUrl}/${workOrderId}`, {
      data: {
        applicationName: ['MSO_PAINTERS_HUB'],
        organizationId: this.organizationId,
      },
    });

    if (!response.ok()) {
      const errorBody = await response.text();
      throw new Error(`Delete failed: ${response.status()} - ${errorBody}`);
    }

    process.stdout.write(chalk.green(`[API] Deleted work order - RO: ${roNumber}, ID: ${workOrderId}`) + '\n');
  }

  /**
   * Builds default work order payload.
   */
  buildDefaultWorkOrder(custom?: Partial<any>): Record<string, any> {
    const RO_MAX_LEN = 6;
    const randomSuffix = String(Math.floor(100 + Math.random() * 900)); // 3 digits
    const roUniqueId = `${Date.now()}${randomSuffix}`.slice(-RO_MAX_LEN);
    const vinUniqueId = String(Math.floor(1_000_000_000 + Math.random() * 9_000_000_000));
    return {
      repairOrderNumber: roUniqueId,
      organizationId: this.organizationId,
      vehicle: {
        make: "Hyundai",
        model: "Venue",
        modelYear: "1995",
        colorCode: "White",
        vin: vinUniqueId
      },
      assignedUsers: [this.userInfo],
      userInfo: this.userInfo,
      customerName: "Playwright Test Customer",
      status: "OPEN",
      businessDivision: "AUTOMOTIVE",
      type: "REPAIR_ORDER",
      applicationName: ["MSO_PAINTERS_HUB"],
      ...custom
    };
  }

  /**
   * Creates a new work order and waits for it to be available.
   * @returns Work order data with roNumber and workOrderId
   */
  async createWorkOrder(customPayload?: Partial<any>): Promise<{
    workOrder: any;
    roNumber: string;
    workOrderId: string;
  }> {
    const payload = this.buildDefaultWorkOrder(customPayload);
    const roNumber = payload.repairOrderNumber;

    process.stdout.write(chalk.cyan(`[API] Creating work order - RO: ${roNumber}`) + '\n');

    const response = await this.request.post(this.baseUrl, { data: payload });

    if (!response.ok()) {
      const errorBody = await response.text();
      process.stderr.write(chalk.red(`[API] Payload sent: ${JSON.stringify(payload, null, 2)}`) + '\n');
      throw new Error(`Work order creation failed: ${response.status()} - ${errorBody}`);
    }

    const workOrder = await response.json();

    // Wait for work order to be queryable (eventual consistency)
    process.stdout.write(chalk.cyan(`[API] Waiting for work order to be available...`) + '\n');
    const workOrderId = await this.waitForWorkOrder(roNumber, 15);

    process.stdout.write(chalk.green(`[API] Work order ready - RO: ${roNumber}, ID: ${workOrderId}`) + '\n');

    return {
      workOrder: { ...workOrder, workOrderId },
      roNumber,
      workOrderId
    };
  }
}