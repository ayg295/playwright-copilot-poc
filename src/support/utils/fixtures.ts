/**
 * Custom Playwright Test Fixtures
 * 
 * Extends Playwright's base test with custom fixtures for page objects and helpers.
 * Includes conditional storage state management based on @noSSlogin tag.
 * 
 * Available Fixtures:
 * - Helper Classes: actionHelper, assertHelper, apiHelper
 * - UI Page Objects: loginPage, dashboardPage, searchPage, favoritesPage, settingsPage, etc.
 * - API Page Objects: genericApiPage, orderManagementApiPage
 * - Context & Request: Configured with storage state and authentication headers
 */

import { test as base, createBdd } from 'playwright-bdd';
import { request as baseRequest } from '@playwright/test';
import ActionHelper from '../commands/actionHelper';
import AssertHelper from '../commands/assertHelper';
import ApiHelper from '../commands/apiHelper';
import chalk from 'chalk';
import fs from 'fs';

// Import UI Page Objects
import ClosedWorkOrderPage from '../../test/pageObject/uiPage/closedWorkOrderPage';
import DashboardPage from '../../test/pageObject/uiPage/dashboardPage';
import EditJobDrawerPage from '../../test/pageObject/uiPage/editJobDrawerPage';
import FavoritesPage from '../../test/pageObject/uiPage/favoritesPage';
import JobDrawerBasePage from '../../test/pageObject/uiPage/jobDrawerBasePage';
import LoginPage from '../../test/pageObject/uiPage/loginPage';
import NewJobDrawerPage from '../../test/pageObject/uiPage/newJobDrawerPage';
import SearchPage from '../../test/pageObject/uiPage/searchPage';
import SettingsPage from '../../test/pageObject/uiPage/settingsPage';
import SharedPage from '../../test/pageObject/uiPage/sharedPage';

// Import API Page Objects
import GenericApiPage from '../../test/pageObject/apiPage/genericApiPage';
import OrderManagementApiPage from '../../test/pageObject/apiPage/orderManagementApiPage';
import CreateBatchPage from '../../test/pageObject/uiPage/createBatchPage';
import AccessibilityHelper from '../commands/accessibilityHelper';

// Custom fixture types for dependency injection
type Fixtures = {
    // Helper Classes
    actionHelper: ActionHelper;
    assertHelper: AssertHelper;
    apiHelper: ApiHelper;
    axePage: AccessibilityHelper;
    request: import('@playwright/test').APIRequestContext;

    // Work Order Context (auto-creates/deletes based on tags)
    workOrderContext: {
        roNumber?: string;
        updatedRO?: string;
        workOrderId?: string;
        workOrderData?: any;
        initialJobCount?: number;
    };

    // UI Page Objects
    createBatchPage: CreateBatchPage;
    closedWorkOrderPage: ClosedWorkOrderPage;
    dashboardPage: DashboardPage;
    editJobDrawerPage: EditJobDrawerPage;
    favoritesPage: FavoritesPage;
    jobDrawerBasePage: JobDrawerBasePage;
    loginPage: LoginPage;
    newJobDrawerPage: NewJobDrawerPage;
    searchPage: SearchPage;
    settingsPage: SettingsPage;
    sharedPage: SharedPage;

    // API Page Objects
    genericApiPage: GenericApiPage;
    orderManagementApiPage: OrderManagementApiPage;
};


// Extend base test with custom fixtures
export const test = base.extend<Fixtures>({

    // Context: Conditional storage state based on @noSSlogin tag
    context: async ({ browser }, use, testInfo) => {
        const isLoginTest = testInfo.tags.includes('@noSSlogin');
        const storageStatePath = 'storageState.json';
        const hasStorage = !isLoginTest && fs.existsSync(storageStatePath) && fs.statSync(storageStatePath).size > 0;

        const context = await browser.newContext({
            storageState: hasStorage ? storageStatePath : undefined,
            ignoreHTTPSErrors: true,
        });

        if (isLoginTest) {
            console.log(chalk.yellow('[AUT] Running @noSSlogin test - storage state disabled'));
        } else if (hasStorage) {
            console.log(chalk.green('[AUT] Using existing storage state'));
        }

        await use(context);
        await context.close();
    },

    // Page: Enhanced with error logging for failed requests
    page: async ({ context }, use) => {
        const page = await context.newPage();
        const loggedRequests = new Set<string>(); // Avoid duplicate logging
        page.on('response', async (response) => {
            const key = `${response.url()}_${response.status()}`;
            if (response.status() >= 400 && !loggedRequests.has(key)) {
                loggedRequests.add(key);
                console.error(chalk.red('[AUT]', `Network Error: ${response.status()} - ${response.url()}`));
            }
        });
        await use(page);
    },

    // API Request: Configured with storage state and auth headers
    request: async ({ context }, use) => {
        const storageStatePath = 'storageState.json';
        const hasStorage = fs.existsSync(storageStatePath) && fs.statSync(storageStatePath).size > 0;

        let extraHTTPHeaders = {};

        // Extract auth token from storage state cookies
        if (hasStorage) {
            try {
                const storageState = JSON.parse(fs.readFileSync(storageStatePath, 'utf-8'));

                // Extract session token from cookies
                const sessionTokenCookie = storageState.cookies?.find(
                    (cookie: any) => cookie.name === '__Secure-next-auth.session-token'
                );

                const token = sessionTokenCookie?.value;

                if (token) {
                    extraHTTPHeaders = {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    };
                }
            } catch (error) {
                console.log('[AUT]', 'Could not extract token from storage state:', error);
            }
        }
        const request = await baseRequest.newContext({
            storageState: hasStorage ? storageStatePath : undefined,
            ignoreHTTPSErrors: true,
            extraHTTPHeaders
        });
        (request as any).context = context; // Store context reference for page object access
        await use(request);
        await request.dispose();
    },

    // Helper: ActionHelper for UI interactions
    actionHelper: async ({ context, page }, use) => {
        const actionHelper = new ActionHelper(page);
        (actionHelper as any).context = context; // Store context reference
        await use(actionHelper);
    },

    // Helper: AssertHelper for validations
    assertHelper: async ({ context, page }, use) => {
        const assertHelper = new AssertHelper(page);
        (assertHelper as any).context = context; // Store context reference
        await use(assertHelper);
    },

    // Helper: ApiHelper for API operations
    apiHelper: async ({ request }, use) => {
        await use(new ApiHelper(request));
    },

    // Provides an AccessibilityHelper instance for accessibility-related utilities.
    axePage: async ({ context, page }, use) => {
        const axePage = new AccessibilityHelper(page);
        (axePage as any).context = context;
        await use(axePage);
    },

    // ==================== UI Page Object Fixtures ====================

    /**
     * How to Create Fixture for UI
     * Fixture: createBatchPage
     * 
     * Fixture Key: "createBatchPage" - use this name in step definitions { createBatchPage }
     * Dependencies: { context,page, actionHelper, assertHelper } - other fixtures this one needs
     * Local Variable: const createBatchPage - temporary variable (name doesn't matter)
     * use(): passes value to test; code before use() = setup, code after = teardown
     * 
     * When('...', async ({ createBatchPage }) => {    
     */

    createBatchPage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const createBatchPage = new CreateBatchPage(page, actionHelper, assertHelper);
        (createBatchPage as any).context = context;
        await use(createBatchPage);
    },

    closedWorkOrderPage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const closedWorkOrderPage = new ClosedWorkOrderPage(page, actionHelper, assertHelper);
        (closedWorkOrderPage as any).context = context;
        await use(closedWorkOrderPage);
    },

    loginPage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const loginPage = new LoginPage(page, actionHelper, assertHelper);
        (loginPage as any).context = context;
        await use(loginPage);
    },

    dashboardPage: async ({ context, page, actionHelper, assertHelper, loginPage }, use) => {
        const dashboardPage = new DashboardPage(page, actionHelper, assertHelper, loginPage);
        (dashboardPage as any).context = context;
        await use(dashboardPage);
    },

    editJobDrawerPage: async ({ context, page, actionHelper, assertHelper, jobDrawerBasePage }, use) => {
        const editJobDrawerPage = new EditJobDrawerPage(page, actionHelper, assertHelper, jobDrawerBasePage);
        (editJobDrawerPage as any).context = context;
        await use(editJobDrawerPage);
    },

    favoritesPage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const favoritesPage = new FavoritesPage(page, actionHelper, assertHelper);
        (favoritesPage as any).context = context;
        await use(favoritesPage);
    },

    jobDrawerBasePage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const jobDrawerBasePage = new JobDrawerBasePage(page, actionHelper, assertHelper);
        (jobDrawerBasePage as any).context = context;
        await use(jobDrawerBasePage);
    },

    newJobDrawerPage: async ({ context, page, actionHelper, assertHelper, jobDrawerBasePage }, use) => {
        const newJobDrawerPage = new NewJobDrawerPage(page, actionHelper, assertHelper, jobDrawerBasePage);
        (newJobDrawerPage as any).context = context;
        await use(newJobDrawerPage);
    },

    searchPage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const searchPage = new SearchPage(page, actionHelper, assertHelper);
        (searchPage as any).context = context;
        await use(searchPage);
    },

    settingsPage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const settingsPage = new SettingsPage(page, actionHelper, assertHelper);
        (settingsPage as any).context = context;
        await use(settingsPage);
    },

    sharedPage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const sharedPage = new SharedPage(page, actionHelper, assertHelper);
        (sharedPage as any).context = context;
        await use(sharedPage);
    },

    // ==================== API Page Object Fixtures ====================

    /**
     * How to Create Fixture for API
     * Fixture: genericApiPage
     * 
     * Fixture Key: "genericApiPage" - use this name in step definitions { genericApiPage }
     * Dependencies: { request, apiHelper } - other fixtures this one needs
     * Local Variable: const genericApiPage - temporary variable (name doesn't matter)
     * use(): passes value to test; code before use() = setup, code after = teardown
     * 
     *  When('...', async ({ genericApiPage }) => {    
     */

    genericApiPage: async ({ request, apiHelper }, use) => {
        const genericApiPage = new GenericApiPage(request, apiHelper);
        await use(genericApiPage);
    },

    orderManagementApiPage: async ({ request, apiHelper }, use) => {
        const orderManagementApiPage = new OrderManagementApiPage(request, apiHelper);
        await use(orderManagementApiPage);
    },

    // Work Order Context: Auto-creates/deletes based on @createWorkOrder/@deleteWorkOrder tags
    workOrderContext: async ({ orderManagementApiPage }, use, testInfo) => {
        const shouldCreate = testInfo.tags.includes('@createWorkOrder');
        const shouldDelete = testInfo.tags.includes('@deleteWorkOrder');
        const workOrderContext: Fixtures['workOrderContext'] = {};

        // Setup: Create work order before test if @createWorkOrder tag present
        if (shouldCreate) {
            try {
                const { workOrder, roNumber, workOrderId } = await orderManagementApiPage.createWorkOrder();
                workOrderContext.roNumber = roNumber;
                workOrderContext.workOrderId = workOrderId;
                workOrderContext.workOrderData = workOrder;

                console.log(chalk.green(`[Fixture] Work order ready for UI test:`));
                console.log(chalk.cyan(`  RO Number: ${roNumber}`));
                console.log(chalk.cyan(`  Work Order ID: ${workOrderId}`));
            } catch (error) {
                console.error(chalk.red(`[Fixture] Failed to create work order:`), error);
                throw error;
            }
        }

        await use(workOrderContext);

        // Teardown: Delete work order after test if @deleteWorkOrder tag present
        if (shouldDelete) {
            const roNumber = workOrderContext.updatedRO || workOrderContext.roNumber;
            if (roNumber) {
                try {
                    await orderManagementApiPage.deleteWorkOrder(roNumber);
                    console.log(chalk.green(`[Fixture] Cleanup complete - deleted RO: ${roNumber}`));
                } catch (error) {
                    console.error(chalk.red(`[Fixture] Cleanup failed for RO: ${roNumber}`), error);
                }
            }
        }
    },
});

// Export BDD step definition helpers
export const { Given, When, Then } = createBdd(test);