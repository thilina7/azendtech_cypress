# Implementation Plan: Convert Existing Playwright Files to Cypress

## Overview

Convert the existing Playwright + Cucumber.js + TypeScript files in-place to Cypress + Cucumber + TypeScript. All working locators and test flows are preserved — only the Playwright APIs are replaced with Cypress commands. Existing file paths are kept where possible; new files are only created where Cypress requires them (e.g., `cypress.config.ts`, `cypress/support/e2e.ts`).

## Tasks

- [x] 1. Update project configuration files
  - [x] 1.1 Update `package.json` — replace Playwright deps with Cypress deps
    - Remove: `playwright`, `@playwright/test`, `@cucumber/cucumber`, `cucumber-html-reporter`
    - Add: `cypress`, `@badeball/cypress-cucumber-preprocessor`, `@bahmutov/cypress-esbuild-preprocessor`, `esbuild`
    - Update scripts: `cy:run`, `cy:open`, `test` (alias for cy:run)
    - Update description and keywords to reflect Cypress
    - _Requirements: 1.1, 1.4, 1.5, 2.6_

  - [x] 1.2 Create `cypress.config.ts` (new file — required by Cypress)
    - Configure `baseUrl`, `specPattern: 'features/**/*.feature'`, `supportFile: 'src/support/e2e.ts'`
    - Set `defaultCommandTimeout: 30000`, `pageLoadTimeout: 60000`, `viewportWidth: 1920`, `viewportHeight: 1080`
    - Configure `video: true`, `screenshotOnRunFailure: true`, `retries: { runMode: 1, openMode: 0 }`
    - Add `env` block with `adminUrl`, `adminUsername`, `adminPassword`
    - Wire `addCucumberPreprocessorPlugin` and `createEsbuildPlugin` in `setupNodeEvents`
    - _Requirements: 1.2, 1.6, 2.3, 2.4, 10.4, 15.1_

  - [x] 1.3 Create `.cypress-cucumber-preprocessorrc.json` (new file)
    - Set `stepDefinitions` to `src/steps/**/*.steps.ts`
    - Enable `filterSpecs` and `omitFiltered`
    - _Requirements: 4.4_

  - [x] 1.4 Update `tsconfig.json` for Cypress compatibility
    - Add `"types": ["cypress", "@badeball/cypress-cucumber-preprocessor"]`
    - Update `include` to cover `src/**/*` and `cypress.config.ts`
    - Remove `rootDir` constraint
    - _Requirements: 2.5_

  - [x] 1.5 Delete `cucumber.js` (no longer needed — replaced by cypress-cucumber-preprocessor config)
    - _Requirements: 1.2_

  - [x] 1.6 Create `src/support/e2e.ts` (new file — Cypress support entry point)
    - Import `./commands` (to be created)
    - Import hooks from `../hooks/hooks`
    - _Requirements: 2.1_


- [x] 2. Update support utilities (in-place)
  - [x] 2.1 Update `src/support/config-manager.ts` — replace Node.js fs-based config with `Cypress.env()`
    - Remove `fs` and `path` imports, remove file-based loading
    - Use `Cypress.config('baseUrl')` for base URL
    - Use `Cypress.env('adminUrl')`, `Cypress.env('adminUsername')`, `Cypress.env('adminPassword')` for admin config
    - Keep `getInstance()`, `get()`, `getAll()` interface for backward compatibility with page objects
    - _Requirements: 2.3, 2.4_

  - [x] 2.2 Update `src/support/test-data-provider.ts` — replace Node.js `fs.readFileSync` with `cy.fixture()`
    - Remove `fs` and `path` imports
    - Keep `generateDynamicEmail()` as-is (pure function, no changes needed)
    - Update `getUserData()`, `getProductData()`, `getAdminCredentials()` to use `cy.fixture()` returning `Cypress.Chainable`
    - _Requirements: 9.2, 9.3_

  - [x] 2.3 Update `src/support/logger.ts` — remove Node.js `fs` file writing, keep console logging
    - Remove file-based logging (Cypress runs in browser, no `fs` access)
    - Keep `info()`, `debug()`, `warn()`, `error()` with ISO-8601 timestamps to console
    - _Requirements: 14.3_

  - [x] 2.4 Update `src/types/index.ts` — update types for Cypress
    - Remove `EnvironmentConfig` browser/headless fields (handled by Cypress config)
    - Keep `RegistrationData`, `UserTestData`, `ProductTestData`, `AdminCredentials`, `ScenarioContext`
    - _Requirements: 1.3_

  - [x] 2.5 Update `src/support/world.ts` — replace Cucumber World with simple scenario context module
    - Remove Playwright `Browser`, `BrowserContext`, `Page` imports
    - Remove `@cucumber/cucumber` World import and `setWorldConstructor`
    - Export a simple `scenarioContext` object and a `resetScenarioContext()` function
    - _Requirements: 8.1_

  - [x] 2.6 Create `src/support/commands.ts` (new file — Cypress custom commands)
    - Implement `storefrontLogin(email, password)` custom command
    - Implement `adminLogin(username, password)` custom command
    - Implement `waitForCloudflare()` custom command
    - Implement `clearCart()` custom command
    - Add `declare namespace Cypress { interface Chainable { ... } }` type declarations
    - _Requirements: 12.1, 12.2, 12.3_

- [x] 3. Checkpoint — Verify configuration and support files
  - Run `npm install` and ensure Cypress can launch. Verify all support files compile. Ask the user if questions arise.

- [x] 4. Update page objects (in-place — same files, replace Playwright API with Cypress commands)
  - [x] 4.1 Update `src/pages/BasePage.ts` — replace Playwright `Page` with Cypress `cy` commands
    - Remove `Page` import from `playwright`, remove constructor parameter
    - Replace `this.page.goto()` with `cy.visit()`
    - Replace `waitForCloudflare()` with `cy.title().should('not.contain', 'Just a moment', { timeout: 120000 })`
    - Replace `getTitle()` with `cy.title()`, `getCurrentUrl()` with `cy.url()`
    - Change all methods from `async` returning `Promise` to synchronous returning `void` or `Cypress.Chainable`
    - _Requirements: 3.1, 10.1, 10.2_

  - [x] 4.2 Update `src/pages/storefront/RegistrationPage.ts` — convert to Cypress commands
    - Remove `Page` constructor parameter, call `super()` without args
    - Replace `this.page.locator().fill()` with `cy.get().clear().type()`
    - Replace `this.page.locator().click()` with `cy.get().click()`
    - Replace `waitForNavigation` with Cypress auto-waiting
    - Replace `textContent()` with `cy.get().invoke('text')`
    - Keep all existing selectors unchanged (they work)
    - Keep Invalid Form Key retry logic, adapted to Cypress
    - _Requirements: 3.2, 3.3, 3.4, 5.2, 5.3_

  - [x] 4.3 Update `src/pages/storefront/LoginPage.ts` — convert to Cypress commands
    - Same pattern: remove Playwright Page, use `cy.get()`, `cy.visit()`, Cypress assertions
    - Keep all existing selectors unchanged
    - _Requirements: 3.2, 3.3, 3.4, 5.5_

  - [x] 4.4 Update `src/pages/storefront/DashboardPage.ts` — convert to Cypress commands
    - Replace `this.page.locator().isVisible()` with `cy.get().should('be.visible')`
    - Replace `this.page.locator().textContent()` with `cy.get().invoke('text')`
    - Replace `this.page.locator().click()` with `cy.get().click()`
    - Keep all existing selectors unchanged
    - _Requirements: 3.2, 3.3, 3.4, 5.4, 5.6_

  - [x] 4.5 Update `src/pages/storefront/SearchResultsPage.ts` — convert to Cypress commands
    - Replace `this.page.locator().fill()` / `.press('Enter')` with `cy.get().clear().type('{enter}')`
    - Replace `locator().count()` with `cy.get().its('length')`
    - Keep all existing selectors unchanged
    - _Requirements: 3.2, 3.3, 3.4, 6.1_

  - [x] 4.6 Update `src/pages/storefront/ProductDetailPage.ts` — convert to Cypress commands
    - Replace Playwright locator calls with Cypress `cy.get()` equivalents
    - Keep all existing selectors unchanged
    - _Requirements: 3.2, 3.3, 3.4, 6.2, 6.3_

  - [x] 4.7 Update `src/pages/storefront/CartPage.ts` — convert to Cypress commands
    - Replace Playwright locator calls with Cypress equivalents
    - Replace `this.page.request.post()` (Playwright API request) with `cy.request()` for item removal
    - Replace `this.page.reload()` with `cy.reload()`
    - Keep all existing selectors unchanged
    - _Requirements: 3.2, 3.3, 3.4, 6.5, 6.6, 6.7, 6.8_

- [x] 5. Update admin page objects (in-place)
  - [x] 5.1 Update `src/pages/admin/AdminLoginPage.ts` — convert to Cypress commands
    - Same pattern as storefront pages
    - Keep all existing selectors unchanged
    - _Requirements: 3.2, 3.3, 3.4, 7.1, 7.4_

  - [x] 5.2 Update `src/pages/admin/AdminDashboardPage.ts` — convert to Cypress commands
    - Replace `this.page.locator().hover()` with `cy.get().trigger('mouseover')`
    - Replace popup dismissal logic with Cypress equivalents
    - Keep all existing selectors unchanged
    - _Requirements: 3.2, 3.3, 3.4, 7.2_

  - [x] 5.3 Update `src/pages/admin/OrdersGridPage.ts` — convert to Cypress commands
    - Replace `allTextContents()` with Cypress `.each()` or `.then()` to collect header texts
    - Keep all existing selectors unchanged
    - _Requirements: 3.2, 3.3, 3.4, 7.3_

- [x] 6. Checkpoint — Verify all page objects compile
  - Ensure all updated page objects compile without TypeScript errors. Ask the user if questions arise.

- [x] 7. Update hooks (in-place)
  - [x] 7.1 Update `src/hooks/hooks.ts` — replace Playwright lifecycle with Cypress/Cucumber hooks
    - Replace `@cucumber/cucumber` imports with `@badeball/cypress-cucumber-preprocessor`
    - Remove `BeforeAll`/`AfterAll` (Cypress manages browser lifecycle)
    - Replace `Before` hook: use `cy.clearCookies()`, `cy.clearLocalStorage()`, reset scenario context
    - Replace `After` hook: remove Playwright screenshot logic (Cypress handles screenshots automatically), keep session cleanup via `cy.visit()` for logout
    - Remove all Playwright `Browser`, `BrowserContext`, `Page` imports
    - _Requirements: 8.1, 8.2, 8.3, 8.5_

- [x] 8. Update step definitions (in-place — same files, replace Playwright patterns with Cypress)
  - [x] 8.1 Update `src/steps/registration.steps.ts`
    - Replace `@cucumber/cucumber` imports with `@badeball/cypress-cucumber-preprocessor`
    - Remove `CustomWorld` type annotations (`this: CustomWorld`)
    - Replace `this.page!` usage with page object method calls (no page instance needed)
    - Replace `assert.ok()` with Cypress `should()` assertions or keep `expect()` from Chai
    - Use imported `scenarioContext` instead of `this.scenarioContext`
    - Remove `async` from all step callbacks
    - _Requirements: 4.2, 4.3, 5.1, 5.2, 5.3, 9.4, 11.1_

  - [x] 8.2 Update `src/steps/login.steps.ts`
    - Same pattern as registration steps
    - _Requirements: 4.2, 4.3, 5.4, 5.5, 5.6, 9.4, 11.1, 11.3_

  - [x] 8.3 Update `src/steps/product-search.steps.ts`
    - Same pattern — replace Playwright with Cypress page object calls
    - _Requirements: 4.2, 4.3, 6.1, 6.2, 6.3, 9.4, 11.1_

  - [x] 8.4 Update `src/steps/cart.steps.ts`
    - Same pattern — replace Playwright with Cypress page object calls
    - _Requirements: 4.2, 4.3, 6.5, 6.6, 6.7, 6.8, 9.4, 11.1_

  - [x] 8.5 Update `src/steps/admin.steps.ts`
    - Same pattern — replace Playwright with Cypress page object calls
    - _Requirements: 4.2, 4.3, 7.1, 7.2, 7.3, 7.4, 9.4, 11.1_

- [x] 9. Update feature files (in-place — keep same Gherkin, just ensure tags are present)
  - [x] 9.1 Verify `features/storefront/registration.feature` has proper tags
    - Ensure `@registration` tag at feature level, scenario-level tags present
    - No content changes needed — Gherkin steps are framework-agnostic
    - _Requirements: 4.1, 4.5, 17.1_

  - [x] 9.2 Verify `features/storefront/login.feature` has proper tags
    - _Requirements: 4.1, 4.5, 17.1_

  - [x] 9.3 Verify `features/storefront/product-search.feature` has proper tags
    - _Requirements: 4.1, 4.5, 17.1_

  - [x] 9.4 Verify `features/admin/admin-login-orders.feature` has proper tags
    - _Requirements: 4.1, 4.5, 17.1_

- [x] 10. Checkpoint — Verify end-to-end wiring
  - Ensure all feature files, step definitions, hooks, and page objects are wired together and TypeScript compiles. Ask the user if questions arise.

- [x] 11. Documentation updates
  - [x] 11.1 Delete `instructions/playwright_assesment.md`
    - _Requirements: 13.1_

  - [x] 11.2 Create `instructions/cypress_assessment.md` with the Cypress assessment content
    - Document all three features, mandatory technical requirements, and bonus items
    - _Requirements: 13.2, 13.3_

  - [x] 11.3 Update `instructions/design.md` — replace Playwright references with Cypress
    - _Requirements: 13.2_

  - [x] 11.4 Update `instructions/requirements.md` — replace Playwright references with Cypress
    - _Requirements: 13.2_

  - [x] 11.5 Update `instructions/tasks.md` — replace Playwright references with Cypress
    - _Requirements: 13.2_

  - [x] 11.6 Delete `src/support/report-generator.ts` (Cypress handles reporting natively)
    - _Requirements: 14.1_

- [x] 12. Cleanup old Playwright artifacts
  - [x] 12.1 Delete `config/` directory (replaced by `cypress.config.ts` env)
    - _Requirements: 1.2_

  - [x] 12.2 Delete `.browser-data/` directory (Playwright persistent context data)
    - _Requirements: 1.1_

  - [x] 12.3 Update `.gitignore` for Cypress artifacts
    - Add `cypress/screenshots/`, `cypress/videos/`
    - Remove Playwright-specific entries if any
    - _Requirements: 2.1_

- [x] 13. Final checkpoint — Full compilation and integration
  - Ensure all TypeScript compiles with zero errors, Cypress can discover feature files, and the framework is ready for execution. Ask the user if questions arise.

## Notes

- This plan modifies existing files in-place rather than creating a new directory structure
- All working locators and selectors are preserved — only the API layer changes (Playwright → Cypress)
- Feature files (Gherkin) need no content changes — they are framework-agnostic
- The key conversion pattern: `async` methods with `await this.page.locator()` → synchronous methods with `cy.get()`
- `test-data/` JSON files stay where they are (Cypress can load fixtures from any path via config)
