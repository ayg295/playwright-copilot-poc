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
 * - Helper Classes: actionHelper, apiHelper
 * - UI Page Objects: loginPage, dashboardPage, inventoryPage, reportsPage, etc.
 * - API Page Objects: orderManagementApiPage, userProfileApiPage
 */

import { test as base, createBdd } from 'playwright-bdd';
import ActionHelper from '../commands/actionHelper';
import ApiHelper from '../commands/apiHelper';
import AccessibilityHelper from '../commands/accessibilityHelper';
import { ensureValidSession, USERS } from './globalSetup';
import chalk from 'chalk';
import fs from 'fs-extra';

// Import UI Page Objects
import CreateBatchPage from '../../test/pageObject/uiPage/createBatchPage';
import DashboardPage from '../../test/pageObject/uiPage/dashboardPage';
import FavoritesPage from '../../test/pageObject/uiPage/favoritesPage';
import FlyoutPage from '../../test/pageObject/uiPage/flyoutPage';
import LoginPage from '../../test/pageObject/uiPage/loginPage';
import SearchPage from '../../test/pageObject/uiPage/formulaSearchPage';
import SettingsPage from '../../test/pageObject/uiPage/settingsPage';
import SharedPage from '../../test/pageObject/uiPage/sharedPage';
import MixHistoryPage from '../../test/pageObject/uiPage/mixHistoryPage';
import BatchActualsPage from '../../test/pageObject/uiPage/batchActualsPage';
import ReportsPage from '../../test/pageObject/uiPage/reportsPage';
// Inventory UI Page Objects
import InvGenericPage from '../../test/pageObject/uiPage/invGenericPage';
import InvOrdersPage from '../../test/pageObject/uiPage/invOrdersPage';
import InvHomePage from '../../test/pageObject/uiPage/invHomePage';
import InvCatalogPage from '../../test/pageObject/uiPage/invCatalogPage';
import InvInvoicesPage from '../../test/pageObject/uiPage/invInvoicesPage';
import InvKitsPage from '../../test/pageObject/uiPage/invKitsPage';
import InvAllOrgManagementPage from '../../test/pageObject/uiPage/invAllOrgManagementPage';
import ShopFlyoutPage from '../../test/pageObject/uiPage/shopFlyoutPage';

// Import API Page Objects
import GenericApiPage from '../../test/pageObject/apiPage/genericApiPage';
import OrderManagementApiPage from '../../test/pageObject/apiPage/orderManagementApiPage';
import BmsOrderManagementApiPage from '../../test/pageObject/apiPage/bmsOrderManagementApiPage';
import InvoiceManagementApiPage from '../../test/pageObject/apiPage/invoiceManagementApiPage';
import { WorkOrderContext, BmsWorkOrderContext, createBmsWorkOrderContext, setupWorkOrderContext, cleanupWorkOrder } from './workOrderFixtures';
import type { Locator } from '@playwright/test';
import AdminPage from '../../test/pageObject/uiPage/adminPage';

type DownloadTargetResolver = (downloadTarget: string) => Locator;
type DownloadState = {
    lastDownloadedFilePath: string | null;
};
type InvoiceDeleteContext = { 
    roNumber?: string; 
    deletedInvoiceIds?: string[]; 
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
    BatchActuals: BatchActualsPage;
    InvAllOrgManagement: InvAllOrgManagementPage;
};


// Custom fixture types for dependency injection
type Fixtures = PageObjectMap & {
    sessionManager: { name: string; storagePath: string; isLogin: boolean };
    pageFactory: (name: keyof PageObjectMap) => PageObjectMap[keyof PageObjectMap];
    // Helper Classes
    actionHelper: ActionHelper;
    apiHelper: ApiHelper;
    axePage: AccessibilityHelper;
    request: import('@playwright/test').APIRequestContext;

    // UI Page Objects
    adminPage: AdminPage;
    createBatchPage: CreateBatchPage;
    dashboardPage: DashboardPage;
    favoritesPage: FavoritesPage;
    flyoutPage: FlyoutPage;
    loginPage: LoginPage;
    searchPage: SearchPage;
    settingsPage: SettingsPage;
    sharedPage: SharedPage;
    mixHistoryPage: MixHistoryPage;
    mixBatchPage: BatchActualsPage;
    reportsPage: ReportsPage;
    //inventory Page Object
    invGenericPage: InvGenericPage;
    invOrdersPage: InvOrdersPage;
    invHomePage: InvHomePage;
    invCatalogPage: InvCatalogPage;
    invInvoicesPage: InvInvoicesPage;
    invKitsPage: InvKitsPage;
    invAllOrgManagementPage: InvAllOrgManagementPage;
    shopFlyoutPage: ShopFlyoutPage;

    // API Page Objects
    genericApiPage: GenericApiPage;
    orderManagementApiPage: OrderManagementApiPage;
    bmsOrderManagementApiPage: BmsOrderManagementApiPage;
    invoiceManagementApiPage: InvoiceManagementApiPage;

    // Work order contexts
    workOrderContext: WorkOrderContext;
    bmsWorkOrderContext: BmsWorkOrderContext;
    invoiceDeleteContext: InvoiceDeleteContext;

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
        const allowedUsers = new Set(['CODY', 'DISTRIBUTOR', 'ACEITADMIN']);
        const envUser = process.env.TEST_USER?.toUpperCase();

        const userTags = testInfo.tags
            .filter(t => t.startsWith('@user:'))
            .map(t => {
                const parts = t.split(':');
                return parts.length > 1 ? parts[1].toUpperCase() : '';
            })
            .filter(u => u !== '')
            .reverse();

        const tagUser = userTags.find(u => allowedUsers.has(u));
        const name = (envUser && allowedUsers.has(envUser)) ? envUser : (tagUser || 'CODY');
        // @user: tag at scenario level overrides @noSSlogin set at feature level
        const isLogin = (testInfo.tags.includes('@noSSlogin') || testInfo.tags.includes('@serviceapi')) && userTags.length === 0;

        // Logic: If @noSSlogin, skip the atomic lock but still resolve the path for the API fixture.
        let storagePath: string;
        if (isLogin) {
            const key = Object.keys(USERS).find(k => name.includes(k)) || 'CODY';
            storagePath = USERS[key].storagePath;
        } else {
            storagePath = await ensureValidSession(name);
        }

        process.stdout.write(chalk.cyan(`[AUTH] 👤 User: [${name}] | @noSSlogin: ${isLogin}\n`));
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
                process.stderr.write(chalk.red(`Network Error: ${response.status()} - ${response.url()}\n`));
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
    pageFactory: async ({ dashboardPage, reportsPage, mixHistoryPage, mixBatchPage, invHomePage, invOrdersPage, invAllOrgManagementPage }, use) => {
        const map: PageObjectMap = {
            Dashboard: dashboardPage,
            Reports: reportsPage,
            MixHistory: mixHistoryPage,
            BatchActuals: mixBatchPage,
            InventoryHome: invHomePage,
            Orders: invOrdersPage,
            InvAllOrgManagement: invAllOrgManagementPage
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
     * Dependencies: {page, actionHelper } - other fixtures this one needs
     * Local Variable: const createBatchPage - temporary variable (name doesn't matter)
     * use(): passes value to test; code before use() = setup, code after = teardown
     * 
     * When('...', async ({ createBatchPage }) => {    
     */


    createBatchPage: async ({ page, actionHelper }, use) => {
        await use(new CreateBatchPage(page, actionHelper));
    },

    adminPage: async ({page}, use) => {
        await use(new AdminPage(page));
    },

    
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    dashboardPage: async ({ page }, use) => {
        await use(new DashboardPage(page));
    },

    flyoutPage: async ({ page }, use) => {
        await use(new FlyoutPage(page));
    },

    favoritesPage: async ({ page }, use) => {
        await use(new FavoritesPage(page));
    },

    reportsPage: async ({ page }, use) => {
        await use(new ReportsPage(page));
    },

    downloadState: async ({ }, use) => {
        await use({lastDownloadedFilePath: null});
    },

    downloadTargetResolver: async ({ reportsPage, mixHistoryPage }, use) => {
        const resolver: DownloadTargetResolver = (downloadTarget: string): Locator => {
            const providers = [
                reportsPage.resolveDownloadTrigger.bind(reportsPage),
                //mixHistoryPage.resolveDownloadTrigger.bind(mixHistoryPage),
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

    searchPage: async ({ page, actionHelper }, use) => {
        await use(new SearchPage(page, actionHelper));
    },

    settingsPage: async ({ page }, use) => {
        await use(new SettingsPage(page));
    },

    sharedPage: async ({ page }, use) => {
        await use(new SharedPage(page));
    },

    mixHistoryPage: async ({ page }, use) => {
        await use(new MixHistoryPage(page));
    },

    mixBatchPage: async ({ page }, use) => {
        await use(new BatchActualsPage(page));
    },

    invGenericPage: async ({ page }, use) => {
        await use(new InvGenericPage(page));
    },

    invHomePage: async ({ page }, use) => {
        await use(new InvHomePage(page));
    },

    invOrdersPage: async ({ page, invGenericPage }, use) => {
        await use(new InvOrdersPage(page, invGenericPage));
    },
    invCatalogPage: async ({ page }, use) => {
        await use(new InvCatalogPage(page));
    },
    invInvoicesPage: async ({ page }, use) => {
        await use(new InvInvoicesPage(page));
    },
    invKitsPage: async ({ page }, use) => {
        await use(new InvKitsPage(page));
    },
    invAllOrgManagementPage: async ({ page }, use) => {
        await use(new InvAllOrgManagementPage(page));
    },
    shopFlyoutPage: async ({ page }, use) => {
        await use(new ShopFlyoutPage(page));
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

    invoiceManagementApiPage: async ({ request, apiHelper }, use) => {
        await use(new InvoiceManagementApiPage(request, apiHelper));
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

    // Invoice Delete Context: Auto-deletes based on @deleteInvoice tag 
    invoiceDeleteContext: [async ({ request, apiHelper }, use, testInfo) => { 
        const tags = Array.from(testInfo.tags ?? []); 
        const shouldDeleteInvoice = tags.includes('@deleteInvoice'); 

        const invoiceDeleteContext: InvoiceDeleteContext = { 
            roNumber: undefined, 
            deletedInvoiceIds: [], 
        }; 

        await use(invoiceDeleteContext); 

        if (!shouldDeleteInvoice) { 
            return; 
        } 

        if (!invoiceDeleteContext.roNumber) { 
            process.stderr.write(
                chalk.yellow('[API] @deleteInvoice present but no invoice RO number was captured from test steps\n')
            );
            return;
        }

        const invoiceManagementApiPage = new InvoiceManagementApiPage(request, apiHelper); 
        invoiceDeleteContext.deletedInvoiceIds = await invoiceManagementApiPage.deleteInvoiceByRoNumber(
            invoiceDeleteContext.roNumber
        );
    },
    { auto: true },
    ],
});

// Export BDD step definition helpers
export const { Given, When, Then, After } = createBdd(test);