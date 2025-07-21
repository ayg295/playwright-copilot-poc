import chalk from 'chalk' // Importing chalk for colored console output
import * as dotenv from 'dotenv' // Importing dotenv to load environment variables from .env files

// Function to load environment variables based on the ENV variable
/**
 * Loads environment variables from a file based on the ENV variable.
 * If ENV is set, attempts to load './src/env/{ENV}.env'.
 * Logs errors in red if loading fails or ENV is not set.
 */
export const getEnv = () => {
    const env = process.env.ENV;
    if (env) {
        const envPath = `./src/env/${env}.env`;
        try {
            const result = dotenv.config({ override: true, path: envPath });
            if (result.error) {
                throw result.error;
            }
        } catch (error) {
            console.error(chalk.red(`Failed to load env file: ${envPath}\n${error}`));
        }
    } else {
        console.error(chalk.red("Environment variable 'ENV' is not set."));
    }
}