# PaintIQ QA Automation

This project is a [Playwright](https://playwright.dev/) -based testing framework designed to streamline automated testing for web applications. It leverages [TypeScript](https://playwright.dev/docs/test-typescript) for enhanced type safety and maintainability. Additionally, it integrates [Playwright-BDD](https://vitalets.github.io/playwright-bdd/) for behavior-driven development (BDD) to write human-readable test scenarios using Gherkin syntax.

## 🚀 Key Features

- ✅ **Playwright-BDD Integration** - Seamless BDD testing with Playwright
- ✅ **TypeScript** - Full type safety and IntelliSense support
- ✅ **Page Object Model** - Organized and maintainable page objects
- ✅ **Custom Fixtures** - Reusable fixtures for helpers and page objects
- ✅ **Multi-Environment Support** - Dev, QA, and Local configurations
- ✅ **Storage State Management** - Session persistence for faster test execution
- ✅ **Tag-Based Execution** - Run specific test suites with tags
- ✅ **API Testing** - Built-in API testing capabilities
- ✅ **Mobile Testing** - Device emulation for mobile scenarios
- ✅ **Accessibility Testing** - Built-in a11y validation


## 📁 Project Structure

```
paintiq-qa-automation/
├── .features-gen/              # Auto-generated test files
├── src/
│   ├── env/                   # Environment configurations
│   ├── fixtures/              # Test data (input/output)
│   ├── support/
│   │   ├── commands/          # Helpers (action, assert, api, a11y)
│   │   ├── types/             # TypeScript definitions
│   │   └── utils/             # Fixtures, env, globalSetup
│   └── test/
│       ├── features/          # .feature files (API, UI, mobile)
│       ├── pageObject/        # Page objects (api, ui)
│       └── steps/             # Step definitions (api, ui)
├── playwright.config.ts
├── package.json
├── storageState.json          # Saved auth state
└── README.md
```

## 🛠️ Prerequisites

- **Node.js** v22+ - [nodejs.org](https://nodejs.org/)
- **Git** - Latest version
- **VS Code** - Recommended with Cucumber extension (`alexkrechik.cucumberautocomplete`)

## 📦 Installation

```bash
git clone <repository-url>
cd paintiq-qa-automation
npm install
npx playwright install
```

## ⚙️ Configuration

### Environment Setup

Configure environment in `src/env/` directory:
```bash
# CI/CD (headless - no browser window)
ENV=qa
# Local development (headed - visible browser)
ENV=qa.local HEADLESS=false
```
> **Note:** `HEADLESS=true` is the default. Set `HEADLESS=false` to see the browser window during test execution.

Environment file example (`src/env/qa.env`):
```env
BASEURL=https://your-app-url.com
API_BASE_URL=https://api.your-app.com
CodyUser=user@example.com
```

Local environment file (`src/env/qa.local.env`) - passwords from git-secret, not committed:
```env
BASEURL=https://your-app-url.com
API_BASE_URL=https://api.your-app.com
CodyUser=user@example.com
CodyPass=********
```

## 🧪 Running Tests
```bash
# Run all tests
npm run test:qa:complete          # QA environment (headless)
npm run test:dev:complete         # Dev environment (headless)
npm run test:qa:complete:open     # QA with UI mode (interactive)

# Run by feature
npm run test:qa:login            # Login tests
npm run test:qa:dashboard        # Dashboard tests
npm run test:qa:order            # Order tests
npm run test:qa:batch            # Batch tests
npm run test:qa:formula          # Formula tests
npm run test:qa:api              # API tests
npm run test:qa:e2e              # End-to-end tests
npm run test:qa:mobile           # Mobile tests

# Run single test (tag with @single in .feature file)
npm run test:qa:single           # Headless mode
npm run test:qa:single:open      # UI mode

# Custom tags
npm run bddgen && npx playwright test --grep @yourTag
npm run bddgen && npx playwright test --grep @yourTag --ui #Playwright Interactive UI

```

### Available Tags
`@noSSlogin` `@dashboard` `@order` `@batch` `@formula` `@api_mso` `@e2e` `@mobile` `@smoke` `@single`

## 🚀 Quick Start
```bash
# Run your first test (bddgen is included in all test scripts)
npm run test:qa:single:open
```

## 🔐 Storage State & Authentication

Uses Playwright storage state for session persistence. Tests reuse authentication (faster), except `@noSSlogin` tests which start fresh.

## 📝 Writing Tests

**Workflow:** Create `.feature` file → Write step definitions → Create page object → Register in fixtures → Run test

### Example Feature File (`src/test/features/UI/dashboard.feature`)

```gherkin
@dashboard @smoke
Feature: Dashboard Functionality
  Scenario: User views dashboard after login
    Given I visit the paintiq home page
    Then I should see Collision core logo
```

### Example Step Definition (`src/test/steps/ui/dashboardSteps.ts`)

```typescript
import { Given, Then } from '../../../support/utils/fixtures';
import { expect } from '@playwright/test';

Given('I visit the paintiq home page', async ({ loginPage }) => {
  await loginPage.goToPaintIQHomePage();
});

Then('I should see Collision core logo', async ({ dashboardPage }) => {
  expect(await dashboardPage.isLogoVisible()).toBeTruthy();
});
```

### Example Page Object (`src/test/pageObject/uiPage/dashboardPage.ts`)

```typescript
import { Page } from '@playwright/test';
import ActionHelper from '../../../support/commands/actionHelper';
import AssertHelper from '../../../support/commands/assertHelper';

export default class DashboardPage {
  constructor(
    private page: Page,
    private actionHelper: ActionHelper,
    private assertHelper: AssertHelper
  ) {}

  private Elements = {
    logo: this.page.locator('[data-testid="logo"]')
  };

  async isLogoVisible() {
    return await this.assertHelper.isVisible(this.Elements.logo);
  }
}
```

### Register in Fixtures (`src/support/utils/fixtures.ts`)

```typescript
dashboardPage: async ({ page, actionHelper, assertHelper }, use) => {
  await use(new DashboardPage(page, actionHelper, assertHelper));
}
```

### Adding a New Test Script (`package.json`)

```json
"scripts": {
  "test:qa:yourFeature": "npm run bddgen && cross-env ENV=qa npx playwright test --grep @yourTag",
  "test:qa:yourFeature:open": "npm run bddgen && cross-env ENV=qa npx playwright test --grep @yourTag --ui",
  "test:qa:yourFeature:allBrowsers": "npm run bddgen && cross-env ENV=qa DEVICES=all npx playwright test --grep @yourTag"
}
```

- `:open` suffix → Playwright interactive UI mode (`--ui`)
- Pattern: `npm run bddgen && cross-env ENV={env} npx playwright test --grep @{tag}`

## 📋 Best Practices

- **Page Object Model** - Keep selectors in page objects, use descriptive method names, focus on single page/component
- **Custom Fixtures** - Always inject via fixtures, never create new instances in steps
- **Test Tags** - Use `@smoke` for critical paths, `@noSSlogin` for auth, feature-specific tags for organization
- **Reusable Steps** - Write generic, parameterized step definitions, avoid hardcoding
- **Smart Waits** - Use `waitForSelector()` over fixed waits, `waitForBffResponse()` for BFF calls
- **Security** - Never commit secrets, use separate `.env` files per environment, add `.env.local` to `.gitignore`

## 🔧 Advanced

<details>
<summary>Framework Architecture Details</summary>

### Custom Fixtures

```typescript
export const test = base.extend<Fixtures>({
  actionHelper: async ({ page }, use) => {
    await use(new ActionHelper(page));
  },
  loginPage: async ({ page, actionHelper, assertHelper }, use) => {
    await use(new LoginPage(page, actionHelper, assertHelper));
  }
});
```

### Helper Classes
- **ActionHelper**: `click()`, `type()`, `waitForSelector()`, `navigateTo()`, `checkAll()`, `waitForBffResponse()`
- **AssertHelper**: `isVisible()`, `containsText()`, `toHaveText()`, `getContainURL()`, `isEnabled()`
- **ApiHelper**: Request/response validation, authentication, JSON schema validation

### BDD Configuration (`playwright.config.ts`)

```typescript
const testDir = defineBddConfig({
  features: './src/test/features/**/*.feature',
  steps: ['./src/support/utils/fixtures.ts', './src/test/steps/**/*.ts'],
  importTestFrom: './src/support/utils/fixtures.ts'
});
```

### Parallel Execution

Tests run in parallel by default (`fullyParallel: true`) with 4 workers. Adjust in `playwright.config.ts`:
```typescript
fullyParallel: true,  // Enable parallel execution
workers: 4,           // Number of parallel workers
```

### Device Selection

Set browser or mobile device via `DEVICES` environment variable:
```bash
# Single browser (default: chromium)
DEVICES=chromium              # Chrome
DEVICES=firefox               # Firefox
DEVICES=msedge                # Edge
DEVICES=webkit                # Safari

# Mobile devices
DEVICES=iphone12              # iPhone 12 emulation
DEVICES=pixel5                # Pixel 5 emulation

# Multiple browsers
DEVICES=chromium,firefox      # Chrome + Firefox
DEVICES=all                   # All browsers (Chrome, Firefox, Edge, Safari)
```

- Pattern: `cross-env ENV={env} DEVICES={device} npx playwright test --grep @{tag}`

</details>

## 📊 Reporting

```bash
# View HTML report
npx playwright show-report

# View trace for failed tests
npx playwright show-trace test-results/<test-name>/trace.zip
```

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Playwright-BDD Documentation](https://vitalets.github.io/playwright-bdd/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Gherkin Syntax Reference](https://cucumber.io/docs/gherkin/reference/)
- [Project Wiki](https://shw-agile.atlassian.net/wiki/x/LIA1PQ) - Internal documentation

## 🤝 Contributing

1. Create a new branch from `main`
2. Make your changes
3. Run tests: `npm run test:qa:smoke`
4. Create a pull request
5. Ensure CI/CD passes