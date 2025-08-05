[![DEV API](https://github.com/sherwin-williams-co/mso-qa-automation/actions/workflows/API.yml/badge.svg)](https://github.com/sherwin-williams-co/mso-qa-automation/actions/workflows/API.yml) |  [![QA End to End](https://github.com/sherwin-williams-co/mso-qa-automation/actions/workflows/E2E.yml/badge.svg)](https://github.com/sherwin-williams-co/mso-qa-automation/actions/workflows/E2E.yml)



# MSO QA Automation using Playwright-Cucumber TS

This project is a [Playwright](https://playwright.dev/) -based testing framework designed to streamline automated testing for web applications. It leverages [TypeScript](https://playwright.dev/docs/test-typescript) for enhanced type safety and maintainability. Additionally, it integrates [Cucumber JS](https://cucumber.io/docs/installation/javascript/) for behavior-driven development (BDD) to write human-readable test scenarios.


## Project Structure

```markdown
playwright-project
├── src
│   ├── test
│   │   ├── features
│   │   │   └── example.feature        # Cucumber feature file
│   │   └── steps
│   │       └── example.steps.ts      # Step definitions for Cucumber scenarios
├── env
│   ├── dev.env                       # Environment variables for development
│   ├── staging.env                   # Environment variables for staging
│   └── prod.env                      # Environment variables for production
├── cucumber.js                       # Configuration file for Cucumber.js
├── package.json                      # npm configuration file
├── tsconfig.json                     # TypeScript configuration file
└── README.md                         # Project documentation
```

### Install Node.js

Download and install Node.js from [nodejs.org](https://nodejs.org/).

### Clone the Repository

Clone this repository to your local machine and navigate to the project directory:

```bash
git clone <repository-url>
cd my-playwright-project
```

### Install Dependencies

Install the required dependencies using:

```bash
npm install
```

### Install Playwright Browsers

Run the following command to install the necessary browsers for Playwright testing:

```bash
npx playwright install
```

## Extensions Required

### Cucumber 

To enhance development productivity, install the **Cucumber** extension from cucumber.io in Visual Studio Code. This extension provides the following features:

- Auto-parsing of feature steps
- Auto-completion
- Syntax highlighting
- Type validations

After installing the extension, update your `settings.json` file to configure it for this project. Add the following configuration:

```json
{
  "cucumber.features": ["src/test/features/*.feature"],
  "cucumber.glue": ["src/test/steps/*.ts", "src/test/steps/**/*.ts"]
}
```

This setup ensures that `.feature` files and their corresponding step definitions are correctly recognized and validated.

## Running Tests in Specific Browsers, Setting up Environment and Tags

You can run tests in specific browsers by specifying the browser details in the `scripts` section of your `package.json` file. For example:

```json
"scripts": {
  "test:dev": "cross-env ENV=dev BROWSER=chrome HEADLESS=true cucumber-js --config=cucumber.js"
}
```

Replace `chrome` with the desired browser (e.g., `msedge`, `firefox`) to run tests in that specific browser.

To execute the tests, use the following command:

```bash
npm run test:dev
```

### Configure Environment Variables

Set up environment variable files in the `env` directory. Use the provided example files as templates and customize them as needed.

- **CI Environment**:  
  Use the following format for CI environments:  
  ```bash
  ENV=qa or dev
  ```

- **Local Environment**:  
  For local testing, use:  
  ```bash
  ENV=qa.local
  ```

### Tags

To run tests with a specific tag, you can use the `--TAGS="@nameoftag"` option. Examples:

```bash
npm run test --TAGS="@nameoftag"
```

#### Using the `@single` Tag

- **Feature File**: Add the `@single` tag to a feature file and run the following command to execute all scenarios in that feature:

  ```bash
  npm run test:qa:single
  ```

- **Scenario**: Add the `@single` tag to a specific scenario and run the following command to execute only that scenario:

  ```bash
  npm run test:qa:single
  ```

## Usage

- Add new `.feature` files in the `src/test/features` directory for Cucumber.js scenarios.
- Implement step definitions in the `src/test/steps` directory.
- Update the `cucumber.js` file to configure Cucumber.js settings.

## Additional Resources

- For detailed Playwright documentation, visit [Playwright Docs](https://playwright.dev/docs/intro).
- For Cucumber.js documentation, visit [Cucumber.js Docs](https://cucumber.io/docs/installation/javascript/).
- Ensure your environment variables are correctly set up for seamless test execution.
- For More info on the Framework. Click [here](https://shw-agile.atlassian.net/wiki/x/LIA1PQ).