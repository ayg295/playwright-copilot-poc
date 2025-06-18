import chalk from 'chalk';
import * as fs from 'fs';


// Store response in a JSON file. Provide FileName and Key
export async function storeResponse(property, fileName: any, response) {
    try {
        const filePath = `src/support/fixtures/${fileName}.json`;
        const responseData = { [property]: response };
        fs.writeFileSync(filePath, JSON.stringify(responseData), 'utf-8');
    } catch (error) {
        console.error(chalk.red(`Error writing to file ${fileName}.json:`, error));
    }
}

// Read response in a JSON file. Provide FileNae and Payload
export async function readJson(fileName, payload) {
    const JsonFilePath = `src/support/fixtures/${fileName}.json`
    //console.log(chalk.green( "reading json: " + JsonFilePath)
    try {
        const data = fs.readFileSync(JsonFilePath, 'utf-8');
        const parsedData = JSON.parse(data);
        return parsedData[payload];
    } catch (error) {
        console.error(chalk.red("Payload not found or error reading JSON file:", error));
        return null;
    }
}

// send in the key you want to extract from the JSON
export function extractKeysFromJson(jsonData: any, keyPaths: string[]) {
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
// Store and Read response in and from a JSON file. Provide key(property) FileName and value(text)
export async function readwriteJson(property, fileName: any, text: any) {
    try {
        const JsonFilePath = `src/support/fixtures/${fileName}.json`
        // Read existing data or initialize an empty object
        let data: Record<string, string> = {};
        if (fs.existsSync(JsonFilePath)) {
            const fileContent = fs.readFileSync(JsonFilePath, 'utf-8');
            data = JSON.parse(fileContent);
        }
        // Add or update the keys for the scenario
        data[property] = text;
        // Write the updated data back to the file
        fs.writeFileSync(JsonFilePath, JSON.stringify(data, null, 2), 'utf-8');
        console.log(chalk.green(`${property}: "${text}" has been saved.`));
    } catch (error) {
        console.error(chalk.red(`Error saving ${property}: ${error.message}`));
    }
}