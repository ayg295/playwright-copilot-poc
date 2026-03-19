# Copilot Instructions

## Repository Context
This is a Playwright BDD test automation framework using TypeScript and Page Object Model (POM) pattern.

## PR Review Guidelines
When reviewing PRs, follow the standards documented in [copilot-pr-review-guide.md](.github/copilot-pr-review-guide.md).

### Priority Review Areas
1. **TypeScript Type Safety** - No `any` types unless absolutely necessary
2. **DRY Principle** - No duplicated code, extract common actions to page objects
3. **Page Object Model** - Use `readonly` for static elements, getters for dynamic elements
4. **Naming Conventions** - PascalCase for classes/interfaces, camelCase for variables/functions, UPPER_SNAKE_CASE for constants
5. **Playwright Best Practices** - Prefer role-based selectors, avoid arbitrary waits

### Code Style
- Use `pnpm` as the package manager
- Prefer Playwright's built-in assertions with auto-retry
- Keep step definitions thin - delegate to page objects
- Use `data-testid` or role-based selectors over fragile CSS/XPath

### What NOT to Flag
- Existing code patterns that predate the PR (unless the PR touches them)
- Minor formatting issues (handled by Prettier)
- Test data that's intentionally hardcoded for specific scenarios

## Code Generation Guidelines
When generating code:
- Follow the existing patterns in the codebase
- Use TypeScript with proper types
- Follow Page Object Model structure
- Use Playwright's recommended locator strategies
