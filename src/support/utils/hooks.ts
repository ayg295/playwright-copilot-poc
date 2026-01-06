import { BeforeAll, AfterAll, Before, After, Status, setDefaultTimeout, ITestCaseHookParameter } from "@cucumber/cucumber";
import { Browser, BrowserContext, Page } from "@playwright/test";
import { createContext, invokeBrowser } from "./browserFactory";
import { setCurrPage } from "../commands/getPages";
import chalk from "chalk";
import { generateAllureReport } from "./reports/report";
import { uploadReport } from "../commands/zephyrHelper";
import path from "path";
import { getEnv } from "./env";
import { globalSetup } from "./globalSetup";
import { request } from '@playwright/test';
import { orderManagementApiPage } from "../commands/getPages";

//import fs from "fs-extra";
const fs = require("fs-extra");

let browser: Browser;
let context: BrowserContext;
let page: Page;

setDefaultTimeout(125000)

// Open the browser and page once for all tests (for UI tests)
BeforeAll(async function () {
    getEnv(); // Load environment variables or configurations

    const shouldSkipGlobalSetup = process.argv.some(arg => arg.includes('--tags') && arg.includes('@login'));
    let skipStorageState: boolean;

    if (shouldSkipGlobalSetup) {
        console.log(chalk.yellow("Skipping global setup because @login tag is present in the test run."));
        skipStorageState = false;
    } else {
        console.log("Running global setup...");
        // Run globalSetup to ensure storageState.json is up-to-date
        await globalSetup();
    }
    // Initialize the browser instance
    browser = await invokeBrowser();
    // Create a new browser context
    context = await createContext(browser, skipStorageState);
    // Create a new page in the browser context
    page = await context.newPage();

    // Set the current page for use in other parts of the application
    setCurrPage(page);

    console.log(("Global setup completed."));

    // const loggedRequests = new Set<string>(); // Avoid duplicate logging
    // page.on('response', async (response) => {
    //     const key = `${response.url()}_${response.status()}`;
    //     if (response.status() >= 400 && !loggedRequests.has(key)) {
    //         loggedRequests.add(key);
    //         console.error(chalk.red(`Network Error: ${response.status()} - ${response.url()}`));
    //     }
    // });
});

Before(async function ({ pickle }) {
    const scenarioName = pickle.name;
    console.log('[AUT]', `>>>>> Running Scenario: ${scenarioName}`);
});


After({ tags: 'not @api' }, async function ({ pickle, result }: ITestCaseHookParameter) {
    const scenarioName = pickle.name;
    let videoPath: string;
    let images: Buffer;

    try {
        // Ensure the page is fully loaded before taking a screenshot
        await page.waitForLoadState('load', { timeout: 90000 }); // Increase timeout for page load
        await page.waitForFunction(() => document.readyState === 'complete', { timeout: 90000 }); // Ensure document is ready
        // Wait for fonts to load explicitly
        await page.evaluate(() => document.fonts.ready); // Ensure fonts are loaded
        if (result?.status === Status.FAILED) {
            const screenshotPath = `./test-results/screenshot/${result?.status === Status.FAILED ? 'Failed' : 'Passed'}/${scenarioName}_${result?.status?.toLowerCase()}.png`;
            images = await page.screenshot({
                path: screenshotPath,
                type: 'png',
                timeout: 90000 // Increase timeout for screenshot
            });

            this.attach(images, "image/png");
        }
        console.log(chalk[result?.status === Status.FAILED ? 'red' : 'green'](`>>>>> Ending Scenario: ${scenarioName}`));
    } catch (error) {
        console.error(chalk.red(`Error taking screenshot for scenario: ${scenarioName}. Error: ${error.message}`));
    }

});

After({ tags: "@deleteWorkOrder" }, async function () {
  const roNumber = this.updatedRO || this.roNumber;
 
  if (roNumber) {
    try {
      const apiRequestContext = await request.newContext({ ignoreHTTPSErrors: true });
      await orderManagementApiPage.deleteWorkOrder(apiRequestContext, roNumber);
      console.log(chalk.green(`Deleted work order for RO: ${roNumber}`));
      await apiRequestContext.dispose();
    } catch (error) {
      console.error(chalk.red(`Failed to delete work order for RO: ${roNumber}`), error);
    }
  } else {
    console.warn(chalk.yellow("RO number not found in context – skipping delete."));
  }
});

Before({ tags: "@createWorkOrder" }, async function () {
  const apiRequestContext = await request.newContext({ ignoreHTTPSErrors: true });

  const { workOrder, roNumber } = await orderManagementApiPage.createWorkOrder(apiRequestContext);
  this.roNumber = roNumber;
  this.workOrderId = workOrder.workOrderId || workOrder.id;
  this.workOrderData = workOrder; 
  
  await apiRequestContext.dispose();
  console.log(chalk.green(`Work order created via API for RO: ${roNumber}`));
});

// Close browser after all tests
AfterAll(async function () {
    try {
        if (browser) {
            await page.close();
            await browser.close();
            console.log(chalk.green("Global teardown completed."));
        }
    } catch (error) {
        console.error(chalk.red("Error closing browser:", error));
    }
    generateAllureReport()
});


export function getContext(): BrowserContext {
    if (!context) {
        throw new Error("Browser context is not initialized.");
    }
    return context;
}
/**
 * Upload Cucumber JSON to Zephyr after all Cucumber hooks and teardown are complete.
 * This should be triggered after the process exits, ensuring all reports are generated.
 */
// Adjust the environment check to match the allowed values or include 'QA.local' in your environment variable options if needed
if (process.env.ENV === 'qa' || process.env.ENV === 'dev') {
    let zephyrUploadTriggered = false;
    process.on('beforeExit', async () => {
        if (zephyrUploadTriggered) return;
        zephyrUploadTriggered = true;
        try {
            // Dynamically find the first .json file in test-results
            const testResultsDir = path.resolve('test-results');
            const files = fs.readdirSync(testResultsDir)
                .filter(f => f.endsWith('.json'));
            if (files.length === 0) {
                throw new Error('No JSON report file found in test-results.');
            }
            const reportPath = path.join(testResultsDir, files[0]);
            await uploadReport(reportPath);
        } catch (err: any) {
            console.error('Zephyr upload failed:', err.response?.status, err.response?.data, err.message);
            process.exit(1);
        }
    });
}