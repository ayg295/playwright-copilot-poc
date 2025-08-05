// Disable SSL certificate validation globally (useful for dev/test environments with self-signed certs)
require("https").globalAgent.options.rejectUnauthorized = false;

// Parse CLI arguments to extract tag for dynamic report naming
const args = process.argv;
const tagIndex = args.findIndex((arg) => arg.startsWith("@"));
const tagName = tagIndex !== -1 ? args[tagIndex].replace("@", "") : "general";
const reportFilename = `${tagName}report`; // Used for dynamic report file naming

module.exports = {
  default: {
    // Optional: Run only scenarios with these tags (can be set via npm script or CLI)
    // tags: process.env.npm_config_TAGS || "",

    // Formatter options
    formatOptions: {
      snippetInterface: "async-await", // Use async/await in generated step snippets
      colorEnabled: true,              // Enable colored output in terminal
      resultsDir: "test-results/allure-results" // Directory for Allure results
    },

    // Feature file locations (glob pattern)
    paths: ["./src/test/features/**/*.feature"],

    // If true, validate steps without running them
    dryRun: false,

    // Step definition and hooks files to require before running tests
    require: [
      "./src/test/steps/**/*.ts",      // All step definitions
      "./src/support/utils/hooks.ts"   // Global hooks (before/after)
    ],

    // Register ts-node to allow running TypeScript step definitions
    requireModule: ["ts-node/register"],

    // Stop after first failure if true
    failFast: false,

    // Output formats for reports and console
    format: [
      "allure-cucumberjs/reporter:live", // Allure live reporting
      "progress-bar",                    // Progress bar in terminal
      // `html:test-results/${reportFilename}.html`, // HTML report (uncomment to enable)
      `json:test-results/${reportFilename}.json`, // JSON report (comment to disable)
      "@cucumber/pretty-formatter"        // Pretty console output
    ],

    // Number of parallel processes to use (default: 1)
    //parallel: 2
  }
};
