import { DataTable } from "playwright-bdd";
import { Given, When, Then } from "../../../support/utils/fixtures";
import devData from "../../../fixtures/input/devData.json" with { type: "json" };
import { expect } from "@playwright/test";

const users = devData.users as Record<string, string>;

function getUserId(username?: string): string {
  const name = username ?? devData.defaultUser;
  const userId = users[name.toLowerCase()];
  if (!userId) throw new Error(`Unknown user: "${name}". Available: ${Object.keys(users).join(', ')}`);
  return userId;
}

/**
 * Applies a named settings payload from input/settings.json via API PATCH.
 * @example Given I apply the "autoCloseEnabled" settings
 * @example Given I apply the "autoCloseEnabled" settings as "distributor"
 */
Given(/^I apply the "([^"]*)" settings(?: as "([^"]*)")?$/, async function ({ apiHelper }, settingsKey: string, username?: string) {
  const url = process.env['SETTINGS_SERVICE'];
  if (!url) throw new Error(`env var 'SETTINGS_SERVICE' is undefined`);
  apiHelper.setEndpoint(url + '6977abe3eb4d408dc8302669');
  const payload = await apiHelper.getRequestPayload('input/settings', settingsKey);
  const headerTable = { rowsHash: () => ({ userId: getUserId(username) }) } as unknown as DataTable;
  const response = await apiHelper.postRequest('PATCH', payload, '', headerTable);
  expect(response.status()).toBe(200);
});

/**
 * Applies a named settings payload from input/settings.json via API PATCH,
 * then navigates to the batch create page for the given formula ID.
 * @example Given I apply the "autoCloseEnabled" settings and navigate to make batch for formula "123456"
 * @example Given I apply the "autoCloseEnabled" settings as "distributor" and navigate to make batch for formula "654321"
 */
Given(/^I apply the "([^"]*)" settings(?: as "([^"]*)")? and navigate to make batch for formula "([^"]*)"$/, async function ({ apiHelper, page }, settingsKey: string, username: string | undefined, formulaId: string) {
  const url = process.env['SETTINGS_SERVICE'];
  if (!url) throw new Error(`env var 'SETTINGS_SERVICE' is undefined`);
  apiHelper.setEndpoint(url + '6977abe3eb4d408dc8302669');
  const payload = await apiHelper.getRequestPayload('input/settings', settingsKey);
  const headerTable = { rowsHash: () => ({ userId: getUserId(username) }) } as unknown as DataTable;
  const response = await apiHelper.postRequest('PATCH', payload, '', headerTable);
  expect(response.status()).toBe(200);
  await page.goto(`batch/create/${formulaId}`);
  await page.waitForURL(`**/batch/create/${formulaId}`);
});