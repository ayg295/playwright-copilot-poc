import chalk from 'chalk';
import * as fs from 'fs';
import * as path from 'path';

// Helper function to ensure directory exists
function ensureDirectoryExists(filePath: string): void {
    const dir = path.dirname(filePath);
    try {
        fs.mkdirSync(dir, { recursive: true });
    } catch (error) {
        // Directory already exists or error creating it
        if (error.code !== 'EEXIST') {
            throw error;
        }
    }
}

// Example: src/fixtures/batch/batch.json
// batch will be the folder and batch.json is the file
// On test provide batch/batch.json (folder and FileName)
// When I make a "post" using "batch/batchDetailResponse" as input

/**
 * Store response in a JSON file. Provide FileName and Key
 * @param property - The property key to store the response under
 * @param fileName - The file name/path (e.g., "output/pmpActuals" or "batch/batchData")
 * @param response - The response data to store
 * @example
 * await storeResponse("actualsData", "output/pmpActuals", responseData);
 */
export async function storeResponse(property: string, fileName: string, response: unknown) {
    try {
        const filePath = `src/fixtures/${fileName}.json`;
        ensureDirectoryExists(filePath);
        const responseData = { [property]: response };
        fs.writeFileSync(filePath, JSON.stringify(responseData, null, 2), 'utf-8');
        console.log('[AUT]', `Response for property "${property}" has been stored in ${fileName}.json`);
    } catch (error) {
        console.error(chalk.red(`Error writing to file ${fileName}.json:`, error));
    }
}

/**
 * Read response from a JSON file. Provide FileName and Payload
 * @param fileName - The file name/path to read from (e.g., "input/batchData")
 * @param payload - The property key to extract from the JSON
 * @returns The value of the specified payload key, or null if not found
 * @example
 * const data = await readJson("input/batchData", "closeBatch");
 */
export async function readJson(fileName: string, payload: string): Promise<any> {
    const JsonFilePath = `src/fixtures/${fileName}.json`;
    try {
        const data = fs.readFileSync(JsonFilePath, 'utf-8');
        const parsedData = JSON.parse(data);
        return parsedData[payload];
    } catch (error) {
        console.error(chalk.red("Payload not found or error reading JSON file:", error));
        return null;
    }
}

/**
 * Store and Read response in and from a JSON file. Provide key(property), FileName, and value(text)
 * @param property - The property key to store/update
 * @param fileName - The file name/path (e.g., "output/AbortClose")
 * @param text - The value to store under the property key
 * @example
 * await readWriteJson("multiAbortStatus", "output/AbortClose", "processing");
 */
export async function readWriteJson(property: string, fileName: string, text: string) {
    try {
        const JsonFilePath = `src/fixtures/${fileName}.json`;
        ensureDirectoryExists(JsonFilePath);
        // Read existing data or initialize an empty object
        let data: Record<string, string> = {};
        try {
            const fileContent = fs.readFileSync(JsonFilePath, 'utf-8');
            data = JSON.parse(fileContent);
        } catch (readError) {
            // File doesn't exist or is invalid - start with empty object
            data = {};
        }
        // Add or update the keys for the scenario
        data[property] = text;
        // Write the updated data back to the file
        fs.writeFileSync(JsonFilePath, JSON.stringify(data, null, 2), 'utf-8');
        console.log(`${property}: "${text}" has been saved.`);
    } catch (error) {
        console.error(chalk.red(`Error saving ${property}: ${error.message}`));
    }

}
/**
 * Extract specific keys from a JSON object
 * 
 * PREREQUISITE: Make sure to set the payload/request/data from JSON first using one of these steps:
 * hierarchy or abortBatch is "key" or "property name".
 * {
 *   "closeBatch": {           // ← This is the KEY/PROPERTY NAME
 *     "userId": 214107,       // ← These are nested properties
 *     "batchComments": "Playwright Test Close Batch"
 *   }
 * }
 * - And I set "hierarchy" parameter from "output/hierarchy" json file
 * - And I set "abortBatch" data as request from "input/batchData" json file  
 * - And I set request payload from "input/someFile" json file with key "someKey"
 * 
 * USAGE EXAMPLES:
 *  And I extract given Keys from json for parameter
 *    | keys                                                  |
 *    | userId              |
 * 
 * This step extracts the specified keys from the previously loaded JSON data (this.params)
 * and stores them in this.keys for use in subsequent API requests
 * 
 * @param jsonData - The JSON object to extract keys from
 * @param keyPaths - Array of key paths to extract (supports nested access with dot notation and array indices)
 * @returns Object containing the extracted key-value pairs
 * @example
 * const result = await extractKeysFromJson(jsonData, ["userId", "batchComments"]);
 */
export async function extractKeysFromJson(jsonData: any, keyPaths: string[]): Promise<Record<string, any>> {
    const result = {};
    try {
        keyPaths.forEach((path) => {
            const keys = path.replace(/\[(\d+)\]/g, '.$1').split('.'); // turns 'ingredients[0].id' into ['ingredients', '0', 'id']
            let current: any = jsonData;
            for (const key of keys) {
                if (current && key in current) {
                    current = current[key];
                } else {
                    current = undefined;
                    break;
                }
            }
            if (current !== undefined) {
                result[path] = current;
            }
        });
    } catch (error) {
        console.error(chalk.red('Error extracting keys from JSON:', error));
    }
    return result;
}

