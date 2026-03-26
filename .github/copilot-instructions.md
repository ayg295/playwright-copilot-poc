---
applyTo: "**/*.{ts,tsx}"
---

# Copilot PR Code Review Guide

## Framework & Technology Stack

- **Framework:** Playwright BDD
- **Language:** TypeScript
- **Testing Pattern:** Page Object Model (POM)
- **Step Definitions:** Cucumber/Gherkin

---

## Code Review Checklist

### 1. **TypeScript Type Safety**

- [ ] All code is written in TypeScript (no `.js` files in new code)
- [ ] Variables have explicit or inferred types (avoid `any` unless absolutely necessary)
- [ ] Function parameters and return types are defined
- [ ] Interfaces/Types are used for complex objects
- [ ] Working towards strict mode compliance (even though not enforced yet)

```typescript
// ❌ Bad
async function createBatch(data: any) {
  return data.batchId;
}

// ✅ Good
interface BatchData {
  batchId: string;
  amount: number;
}

async function createBatch(data: BatchData): Promise<string> {
  return data.batchId;
}
```

---

### 2. **DRY Principle (Don't Repeat Yourself)**

- [ ] No duplicated code across step definitions
- [ ] Common actions extracted into page object methods
- [ ] Reusable utilities moved to helper files
- [ ] Selectors defined once (not repeated)

```typescript
// ❌ Bad - Repeated login in multiple steps
When("user logs in", async function () {
  await this.page.fill("#email", "test@test.com");
  await this.page.fill("#password", "password");
  await this.page.click("#login");
});

When("admin logs in", async function () {
  await this.page.fill("#email", "admin@test.com");
  await this.page.fill("#password", "password");
  await this.page.click("#login");
});

// ✅ Good - Reusable method
class LoginPage {
  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

When("user logs in", async function () {
  await loginPage.login("test@test.com", "password");
});
```

---

### 3. **YAGNI (You Aren't Gonna Need It / Do You Need It Right Now?)**

- [ ] No premature abstractions or over-engineering
- [ ] Code solves current requirements, not hypothetical future ones
- [ ] Remove unused imports, variables, and methods
- [ ] Don't create utilities/helpers until needed in multiple places

```typescript
// ❌ Bad - Over-engineered for single use case
class BatchFactory {
  static createBatch(type: "simple" | "complex" | "advanced") {
    // Complex factory pattern for one batch type
  }
}

// ✅ Good - Simple and direct
async function createBatch(amount: number): Promise<void> {
  await mixHistoryPage.totalAmountInput.fill(amount.toString());
  await mixHistoryPage.mixBatchButton.click();
}
```

---

### 4. **TypeScript Naming Conventions - Best Practices**

#### **1. Variables**

- [ ] Use `camelCase` for variable names

```typescript
let firstName = "Alice";
let totalAmount = 100;
```

#### **2. Functions**

- [ ] Use `camelCase` for function names

```typescript
function getUserInfo() {}
async function createBatch() {}
```

#### **3. Method Parameters**

- [ ] Use `camelCase` for method/function parameters (per [ts.dev style guide](https://ts.dev/style/#identifiers))

```typescript
async enterUserDetails(dataTable: DataTable) {
  // ...
}

async selectValueFromDropdown(dropdownSelection: string) {
  // ...
}

async filterFavorites(filterText: string) {
  // ...
}
```

#### **4. Step Definition Parameters**

- [ ] Use `camelCase` for step definition parameters (same as method parameters)
- [ ] Parameters from Cucumber expressions (`{string}`, `{int}`, etc.) follow the same convention

```typescript
// ❌ Bad - snake_case parameters
When('I click Actions on {string} complete batch', async function ({ createBatchPage }, batch_number: string) {
  await createBatchPage.clickActionsByBatchNumber(batch_number);
});

// ✅ Good - camelCase parameters
When('I click Actions on {string} complete batch', async function ({ createBatchPage }, batchNumber: string) {
  await createBatchPage.clickActionsByBatchNumber(batchNumber);
});

When('I create a batch with amount {int}', async function ({ mixHistoryPage }, amount: number) {
  await mixHistoryPage.createBatch(amount);
});
```

#### **5. Local Constants**

- [ ] Use `camelCase` for local constants scoped inside methods/functions

```typescript
const element = page.getByRole("button", { name: /save/i });
const actualText = await element.textContent();
```

#### **6. Classes**

- [ ] Use `PascalCase` for class names

```typescript
class UserProfile {}
class MixHistoryPage {}
```

#### **7. Web Elements (Page Object Elements Section)**

- [ ] Use `camelCase` for web element keys/fields

```typescript
  readonly usernameTextField = this.page.getByTestId("username"),
  readonly passwordTextField = this.page.getByTestId("password"),
  readonly headerText = this.page.getByRole("heading", { name: /sign in/i }),
  readonly signInButton = this.page.getByRole("button", { name: /sign in/i }),
  readonly closeModalButton = this.page.getByRole("button", { name: /close/i }),
```

#### **8. Locators for Web Elements**

- [ ] Avoid absolute XPath
- [ ] Use stable, unique selectors expected to remain consistent (role, testId, label, or resilient CSS)

```typescript
// ❌ Avoid
"//div[@class='MuiBox-root mui-45mq27']//h6[1]";

// ✅ Prefer
page.getByRole("heading", { name: /mix history/i });
page.getByTestId("mix-history-title");
```

#### **9. Interfaces**

- [ ] Use `PascalCase` (prefix with `I` is optional but common)

```typescript
interface IUser {}
interface BatchData {}
```

#### **10. Types**

- [ ] Use `PascalCase`

```typescript
type UserID = string | number;
type UserRole = "admin" | "user";
```

#### **11. Enums**

- [ ] Use `PascalCase` for enum names and members

```typescript
enum Status {
  Pending,
  Approved,
  Rejected,
}
```

#### **12. Global Constants**

- [ ] Use `UPPER_CASE` with underscores

```typescript
const MAX_RETRIES = 5;
const DEFAULT_TIMEOUT = 5000;
const API_BASE_URL = "https://api.example.com";
```

#### **13. Regression YAML Variables and GitHub Secrets**

- [ ] In regression workflow YAML, use `PascalCase` env variable names
- [ ] In GitHub Secrets, use `UPPER_SNAKE_CASE`

```yaml
env:
  CodyUser: ${{ secrets.MSO_QA_USERNAME }}
  CodyPass: ${{ secrets.MSO_QA_PASSWORD }}
  NapaOrganizationId: ${{ secrets.NAPA_ORG_ID }}
```

#### **14. File Names and Step Definition Names**

- [ ] Use `camelCase` for file names
- [ ] Use `camelCase` followed by `Steps` for step definition files
- [ ] Use `camelCase` followed by `Page` for page object files

```
✅ userSteps.ts
❌ user-profile.ts
✅ userPage.ts
❌ user-page.ts
```

#### **15. Feature Files**

- [ ] Use `snake_case` for feature file names

```
✅ user_profile.feature
✅ mix_history.feature
❌ user-profile.feature
```

#### **16. General Tips**

- [ ] Be consistent across your codebase
- [ ] Avoid abbreviations unless they are well-known
- [ ] Use descriptive names that convey intent
- [ ] Keep comments minimal; prefer clear naming over inline comments
- [ ] If comments are needed, place them at method/function/class level, not line-by-line

---

### 5. **Page Object Model: Locators & Getters (STRICT)**

- [ ] Remember Playwright locators are lazy: both `readonly` properties and getters resolve at action/assert time
- [ ] Use `readonly` when selector text is constant (including modal/drawer/flyout elements that are state-driven)
- [ ] Use methods (or getter factories only when needed) for data-driven selectors that require runtime parameters
- [ ] Avoid duplicating the same selector as both property and getter
- [ ] Prefer testId and role-based selectors over CSS selectors when possible
- [ ] Avoid XPath unless necessary
- [ ] Static selectors (constant text) use `readonly` property
- [ ] State-dynamic elements (modal/drawer that appear/disappear) still use `readonly` property with action method wait logic
- [ ] Data-dynamic selectors (runtime parameters like batch id, row text) use methods with arguments

```typescript
// ❌ INCORRECT (Boilerplate/Getter/Method for static element)
get saveButton() { return this.page.getByRole('button', { name: /save/i }); }
getSubmitButton() { return this.page.getByRole('button', { name: /submit/i }); }

// ✅ CORRECT (Direct, Lazy, Readonly Property)
readonly saveButton = this.page.getByRole('button', { name: /save/i });

// ✅ CORRECT (Method for dynamic data only)
rowByText(rowText: string) { return this.page.getByRole('row', { name: rowText }); }

// ✅ Good - Using method for data-driven selector (requires runtime parameter)
batchRow(batchId: string) {
  return this.page.getByRole("row", { name: new RegExp(batchId, "i") });
}

// ✅ Good - Async state handling with explicit waits
async saveNote(note: string): Promise<void> {
  await expect(this.skeletons).toHaveCount(0);
  await this.noteInput.fill(note);
  await this.saveNoteButton.click();
}
```

**Common Misconception:** If a Save button only appears after opening a drawer, that is state-dynamic, not data-dynamic. The selector is still constant, so use `readonly` property. The interaction flow (open drawer, wait for skeletons, then click) is what must be dynamic, not the locator definition.

---

### 6. **Step Definition Best Practices**

#### **File Organization**

- [ ] All related steps in the same file
- [ ] Group steps by feature/page (e.g., `mixHistorySteps.ts`, `loginSteps.ts`)
- [ ] Keep step files focused and cohesive

```
✅ step-definitions/
  mixHistorySteps.ts       (all Mix History steps)
  loginSteps.ts            (all Login steps)
  commonSteps.ts           (shared steps)

❌ step-definitions/
    given.steps.ts           (all Given steps - hard to maintain)
    when.steps.ts            (all When steps - hard to maintain)
    then.steps.ts            (all Then steps - hard to maintain)
```

#### **Step Implementation**

- [ ] Keep steps thin - delegate to page objects
- [ ] Use clear parameter types
- [ ] Avoid business logic in steps
- [ ] Use async/await properly

```typescript
// ❌ Bad - Logic in step definition
When("I create a batch with amount {int}", async function (amount: number) {
  await this.page.fill("#totalAmount", amount.toString());
  await this.page.click('button[type="submit"]');
  await this.page.waitForSelector(".success-message");
  const message = await this.page.textContent(".success-message");
  expect(message).toContain("Success");
});

// ✅ Good - Delegate to page object
When("I create a batch with amount {int}", async function (amount: number) {
  await mixHistoryPage.createBatch(amount);
});

Then("batch creation should be successful", async function () {
  await expect(mixHistoryPage.successMessage).toBeVisible();
});
```

---

### 7. **Linting & Code Style**

#### **ESLint**

- [ ] No ESLint errors or warnings
- [ ] Run `pnpm run lint` before committing
- [ ] Fix auto-fixable issues: `pnpm exec eslint src/ --fix`

#### **Common Issues to Check**

- [ ] No unused imports
- [ ] No unused variables
- [ ] No console.log statements (use proper logging)
- [ ] Consistent quote style (single vs double)
- [ ] Proper indentation (2 or 4 spaces)
- [ ] No trailing whitespace

```typescript
// ❌ Bad
import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { Page } from "@playwright/test"; // unused import

When("user logs in", async function () {
  // inconsistent spacing
  console.log("Logging in"); // console.log
  const x = 5; // unused variable
});

// ✅ Good
import { When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";

When("user logs in", async function () {
  await loginPage.login("user@test.com", "password");
});
```

---

### 8. **Playwright Best Practices**

#### **Waiting Strategies**

- [ ] Use built-in auto-waiting (avoid explicit waits)
- [ ] Use `waitForLoadState` for navigation
- [ ] Avoid `waitForTimeout` unless absolutely necessary

```typescript
// ❌ Bad
await page.click("#submit");
await page.waitForTimeout(3000); // arbitrary wait

// ✅ Good
await page.click("#submit");
await page.waitForLoadState("load");
```

#### **Assertions**

- [ ] Use `expect` from `@playwright/test`
- [ ] Use web-first assertions (auto-retry)
- [ ] Be specific with assertions

```typescript
// ❌ Bad
const text = await page.textContent(".message");
expect(text).toBe("Success");

// ✅ Good
await expect(page.locator(".message")).toHaveText("Success");
await expect(page.getByRole("button", { name: /Submit/i })).toBeEnabled();
```

#### **Locator Best Practices**

- [ ] Prefer user-facing attributes (role, text, label)
- [ ] Use `data-testid` for stable selectors
- [ ] Avoid fragile selectors (nth-child, complex CSS)

```typescript
// ❌ Bad
await page.click(".MuiButton-root:nth-child(3) > span");

// ✅ Good
await page.getByRole("button", { name: /Submit/i }).click();
await page.getByTestId("submit-button").click();

// ✅ Good: Property for the "What", Method for the "How"
readonly submitBtn = this.page.getByRole('button', { name: /submit/i });

async submitForm() {
  await expect(this.page.locator('.spinner')).toBeHidden();
  await this.submitBtn.click();
}
```

---

### 9. **Testing Best Practices**

#### **Test Independence**

- [ ] Each test should be independent
- [ ] Use proper setup/teardown (Before/After hooks)
- [ ] Don't rely on test execution order

#### **Test Data Management**

- [ ] Use fixtures for test data
- [ ] Don't hardcode test data in steps
- [ ] Clean up test data after tests

```typescript
// ❌ Bad - Hardcoded data
When("I create a batch", async function () {
  await mixHistoryPage.createBatch(100);
});

// ✅ Good - Parameterized data
When("I create a batch with amount {int}", async function (amount: number) {
  await mixHistoryPage.createBatch(amount);
});
```

---

### 10. **Documentation & Comments**

- [ ] Add JSDoc comments for complex methods
- [ ] Use meaningful variable/function names (reduces need for comments)
- [ ] Document "why" not "what"
- [ ] Keep comments up to date

```typescript
// ❌ Bad
// Fill the input
await page.fill('#amount', '100'); // fills amount

// ✅ Good
/**
 * Creates a batch with the specified amount.
 * Note: Amount must be greater than 0 due to API validation.
 */
async createBatch(amount: number): Promise<void> {
  await this.totalAmountInput.fill(amount.toString());
  await this.mixBatchButton.click();
}
```

---

### 11. **Error Handling**

- [ ] Handle expected errors gracefully
- [ ] Provide meaningful error messages
- [ ] Use try-catch for async operations when needed

```typescript
// ❌ Bad
When("I create a batch", async function () {
  await mixHistoryPage.createBatch(100);
});

// ✅ Good
When("I create a batch with amount {int}", async function (amount: number) {
  try {
    await mixHistoryPage.createBatch(amount);
  } catch (error) {
    throw new Error(
      `Failed to create batch with amount ${amount}: ${error.message}`,
    );
  }
});
```

---

## PR Review Process with Copilot

### Before Submitting PR

1. Run `pnpm run lint` - Fix all linting errors
2. Ensure all tests pass
3. Review your own code against this checklist
4. Write clear PR description explaining changes

### Using Copilot for Review

1. Tag `@github/copilot` in PR comments for specific questions
2. Ask Copilot to review for:
   - Type safety issues
   - DRY violations
   - Naming convention compliance
   - Best practice adherence
3. Use Copilot suggestions to improve code quality

### PR Description Template

```markdown
## What changed?

Brief description of changes

## Why?

Business/technical reason for changes

## Testing

- [ ] Unit tests added/updated
- [ ] E2E tests pass locally
- [ ] Manual testing completed

## Checklist

- [ ] TypeScript type safety maintained
- [ ] DRY principle followed
- [ ] Naming conventions followed
- [ ] ESLint/Prettier passed
- [ ] No console.log statements
- [ ] Documentation updated
```

---

## Quick Reference

### Command Shortcuts

```bash
pnpm run lint               # Check linting issues
pnpm exec eslint src/ --fix # Auto-fix linting issues
pnpm run dev:head           # Run tests in UI mode
```

### Common Pitfalls to Avoid

- ❌ Using `any` type excessively
- ❌ Hardcoding values instead of parameterizing
- ❌ Putting business logic in step definitions
- ❌ Using arbitrary `waitForTimeout`
- ❌ Creating abstractions before needed (YAGNI)
- ❌ Ignoring linting warnings
- ❌ Committing `console.log` statements
- ❌ Using fragile CSS selectors
- ❌ Not cleaning up test data

---

## Additional Resources

- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Cucumber Best Practices](https://cucumber.io/docs/bdd/better-gherkin/)
- [ESLint Rules](https://eslint.org/docs/latest/rules/)

---

**Remember:** Code reviews are learning opportunities. Use feedback to improve code quality and team standards.
