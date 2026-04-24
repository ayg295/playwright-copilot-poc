import { fileURLToPath } from 'url';
import * as fs from 'fs';
import * as path from 'path';
import chalk from 'chalk';

const FIXTURES_PATH = fileURLToPath(new URL('../../fixtures', import.meta.url));


/** 
 * Builds full path and ensures directory exists (handles race conditions).
 * @param fileName - File path relative to fixtures (e.g., "output/batch")
 * @returns Full file path with .json extension
 */
async function getFilePath(fileName: string): Promise<string> {
    const filePath = path.join(FIXTURES_PATH, `${fileName}.json`);
    try {
        await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
    } catch (error: unknown) {
        // Ignore EEXIST - another process created it (race condition in parallel tests)
        if (error instanceof Error && 'code' in error && error.code !== 'EEXIST') throw error;
    }
    return filePath;
}

/** 
 * Reads and parses a JSON file. Throws on missing file or invalid JSON.
 * Callers are responsible for handling errors according to their own contract.
 * @param filePath - Full path to JSON file
 * @returns Parsed JSON object
 * @throws If the file cannot be read or the content is not valid JSON
 */
async function readJsonFile(filePath: string): Promise<Record<string, unknown>> {
    const content = await fs.promises.readFile(filePath, 'utf-8');
    return JSON.parse(content) as Record<string, unknown>;
}

// ==================== EXPORTED FUNCTIONS ====================

/**
 * storeResponse - Overwrites/Creates a JSON file with a single property.
 * Ideal for storing the full result of an API call for a specific scenario.
 * 
 * @param property - Key name to store the data under
 * @param fileName - Target file (e.g., "auth/token")
 * @param response - The data object to store
 * 
 * @usage
 * await storeResponse("token", "auth/accessToken", "eyJhbG...");
 * // Result: src/fixtures/auth/accessToken.json -> { "token": "eyJhbG..." }
 * @example
 * // In step definitions:
 * // And I store response as "batchDetails" in "output/batchResponse"
 * await storeResponse("batchDetails", "output/batchResponse", this.response);
 */
export async function storeResponse(property: string, fileName: string, response: unknown): Promise<void> {
    try {
        const filePath = await getFilePath(fileName);
        const data = { [property]: response };
        await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
        process.stdout.write(`[FS-Helper] Created: ${fileName}.json (Property: ${property})\n`);
    } catch (error) {
        process.stderr.write(chalk.red(`[FS-Helper] Error writing ${fileName}.json: ${error instanceof Error ? error.message : String(error)}\n`));
    }
}

/**
 * Read a specific property from a JSON file.
 * 
 * File structure: src/fixtures/{fileName}.json
 * 
 * @param fileName - File path relative to fixtures (e.g., "input/batchData")
 * @param property - The property key to extract from the JSON
 * @returns Promise resolving to the value of the specified property, or null if not found
 * 
 * @example
 * // Reads "closeBatch" property from src/fixtures/input/batchData.json
 * const data = await readJson("input/batchData", "closeBatch");
 * 
 * @example
 * // In step definitions:
 * // And I set "closeBatch" data as request from "input/batchData" json file
 * this.requestBody = await readJson("input/batchData", "closeBatch");
 */
export async function readJson(fileName: string, property: string): Promise<unknown> {
    try {
        const filePath = path.join(FIXTURES_PATH, `${fileName}.json`);
        const data = await readJsonFile(filePath);
        return data[property] ?? null;
    } catch (error) {
        process.stderr.write(chalk.red(`Error reading ${fileName}.json: ${error instanceof Error ? error.message : String(error)}\n`));
        return null;
    }
}

/**
 * Update or add a property in an existing JSON file (preserves other data).
 * If file doesn't exist, creates it with the single property.
 * 
 * File structure: src/fixtures/{fileName}.json
 * 
 * @param property - The property key to store/update
 * @param fileName - File path relative to fixtures (e.g., "output/AbortClose")
 * @param value - The value to store under the property key
 * 
 * @example
 * // Adds/updates "status" in src/fixtures/output/AbortClose.json
 * // Existing: { "batchId": "123" }
 * // After:    { "batchId": "123", "status": "processing" }
 * await readWriteJson("status", "output/AbortClose", "processing");
 * 
 * @example
 * // In step definitions:
 * // And I save "multiAbortStatus" as "processing" in "output/AbortClose"
 * await readWriteJson("multiAbortStatus", "output/AbortClose", "processing");
 */
export async function readWriteJson(property: string, fileName: string, value: unknown): Promise<void> {
    try {
        const filePath = await getFilePath(fileName);
        let data: Record<string, unknown> = {};
        try { data = await readJsonFile(filePath); } catch (error: unknown) {
            // Only ignore "file not found" — rethrow permission errors, invalid JSON, etc.
            if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
                data = {};
            } else {
                throw error;
            }
        }
        data[property] = value;
        await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
        process.stdout.write(chalk.green(`[AUT] Saved "${property}": "${value}"\n`));
    } catch (error) {
        process.stderr.write(chalk.red(`Error saving ${property}: ${error instanceof Error ? error.message : String(error)}\n`));
    }
}

/**
 * Extract specific keys from a JSON object using dot notation paths.
 * Supports nested access and array indices.
 * 
 * @param jsonData - The JSON object to extract keys from
 * @param keyPaths - Array of key paths to extract (supports dot notation and array indices)
 * @returns Object containing the extracted key-value pairs
 * 
 * @example
 * // Given JSON: { "user": { "id": 123 }, "items": [{ "name": "Paint" }] }
 * extractKeysFromJson(data, ["user.id", "items[0].name"]);
 * // Returns: { "user.id": 123, "items[0].name": "Paint" }
 * 
 * @example
 * // In step definitions:
 * // And I extract given Keys from json for parameter
 * //   | keys     |
 * //   | userId   |
 * //   | batchId  |
 * this.keys = extractKeysFromJson(this.params, ["userId", "batchId"]);
 */
export function extractKeysFromJson(jsonData: Record<string, unknown>, keyPaths: string[]): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    for (const keyPath of keyPaths) {
        const keys = keyPath.replace(/\[(\d+)\]/g, '.$1').split('.');
        let value: unknown = jsonData;

        for (const key of keys) {
            value = (value as Record<string, unknown>)?.[key];
            if (value === undefined) break;
        }

        if (value !== undefined) {
            result[keyPath] = value;
        }
    }

    return result;
}