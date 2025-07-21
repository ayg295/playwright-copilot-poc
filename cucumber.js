require("https").globalAgent.options.rejectUnauthorized = false;

const args = process.argv;
const tagIndex = args.findIndex((arg) => arg.startsWith("@"));
const tagName = tagIndex !== -1 ? args[tagIndex].replace("@", "") : "general";
const reportFilename = `${tagName}report`; // Capture the tag from CLI

module.exports = {
  default: {
    tags: process.env.npm_config_TAGS || "",
    formatOptions: {
      snippetInterface: "async-await"
    },
    paths: ["src/test/features/**/*.feature"],
    dryRun: false,
    require: ["src/test/steps/**/*.ts", "src/support/utils/hooks.ts"],
    requireModule: ["ts-node/register"],
    failFast: false,
    format: [
      "allure-cucumberjs/reporter:live",// Allure Reports
      "progress-bar",
      // `html:test-results/${reportFilename}.html`,// uncomment if you want to use cucumber reports
      `json:test-results/${reportFilename}.json`,// uncomment if you want to use cucumber reports
      "@cucumber/pretty-formatter"
    ],
    formatOptions: {
      colorEnabled: true,
      resultsDir: "test-results/allure-results"
    }
  }
};
