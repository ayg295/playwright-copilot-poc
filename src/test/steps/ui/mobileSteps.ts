import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { assertHelper, actionHelper, dashboardPage } from '../../../support/commands/getPages';

const deviceViewports: Record<string, { width: number; height: number }> = {
    'standard mobile': { width: 375, height: 812 }, // iPhone X/12/13/14
    'super wide mobile': { width: 430, height: 932 }, // iPhone 14 Pro Max
    'small tablet': { width: 599, height: 900 },
    'tablet above 600px': { width: 601, height: 900 },
    'iphone 12': { width: 390, height: 844 }, // iPhone 12 exact viewport
    'iphone 14 pro': { width: 393, height: 852 }, // iPhone 14 Pro exact viewport
    'above 600px': { width: 768, height: 1024 }, // iPad/tablet viewport above 600px
    'desktop': { width: 1530, height: 800 }, // Desktop viewport
    // Add more device types as needed
};

Given('I am using a {string} device', async function (deviceType: string) {
    const viewport = deviceViewports[deviceType.toLowerCase()];
    if (!viewport) {
        throw new Error(`Unknown device type: ${deviceType}`);
    }
    // Obtain the underlying Playwright Page instance from actionHelper.
    // World instance (this.page) is not initialized in current custom world, so we reuse existing helper.
    // Accessing the private field via bracket notation to avoid TypeScript private restriction at runtime.
    const page = (actionHelper as any)['page'];
    if (!page) {
        throw new Error('Page instance unavailable via actionHelper. Ensure setCurrPage was called in hooks.');
    }
    await page.setViewportSize(viewport);
});

When('I open the bottom menu', async function () {
    // Bottom menu should be visible by default on mobile
    await assertHelper.toBeVisible('.gcp-sidebar, .layout_sidebar__IapsG');
});

When('I view the sidebar', async function () {
    // Sidebar should be visible by default on tablet view
    await assertHelper.toBeVisible('.gcp-sidebar, .layout_sidebar__IapsG');
});

When('I view the menu', async function () {
    // Menu should be visible by default
    await assertHelper.toBeVisible('.gcp-sidebar, .layout_sidebar__IapsG');
});

// Then steps
Then('I should see {int} menu items', async function (expectedCount: number) {
    const page = (actionHelper as any)['page'];
    const menuItems = page.locator('.gcp-sidebar--links .gcp-sidebar-item');
    await expect(menuItems).toHaveCount(expectedCount);
});

Then('I should see more than {int} sidebar items', async function (minCount: number) {
    const page = (actionHelper as any)['page'];
    const sidebarItems = page.locator('.gcp-sidebar--links .gcp-sidebar-item');
    const actualCount = await sidebarItems.count();
    expect(actualCount).toBeGreaterThan(minCount);
});

Then('I should see the left-side menu', async function () {
    await assertHelper.toBeVisible('.gcp-sidebar, .layout_sidebar__IapsG');
});

Given('I am viewing the bottom menu', async function () {
    await assertHelper.toBeVisible('.gcp-sidebar, .layout_sidebar__IapsG');
});

Then('the Preferences menu item should use the gear icon', async function () {
    await assertHelper.toBeVisible('.gcp-sidebar-item[aria-label="Settings"] svg');
});

When('I click more button on bottom menu', async function () {
    await actionHelper.clickByLocator('[aria-label="More"]');
})

Then('I verify {string} button exist for formula {string}', async function (button: string, status: string) {
    const shouldExist = status.toLowerCase() === 'true';
    await dashboardPage.dashboardButtonExist(button, shouldExist);
});