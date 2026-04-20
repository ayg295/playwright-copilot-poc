import chalk from 'chalk';
import * as dotenv from 'dotenv';
import * as fs from 'fs';

/**
 * Loads environment variables from .env.default and .env.local files.
 * Replaces {env} placeholders with the target environment.
 * 
 * Supported patterns:
 *   {env}   → 'dev', 'qa', '' (empty for prod)
 *   {env}-  → 'dev-', 'qa-', '' (empty for prod, no orphan dash)
 *   {env}.  → 'dev.', 'qa.', '' (empty for prod, no orphan dot)
 * 
 * Examples:
 *   URL=www.{env}.something.com
 *     - ENV=dev  → www.dev.something.com
 *     - ENV=qa   → www.qa.something.com
 *     - ENV=prod → www.something.com
 * 
 *   API=https://{env}-service.com
 *     - ENV=dev  → https://dev-service.com
 *     - ENV=qa   → https://qa-service.com
 *     - ENV=prod → https://service.com
 * 
 * Usage: cross-env ENV=qa npm run test
 * If ENV is not set, defaults to 'qa'
 */
export const getEnv = () => {
    // Load base .env.default file (all non-sensitive configs)
    dotenv.config({
        path: './src/env/.env.default'
    });

    // Load local secrets/overrides (if exists)
    const localEnvPath = './src/env/.env.local';
    if (fs.existsSync(localEnvPath)) {
        dotenv.config({
            override: true,
            path: localEnvPath
        });
    } else {
        process.stdout.write(chalk.yellow('.env.local not found (using defaults or CI secrets)') + '\n');
    }

    // Get target environment (default to 'qa') and set it back to process.env.ENV
    const targetEnv = (process.env.ENV || 'qa').toLowerCase();

    // Validate environment value
    const validEnvs = ['dev', 'qa', 'prod'] as const;
    if (!validEnvs.includes(targetEnv as typeof validEnvs[number])) {
        throw new Error(
            chalk.red(`Invalid ENV value: "${targetEnv}". Allowed values: ${validEnvs.join(', ')}`)
        );
    }
    process.env.ENV = targetEnv as 'dev' | 'qa' | 'prod';

    // Replace {env} placeholders in all environment variables
    // For prod, placeholders become empty; for dev/qa, they get the env value
    const envValue = targetEnv === 'prod' ? '' : targetEnv;  // 'dev', 'qa', ''

    Object.keys(process.env).forEach(key => {
        if (typeof process.env[key] === 'string') {
            let value = process.env[key]!;
            // Replace {env}- pattern (includes dash, no orphan dash for prod)
            value = value.replace(/{env}-/g, envValue ? `${envValue}-` : '');
            // Replace {env}. pattern (includes dot, no orphan dot for prod)
            value = value.replace(/{env}\./g, envValue ? `${envValue}.` : '');
            // Replace standalone {env} pattern
            value = value.replace(/{env}/g, envValue);
            process.env[key] = value;
        }
    });
}