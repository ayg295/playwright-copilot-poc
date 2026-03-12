/**
 * Zephyr Sync Script
 *
 * Syncs feature file scenarios with Zephyr Scale test cases.
 * - Creates test cases for scenarios without IDs (includes BDD Gherkin steps)
 * - Updates feature files with format: Scenario: [T123] Name
 * - Can update test scripts for existing test cases
 *
 * Usage:
 *   "zephyr:sync": "pnpm exec ts-node src/support/utils/zephyr-sync.ts",  # Create test cases in Zephyr
 *   "zephyr:sync:dry": "pnpm exec ts-node src/support/utils/zephyr-sync.ts --dry-run", # Dry-run (no API calls)
 *   "zephyr:update-scripts": "pnpm exec ts-node src/support/utils/zephyr-sync.ts --update-scripts",  # Update BDD scripts for existing test cases
 *
 * To strip all [T#####] IDs from feature files (PowerShell):
 *   Get-ChildItem -Path "src\test\features" -Recurse -Filter "*.feature" | ForEach-Object { (Get-Content $_.FullName -Raw) -replace '\[T\d+\]\s*', '' | Set-Content $_.FullName -NoNewline }
 */

import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import axios from 'axios';
import { getEnv } from './env';

// Configuration
getEnv();
//process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const CONFIG = {
    baseUrl: process.env.ZEPHYR_BASE_URL?.replace(/\/$/, ''),
    projectKey: process.env.Key || 'GCP',
    apiToken: process.env.ZEPHYR_API_TOKEN,
    folderId: process.env.TEST_CASE_FOLDER_ID,
    featuresDir: './src/test/features',
};

/**
 * Matches Zephyr ID at start: [T123], [GCP-T123]
 * ^          - Start of string
 * \[...\]    - Brackets containing ID
 * (?:...-)?  - Optional prefix like "GCP-"
 * T\d+       - "T" followed by digits
 */
const ZEPHYR_ID_REGEX = /^\[(?:[\w-]+-)?T\d+\]\s*/i;

interface Scenario { name: string; line: number; zephyrId?: string; steps: string[]; }
interface Feature { path: string; name: string; scenarios: Scenario[]; }

// Recursively find all .feature files
const findFeatureFiles = (dir: string): string[] => {
    const files: string[] = [];
    const walk = (d: string) => {
        for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
            const fullPath = path.join(d, entry.name);
            entry.isDirectory() ? walk(fullPath) : entry.name.endsWith('.feature') && files.push(fullPath);
        }
    };
    walk(dir);
    return files;
};

// Parse feature file: extract scenarios with Gherkin steps and data tables
const parseFeatureFile = (filePath: string): Feature | null => {
    // Read the entire file and split into lines
    const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/);

    // Variables to track what we're currently parsing
    let name = '';                              // Feature name
    let currentScenario: Scenario | null = null; // Scenario being built
    const scenarios: Scenario[] = [];            // All scenarios found
    const backgroundSteps: string[] = [];        // Steps from Background section
    let inBackground = false;                    // Are we currently inside Background?

    // Loop through every line in the feature file
    for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim(); // Remove leading/trailing whitespace

        // 1. Found the Feature line - save the feature name
        if (trimmed.startsWith('Feature:')) {
            name = trimmed.replace('Feature:', '').trim();
        }

        // 2. Found Background section - start collecting its steps
        else if (trimmed.startsWith('Background:')) {
            inBackground = true;
            // Note: We skip the "Background:" keyword itself, just collect the steps below it
        }

        // 3. Found a new Scenario - save previous scenario and start a new one
        else if (/^Scenario( Outline)?:/.test(trimmed)) {
            inBackground = false; // We're out of Background section now

            // Save the previous scenario if it exists
            if (currentScenario) scenarios.push(currentScenario);

            // Extract scenario name (remove "Scenario:" or "Scenario Outline:")
            const scenarioName = trimmed.replace(/Scenario( Outline)?:/, '').trim();

            // Check if scenario already has a Zephyr ID like [T12345]
            const match = scenarioName.match(ZEPHYR_ID_REGEX);

            // Create new scenario with:
            // - name: scenario name
            // - line: line number in file (for updating later)
            // - zephyrId: existing ID if found (e.g., "T12345")
            // - steps: copy of background steps + will add scenario steps below
            currentScenario = {
                name: scenarioName,
                line: i,
                zephyrId: match?.[0].replace(/[\[\]]/g, '').trim(),
                steps: [...backgroundSteps] // Each scenario gets its own copy of background steps
            };
        }

        // 4. Found a Gherkin step (Given/When/Then/And/But) or data table (|)
        else if ((/^(Given|When|Then|And|But)\s+/.test(trimmed) || trimmed.startsWith('|'))) {
            if (inBackground) {
                // We're in Background section - save step to backgroundSteps array
                backgroundSteps.push(trimmed);
            } else if (currentScenario) {
                // We're in a Scenario - add step to current scenario's steps
                currentScenario.steps.push(trimmed);
            }
        }
    }

    // Don't forget to save the last scenario!
    if (currentScenario) scenarios.push(currentScenario);

    // Return the parsed feature (or null if no valid feature found)
    return name && scenarios.length ? { path: filePath, name, scenarios } : null;
};

// Insert [T123] into scenario line
const updateFeatureFile = (filePath: string, line: number, zephyrId: string): void => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const eol = content.includes('\r\n') ? '\r\n' : '\n';
    const lines = content.split(eol);
    const tNum = zephyrId.split('-').pop();
    // Regex: $1=whitespace, $2="Scenario: ", $3=name → inserts [T123] between $2 and $3
    //Output: "  Scenario: [T10707] My test name"
    lines[line] = lines[line].replace(/^(\s*)(Scenario(?:\s+Outline)?:\s*)(.+)$/, `$1$2[${tNum}] $3`);
    fs.writeFileSync(filePath, lines.join(eol));
};

// Zephyr API helpers
const headers = () => ({ Authorization: `Bearer ${CONFIG.apiToken}`, 'Content-Type': 'application/json' });

const createTestCase = async (name: string): Promise<string | null> => {
    try {
        const { data } = await axios.post(`${CONFIG.baseUrl}/testcases`, {
            projectKey: CONFIG.projectKey, name, folderId: CONFIG.folderId, statusName: 'Approved', labels: ['automated', 'playwright'],
        }, { headers: headers() });
        return data.key;
    } catch (err: any) {
        console.error(chalk.red(`Error: ${err.response?.data?.message || err.message}`));
        return null;
    }
};

const addTestScript = async (key: string, steps: string[]): Promise<boolean> => {
    if (!steps.length) return true;
    try {
        await axios.post(`${CONFIG.baseUrl}/testcases/${key}/testscript`, { type: 'bdd', text: steps.join('\n') }, { headers: headers() });
        return true;
    } catch (err: any) {
        console.error(chalk.red(`Error: ${err.response?.data?.message || err.message}`));
        return false;
    }
};

// Main
async function main() {
    const isDryRun = process.argv.includes('--dry-run');
    const isUpdate = process.argv.includes('--update-scripts');

    if (!CONFIG.apiToken || !CONFIG.baseUrl) {
        console.error(chalk.red('Missing ZEPHYR_API_TOKEN or ZEPHYR_BASE_URL'));
        process.exit(1);
    }

    console.log(chalk.blue(`\nZephyr ${isUpdate ? 'Update Scripts' : 'Sync'}\n`));
    console.log(chalk.cyan(`Project: ${CONFIG.projectKey} | Folder: ${CONFIG.folderId}\n`));
    if (isDryRun) console.log(chalk.yellow('DRY RUN MODE\n'));

    let created = 0, skipped = 0, updated = 0;

    for (const filePath of findFeatureFiles(CONFIG.featuresDir)) {
        const feature = parseFeatureFile(filePath);
        if (!feature) continue;
        console.log(chalk.white(feature.name));

        for (const s of feature.scenarios) {
            const fullKey = s.zephyrId ? `${CONFIG.projectKey}-${s.zephyrId}` : null;

            if (isUpdate) {
                if (fullKey && s.steps.length) {
                    if (!isDryRun) {
                        const ok = await addTestScript(fullKey, s.steps);
                        console.log(ok ? chalk.green(`  ${s.name} -> ${fullKey}`) : chalk.red(`  ${s.name}`));
                        if (ok) updated++;
                        await new Promise(r => setTimeout(r, 300));
                    } else {
                        console.log(chalk.cyan(`  ${s.name} -> Would update ${fullKey}`));
                        updated++;
                    }
                } else {
                    console.log(chalk.gray(`  ${s.name} (no ID or steps)`));
                    skipped++;
                }
                continue;
            }

            if (s.zephyrId) { console.log(chalk.gray(`  ${s.name}`)); skipped++; continue; }

            const newKey = isDryRun ? `GCP-T${10000 + created}` : await createTestCase(s.name);
            if (newKey) {
                if (!isDryRun && s.steps.length) await addTestScript(newKey, s.steps);
                updateFeatureFile(filePath, s.line, newKey);
                console.log(chalk[isDryRun ? 'cyan' : 'green'](`  ${s.name} -> ${newKey}`));
                created++;
            } else {
                console.log(chalk.red(`  ${s.name}`));
            }
            if (!isDryRun) await new Promise(r => setTimeout(r, 500));
        }
    }

    const label = isUpdate ? 'Updated' : 'Created';
    const count = isUpdate ? updated : created;
    console.log(chalk.blue(`\n${isDryRun ? `Would ${label.toLowerCase()}` : label}: ${count} | Skipped: ${skipped}\n`));
}

main().catch(console.error);