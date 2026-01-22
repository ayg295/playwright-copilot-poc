import chalk from 'chalk';
import * as dotenv from 'dotenv';

/**
 * Loads environment variables from a .env file based on the ENV variable.
 * If ENV is not set, logs an error and throws.
 */
export const getEnv = () => {
    if (process.env.ENV) {
        // Load environment variables from the corresponding .env file
        dotenv.config({
            override: true,
            path: `./src/env/${process.env.ENV}.env`
        });
    } else {
        // Log error if ENV is not provided
        console.error(chalk.red("NO ENV PASSED!"));
        throw new Error("NO ENV PASSED!");
    }
}