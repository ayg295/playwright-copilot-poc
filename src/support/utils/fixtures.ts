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
import AccessibilityHelper from '../commands/accessibilityHelper';
import chalk from 'chalk';
import fs from 'fs';

// Import UI Page Objects
import CreateBatchPage from '../../test/pageObject/uiPage/createBatchPage';
import ClosedWorkOrderPage from '../../test/pageObject/uiPage/closedWorkOrderPage';
import DashboardPage from '../../test/pageObject/uiPage/dashboardPage';
import EditJobDrawerPage from '../../test/pageObject/uiPage/editJobDrawerPage';
import FavoritesPage from '../../test/pageObject/uiPage/favoritesPage';
import JobDrawerBasePage from '../../test/pageObject/uiPage/jobDrawerBasePage';
import LoginPage from '../../test/pageObject/uiPage/loginPage';
import NewJobDrawerPage from '../../test/pageObject/uiPage/newJobDrawerPage';
import SearchPage from '../../test/pageObject/uiPage/formulaSearchPage';
import SettingsPage from '../../test/pageObject/uiPage/settingsPage';
import SharedPage from '../../test/pageObject/uiPage/sharedPage';
import MixHistoryPage from '../../test/pageObject/uiPage/mixHistoryPage';
import ReportsPage from '../../test/pageObject/uiPage/reportsPage';
// Inventory UI Page Objects
import InvGenericPage from '../../test/pageObject/uiPage/invGenericPage';
import InvOrdersPage from '../../test/pageObject/uiPage/invOrdersPage';
import InvLoginPage from '../../test/pageObject/uiPage/invLoginPage';        
import InvHomePage from '../../test/pageObject/uiPage/invHomePage';

// Import API Page Objects
import GenericApiPage from '../../test/pageObject/apiPage/genericApiPage';
import OrderManagementApiPage from '../../test/pageObject/apiPage/orderManagementApiPage';
import BmsOrderManagementApiPage from '../../test/pageObject/apiPage/bmsOrderManagementApiPage';
import { WorkOrderContext, BmsWorkOrderContext, createBmsWorkOrderContext, setupWorkOrderContext, cleanupWorkOrder } from './workOrderFixtures';
import type { Locator } from '@playwright/test';

type DownloadTargetResolver = (download_target: string) => Locator;
type DownloadState = {
    lastDownloadedFilePath: string | null;
};

// Custom fixture types for dependency injection
type Fixtures = {
    // Helper Classes
    actionHelper: ActionHelper;
    assertHelper: AssertHelper;
    apiHelper: ApiHelper;
    axePage: AccessibilityHelper;
    request: import('@playwright/test').APIRequestContext;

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
    mixHistoryPage: MixHistoryPage;
    reportsPage: ReportsPage;
    //inventory Page Object
    invGenericPage: InvGenericPage;
    invOrdersPage: InvOrdersPage;
    invLoginPage: InvLoginPage;
    invHomePage: InvHomePage;

    // API Page Objects
    genericApiPage: GenericApiPage;
    orderManagementApiPage: OrderManagementApiPage;
    bmsOrderManagementApiPage: BmsOrderManagementApiPage;

    // Work order contexts
    workOrderContext: WorkOrderContext;
    bmsWorkOrderContext: BmsWorkOrderContext;

    // Download target resolver
    downloadTargetResolver: DownloadTargetResolver;
    downloadState: DownloadState;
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
            acceptDownloads: true,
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
     * Dependencies: {page, actionHelper, assertHelper } - other fixtures this one needs
     * Local Variable: const createBatchPage - temporary variable (name doesn't matter)
     * use(): passes value to test; code before use() = setup, code after = teardown
     * 
     * When('...', async ({ createBatchPage }) => {    
     */


    createBatchPage: async ({ page, actionHelper }, use) => {
        await use(new CreateBatchPage(page, actionHelper));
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

    jobDrawerBasePage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const jobDrawerBasePage = new JobDrawerBasePage(page, actionHelper, assertHelper);
        (jobDrawerBasePage as any).context = context;
        await use(jobDrawerBasePage);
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

    newJobDrawerPage: async ({ context, page, actionHelper, assertHelper, jobDrawerBasePage }, use) => {
        const newJobDrawerPage = new NewJobDrawerPage(page, actionHelper, assertHelper, jobDrawerBasePage);
        (newJobDrawerPage as any).context = context;
        await use(newJobDrawerPage);
    },

    reportsPage: async ({ page }, use) => {
        await use(new ReportsPage(page));
    },

    downloadState: async ({}, use) => {
        await use({
            lastDownloadedFilePath: null,
        });
    },

    downloadTargetResolver: async ({ reportsPage }, use) => {
        const resolver: DownloadTargetResolver = (download_target: string): Locator => {
            const providers = [
                reportsPage.resolveDownloadTrigger.bind(reportsPage),
            ];

            for (const provider of providers) {
                const locator = provider(download_target);
                if (locator) return locator;
            }

            throw new Error(
                `Unknown download target "${download_target}". Supported: voc generate report, haps generate report`
            );
        };

        await use(resolver);
    },

    searchPage: async ({ page, actionHelper }, use) => {
        await use(new SearchPage(page, actionHelper));
    },

    settingsPage: async ({ page, actionHelper }, use) => {
        await use(new SettingsPage(page, actionHelper));
    },

    sharedPage: async ({ context, page, actionHelper, assertHelper }, use) => {
        const sharedPage = new SharedPage(page, actionHelper, assertHelper);
        (sharedPage as any).context = context;
        await use(sharedPage);
    },
    mixHistoryPage: async ({ context, page }, use) => {
        const mixHistoryPage = new MixHistoryPage(page);
        (mixHistoryPage as any).context = context;
        await use(mixHistoryPage);
    },

    invGenericPage: async ({ context, page }, use) => {
        await use(new InvGenericPage(page));
    },
    invLoginPage: async ({ context, page }, use) => {
        await use(new InvLoginPage(page));
    },
    invHomePage: async ({ context, page }, use) => {
        await use(new InvHomePage(page));
    },
    invOrdersPage: async ({ context, page, invGenericPage }, use) => {
        await use(new InvOrdersPage(page, invGenericPage));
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

    bmsOrderManagementApiPage: async ({ request }, use) => {
        const bmsOrderManagementApiPage = new BmsOrderManagementApiPage(request);
        await use(bmsOrderManagementApiPage);
    },

    // BMS Work Order Context: Auto-creates/deletes based on @bmsWorkOrder/@bmsWorkOrderUpdated/@deleteWorkOrder tags
    bmsWorkOrderContext: [async ({ request, apiHelper }, use, testInfo) => {
        const tags = Array.from(testInfo.tags ?? []);
        const isBms =
            tags.includes('@bmsWorkOrder') ||
            tags.includes('@bmsWorkOrderUpdated') ||
            tags.includes('@bmsWorkOrderClosed');

        if (!isBms) {
            await use({});
            return;
        }
        const bmsOrderManagementApiPage = new BmsOrderManagementApiPage(request);
        const bmsWorkOrderContext = await createBmsWorkOrderContext(bmsOrderManagementApiPage, testInfo);

        await use(bmsWorkOrderContext);

        if (tags.includes('@deleteWorkOrder')) {
            const orderManagementApiPage = new OrderManagementApiPage(request, apiHelper);
            await cleanupWorkOrder(orderManagementApiPage, {}, bmsWorkOrderContext, testInfo);
        }
    },
    { auto: true },
    ],

    // Work Order Context: Auto-creates/deletes based on @createWorkOrder/@deleteWorkOrder tags
    workOrderContext: [async ({ request, apiHelper }, use, testInfo) => {
        const tags = Array.from(testInfo.tags ?? []);
        const shouldCreate = tags.includes('@createWorkOrder');
        const shouldDelete = tags.includes('@deleteWorkOrder');

        if (!shouldCreate && !shouldDelete) {
            await use({});
            return;
        }

        const orderManagementApiPage = new OrderManagementApiPage(request, apiHelper);
        const workOrderContext = shouldCreate ? await setupWorkOrderContext(orderManagementApiPage, testInfo) : {};
        await use(workOrderContext);
        if (shouldDelete) {
            await cleanupWorkOrder(orderManagementApiPage, workOrderContext, {}, testInfo);
        }
    },
    { auto: true },
    ],
});

// Export BDD step definition helpers
export const { Given, When, Then } = createBdd(test);