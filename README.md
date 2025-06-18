[![QA - API](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/apiQA.yml/badge.svg)](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/apiQA.yml)  |  [![QA - Batches](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/batches.yml/badge.svg)](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/batches.yml)  |  [![PMP QA - Dashboard and Settings](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/dashboard.yml/badge.svg)](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/dashboard.yml)  |  [![PMP QA - Formulas](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/formula.yml/badge.svg)](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/formula.yml)  |  [![PMP QA - Formula Search](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/formulaSearch.yml/badge.svg)](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/formulaSearch.yml)  |  [![PMP QA - Panels](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/panels.yml/badge.svg)](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/panels.yml)  |  [![PMP - End to End](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/E2E.yml/badge.svg)](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/E2E.yml)  |  [![PMP Prod - Smoke](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/prodSmoke.yml/badge.svg)](https://github.com/sherwin-williams-co/pmp-qa-automation/actions/workflows/prodSmoke.yml)



# Pint Mixer Pro QA Automation using Playwright-Cucumber TS
The [Playwright](https://playwright.dev/) with [Cucumber JS](https://cucumber.io/docs/installation/javascript/) using [TypeScript](https://playwright.dev/docs/test-typescript). 

**Extensions required**

[Cucumber (Gherkin)](https://cucumber.io/docs/) Full Support
The VS code requires this extension to recognize the .feature files and provide snippet support. Some of the primary support functions are auto-parsing of feature steps, auto-completion, syntax highlight, and type validations. Update your settings.json (Press ctrl , on keyboard to open setting--> extensions) for cucumber extension to be  
```
{
"cucumber.features": ["src/test/features/*.feature"],
"cucumber.glue": [ "src/test/steps/*.ts", "src/test/steps/**/*.ts"]
}
```

![alt text](image/image-2.png)

![alt text](image/image-6.png)

![alt text](image/image-7.png)

**Project setup:**

![alt text](image/image.png)

**Precondition**: [Node JS](https://nodejs.org/en/download) (version || 20 || >=22) and Visual studio code should be installed.

**Browser/Libraries required:**
As our project base is ready, Browses related to Playwright have to be installed.
Run the command in the terminal – This command will install the browser  required for testing. 
```node 
npx playwright install
```

**Modules/Libraries required:**
As our project base is ready, modules related to Playwright and Cucumber have to be added to the package.json file. The required modules can be added under the file’s dependencies section by running npm commands to install the respective modules.

Run the command in the terminal – This command will install the playwright library dependencies required for testing. 
```node 
npm install
```

-------------------------------------------------------------------------------------------------------------------------------------

After installing all the required packages, your package.json looks similar to the below picture:

![alt text](image/image-1.png)

**Features**:

**Features** files are the test case files written in Gherkin language, which explains the motive of the tests in plain English, making it easier for non-technical people to understand the context of the test.

A feature file should always end with a .feature extension.
Create a sample feature under the features folder with the name ‘Demo_Formula.feature’ 
Add feature and scenario details as per the below image, based on the Application functionality.

![alt text](image/image-3.png)

**Steps:**
Steps from the feature file have to be implemented as definitions to specify your business logic.

![alt text](image/image-4.png)

Gherkin’s steps from the features are initially considered undefined by Cucumber, and when running the script command defined in package.json, Cucumber generates the undefined snippets which could be used in the steps file instead of writing them, which saves time for us.

Firstly, Cucumber needs to know where to look for the steps to notify us with the snippets of unimplemented ones (In case already implemented, it will directly run the matching step).

The below procedure helps you to run the script and get the status from Cucumber.

Create a file named cucumber.js to define the Cucumber options where the path to the feature and step are defined.

![alt text](image/image-5.png)

**ENV:**

All of our passwords and keys are stored in GitHub Secrets. While the username can be included in the environment variables, passwords must not be. It is advisable to maintain a separate local environment file for executing tests that utilize the username and passwords.
```
CI: ENV=qa or dev 
```
```
Local:  ENV=qa.local
```
![alt text](image/env.png)

**SCRIPTs:**

Users have the option to execute scripts specified in the package.json file or to develop a new script tailored to their specific feature or project requirements.
 ``` node
npm run test:dev:single
 ```

**TAGs:**

To run tests with a specific tag, you can use the --TAGS= "@nameoftag"
Examples:
 ``` node
npm run test --TAGS="@"
 ```


Add **@single** for the Feature file and run "npm run test:qa:single" to whole feature

 ![alt text](image/tagimage.png)

Add **@single** for the Scenario  and run "npm run test:qa:single" to just your Tests

![alt text](image/singletagimage.png)

For More info on the Framework. Click [here](https://shw-agile.atlassian.net/wiki/x/LIA1PQ).
