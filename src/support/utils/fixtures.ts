/**
 * @file fixtures.ts
 * @description 
 * Custom Playwright Test Fixtures with Integrated Identity & Session Management.
 * 
 * CORE FEATURES:
 * 1. Session Manager: Dynamically resolves user identity (CODY/DISTRIBUTOR) 
 *    via ENV variables, Scenario Tags (@user:Name), or Feature Tags.
 * 
 * 2. Atomic Auth Coordination: Consumes ensureValidSession to guarantee that 
 *    parallel workers do not perform redundant logins.
 * 
 * 3. Hybrid Authentication: Automatically injects both Browser Cookies and 
 *    API 'Authorization: Bearer' headers for a unified test identity.
 * 
 * 4. Selective Manual Login (@noSSlogin): Bypasses storageState for tests 
 *    specifically validating the manual login flow.
 * 
 * AVAILABLE FIXTURES:
 * - Helper Classes: actionHelper, assertHelper, apiHelper
 * - UI Page Objects: loginPage, dashboardPage, inventoryPage, reportsPage, etc.
 * - API Page Objects: orderManagementApiPage, userProfileApiPage
 */

import { test as base, createBdd } from 'playwright-bdd';
import ActionHelper from '../commands/actionHelper';
import AssertHelper from '../commands/assertHelper';
import ApiHelper from '../commands/apiHelper';
import AccessibilityHelper from '../commands/accessibilityHelper';
import { ensureValidSession, USERS } from './globalSetup';
import chalk from 'chalk';
import fs from 'fs-extra';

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
import MixBatchPage from '../../test/pageObject/uiPage/mixBatchPage';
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

type DownloadTargetResolver = (downloadTarget: string) => Locator;
type DownloadState = {
    lastDownloadedFilePath: string | null;
};

/** Cookie interface for storage state parsing */
interface StorageCookie {
    name: string;
    value: string;
}

/** 
 * Define the mapping of Page Names to their typed Page Object classes.
 * Add all pages you want to support in the dynamic 'pageFactory'.
 */
export type PageObjectMap = {
    Dashboard: DashboardPage;
    Reports: ReportsPage;
    MixHistory: MixHistoryPage;
    InventoryHome: InvHomePage;
    Orders: InvOrdersPage;
    MixBatch: MixBatchPage;
};


// Custom fixture types for dependency injection
type Fixtures = PageObjectMap & {
    sessionManager: { name: string; storagePath: string; isLogin: boolean };
    pageFactory: (name: keyof PageObjectMap) => PageObjectMap[keyof PageObjectMap];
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
    mixBatchPage: MixBatchPage;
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
    /**
     * Resolves the User Identity and ensures a valid session file exists.
     * Priority: process.env.TEST_USER > @user:Scenario > @user:Feature > Default (CODY)
     */
    sessionManager: async ({ }, use, testInfo) => {
        const ALLOWED_USERS = new Set(['CODY', 'DISTRIBUTOR']);
        const envUser = process.env.TEST_USER?.toUpperCase();

        const userTags = testInfo.tags
            .filter(t => t.startsWith('@user:'))
            .map(t => {
                const parts = t.split(':');
                return parts.length > 1 ? parts[1].toUpperCase() : '';
            })
            .filter(u => u !== '')
            .reverse();

        const tagUser = userTags.find(u => ALLOWED_USERS.has(u));
        const name = (envUser && ALLOWED_USERS.has(envUser)) ? envUser : (tagUser || 'CODY');
        const isLogin = testInfo.tags.includes('@noSSlogin');

        // Logic: If @noSSlogin, skip the atomic lock but still resolve the path for the API fixture.
        let storagePath: string;
        if (isLogin) {
            const key = Object.keys(USERS).find(k => name.includes(k)) || 'CODY';
            storagePath = USERS[key].storagePath;
        } else {
            storagePath = await ensureValidSession(name);
        }

        console.log(chalk.cyan(`[AUTH] 👤 User: [${name}] | @noSSlogin: ${isLogin}`));
        await use({ name, storagePath, isLogin });
    },

    /**
     * Browser Context: Configured with storageState based on sessionManager.
     */
    context: async ({ browser, sessionManager }, use) => {
        const context = await browser.newContext({
            // If @noSSlogin is present, start with a clean slate (undefined)
            storageState: sessionManager.isLogin ? undefined : sessionManager.storagePath,
            ignoreHTTPSErrors: true,
            acceptDownloads: true,
        });
        await use(context);
        await context.close();
    },

    /**
     * Browser Page: Injected with a global Network Error listener.
     */
    page: async ({ context }, use) => {
        const page = await context.newPage();
        page.on('response', async (response) => {
            if (response.status() >= 400) {
                console.error(chalk.red('[AUT]', `Network Error: ${response.status()} - ${response.url()}`));
            }
        });
        await use(page);
    },

    /**
     * API Request: Synchronizes Cookies and Bearer Tokens for API-based steps.
     */
    request: async ({ playwright, sessionManager }, use) => {
        const extraHTTPHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
        if (!sessionManager.isLogin) {
            try {
                const state = await fs.readJson(sessionManager.storagePath);
                const token = state.cookies?.find((c: StorageCookie) => c.name.includes('session-token'))?.value;
                if (token) extraHTTPHeaders['Authorization'] = `Bearer ${token}`;
            } catch (e) { /* file missing or locked */ }
        }
        const request = await playwright.request.newContext({
            storageState: sessionManager.isLogin ? undefined : sessionManager.storagePath,
            ignoreHTTPSErrors: true,
            extraHTTPHeaders
        });
        await use(request);
        await request.dispose();
    },

    // -------------------------------------------------------------------------
    // HELPERS 
    // -------------------------------------------------------------------------

    /**
     * Page Factory: Injects the requested page object dynamically.
     */
    pageFactory: async ({ dashboardPage, reportsPage, mixHistoryPage, mixBatchPage, invHomePage, invOrdersPage }, use) => {
        const map: PageObjectMap = {
            Dashboard: dashboardPage,
            Reports: reportsPage,
            MixHistory: mixHistoryPage,
            MixBatch: mixBatchPage,
            InventoryHome: invHomePage,
            Orders: invOrdersPage
        };
        await use((name: keyof PageObjectMap) => {
            const page = map[name];
            if (!page) throw new Error(`Page Object "${name}" not found in Factory mapping.`);
            return page;
        });
    },

    actionHelper: async ({ page }, use) => {
        await use(new ActionHelper(page));
    },

    assertHelper: async ({ page }, use) => {
        await use(new AssertHelper(page));
    },

    apiHelper: async ({ request }, use) => {
        await use(new ApiHelper(request));
    },

    axePage: async ({ page }, use) => {
        await use(new AccessibilityHelper(page));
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

    closedWorkOrderPage: async ({ page, actionHelper, assertHelper }, use) => {
        await use(new ClosedWorkOrderPage(page, actionHelper, assertHelper));
    },

    loginPage: async ({ page, actionHelper, assertHelper }, use) => {
        await use(new LoginPage(page, actionHelper, assertHelper));
    },

    dashboardPage: async ({ page, actionHelper, assertHelper, loginPage }, use) => {
        await use(new DashboardPage(page, actionHelper, assertHelper, loginPage));
    },

    jobDrawerBasePage: async ({ page, actionHelper, assertHelper }, use) => {
        await use(new JobDrawerBasePage(page, actionHelper, assertHelper));
    },

    editJobDrawerPage: async ({ page, actionHelper, assertHelper, jobDrawerBasePage }, use) => {
        await use(new EditJobDrawerPage(page, actionHelper, assertHelper, jobDrawerBasePage));
    },

    favoritesPage: async ({ page, actionHelper, assertHelper }, use) => {
        await use(new FavoritesPage(page, actionHelper, assertHelper));
    },

    reportsPage: async ({ page }, use) => {
        await use(new ReportsPage(page));
    },

    downloadState: async ({ }, use) => {
        await use({
            lastDownloadedFilePath: null,
        });
    },

    downloadTargetResolver: async ({ reportsPage, mixHistoryPage }, use) => {
        const resolver: DownloadTargetResolver = (downloadTarget: string): Locator => {
            const providers = [
                reportsPage.resolveDownloadTrigger.bind(reportsPage),
                mixHistoryPage.resolveDownloadTrigger.bind(mixHistoryPage),
            ];

            for (const provider of providers) {
                const locator = provider(downloadTarget);
                if (locator) return locator;
            }

            throw new Error(
                `Unknown download target "${downloadTarget}". Supported: voc generate report, haps generate report`
            );
        };

        await use(resolver);
    },
    
    newJobDrawerPage: async ({ page, actionHelper, assertHelper, jobDrawerBasePage }, use) => {
        await use(new NewJobDrawerPage(page, actionHelper, assertHelper, jobDrawerBasePage));
    },

    searchPage: async ({ page, actionHelper }, use) => {
        await use(new SearchPage(page, actionHelper));
    },

    settingsPage: async ({ page }, use) => {
        await use(new SettingsPage(page));
    },

    sharedPage: async ({ page, actionHelper, assertHelper }, use) => {
        await use(new SharedPage(page, actionHelper, assertHelper));
    },

    mixHistoryPage: async ({ page }, use) => {
        await use(new MixHistoryPage(page));
    },

    mixBatchPage: async ({ page }, use) => {
        await use(new MixBatchPage(page));
    },

    invGenericPage: async ({ page }, use) => {
        await use(new InvGenericPage(page));
    },

    invLoginPage: async ({ page }, use) => {
        await use(new InvLoginPage(page));
    },

    invHomePage: async ({ page }, use) => {
        await use(new InvHomePage(page));
    },

    invOrdersPage: async ({ page, invGenericPage }, use) => {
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
        await use(new GenericApiPage(request, apiHelper));
    },

    orderManagementApiPage: async ({ request, apiHelper }, use) => {
        await use(new OrderManagementApiPage(request, apiHelper));
    },

    bmsOrderManagementApiPage: async ({ request }, use) => {
        await use(new BmsOrderManagementApiPage(request));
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
export const { Given, When, Then, After } = createBdd(test);