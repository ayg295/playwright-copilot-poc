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
├── tsconfig.json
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
npm install -g pnpm
pnpm install
pnpm exec playwright install
pnpm exec playwright-bdd
```

## ⚙️ Configuration

### Environment Setup

Set environment via `ENV` variable (defaults to `qa`):

```bash
ENV=qa              # QA environment (headless)
ENV=dev             # Dev environment
HEADLESS=false      # Show browser (default: true/hidden)
```

### Environment Files

- **`.env.default`** - Shared URLs with `{env}` placeholder (committed to repo)
- **`.env.local`** - Passwords/tokens only (gitignored, never commit)

**Local Development:** Secrets come from `.env.local` (automatically loaded)  
**GitHub Actions:** Secrets injected as environment variables (see workflow files)

> **Note:** No need to use `ENV=qa.local` or `ENV=dev.local` anymore. Just use `ENV=qa` or `ENV=dev` - the `.env.local` file is automatically loaded for all environments.

> **Important:** `.env.default` should NOT contain empty secret values (e.g., `NapaOrganizationId=`) as they would overwrite GHA secrets. Comment them out or omit entirely.

Template variables like `https://{env}-service.com` automatically become `https://qa-service.com` or `https://dev-service.com` based on `ENV`.

## 🧪 Running Tests

```bash
# Run all tests
pnpm run qa:default      # QA environment (headless)
pnpm run dev:default     # Dev environment (headless)
pnpm run qa:ui           # QA with UI mode (interactive)
pnpm run dev:ui          # Dev with UI mode (interactive)
pnpm run qa:mobile:local:ui # QA with UI mode (mobile interactive)

# Run by feature
pnpm run qa:login            # Login tests
pnpm run qa:dashboard        # Dashboard tests
pnpm run qa:order            # Order tests
pnpm run qa:batch            # Batch tests
pnpm run qa:formula          # Formula tests
pnpm run qa:api              # API tests
pnpm run qa:e2e              # End-to-end tests

# Run local test (tag with @local in .feature file)
pnpm run qa:local           # Headless mode
pnpm run qa:local:ui        # UI mode

# Custom tags
pnpm run dev:default --grep @yourTag
pnpm run dev:default --grep @yourTag --ui #Playwright Interactive UI

```

### Available Tags

`@noSSlogin` `@dashboard` `@order` `@batch` `@formula` `@api_mso` `@e2e` `@mobile` `@smoke` `@local`

## 🚀 Quick Start

```bash
# Run your first test (bddgen is included in all test scripts)
pnpm run qa:local:ui
```

## 🔐 Storage State & Authentication

Uses Playwright storage state for session persistence. Tests reuse authentication (faster), except `@noSSlogin` tests which start fresh.

### Multi-User Authentication Support

The framework supports multiple user sessions with automatic management:

- **Storage Location**: `playwright/.auth/{user}.json`
- **Supported Users**: CODY (default), DISTRIBUTOR, ACEITADMIN
- **Automatic Session Management**: Sessions are created/refreshed automatically via `globalSetup.ts`
- **Session Expiry**: Automatically detects and refreshes expired sessions (5-minute buffer)

### Using Different Users in Tests

**Option 1: Tag-Based User (Applied to a Feature or Scenario. Scenarios override Feature tags.)**

```gherkin
@user:DISTRIBUTOR
Feature: Distributor Ordering
  
  @noSSlogin
  Scenario: Verify manual login screen
    Given I am on the login page
    Then I should see empty credentials fields

  Scenario: Place a quick order
    Given I visit the inventory home page
    # This runs automatically as DISTRIBUTOR via session storage
```

> **Note:** If no `@user:` tag or `TEST_USER` env variable is set, defaults to CODY

**Option 2: Script or Env Variable (No Feature/Scenario Tag Needed)**

You can run tests as a specific user by passing `TEST_USER` in the command (or via an npm script), without adding `@user:` tags in your `.feature` files.

```bash
# Direct command
cross-env TEST_USER=DISTRIBUTOR pnpm run dev:default --grep @invOrders

# Package script
pnpm run dev:invOrders
```

Existing script example:

```json
"dev:invOrders": "cross-env TEST_USER=DISTRIBUTOR pnpm run dev:default --grep @invOrders"
```

### How the 3 Ways Look in Practice

| Method | Command / Code | Result |
|---|---|---|
| 1. Terminal Override | `cross-env TEST_USER=DISTRIBUTOR pnpm run dev:local` | All `@local` tests run as DISTRIBUTOR, ignoring any `@user:` tags in feature files. |
| 2. Feature/Scenario Tag | `@user:DISTRIBUTOR` in `.feature` | When you run `pnpm run dev:local`, this specific scenario uses DISTRIBUTOR. Scenarios override Feature tags. |
| 3. Default Fallback | `pnpm run dev:local` (No tag, no env) | System defaults to CODY. |

#### Supported User Tags

| Tag | User Role | Environment / URL |
|-----|-----------|-------------------|
| `@user:CODY` | Primary Admin (Default) | Uses configured Cody environment URL |
| `@user:DISTRIBUTOR` | Distribution User | Uses configured Distributor environment URL |


### Session Behavior

- **Regular Tests**: Reuse stored authentication (faster execution)
- **@noSSlogin Tests**: Start with fresh session (no storage state)
- **Auto-Refresh**: Expired sessions automatically regenerate on test start
- **CI/CD**: Always creates fresh sessions (ignores local storage state)

## 📝 Writing Tests

**Workflow:** Create `.feature` file → Write step definitions → Create page object → Register in fixtures → Run test

### Example Feature File (`src/test/features/UI/dashboard.feature`)

```gherkin
@dashboard @smoke
Feature: Dashboard Functionality
  Scenario: User views dashboard after login
    Given I am on the PaintIQ home page
    Then I should see Collision core logo
```

### Example Step Definition (`src/test/steps/ui/dashboardSteps.ts`)

```typescript
import { Given, Then } from "../../../support/utils/fixtures";
import { expect } from "@playwright/test";

Given("I am on the PaintIQ home page", async ({ loginPage }) => {
  await loginPage.goToPaintIQHomePage();
});

Then("I should see Collision core logo", async ({ dashboardPage }) => {
  expect(await dashboardPage.logo).toBeVisible();
});
```

### Example Page Object (`src/test/pageObject/uiPage/dashboardPage.ts`)

```typescript
import { Page, Locator } from "@playwright/test";
import Commands from "../../../support/commands/commands";

/**
 * DashboardPage - Page Object Model with readonly pattern
 */
export default class DashboardPage {
  // Logos & Images
  readonly logo = this.page.locator('[data-testid="logo"]');

  // Buttons
  readonly addButton = this.page.locator('[data-testid="add-btn"]');
  readonly searchButton = this.page.locator('[data-testid="search-btn"]');

  constructor(
    private readonly page: Page,
    private commands: Commands,
  ) {}

  // "Getter-Style" Dynamic Selector (The Hybrid)
  // We use a method here because TS getters don't allow parameters.
  dashboardMenuItemTitle(value: string) {
    return this.page.locator(
      `span.gcp-sidebar-item--title:has-text("${value}")`,
    );
  }
  /**
   * Computed Locator (Hybrid Pattern)
   * Uses a 'get' to dynamically evaluate the grid state at the moment of access.
   */
  get dashboardResultsGrid(): Locator {
    return this.page
      .locator('[class*="MuiBox-root"]')
      .filter({ has: this.dashboardVariantTiles });
  }

  async clickAddButton() {
    await this.addButton.click();
  }
}
```

### Register in Fixtures (`src/support/utils/fixtures.ts`)

```typescript
dashboardPage: async ({ page, commands }, use) => {
  await use(new DashboardPage(page, commands));
};
```

### Adding a New Test Script (`package.json`)

```json
"scripts": {
  "qa:yourFeature": "pnpm run qa:default --grep @yourTag",
  "dev:yourFeature": "pnpm run dev:default --grep @yourTag",
  "qa:yourFeature:ui": "pnpm run qa:default --grep @yourTag --ui",
  "qa:mobile": "cross-env DEVICES=iphone12 pnpm run qa:default --grep @mobile"
}
```

- `:ui` suffix → Playwright interactive UI mode (`--ui`)
- Pattern: `pnpm run bddgen && cross-env ENV={env} pnpm exec playwright test --grep @{tag}`

## 📋 Best Practices

**Page Object Model**

- Keep selectors in page objects, use descriptive method names
- **Use `readonly` properties for static selectors**
  - ✅ Immutability: Prevents accidental locator reassignment
  - ✅ Compile-time Safety: TypeScript catches modification attempts
  - ✅ Centralized Definitions: All static selectors in one place at class top
  - ✅ Maintainability: Easy to audit and update all static page elements
- **Use getters for dynamic selectors**
  - ✅ Flexibility: Allows parameterized or computed selectors (e.g., by text, index, etc.)
  - ✅ Readability: Dynamic selectors are clearly separated from static ones
  - ✅ Best Practice: Playwright Locators are lazy by design, so both approaches are efficient
- **Custom Fixtures** - Always inject via fixtures, never create new instances in steps
- **Test Tags** - Use `@smoke` for critical paths, `@noSSlogin` for auth tests
- **Reusable Steps** - Write generic, parameterized step definitions, avoid hardcoding
- **Smart Waits** - Use `waitForSelector()` over fixed waits, `waitForBffResponse()` for BFF calls
- **Security** - Never commit `.env.local` - it contains passwords and tokens

## 🔧 Advanced

<details>
<summary>Framework Architecture Details</summary>

### Custom Fixtures

```typescript
export const test = base.extend<Fixtures>({
  commands: async ({ page }, use) => {
    await use(new Commands(page));
  },
  loginPage: async ({ page, commands }, use) => {
    await use(new LoginPage(page, commands));
  },
});
```

### Helper Classes

- **Commands**: `checkAll()`, `waitForBffResponse()`, other complex wrappers methods
- **ApiHelper**: Request/response validation, authentication, JSON schema validation
- **AccessibilityHelper**: `runScan()`, `saveViolationsToFile()`, `generateHtmlReport()`, `scanAndSave()`

### BDD Configuration (`playwright.config.ts`)

```typescript
const testDir = defineBddConfig({
  features: "./src/test/features/**/*.feature",
  steps: ["./src/support/utils/fixtures.ts", "./src/test/steps/**/*.ts"],
  importTestFrom: "./src/support/utils/fixtures.ts",
});
```

### Parallel Execution

Tests run in parallel by default (`fullyParallel: true`) with 4 workers. Adjust in `playwright.config.ts` or pass in via `WORKERS` environment variable:

```typescript
fullyParallel: true,  // Enable parallel execution
workers,              // Number of parallel workers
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

- Pattern: `cross-env ENV={env} DEVICES={device} pnpm exec playwright test --grep @{tag}`

### Template Environment

**Supported patterns:**
| Pattern |  dev  |  qa  |   prod    |
|---------|-------|------|-----------|
| `{env}` | `dev` | `qa` | ``(empty) |
| `{env}-`| `dev-`| `qa-`|`` (empty) |
| `{env}.`| `dev.`| `qa.`| `` (empty)|

**Examples:**

```
URL=www.{env}.something.com
  - ENV=dev  → www.dev.something.com
  - ENV=qa   → www.qa.something.com
  - ENV=prod → www.something.com

API=https://{env}-service.com
  - ENV=dev  → https://dev-service.com
  - ENV=qa   → https://qa-service.com
  - ENV=prod → https://service.com
```

</details>

## 📊 Reporting

```bash
# View HTML report
pnpm exec playwright show-report

# View trace for failed tests
pnpm exec playwright show-trace test-results/<test-name>/trace.zip
```

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Assertions](https://playwright.dev/docs/test-assertions)
- [Actionability](https://playwright.dev/docs/actionability#introduction)
- [Playwright-BDD Documentation](https://vitalets.github.io/playwright-bdd/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Gherkin Syntax Reference](https://cucumber.io/docs/gherkin/reference/)
- [Project Wiki](https://shw-agile.atlassian.net/wiki/x/LIA1PQ) - Internal documentation

## 🤝 Contributing

1. Create a new branch from `main`
2. Make your changes
3. Run `pnpm run lint`
4. Run tests locally
5. Create a pull request
6. **Automated checks run** (TypeScript validation via `.github/workflows/copilot-review.yml`)
7. **Review checklist posted** automatically on PR
8. Request Copilot review: `@copilot review this PR according to .github/copilot-instructions.md`

### PR Review Guidelines

- [`.github/copilot-instructions.md`](.github/copilot-instructions.md) - Full code review checklist
