import { BeforeAll, AfterAll, Before, After, Status, setDefaultTimeout, ITestCaseHookParameter } from "@cucumber/cucumber";
import { Browser, BrowserContext, devices, Page } from "@playwright/test";
import { getMobileDeviceOptions, invokeBrowser } from "./browserFactory";
import { setCurrPage } from "../commands/getPages";
import chalk from "chalk";
import { generateAllureReport } from "./reports/report";
import { uploadReport } from "../commands/zephyrHelper";
import path from "path";
import { getEnv } from "./env";

//import fs from "fs-extra";
const fs = require("fs-extra");

let browser: Browser;
let context: BrowserContext;
let page: Page;

setDefaultTimeout(125000)

// Open the browser and page once for all tests (for UI tests)
BeforeAll(async function () {
    getEnv(); // Load environment variables or configurations
    console.log(("Running global setup..."));

    // Initialize the browser instance
    browser = await invokeBrowser();
    const mode = process.env.MODE || 'desktop'; // Default to desktop mode if not specified
    // Check if the mode is set to 'mobile' and configure the browser context accordingly
    if (mode === 'mobile') {
        const deviceOption = getMobileDeviceOptions(); // Retrieve mobile device options
        context = await browser.newContext({ ...devices[`${deviceOption}`], isMobile: true }); // Create a mobile-specific context
    } else {
        // Create a new browser context with specific options
        context = await browser.newContext({
            viewport: {
                width: 1530,
                height: 800, // Set viewport dimensions
            },
            ignoreHTTPSErrors: true, // Ignore HTTPS errors
            acceptDownloads: true, // Enable file downloads
        })
    }
    // Create a new page in the browser context
    page = await context.newPage();

    // Set the current page for use in other parts of the application
    setCurrPage(page);

    console.log(("Global setup completed."));

    const loggedRequests = new Set<string>(); // Avoid duplicate logging
    page.on('response', async (response) => {
        const key = `${response.url()}_${response.status()}`;
        if (response.status() >= 400 && !loggedRequests.has(key)) {
            loggedRequests.add(key);
            console.error(chalk.red(`Network Error: ${response.status()} - ${response.url()}`));
        }
    });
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
if (process.env.ENV === 'qa') {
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
            console.log('Uploaded Cucumber JSON to Zephyr...');
        } catch (err: any) {
            console.error('Zephyr upload failed:', err.response?.status, err.response?.data, err.message);
            process.exit(1);
        }
    });
}