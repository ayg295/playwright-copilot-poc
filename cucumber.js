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
      //if you want to use Allure reporting uncomment the below
      "allure-cucumberjs/reporter"
    ],
    formatOptions: {
      colorEnabled: true,
      //if you want to use Allure reporting uncomment the below
      resultsDir: "test-results/allure-results"
    }
  }
};
