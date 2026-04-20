/**
 * Work Order Fixture Contexts
 * 
 * Provides auto-fixtures for work order creation and cleanup:
 * - workOrderContext: Regular work orders via Paint IQ API
 * - bmsWorkOrderContext: BMS work orders via BMS API
 * 
 * Tag-based activation:
 * - @createWorkOrder: Creates regular work order
 * - @bmsWorkOrder: Creates BMS work order (initial)
 * - @bmsWorkOrderUpdated: Creates BMS work order (initial + updated)
 * - @deleteWorkOrder: Cleans up any created work order
 */

import { TestInfo } from '@playwright/test';
import chalk from 'chalk';
import OrderManagementApiPage from '../../test/pageObject/apiPage/orderManagementApiPage';
import BmsOrderManagementApiPage, { type BmsInput } from '../../test/pageObject/apiPage/bmsOrderManagementApiPage';

// Type definitions for work order contexts
export type WorkOrderContext = {
    roNumber?: string;
    updatedRO?: string;
    workOrderId?: string;
    workOrderData?: any;
    initialJobCount?: number;
};

export type BmsWorkOrderContext = {
    initial?: {
        requestXml?: string;
        status?: number;
        responseBody?: string;
        expected?: {
            repairOrderId?: string;
            modelYear?: string;
            makeDesc?: string;
            modelName?: string;
            deliveryDateTime?: string;
            paintHours?: string;
            vinNum?: string;
            documentStatus?: 'I' | 'C';
        };
    };
    updated?: {
        requestXml?: string;
        status?: number;
        responseBody?: string;
        expected?: {
            repairOrderId?: string;
            modelYear?: string;
            makeDesc?: string;
            modelName?: string;
            deliveryDateTime?: string;
            paintHours?: string;
            vinNum?: string;
            documentStatus?: 'I' | 'C';
        };
    };
    closed?: {
        requestXml?: string;
        status?: number;
        responseBody?: string;
        expected?: {
            repairOrderId?: string;
            documentStatus?: 'C';
        };
    };
};

/**
 * BMS Work Order Context Fixture
 * Creates BMS work orders (initial and optionally updated)
 * Does NOT handle deletion - that's done by workOrderContext
 */
export async function createBmsWorkOrderContext(
    bmsOrderManagementApiPage: BmsOrderManagementApiPage,
    testInfo: TestInfo
): Promise<BmsWorkOrderContext> {
    const shouldCreateOnce = testInfo.tags.includes('@bmsWorkOrder');
    const shouldUpdated = testInfo.tags.includes('@bmsWorkOrderUpdated');
    const shouldClose = testInfo.tags.includes('@bmsWorkOrderClosed');

    const ctx: BmsWorkOrderContext = {};

    if (shouldCreateOnce || shouldUpdated || shouldClose) {
        const RO_MAX_LEN = 6;
        const randomSuffix = String(Math.floor(100 + Math.random() * 900));
        const baseMs = Date.now();
        const repairOrderId = `${baseMs}${randomSuffix}`.slice(-RO_MAX_LEN);
        const isoNoMs = (ms: number) => new Date(ms).toISOString().slice(0, 19);

        const deliveryDateTimeInitial = isoNoMs(baseMs + 24 * 60 * 60 * 1000);
        const deliveryDateTimeUpdated = isoNoMs(baseMs + 48 * 60 * 60 * 1000);

        const initialInput: BmsInput = {
            repairOrderId,
            modelYear: 2025,
            makeDesc: 'Toyota',
            modelName: 'Camry',
            deliveryDateTime: deliveryDateTimeInitial,
            paintHours: 3,
            vinNum: '4T1BF32K35U691110',
            documentStatus: 'I',
        };

        const initial = await bmsOrderManagementApiPage.sendEstimate(initialInput);
        process.stdout.write(chalk.green(`[BMS Fixture] Created BMS work order: ${repairOrderId}`) + '\n');

        ctx.initial = {
            requestXml: initial.requestXml,
            status: initial.status,
            responseBody: initial.bodyText,
            expected: {
                repairOrderId,
                modelYear: String(initialInput.modelYear),
                makeDesc: initialInput.makeDesc,
                modelName: initialInput.modelName,
                deliveryDateTime: initialInput.deliveryDateTime,
                paintHours: String(initialInput.paintHours),
                vinNum: String(initialInput.vinNum),
                documentStatus: initialInput.documentStatus,
            },
        };

        if (shouldUpdated) {
            const updatedInput: BmsInput = {
                repairOrderId,
                modelYear: 2024,
                makeDesc: 'Honda',
                modelName: 'Civic',
                deliveryDateTime: deliveryDateTimeUpdated,
                paintHours: 16,
                vinNum: '6Y71BF32I54U69167',
                documentStatus: 'I',
            };

            const updated = await bmsOrderManagementApiPage.sendEstimate(updatedInput);
            process.stdout.write(chalk.cyan(`[BMS Fixture] Updated BMS work order: ${repairOrderId}`) + '\n');

            ctx.updated = {
                requestXml: updated.requestXml,
                status: updated.status,
                responseBody: updated.bodyText,
                expected: {
                    repairOrderId,
                    modelYear: String(updatedInput.modelYear),
                    makeDesc: updatedInput.makeDesc,
                    modelName: updatedInput.modelName,
                    deliveryDateTime: updatedInput.deliveryDateTime,
                    paintHours: String(updatedInput.paintHours),
                    vinNum: String(updatedInput.vinNum),
                    documentStatus: updatedInput.documentStatus,
                },
            };
        }
        if (shouldClose) {
            const closeInput: BmsInput = {
                ...initialInput,
                repairOrderId,
                documentStatus: 'C',
            };

            const closed = await bmsOrderManagementApiPage.sendEstimate(closeInput);
            process.stdout.write(chalk.magenta(`[BMS Fixture] Closed BMS work order: ${repairOrderId}`) + '\n');

            ctx.closed = {
                requestXml: closed.requestXml,
                status: closed.status,
                responseBody: closed.bodyText,
                expected: {
                    repairOrderId,
                    documentStatus: 'C',
                },
            };
        }
    }

    return ctx;
}

/**
 * Work Order Context Fixture Setup
 * Creates regular work order if @createWorkOrder tag present
 */
export async function setupWorkOrderContext(
    orderManagementApiPage: OrderManagementApiPage,
    testInfo: TestInfo
): Promise<WorkOrderContext> {
    const shouldCreate = testInfo.tags.includes('@createWorkOrder');
    const workOrderContext: WorkOrderContext = {};

    if (shouldCreate) {
        try {
            const { workOrder, roNumber, workOrderId } = await orderManagementApiPage.createWorkOrder();
            workOrderContext.roNumber = roNumber;
            workOrderContext.workOrderId = workOrderId;
            workOrderContext.workOrderData = workOrder;

            process.stdout.write(chalk.green(`[Fixture] Work order ready for UI test:`) + '\n');
            process.stdout.write(chalk.cyan(`  RO Number: ${roNumber}`) + '\n');
            process.stdout.write(chalk.cyan(`  Work Order ID: ${workOrderId}`) + '\n');
        } catch (error) {
            process.stderr.write(chalk.red(`[Fixture] Failed to create work order: ${error instanceof Error ? error.message : String(error)}`) + '\n');
            throw error;
        }
    }

    return workOrderContext;
}

/**
 * Unified Work Order Cleanup
 * Deletes work order if @deleteWorkOrder tag present
 * Handles both regular and BMS work orders - checks what's available
 */
export async function cleanupWorkOrder(
    orderManagementApiPage: OrderManagementApiPage,
    workOrderContext: WorkOrderContext,
    bmsWorkOrderContext: BmsWorkOrderContext,
    testInfo: TestInfo
): Promise<void> {
    const shouldDelete = testInfo.tags.includes('@deleteWorkOrder');
    
    if (!shouldDelete) return;

    // Try to find RO number from either context
    const roNumber = workOrderContext.updatedRO || 
                    workOrderContext.roNumber ||
                    bmsWorkOrderContext.updated?.expected?.repairOrderId ||
                    bmsWorkOrderContext.initial?.expected?.repairOrderId ||
                    bmsWorkOrderContext.closed?.expected?.repairOrderId;

    if (!roNumber) {
        process.stdout.write(chalk.red('[Fixture] Cleanup skipped - no RO found') + '\n');
        return;
    }

    // Determine which type for logging
    const isBms = !workOrderContext.roNumber && !workOrderContext.updatedRO;
    const prefix = isBms ? '[BMS Fixture]' : '[WorkOrder Fixture]';

    process.stdout.write(chalk.yellow(`${prefix} Delete requested. RO: ${roNumber}`) + '\n');

    try {
        await orderManagementApiPage.deleteWorkOrder(roNumber);
        process.stdout.write(chalk.green(`${prefix} Cleanup complete - deleted RO: ${roNumber}`) + '\n');
    } catch (error) {
        process.stderr.write(chalk.red(`${prefix} Cleanup failed for RO: ${roNumber} - ${error instanceof Error ? error.message : String(error)}`) + '\n');
    }
}
 