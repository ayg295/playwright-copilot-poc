/**
 * Generic API Step Definitions
 * Reusable BDD steps for API testing with endpoint configuration, request execution,
 * response validation, and data persistence for test chaining.
 * 
 * ==================== STEP DEFINITIONS & USAGE EXAMPLES ====================
 * 
 * 📋 ENDPOINT CONFIGURATION:
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ I set the "{service}" endpoint to "{path}"                              │
 * │ I set the "{service}" endpoint                                          │
 * │                                                                          │
 * │ Examples:                                                                │
 * │   Given I set the "PMP_FORMULA" endpoint to "users/123"                 │
 * │   Given I set the "PMP_BATCH" endpoint to "batches"                     │
 * │   Given I set the "PMP_PANEL" endpoint                                  │
 * └─────────────────────────────────────────────────────────────────────────┘
 * 
 * 🗂️ REQUEST PREPARATION:
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ I set the request payload "{key}" from the json file "{file}"          │
 * │ I set "{param}" as parameter from "{file}" json file                   │
 * │                                                                          │
 * │ Examples:                                                                │
 * │   Given I set the request payload "createBatch" from the json file "input/batchData" │
 * │   Given I set "ufn" as parameter from "output/ufn" json file           │
 * └─────────────────────────────────────────────────────────────────────────┘
 * 
 * 📤 REQUEST EXECUTION:
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ POST/PUT/PATCH Requests:                                                │
 * │   I send "{method}" request                        # No headers         │
 * │   I send a "{method}" request with Header          # With headers       │
 * │   I send a "{method}" request with Header and parameter "{param}"      │
 * │                                                                          │
 * │ GET/DELETE Requests:                                                    │
 * │   I perform "{method}" request                     # No headers         │
 * │   I perform "{method}" request with parameter "{param}"                │
 * │   I perform "{method}" request with Header         # With headers       │
 * │   I perform "{method}" request with Header and parameter "{param}"     │
 * │                                                                          │
 * │ Examples:                                                                │
 * │   When I send "post" request                                            │
 * │   When I send a "post" request with Header                              │
 * │     | X-UserId   | 120    |                                             │
 * │     | GCP-UserId | 999999 |                                             │
 * │   When I perform "get" request with parameter "1580"                    │
 * │   When I perform "delete" request with Header and parameter "/123"      │
 * │     | GCP-UserId | 555555 |                                             │
 * └─────────────────────────────────────────────────────────────────────────┘
 * 
 * ✅ RESPONSE VALIDATION:
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ I should receive a {int} status code                                    │
 * │ the response should be empty "{flag}"                                   │
 * │ the response should not be empty "{flag}"                               │
 * │ I check response has property                                           │
 * │                                                                          │
 * │ Examples:                                                                │
 * │   Then I should receive a 200 status code                               │
 * │   Then the response should be empty "false"                             │
 * │   Then I check response has property                                    │
 * │     | field       | value                      |                        │
 * │     | id          | 41001                      |                        │
 * │     | description | F63IP DURASPAR IP 3.5 Test |                        │
 * └─────────────────────────────────────────────────────────────────────────┘
 * 
 * 💾 DATA PERSISTENCE:
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ I save the response under the key "{key}" to "{file}"                  │
 * │                                                                          │
 * │ Example:                                                                 │
 * │   Then I save the response under the key "batchId" to "output/createdBatch" │
 * └─────────────────────────────────────────────────────────────────────────┘
 * 
 * 🔧 COMPLETE SCENARIO EXAMPLES:
 * 
 * Example 1: Simple CRUD Operation
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ Scenario: Create and validate a batch                                   │
 * │   Given I set the "PMP_BATCH" endpoint to "batches"                     │
 * │   And I set the request payload "createBatch" from the json file "input/batchData" │
 * │   When I send "post" request                                            │
 * │   Then I should receive a 201 status code                               │
 * │   And the response should be empty "false"                              │
 * │   And I save the response under the key "newBatch" to "output/batchResponse" │
 * └─────────────────────────────────────────────────────────────────────────┘
 * 
 * Example 2: Request with Custom Headers
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ Scenario: Get panel data with custom user context                       │
 * │   Given I set the "PMP_PANEL" endpoint to "1206827/ColorVisualization"  │
 * │   When I perform "get" request with Header                              │
 * │     | X-UserId   | 120    |                                             │
 * │     | GCP-UserId | 999999 |                                             │
 * │   Then I should receive a 200 status code                               │
 * │   And I check response has property                                     │
 * │     | field | value   |                                                  │
 * │     | id    | 1206827 |                                                  │
 * └─────────────────────────────────────────────────────────────────────────┘
 * 
 * Example 3: Chained API Calls
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ Scenario: Create batch and then update it                               │
 * │   # Step 1: Create batch                                                │
 * │   Given I set the "PMP_BATCH" endpoint to "batches"                     │
 * │   And I set the request payload "createBatch" from the json file "input/batchData" │
 * │   When I send "post" request                                            │
 * │   Then I should receive a 201 status code                               │
 * │   And I save the response under the key "batchId" to "output/newBatch"  │
 * │                                                                          │
 * │   # Step 2: Update the created batch                                    │
 * │   Given I set "batchId" as parameter from "output/newBatch" json file   │
 * │   And I set the request payload "updateBatch" from the json file "input/batchData" │
 * │   When I send a "put" request with Header and parameter "/update"       │
 * │     | X-UserId | 214107 |                                               │
 * │   Then I should receive a 200 status code                               │
 * └─────────────────────────────────────────────────────────────────────────┘
 * 
 * ==================== END OF USAGE EXAMPLES ====================
 */

import { expect } from '@playwright/test';
import { storeResponse } from '../../../support/commands/JsonHelper';
import { Given, When, Then } from '../../../support/utils/fixtures';

const LOG_PREFIX = '[AUT][Generic-API]';

// ==================== ENDPOINT CONFIGURATION ====================

/**
 * Sets the API endpoint dynamically with optional path
 * @example I set the "PMP_FORMULA" endpoint to "users/123"
 * @example I set the "PMP_FORMULA" endpoint
 */
Given(/^I set the "([^\"]*)" endpoint(?:\s+to\s+"([^\"]*)")?$/, async function ({ apiHelper }, service: string, endpoint?: string) {
    const url = process.env[service];
    if (!url) throw new Error(`${LOG_PREFIX} env var '${service}' undefined`);
    const fullEndpoint = endpoint || '';
    apiHelper.setEndpoint(url + fullEndpoint);
    console.log(`${LOG_PREFIX} endpoint configured service='${service}' path='${fullEndpoint}'`);

});

// ==================== REQUEST PREPARATION ====================

/**
 * Load request payload from JSON file
 * @example I set the request payload "createBatch" from the json file "input/batchData"
 */
Given('I set the request payload {string} from the json file {string}', async function ({ apiHelper }, payload: string, fileName: string) {
    this.requestPayload = await apiHelper.getRequestPayload(fileName, payload);
    console.log(`${LOG_PREFIX} payload loaded file='${fileName}' key='${payload}'`);
});

/**
 * Set URL parameter from JSON file
 * @example I set "ufn" as parameter from "output/ufn" json file
 */
Given('I set {string} as parameter from {string} json file', async function ({ apiHelper }, payload: string, fileName: string) {
    this.params = await apiHelper.getRequestPayload(fileName, payload);
    console.log(`${LOG_PREFIX} parameter loaded file='${fileName}' key='${payload}' value='${this.params}'`);
});

// ==================== REQUEST EXECUTION ====================

/**
 * Send POST/PATCH/PUT request without custom headers
 * @example I send "post" request
 */
When('I send {string} request', async function ({ apiHelper }, method: string) {
    this.response = await apiHelper.postRequest(method, this.requestPayload);
    console.log(`${LOG_PREFIX} ${method.toUpperCase()} status='${this.response.status()}'`);
});

/**
 * Send POST/PATCH/PUT request with custom headers and optional parameter
 * @example I send a "post" request with Header and parameter "/copy"
 * @example I send a "post" request with Header
 */
When(/^I send a "([^"]*)" request with Header(?:\s+and\s+parameter\s+"([^"]*)")?$/, async function ({ apiHelper }, method: string, parameter?: string, dataTable?) {
    const param = parameter || '';
    const finalParam = this.params === undefined ? param : this.params + param;
    this.response = await apiHelper.postRequest(method, this.requestPayload, finalParam, dataTable);
    console.log(`${LOG_PREFIX} ${method.toUpperCase()} hdr status='${this.response.status()}' param='${finalParam}'`);
});

/**
 * Send GET/DELETE request without custom headers
 * @example I perform "get" request with parameter "1580"
 * @example I perform "get" request
 */
When(/^I perform "([^"]*)" request(?:\s+with\s+parameter\s+"([^"]*)")?$/, async function ({ apiHelper }, method: string, parameter?: string) {
    const param = parameter || '';
    const finalParam = this.params === undefined ? param : this.params + param;
    this.response = await apiHelper.getRequest(method, finalParam);
    console.log(`${LOG_PREFIX} ${method.toUpperCase()} status='${this.response.status()}' param='${finalParam}'`);
});

/**
 * Send GET/DELETE request with custom headers and optional parameter
 * @example I perform "get" request with Header and parameter "/copy"
 * @example I perform "get" request with Header
 */
When(/^I perform "([^"]*)" request with Header(?:\s+and\s+parameter\s+"([^"]*)")?$/, async function ({ apiHelper }, method: string, parameter?: string, dataTable?) {
    const param = parameter || '';
    const finalParam = this.params === undefined ? param : this.params + param;
    this.response = await apiHelper.getRequest(method, finalParam, dataTable);
    console.log(`${LOG_PREFIX} ${method.toUpperCase()} hdr status='${this.response.status()}' param='${finalParam}'`);
});

// ==================== RESPONSE VALIDATION ====================

/**
 * Validate HTTP status codes
 * @example I should receive a 200 status code
 */
Then('I should receive a {int} status code', async function ({ }, expectedStatusCode: number) {
    const actualStatusCode = this.response.status();
    expect(actualStatusCode).toBe(expectedStatusCode);
    console.log(`${LOG_PREFIX} status ok expected='${expectedStatusCode}' actual='${actualStatusCode}'`);
});

/**
 * Check if response is empty or contains data
 * @example Then the response should be empty "false"
 * @example Then the response should be empty "true"
 */
Then('the response should be empty {string}', async function ({ apiHelper }, checkResponse: any) {
    let responseData: any;
    try { responseData = await this.response.json(); } catch { responseData = await this.response.text(); }
    await apiHelper.genericResponseValidation(checkResponse, responseData);
    console.log(`${LOG_PREFIX} emptiness validated expected='${checkResponse}'`);
});

/**
 * Alternative method to check if response is not empty
 * @example Then the response should not be empty "true"
 */
Then('the response should not be empty {string}', async function ({ apiHelper }, checkResponse: any) {
    const body = await this.response.json();
    await apiHelper.genericResponseValidation(checkResponse, body);
    console.log(`${LOG_PREFIX} non-emptiness validated expected='${checkResponse}'`);
});

/**
 * Validate response fields against expected values using DataTable
 * @example
 * Then I check response has property
 *   | field       | value                      |
 *   | id          | 41001                      |
 *   | description | F63IP DURASPAR IP 3.5 Test |
 */
Then('I check response has property', async function ({ apiHelper }, datatable) {
    await apiHelper.validateResponse(datatable);
    console.log(`${LOG_PREFIX} property validation completed`);
});

// ==================== DATA PERSISTENCE ====================

/**
 * Save response to JSON file for use in subsequent tests
 * @example I save the response under the key "multiAbortStatus" to "output/pmpAbortClose"
 */
Then('I save the response under the key {string} to {string}', async function ({ }, property: string, fileName: string) {
    const responseData = await this.response.json();
    await storeResponse(property, fileName, responseData);
    console.log(`${LOG_PREFIX} saved response key='${property}' file='${fileName}.json'`);
});