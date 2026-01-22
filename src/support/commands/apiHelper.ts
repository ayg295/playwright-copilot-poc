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
import chalk from "chalk";
import { DataTable } from "playwright-bdd";
import { readJson, storeResponse } from "./JsonHelper";

export default class ApiHelper {
    endpoint: string;
    response: APIResponse | undefined;
    accessToken: any;

    constructor(private request: APIRequestContext) { }

    // ==================== ENDPOINT AND PAYLOAD MANAGEMENT ====================

    /**
     * Load request payload from JSON file with deep cloning for test isolation
     * @param fileName - JSON file name (e.g., "input/batchData")
     * @param payload - Payload key to extract
     * @returns Deep cloned payload object
     */
    async getRequestPayload(fileName: string, payload: string) {
        return JSON.parse(JSON.stringify(await readJson(fileName, payload)))
    }

    /**
     * Set base API endpoint URL
     * @param url - Base URL for API requests
     */
    public setEndpoint(url: string): string {
        this.endpoint = url;
        return this.endpoint;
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
        const options: any = { method, timeout };

        if (dataTable) {
            options.headers = this.normalizeDataTable(dataTable);
            console.log('[ApiHelper] Custom headers:', Object.keys(options.headers).join(', '));
        }

        this.response = await this.request.fetch(url, options);
        console.log(`[ApiHelper] ${method} ${this.response.status()} - ${url}`);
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
    async postRequest(method: string, data: any, parameter?: string, dataTable?: DataTable, url?: string, timeout = 60000): Promise<APIResponse> {
        const targetUrl = url || this.endpoint + (parameter || '');
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };

        if (dataTable) {
            Object.assign(headers, this.normalizeDataTable(dataTable));
            console.log('[ApiHelper] Custom headers:', Object.keys(headers).filter(k => k !== 'Content-Type').join(', '));
        }

        this.response = await this.request.fetch(targetUrl, {
            method,
            data: typeof data === 'string' ? data : JSON.stringify(data),
            headers,
            timeout,
        });
        console.log(`[ApiHelper] ${method} ${this.response.status()} - ${targetUrl}`);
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
        console.log(`[ApiHelper] Saved to ${fileName}.${property}`);
        return response;
    }

    // ==================== RESPONSE VALIDATION ====================

    /**
     * Validate if response is empty or contains data
     * @param checkResponse - Flag: true/"true" expects empty, false/"false" expects data
     * @param data - Response data to validate
     */
    async genericResponseValidation(checkResponse: any, data: any) {
        const isEmpty = (value: any): boolean => {
            if (Array.isArray(value)) return value.length === 0;
            if (typeof value === 'object' && value !== null) return Object.keys(value).length === 0;
            if (typeof value === 'string') return value.trim().length === 0;
            return value === undefined || value === null;
        };

        const logResponse = (message: string, value: any) => {
            console.log(`[ApiHelper] ${message}:`, JSON.stringify(value, null, 2));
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
     * @param datatable - DataTable with field names and expected values
     * @example
     * | field       | value                      |
     * | id          | 41001                      |
     * | description | F63IP DURASPAR IP 3.5 Test |
     */
    async validateResponse(datatable: DataTable) {
        const response = this.getResponse();
        if (!response) {
            throw new Error('No response available for validation');
        }

        const responseBody = await response.json();
        const expectedData = datatable.hashes();
        
        console.log(`[ApiHelper] Validating ${expectedData.length} fields`);

        for (const { field, value } of expectedData) {
            const expected = String(value);
            const actual = String(responseBody[field]);

            if (expected !== actual) {
                console.error(`[ApiHelper] ❌ ${field}: expected '${expected}', got '${actual}'`);
                throw new Error(`Validation failed for ${field}: expected '${expected}', got '${actual}'`);
            }

            console.log(`[ApiHelper] ✅ ${field}: ${actual}`);
        }

        console.log(`[ApiHelper] ✅ All ${expectedData.length} fields validated`);
    }

    // ==================== AUTHENTICATION AND TOKEN MANAGEMENT ====================

    /**
     * Retrieve OAuth2 token configuration from environment variables
     * @param dataTable - DataTable with environment variable keys
     * @returns Object with Client_id, Client_secret, Grant_type, and Scope
     * @example
     * | Key |
     * | CLIENT_ID_ENV_VAR |
     * | CLIENT_SECRET_ENV_VAR |
     */
    async getTokenDetailsENV(dataTable: DataTable): Promise<{
        Client_id: string;
        Client_secret: string;
        Grant_type: string;
        Scope: string;
    }> {
        const data = dataTable.hashes() || [];

        if (data.length < 4) {
            throw new Error('DataTable must contain at least 4 rows for Client_id, Client_secret, Grant_type, and Scope');
        }

        // Retrieve from environment variables
        const Client_id = process.env[data[0]['Key']];
        const Client_secret = process.env[data[1]['Key']];
        const Grant_type = process.env[data[2]['Key']];
        const Scope = process.env[data[3]['Key']];

        // Validate all required variables are set
        const missingVars = [];
        if (!Client_id) missingVars.push(data[0]['Key']);
        if (!Client_secret) missingVars.push(data[1]['Key']);
        if (!Grant_type) missingVars.push(data[2]['Key']);
        if (!Scope) missingVars.push(data[3]['Key']);

        if (missingVars.length > 0) {
            throw new Error(`Missing environment variables: ${missingVars.join(', ')}`);
        }

        console.log(`[ApiHelper] Token details retrieved from environment variables`);
        return { Client_id, Client_secret, Grant_type, Scope };
    }

    /**
     * Generate OAuth2 access token using client credentials flow
     * @param dataTable - DataTable with environment variable keys
     * @param fileName - File name to save token
     * @returns Generated access token
     * @example
     * const token = await apiHelper.generateToken(tokenTable, 'auth/accessToken');
     */
    async generateToken(dataTable: DataTable, fileName: string): Promise<string | undefined> {
        const { Client_id, Client_secret, Grant_type, Scope } = await this.getTokenDetailsENV(dataTable);

        console.log(`[ApiHelper] Generating access token using client credentials`);

        try {
            const data = new URLSearchParams();
            data.append('Client_id', Client_id);
            data.append('client_secret', Client_secret);
            data.append('grant_type', Grant_type);
            data.append('scope', Scope);

            const response = await this.request.post(this.endpoint, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                data: data.toString(),
            });

            if (!response.ok()) {
                const errorBody = await response.text();
                throw new Error(`Token generation failed with status ${response.status()}: ${errorBody}`);
            }

            const json = await response.json();
            this.accessToken = json.access_token;

            if (!this.accessToken) {
                throw new Error('No access_token found in response');
            }

            await storeResponse('token', fileName, this.accessToken);
            console.log(`[ApiHelper] ✅ Access token generated and saved to ${fileName}`);
            return this.accessToken;
        } catch (error) {
            console.error(chalk.red('[ApiHelper] Token generation failed:', error));
            throw error;
        }
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Normalize DataTable inputs into consistent key-value object
     * Handles various DataTable formats from Cucumber scenarios
     * @private
     */
    private normalizeDataTable(dataTable: any): Record<string, string> {
        if (!dataTable) {
            return {};
        }

        try {
            // Cucumber DataTable with rowsHash method
            if (typeof dataTable === 'object' && 'rowsHash' in dataTable && typeof dataTable.rowsHash === 'function') {
                const normalized = dataTable.rowsHash();
                console.log(`[ApiHelper] Normalized DataTable via rowsHash: ${Object.keys(normalized).length} headers`);
                return normalized;
            }

            // Cucumber DataTable with hashes method
            if (typeof dataTable === 'object' && 'hashes' in dataTable && typeof dataTable.hashes === 'function') {
                const hashes = dataTable.hashes();
                if (Array.isArray(hashes) && hashes.length > 0) {
                    const normalized = hashes[0];
                    console.log(`[ApiHelper] Normalized DataTable via hashes: ${Object.keys(normalized).length} headers`);
                    return normalized;
                }
            }

            console.warn('[ApiHelper] Unrecognized dataTable format:', typeof dataTable);
            return {};

        } catch (error) {
            console.warn('[ApiHelper] Error normalizing dataTable:', error.message);
            return {};
        }
    }
}