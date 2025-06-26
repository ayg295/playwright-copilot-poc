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
    require: ["src/test/steps/**/*.ts", "src/helper/hooks.ts"],
    requireModule: ["ts-node/register"],
    failFast: false,
    format: [
      "progress-bar",
      `html:test-results/${reportFilename}.html`,
      `json:test-results/${reportFilename}.json`,
      "@cucumber/pretty-formatter",
      "progress",
      "allure-cucumberjs/reporter:live"
    ],
    formatOptions: {
      colorEnabled: true,
      resultsDir: "test-results/allure-results"
    }
  }
};
