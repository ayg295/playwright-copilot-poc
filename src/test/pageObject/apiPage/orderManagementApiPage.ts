import { APIRequestContext } from '@playwright/test';
import chalk from 'chalk';
import ApiHelper from '../../../support/commands/apiHelper';

export default class OrderManagementApiPage {
  private organizationId: string;

  constructor(private request: APIRequestContext, private apiHelper: ApiHelper) {
    this.organizationId = process.env.NapaOrganizationId;
  }

  validateOrganizationId() {
    if (!this.organizationId) {
      throw new Error("Environment variable 'NapaOrganizationId' is required but not set.");
    }
  }

  /**
   * Fetches the workOrderId for a given RO number.
   * Retries if the work order is not immediately available via API.
   */
  async getWorkOrderId(
    roNumber: string | number,
    statuses: string[] = ['OPEN', 'CLOSED'],
    retries: number = 3,
    delayMs: number = 1000
  ): Promise<string | undefined> {
    this.validateOrganizationId();
    roNumber = roNumber.toString().trim();

    for (const status of statuses) {
      for (let attempt = 1; attempt <= retries; attempt++) {
        const response = await this.request.get(
          `${process.env.WorkOrderManagement}/api/v1/work-order/organization/${this.organizationId}`,
          {
            params: { status, sort: 'createdDate,desc', size: '20' },
            headers: { 'Content-Type': 'application/json' },
          }
        );
        const body = await response.json();
        const workOrders = body._embedded?.work_orders || [];
        const matchedOrder = workOrders.find(
          (order: any) => order.repairOrderNumber != null &&
            order.repairOrderNumber.toString().trim() === roNumber
        );
        if (matchedOrder) {
          return matchedOrder.workOrderId;
        }
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, delayMs));
        }
      }
    }
    console.warn(chalk.yellow(
      `Work order with RO ${roNumber} not found in statuses [${statuses.join(', ')}] after ${retries} attempts.`
    ));
    return undefined;
  }

  /**
   * Deletes a work order by RO number.
   */
  async deleteWorkOrder(roNumber: string | number): Promise<void> {
    this.validateOrganizationId();
    const workOrderId = await this.getWorkOrderId(roNumber);

    if (!workOrderId) {
      throw new Error(`No work order ID found for RO: ${roNumber}`);
    }

    const deleteResponse = await this.request.delete(
      `${process.env.WorkOrderManagement}/api/v1/work-order/${workOrderId}`,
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

  /**
   * Build a default work order payload.
   */
  buildDefaultWorkOrder(custom?: Partial<any>) {
    this.validateOrganizationId();
    const CODY_PAINTER_INFO = {
      name: "Cody Painter",
      uid: "a5ee8e1636b44ab19b5619e9c1b75727",
      email: "cody.painter@mailinator.com"
    };

    const defaultOrder = {
      repairOrderNumber: Math.floor(Math.random() * 900000 + 100000).toString(),
      organizationId: this.organizationId,
      vehicle: {
        make: "Hyundai",
        model: "Venue",
        modelYear: "1995",
        colorCode: "White",
        vin: "12345678"
      },
      assignedUsers: [{ ...CODY_PAINTER_INFO }],
      userInfo: { ...CODY_PAINTER_INFO },
      customerName: "abc",
      status: "OPEN",
      businessDivision: "AUTOMOTIVE",
      type: "REPAIR_ORDER",
      applicationName: ["MSO_PAINTERS_HUB"]
    };
    return { ...defaultOrder, ...(custom ?? {}) };
  }

  /**
  * Creates a new work order.
  * Returns the response work order object, generated RO number and payload for order number.
  */
  async createWorkOrder(
    workOrderPayload?: any
  ): Promise<{ workOrder: any, roNumber: string }> {
    this.validateOrganizationId();
    const payload = workOrderPayload ?? this.buildDefaultWorkOrder();

    payload.organizationId ??= this.organizationId;
    payload.repairOrderNumber ??= Math.floor(Math.random() * 900000 + 100000).toString();

    const response = await this.request.post(
      `${process.env.WorkOrderManagement}/api/v1/work-order`,
      {
        headers: { 'Content-Type': 'application/json' },
        data: payload,
      }
    );

    if (response.status() !== 201 && response.status() !== 200) {
      const errorBody = await response.text();
      console.error("Payload sent:", JSON.stringify(payload, null, 2));
      throw new Error(`Work order creation failed: HTTP ${response.status()} | ${errorBody}`);
    }
    const workOrder = await response.json();
    console.log(chalk.green(`Created work order with RO: ${payload.repairOrderNumber}`));
    return { workOrder, roNumber: payload.repairOrderNumber };
  }
}