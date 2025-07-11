import { BeforeAll, AfterAll, Before, After, Status, setDefaultTimeout, ITestCaseHookParameter } from "@cucumber/cucumber";
import { Browser, BrowserContext, devices, Page } from "@playwright/test";
import { getMobileDeviceOptions, invokeBrowser } from "./browser/browserFactory";
import { getEnv } from "./env/env";
import { setCurrPage, zephyrPage } from "../support/pages/basePage";
import chalk from "chalk";
import { generateAllureReport } from "./reports/report";

//import fs from "fs-extra";
const fs = require("fs-extra");

let browser: Browser;
let context: BrowserContext;
let page: Page;
let errorMessage: string[] = [];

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

Before(async function (scenario: ITestCaseHookParameter) {
    const scenarioName = scenario.pickle.name;
    this.scenarioSteps = scenario.pickle.steps.map((step) => step.text);
    console.log(chalk.green(`>>>>> Running Scenario: ${scenarioName}`));
});



After({ tags: 'not @api' }, async function (scenario: ITestCaseHookParameter) {
    errorMessage = []
    const scenarioName = scenario.pickle.name;
    const tags = scenario.pickle.tags.map(tag => tag.name);
    const executionTime = scenario.result?.duration?.seconds;
    let videoPath: string;
    let images: Buffer;
    const status = scenario.result?.status === Status.PASSED ? 'Pass' : 'Fail';

    if (scenario.result?.status == Status.FAILED) {
        images = await page.screenshot({ path: `./test-results/screenshot/Failed/${scenarioName}_failed.png`, type: 'png' })
        this.attach(images, "image/png")
        // videoPath = await page.video().path();
        // this.attach(fs.readFileSync(videoPath), 'video/webm');
    }
    if (scenario.result?.status == Status.PASSED) {
        images = await page.screenshot({ path: `./test-results/screenshot/Passed/${scenarioName}_passed.png`, type: 'png' })
        this.attach(images, "image/png")
        // videoPath = await page.video().path();
        // this.attach(fs.readFileSync(videoPath), 'video/webm');
    }
    //if you want to use Zephyr Test Execution uncomment the below
    // try {
    //     await zephyrPage.zephyrTestResult(tags, status, scenarioName, executionTime, this.scenarioSteps);
    //     console.log(chalk.green(`Zephyr test result updated successfully for scenario: ${scenarioName}`));
    // } catch (error) {
    //     console.error(chalk.red(`Failed to update Zephyr test result for scenario: ${scenarioName}. Error: ${error.message}`));
    // }
    console.log(chalk.green(`>>>>> Ending Scenario: ${scenarioName}`));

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
    //if you want to use Allure reporting uncomment the below
    generateAllureReport()
});


export function getContext(): BrowserContext {
    if (!context) {
        throw new Error("Browser context is not initialized.");
    }
    return context;
}