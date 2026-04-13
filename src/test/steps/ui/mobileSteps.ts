import { expect } from '@playwright/test';
import { Given, Then, When } from '../../../support/utils/fixtures';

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

Given('I am using a {string} device', async function ({ page }, deviceType: string) {
    const viewport = deviceViewports[deviceType.toLowerCase()];
    if (!viewport) {
        throw new Error(`Unknown device type: ${deviceType}`);
    }
    await page.setViewportSize(viewport);
});

When('I open the bottom menu', async function ({assertHelper, page}) {
    // Bottom menu should be visible by default on mobile
    await assertHelper.toBeVisible(page.locator('.gcp-sidebar, .layout_sidebar__IapsG'));
});

When('I view the sidebar', async function ({assertHelper, page}) {
    // Sidebar should be visible by default on tablet view
    await assertHelper.toBeVisible(page.locator('.gcp-sidebar, .layout_sidebar__IapsG'));
});

When('I view the menu', async function ({assertHelper, page}) {
    // Menu should be visible by default
    await assertHelper.toBeVisible(page.locator('.gcp-sidebar, .layout_sidebar__IapsG'));
});

// Then steps
Then('I should see {int} menu items', async function ({ page }, expectedCount: number) {
    const menuItems = page.locator('.gcp-sidebar--links .gcp-sidebar-item');
    await expect(menuItems).toHaveCount(expectedCount);
});

Then('I should see more than {int} sidebar items', async function ({ page }, minCount: number) {
    const sidebarItems = page.locator('.gcp-sidebar--links .gcp-sidebar-item');
    const actualCount = await sidebarItems.count();
    expect.soft(actualCount).toBeGreaterThan(minCount);
});

Then('I should see the left-side menu', async function ({assertHelper, page}) {
    await assertHelper.toBeVisible(page.locator('.gcp-sidebar, .layout_sidebar__IapsG'));
});

Given('I am viewing the bottom menu', async function ({assertHelper, page}) {
    await assertHelper.toBeVisible(page.locator('.gcp-sidebar, .layout_sidebar__IapsG'));
});

Then('the Preferences menu item should use the gear icon', async function ({assertHelper, page}) {
    await assertHelper.toBeVisible(page.locator('.gcp-sidebar-item[aria-label="Settings"] svg'));
});

When('I click more button on bottom menu', async function ({actionHelper, page}) {
    await actionHelper.click(page.locator('[aria-label="More"]'));
})

Then('I verify {string} button exist for formula', async function ({ dashboardPage }, button: string) {
    await expect(dashboardPage.getDashboardButton(button)).toBeVisible();
});

Then('I verify {string} button should not exist for formula', async function ({ dashboardPage }, button: string) {
    await expect(dashboardPage.getDashboardButton(button)).not.toBeVisible();
});