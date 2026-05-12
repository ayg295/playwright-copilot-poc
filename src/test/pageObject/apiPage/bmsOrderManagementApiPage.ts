import { APIRequestContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// BMS (Body Management System) API Integration

export type BmsInput = {
  modelYear: number | string;
  makeDesc: string;
  modelName: string;
  deliveryDateTime: string;
  paintHours: number | string;
  vinNum?: string;
  repairOrderId?: string;
  documentStatus?: 'I' | 'C';
};

export default class BmsOrderManagementApiPage {
  private endpoint: string;
  private permittedAppId: string;

  private BMS_SIGNATURE = process.env.BmsSignature || '';
  private BMS_HEADERS = {
    'x-secureshare-signature': this.BMS_SIGNATURE,
    'Content-Type': 'application/xml; charset=utf-8',
  };

  constructor(private request: APIRequestContext) {

    // Validate and set config in constructor (fail fast)
    if (!process.env.BmsWorkOrderManagement) {
      throw new Error("Environment variable 'BmsWorkOrderManagement' is required but not set.");
    }

    this.endpoint = `${process.env.BmsWorkOrderManagement}/api/estimate`;
    this.permittedAppId = process.env.PermittedAppId || '517';
  }

  private generateRepairOrderId(): string {
    const RO_MAX_LEN = 6;
    const randomSuffix = String(Math.floor(100 + Math.random() * 900));
    return `${Date.now()}${randomSuffix}`.slice(-RO_MAX_LEN);
  }

  private guid(): string {
    return randomUUID(); // Generates UUID v4 (e.g., "550e8400-e29b-41d4-a716-446655440000")
  }

  private escapeXml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  private buildXml(input: BmsInput): { xml: string; repairOrderId: string } {
    const repairOrderId = (input.repairOrderId?.trim() || this.generateRepairOrderId()).toString();
    const rqUid = this.guid();
    const documentId = this.guid();

    const modelYear = this.escapeXml(String(input.modelYear));
    const makeDesc = this.escapeXml(input.makeDesc);
    const modelName = this.escapeXml(input.modelName);
    const paintHours = this.escapeXml(String(input.paintHours));
    const vinNum = this.escapeXml(String(input.vinNum || '4T1BF32K35U691110'));
    const documentStatus = this.escapeXml(String(input.documentStatus ?? 'I'));

    // Format dates to match working example: "2025-11-01T09:51:52.6340166-05:00"
    const now = new Date();
    const offsetMinutes = 5 * 60; 
    const adjustedForOffset = new Date(now.getTime() - offsetMinutes * 60 * 1000);
    const createDateTime = adjustedForOffset.toISOString().replace('Z', '-05:00');

    // deliveryDateTime should not be escaped - keep as-is from input
    const delivery = input.deliveryDateTime;

    // Read XML template from fixtures
    const templatePath = path.join(__dirname, '../../../fixtures/input/bmsEstimate.xml');
    let xml = fs.readFileSync(templatePath, 'utf-8');

    // Replace placeholders
    xml = xml
      .replace('{{rqUid}}', rqUid)
      .replace('{{documentId}}', documentId)
      .replace('{{createDateTime}}', createDateTime)
      .replace('{{repairOrderId}}', repairOrderId)
      .replace('{{permittedAppId}}', this.permittedAppId)
      .replace('{{deliveryDateTime}}', delivery)
      .replace('{{vinNum}}', vinNum)
      .replace('{{modelYear}}', modelYear)
      .replace('{{makeDesc}}', makeDesc)
      .replace('{{modelName}}', modelName)
      .replace('{{paintHours}}', paintHours)
      .replace('{{documentStatus}}', documentStatus);

    return { xml, repairOrderId };
  }

  async sendEstimate(input: BmsInput): Promise<{
    status: number;
    bodyText: string;
    repairOrderId: string;
    requestXml: string;
  }> {
    if (!input.makeDesc?.trim()) throw new Error('makeDesc is required');
    if (!input.modelName?.trim()) throw new Error('modelName is required');
    if (!input.deliveryDateTime?.trim()) throw new Error('deliveryDateTime is required');

    const { xml, repairOrderId } = this.buildXml(input);

    const resp = await this.request.post(this.endpoint, {
      headers: this.BMS_HEADERS,
      data: xml,
    });

    const bodyText = await resp.text();

    if (!resp.ok()) {
      throw new Error(`Estimate POST failed: ${resp.status()} - ${bodyText.substring(0, 500)}`);
    }

    return { status: resp.status(), bodyText, repairOrderId, requestXml: xml };
  }

  async sendEstimateXml(xml: string): Promise<{ status: number; bodyText: string }> {
    if (!xml?.trim()) throw new Error('Estimate XML is required');

    const resp = await this.request.post(this.endpoint, {
      headers: this.BMS_HEADERS,
      data: xml,
    });

    const bodyText = await resp.text();
    if (!resp.ok()) throw new Error(`Estimate POST failed: ${resp.status()} - ${bodyText}`);
    return { status: resp.status(), bodyText };
  }
}
