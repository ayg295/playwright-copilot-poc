/**
 * ApiHelper - API Testing Utility for Playwright
 * 
 * Provides unified interface for HTTP requests with custom header support via DataTables.
 * 
 * Features:
 * - GET/POST/PUT/PATCH/DELETE methods with optional headers
 * - Automatic JSON handling and serialization
 * - Response validation and assertions
 * - Token generation and management
 * - DataTable normalization for Cucumber integration
 * 
 * @example
 * // Simple GET request
 * apiHelper.setEndpoint('https://api.example.com/users');
 * const response = await apiHelper.getRequest('GET', '/123');
 * 
 * // GET with custom headers
 * const response = await apiHelper.getRequest('GET', '/123', headerTable);
 * 
 * // POST with payload
 * const response = await apiHelper.postRequest('POST', { name: 'John' });
 */

import { APIRequestContext, APIResponse, expect } from "@playwright/test";
import { DataTable } from "playwright-bdd";
import { readJson, storeResponse } from "./JsonHelper";

export default class ApiHelper {
    endpoint: string = '';
    response: APIResponse | undefined;
    accessToken: string | undefined;

    constructor(private request: APIRequestContext) { }

    // ==================== ENDPOINT AND PAYLOAD MANAGEMENT ====================

    /**
     * Load and deep-clone a request payload from a JSON fixture file.
     *
     * Deep-cloning ensures each test gets an independent copy so mutations
     * in one test do not leak into another (test isolation).
     *
     * @param fileName - Fixture file path relative to fixtures root (e.g. `"input/batchData"`)
     * @param payload  - Top-level key to extract from the JSON file
     * @returns Deep-cloned payload object
     * @throws If the file cannot be read, the key is missing, or the value is not a plain object
     *
     * @example
     * // input/batchData.json → { "createBatch": { "amount": 100 } }
     * const body = await apiHelper.getRequestPayload('input/batchData', 'createBatch');
     * // body → { amount: 100 }  (independent copy — safe to mutate per test)
     */
    async getRequestPayload(fileName: string, payload: string): Promise<Record<string, unknown>> {
        const data = await readJson(fileName, payload);
        if (data === null || typeof data !== 'object' || Array.isArray(data)) {
            throw new Error(`Payload "${payload}" not found or is not an object in "${fileName}.json"`);
        }
        return JSON.parse(JSON.stringify(data)) as Record<string, unknown>;
    }

    /**
     * Set base API endpoint URL
     * @param url - Base URL for API requests
     */
    public setEndpoint(url: string): string {
        this.endpoint = url;
        return this.endpoint;
    }

    private isDebugEnabled(): boolean {
        return process.env.DEBUG_MODE === "true";
    }

    private debug(message: string): void {
        if (!this.isDebugEnabled()) {
            return;
        }
        process.stdout.write(`[ApiHelper] ${message}\n`);
    }

    // ==================== HTTP REQUEST METHODS ====================

    /**
     * Unified GET/DELETE request method with optional custom headers
     * @param method - HTTP method (GET, DELETE)
     * @param parameter - URL parameter (optional)
     * @param dataTable - Custom headers DataTable (optional)
     * @param timeout - Timeout in ms (default: 60000)
     * 
     * @example
     * // Simple GET
     * await apiHelper.getRequest('GET');
     * 
     * // GET with ID parameter
     * await apiHelper.getRequest('GET', '/123');
     * 
     * // GET with custom headers
     * await apiHelper.getRequest('GET', '/users/123', headerTable);
     * // Where headerTable is:
     * // | X-UserId | 214107 |
     * 
     * // DELETE request
     * await apiHelper.getRequest('DELETE', '/users/123');
     */
    async getRequest(method: string, parameter?: string, dataTable?: DataTable, timeout = 60000): Promise<APIResponse> {
        const url = this.endpoint + (parameter || '');
        const options: { method: string; timeout: number; headers?: Record<string, string> } = { method, timeout };

        if (dataTable) {
            options.headers = this.normalizeDataTable(dataTable);
            this.debug(`Custom headers: ${Object.keys(options.headers).join(', ')}`);
        }

        this.response = await this.request.fetch(url, options);
        this.debug(`${method} ${this.response.status()} - ${url}`);
        return this.response;
    }

    /**
     * Unified POST/PUT/PATCH request method with optional custom headers
     * @param method - HTTP method (POST, PUT, PATCH)
     * @param data - Request payload
     * @param parameter - URL parameter (optional)
     * @param dataTable - Custom headers DataTable (optional)
     * @param url - Override complete URL (optional)
     * @param timeout - Timeout in ms (default: 60000)
     * 
     * @example
     * // Simple POST
     * await apiHelper.postRequest('POST', { name: 'John', email: 'john@test.com' });
     * 
     * // POST with URL parameter
     * await apiHelper.postRequest('POST', payload, '/123/update');
     * 
     * // POST with custom headers
     * await apiHelper.postRequest('POST', payload, '', headerTable);
     * // Where headerTable is:
     * // | X-UserId   | 214107 |
     * // | GCP-UserId | 999999 |
     * 
     * // PUT request
     * await apiHelper.postRequest('PUT', updateData, '/users/123');
     */
    async postRequest(method: string, data: Record<string, unknown>, parameter?: string, dataTable?: DataTable, url?: string, timeout = 60000): Promise<APIResponse> {
        const targetUrl = url || this.endpoint + (parameter || '');
        const headers: Record<string, string> = {};

        if (dataTable) {
            Object.assign(headers, this.normalizeDataTable(dataTable));
            this.debug(`Custom headers: ${Object.keys(headers).join(', ')}`);
        }

        this.response = await this.request.fetch(targetUrl, {
            method,
            data,
            headers,
            timeout,
        });
        this.debug(`${method} ${this.response.status()} - ${targetUrl}`);
        return this.response;
    }

    // ==================== RESPONSE HANDLING ====================

    /**
     * Get the last API response received
     */
    public getResponse(): APIResponse | undefined {
        return this.response;
    }

    /**
     * Save API response to JSON file for later use
     * @param property - Key name for stored data
     * @param fileName - File name (e.g., "output/users")
     * @example
     * await apiHelper.saveResponse('userList', 'output/users');
     */
    async saveResponse(property: string, fileName: string): Promise<APIResponse> {
        const response = this.getResponse();
        if (!response) {
            throw new Error('No response available to save');
        }

        const data = await response.json();
        await storeResponse(property, fileName, data);
        this.debug(`Saved to ${fileName}.${property}`);
        return response;
    }

    // ==================== RESPONSE VALIDATION ====================

    /**
     * Validate if response is empty or contains data
     * @param checkResponse - Flag: true/"true" expects empty, false/"false" expects data
     * @param data - Response data to validate
     * 
     * isEmpty() logic flow:
     *   isEmpty([])         → Is array? YES → return true (length is 0)
     *   isEmpty([1,2])      → Is array? YES → return false (has items)
     *   isEmpty({})         → Is object? YES → return true (no keys)
     *   isEmpty({ id: 1 })  → Is object? YES → return false (has 1 key)
     *   isEmpty("  ")       → Is string? YES → return true (only whitespace)
     *   isEmpty("hello")    → Is string? YES → return false (has content)
     *   isEmpty(null)       → return true
     *   isEmpty(undefined)  → return true
     */
    async genericResponseValidation(checkResponse: boolean | string, data: unknown) {
        const isEmpty = (value: unknown): boolean => {
            if (Array.isArray(value)) return value.length === 0;
            if (typeof value === 'object' && value !== null) return Object.keys(value).length === 0;
            if (typeof value === 'string') return value.trim().length === 0;
            return value === undefined || value === null;
        };

        const summarizeValue = (value: unknown): string => {
            if (Array.isArray(value)) return `array(length=${value.length})`;
            if (typeof value === 'object' && value !== null) return `object(keys=${Object.keys(value).join(',')})`;
            if (typeof value === 'string') return `string(length=${value.length})`;
            return String(value);
        };

        const logResponse = (message: string, value: unknown) => {
            this.debug(`${message}: ${summarizeValue(value)}`);
        };

        const shouldBeEmpty = checkResponse === "true" || checkResponse === true;

        if (shouldBeEmpty) {
            expect(isEmpty(data)).toBe(true);
            logResponse('Response is empty as expected', data);
        } else {
            expect(data).not.toBeNull();
            expect(isEmpty(data)).toBe(false);
            logResponse('Response contains data as expected', data);
        }
    }

    /**
     * Validate response fields against expected values using DataTable
     * 
     * NOTE: Both actual and expected values are converted to strings for comparison.
     * This is intentional for DataTable flexibility since Cucumber DataTables always
     * provide string values. This means: number 123 WILL match string "123".
     * For strict type checking, use direct assertions on response.json() instead.
     * 
     * @param datatable - DataTable with field/value pairs
     * @example
     * | field       | value                      |
     * | id          | 41001                      |
     * | description | F63IP DURASPAR IP 3.5 Test |
     */
    async validateResponse(dataTable: DataTable) {
        const response = this.getResponse();
        if (!response) throw new Error('No response available for validation');

        const body = await response.json();
        const fields = dataTable.hashes();

        for (const { field, value } of fields) {
            const actual = String(body[field]);
            const expected = String(value);
            expect(actual).toBe(expected);
            this.debug(`Validated ${field}: ${actual}`);
        }

        this.debug(`All ${fields.length} fields validated`);
    }

    // ==================== AUTHENTICATION AND TOKEN MANAGEMENT ====================

    /**
     * Retrieve OAuth2 token configuration from environment variables
     * @param dataTable - DataTable with 4 env var keys: clientId, clientSecret, grantType, scope
     * @example
     * | Key                    |
     * | CLIENT_ID_ENV_VAR      |
     * | CLIENT_SECRET_ENV_VAR  |
     * | GRANT_TYPE_ENV_VAR     |
     * | SCOPE_ENV_VAR          |
     * Returns: { clientId, clientSecret, grantType, scope }
     */
    async getTokenDetailsEnv(dataTable: DataTable) {
        const keys = ['clientId', 'clientSecret', 'grantType', 'scope'] as const;
        const rows = dataTable.hashes();
        if (rows.length < 4) {
            throw new Error(`DataTable must have 4 rows for: ${keys.join(', ')}`);
        }
        const values = keys.map((key, i) => {
            const envKey = rows[i]['Key'];
            const value = process.env[envKey];
            if (!value) throw new Error(`Missing env variable: ${envKey}`);
            return value;
        });
        this.debug('Token details retrieved from environment');
        return {
            clientId: values[0],
            clientSecret: values[1],
            grantType: values[2],
            scope: values[3]
        };
    }

    /**
     * Generate OAuth2 access token using client credentials flow
     * @param dataTable - DataTable with environment variable keys
     * @param fileName - File name to save token
     * @example
     * const token = await apiHelper.generateToken(tokenTable, 'auth/accessToken');
     */
    async generateToken(dataTable: DataTable, fileName: string): Promise<string> {
        const { clientId, clientSecret, grantType, scope } = await this.getTokenDetailsEnv(dataTable);

        const response = await this.request.post(this.endpoint, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            data: new URLSearchParams({
                client_id: clientId,
                client_secret: clientSecret,
                grant_type: grantType,
                scope: scope
            }).toString(),
        });

        if (!response.ok()) {
            throw new Error(`Token generation failed: ${response.status()} - ${await response.text()}`);
        }

        const { access_token } = await response.json();
        if (!access_token) throw new Error('No access_token in response');

        this.accessToken = access_token;
        await storeResponse('token', fileName, access_token);
        this.debug(`Token generated and saved to ${fileName}`);
        return access_token;
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Normalize DataTable inputs into consistent key-value object
     * Handles various DataTable formats from Cucumber scenarios
     * @private
     */
    private normalizeDataTable(dataTable: DataTable): Record<string, string> {
        if (!dataTable) {
            return {};
        }

        try {
            // Cucumber DataTable with rowsHash method
            if (typeof dataTable === 'object' && 'rowsHash' in dataTable && typeof dataTable.rowsHash === 'function') {
                const normalized = dataTable.rowsHash();
                this.debug(`Normalized DataTable via rowsHash: ${Object.keys(normalized).length} headers`);
                return normalized;
            }

            // Cucumber DataTable with hashes method
            if (typeof dataTable === 'object' && 'hashes' in dataTable && typeof dataTable.hashes === 'function') {
                const hashes = dataTable.hashes();
                if (Array.isArray(hashes) && hashes.length > 0) {
                    const normalized = hashes[0];
                    this.debug(`Normalized DataTable via hashes: ${Object.keys(normalized).length} headers`);
                    return normalized;
                }
            }

            this.debug(`Unrecognized dataTable format: ${typeof dataTable}`);
            return {};

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.debug(`Error normalizing dataTable: ${errorMessage}`);
            return {};
        }
    }
}