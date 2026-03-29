# Requirements Document

## Introduction

Convert an existing QA test automation framework from Playwright + Cucumber.js + TypeScript to Cypress + Cucumber (BDD) + TypeScript. The framework targets a Magento 2 demo storefront and admin panel (https://magento2-demo.magebit.com/). The conversion preserves the same three test domains (storefront registration/login, product search/cart, admin panel), the same Page Object Model architecture, and the same external test data approach, while replacing all Playwright APIs with Cypress commands and adapting the project structure, hooks, configuration, and reporting to the Cypress ecosystem. The old Playwright assessment document is removed and replaced with a new Cypress assessment document.

## Glossary

- **Framework**: The Cypress + Cucumber + TypeScript test automation project
- **Page_Object**: A TypeScript class encapsulating selectors and Cypress interaction methods for a single page or component
- **Reusable_Component**: A shared Page_Object representing a cross-page UI element (e.g., Header, ProductCard) used across multiple pages
- **Step_Definition**: A Cucumber step definition file mapping Gherkin steps to Cypress Page_Object method calls
- **Hook**: A Cucumber Before/After hook or Cypress lifecycle hook executing setup or teardown logic around scenarios
- **Config_Manager**: The module responsible for loading environment-specific configuration from external files or `cypress.config.ts`
- **Test_Data_Provider**: The module responsible for loading external test data (JSON) for use in scenarios
- **Storefront**: The public-facing Magento 2 frontend at the configured base URL
- **Admin_Panel**: The Magento 2 admin interface at the configured admin URL
- **Cart_Page**: The Storefront shopping cart page displaying added products, quantities, and totals
- **Mini_Cart**: The Storefront mini-cart overlay showing recently added items without navigating to the full Cart_Page
- **Orders_Grid**: The Admin_Panel page listing all orders in a tabular format
- **Dynamic_Email**: A programmatically generated unique email address used for user registration
- **Gherkin_Feature**: A `.feature` file written in Gherkin syntax describing test scenarios
- **Custom_Command**: A Cypress custom command registered via `Cypress.Commands.add()` for reusable test actions
- **Cypress_Config**: The `cypress.config.ts` file defining Cypress settings, base URL, viewport, timeouts, and plugin configuration

## Requirements

### Requirement 1: Framework Migration — Replace Playwright with Cypress + Cucumber

**User Story:** As a QA engineer, I want the entire framework converted from Playwright to Cypress with Cucumber BDD support, so that all tests run in the Cypress test runner with Gherkin feature files.

#### Acceptance Criteria

1. THE Framework SHALL use Cypress as the sole browser automation tool, replacing all Playwright dependencies and APIs
2. THE Framework SHALL integrate `@badeball/cypress-cucumber-preprocessor` (or equivalent) to execute Gherkin_Feature files within Cypress
3. THE Framework SHALL use TypeScript as the primary language for all step definitions, page objects, custom commands, and utility modules
4. THE Framework SHALL remove all Playwright-specific packages (`playwright`, `@playwright/test`) from `package.json`
5. THE Framework SHALL add all Cypress-specific packages (`cypress`, `@badeball/cypress-cucumber-preprocessor`, `@bahmutov/cypress-esbuild-preprocessor`) to `package.json`
6. THE Framework SHALL include a `cypress.config.ts` file configuring the Cucumber preprocessor, base URL, viewport, default command timeout, and spec pattern for `.feature` files

### Requirement 2: Project Structure and Configuration

**User Story:** As a QA engineer, I want a well-organized Cypress project structure with externalized configuration, so that I can maintain and extend tests easily.

#### Acceptance Criteria

1. THE Framework SHALL organize source code into a `cypress/` directory with subdirectories for `e2e/` (feature files), `support/` (step definitions, page objects, commands, hooks), and `fixtures/` (test data)
2. THE Framework SHALL store all test data in external JSON files under `cypress/fixtures/` separate from step definition code
3. THE Config_Manager SHALL load environment-specific settings (base URL, admin URL, credentials) from `cypress.config.ts` environment variables or external configuration files
4. WHEN no environment override is provided, THE Config_Manager SHALL fall back to default configuration values defined in `cypress.config.ts`
5. THE Framework SHALL include a `tsconfig.json` configured for strict TypeScript compilation compatible with Cypress
6. THE Framework SHALL include npm scripts to execute tests via a single command (e.g., `npm test`, `npm run cy:run`, `npm run cy:open`)

### Requirement 3: Page Object Model Architecture

**User Story:** As a QA engineer, I want a proper Page Object Model with reusable components, so that UI interactions are encapsulated, maintainable, and DRY.

#### Acceptance Criteria

1. THE Framework SHALL implement a base Page_Object class that provides shared navigation and element interaction utilities using Cypress commands
2. THE Framework SHALL implement one Page_Object class per distinct page (RegistrationPage, LoginPage, DashboardPage, SearchResultsPage, ProductDetailPage, CartPage, AdminLoginPage, AdminDashboardPage, OrdersGridPage)
3. THE Page_Object SHALL encapsulate all element selectors as private or protected members
4. THE Page_Object SHALL expose public methods for each user interaction on that page, using Cypress chainable commands
5. THE Framework SHALL implement Reusable_Component classes for cross-page UI elements: Header (search bar, mini-cart icon, account links) and ProductCard (product name, price, add-to-cart action)
6. THE Step_Definition SHALL delegate all page interactions to Page_Object or Reusable_Component methods, keeping step definitions free of direct Cypress selector calls

### Requirement 4: Cucumber BDD Integration with Cypress

**User Story:** As a QA engineer, I want Gherkin feature files properly integrated with Cypress via Cucumber preprocessor, so that test scenarios are readable and follow BDD practices.

#### Acceptance Criteria

1. THE Framework SHALL define all test scenarios in Gherkin_Feature files using Given/When/Then syntax under `cypress/e2e/`
2. THE Framework SHALL implement Step_Definition files that map each Gherkin step to Cypress Page_Object method calls
3. THE Step_Definition files SHALL be organized in a directory structure matching the feature file domains (storefront, admin)
4. THE Framework SHALL configure the Cucumber preprocessor to locate step definitions via `stepDefinitions` path patterns in `cypress.config.ts` or `.cypress-cucumber-preprocessorrc.json`
5. THE Framework SHALL support Cucumber tags for selective test execution (e.g., `@registration`, `@cart`, `@admin`)

### Requirement 5: User Registration and Login Feature

**User Story:** As a QA engineer, I want to test user registration, login validation, logout, and re-login on the Storefront, so that I can verify the full authentication lifecycle.

#### Acceptance Criteria

1. WHEN a registration scenario executes, THE Test_Data_Provider SHALL generate a Dynamic_Email using a timestamp or UUID suffix
2. WHEN valid registration details are submitted, THE Storefront SHALL display a success message confirming account creation
3. WHEN registration completes successfully, THE Step_Definition SHALL validate the success message text is present on the page
4. WHEN the user logs out after registration, THE Storefront SHALL end the session and redirect away from the dashboard
5. WHEN the user logs in again with the registered credentials, THE Storefront SHALL redirect to the account dashboard
6. WHEN the user reaches the dashboard after login, THE Step_Definition SHALL validate that the dashboard page displays the user name or welcome message

### Requirement 6: Product and Cart Workflow Feature

**User Story:** As a QA engineer, I want to test product search, product detail viewing, add-to-cart, mini-cart validation, quantity update, and item removal, so that I can verify the core e-commerce workflow.

#### Acceptance Criteria

1. WHEN a search term is entered in the Storefront search bar, THE Storefront SHALL display search results matching the term
2. WHEN a product is selected from search results, THE Storefront SHALL navigate to the product detail page and display product name and price
3. WHEN the add-to-cart action is triggered on a product detail page, THE Storefront SHALL add the product to the cart and display a confirmation message
4. WHEN a product is added to the cart, THE Mini_Cart SHALL display the added product name and quantity
5. WHEN the user navigates to the Cart_Page, THE Cart_Page SHALL display the added product with correct name and quantity
6. WHEN the quantity is updated for a product on the Cart_Page and the update is submitted, THE Cart_Page SHALL reflect the new quantity value
7. WHEN a product is removed from the Cart_Page, THE Cart_Page SHALL no longer display that product
8. WHEN all products are removed from the Cart_Page, THE Cart_Page SHALL display an empty cart message

### Requirement 7: Admin Login and Basic Validation Feature

**User Story:** As a QA engineer, I want to test admin login, navigation to Sales → Orders, and orders grid validation, so that I can verify basic admin panel access and functionality.

#### Acceptance Criteria

1. WHEN valid admin credentials are submitted on the Admin_Panel login page, THE Admin_Panel SHALL redirect to the admin dashboard
2. WHEN the user navigates to Sales → Orders from the admin dashboard, THE Admin_Panel SHALL display the Orders_Grid
3. WHEN the Orders_Grid loads, THE Orders_Grid SHALL display a table with expected order columns (order ID, purchase date, bill-to name, ship-to name, grand total, status, action)
4. IF invalid admin credentials are submitted, THEN THE Admin_Panel SHALL display an authentication error message

### Requirement 8: Hooks and Lifecycle Management

**User Story:** As a QA engineer, I want proper Cucumber hooks and Cypress lifecycle hooks, so that test setup, teardown, and failure handling are consistent across all scenarios.

#### Acceptance Criteria

1. THE Framework SHALL implement Before hooks that reset application state (clear cookies, clear local storage) before each scenario
2. THE Framework SHALL implement After hooks that perform cleanup actions after each scenario completes
3. IF a scenario fails, THEN Cypress SHALL automatically capture a screenshot (using built-in Cypress screenshot-on-failure behavior)
4. THE Framework SHALL configure Cypress video recording for test run evidence
5. THE Hook logic SHALL be separated from Step_Definition files into dedicated hook files

### Requirement 9: External Test Data and Dynamic Data Generation

**User Story:** As a QA engineer, I want all test data externalized in JSON fixtures with dynamic data generation, so that tests are data-driven and repeatable.

#### Acceptance Criteria

1. THE Framework SHALL store user data, product data, and admin credentials in separate JSON fixture files under `cypress/fixtures/`
2. THE Test_Data_Provider SHALL provide typed accessor methods for loading each fixture file
3. THE Test_Data_Provider SHALL implement a `generateDynamicEmail(prefix?)` method that produces unique email addresses using timestamps
4. THE Step_Definition SHALL use Test_Data_Provider methods to retrieve test data instead of hardcoding values
5. THE Framework SHALL contain zero hardcoded test data values (emails, passwords, product names) in step definition or page object files

### Requirement 10: No Hardcoded Waits

**User Story:** As a QA engineer, I want the framework to rely on Cypress built-in retry-ability and automatic waiting, so that tests are fast and reliable without arbitrary delays.

#### Acceptance Criteria

1. THE Framework SHALL use Cypress built-in retry-ability and automatic waiting for element interactions instead of hardcoded waits
2. THE Framework SHALL contain zero instances of `cy.wait(number)` with hardcoded millisecond values in step definitions or page objects
3. WHEN an element needs to be visible before interaction, THE Page_Object SHALL use Cypress assertions (e.g., `should('be.visible')`) or `cy.get()` with timeout options instead of fixed delays
4. THE Framework SHALL configure default command timeout and page load timeout in `cypress.config.ts` rather than inline in test code

### Requirement 11: Meaningful Assertions

**User Story:** As a QA engineer, I want meaningful and descriptive assertions in all test steps, so that test failures provide clear diagnostic information.

#### Acceptance Criteria

1. THE Step_Definition SHALL use Cypress `should()` assertions with specific matchers (e.g., `contain`, `have.text`, `be.visible`, `have.length`) for all validations
2. THE Step_Definition SHALL validate specific text content, element visibility, URL patterns, or element counts rather than generic existence checks
3. WHEN validating page navigation, THE Step_Definition SHALL assert on URL patterns or page-specific elements rather than only checking page load

### Requirement 12: Custom Cypress Commands

**User Story:** As a QA engineer, I want reusable custom Cypress commands, so that common test actions are DRY and consistent.

#### Acceptance Criteria

1. THE Framework SHALL define Custom_Command entries in `cypress/support/commands.ts` for frequently repeated actions
2. THE Framework SHALL include TypeScript type declarations for all Custom_Command entries so that IDE autocompletion works
3. WHEN a Custom_Command is defined, THE Custom_Command SHALL be registered via `Cypress.Commands.add()` with proper TypeScript typing

### Requirement 13: Remove Old Playwright Assessment and Add Cypress Assessment

**User Story:** As a QA engineer, I want the old Playwright assessment removed and the new Cypress assessment added to the instructions folder, so that the project documentation reflects the current framework.

#### Acceptance Criteria

1. THE Framework SHALL delete the file `instructions/playwright_assesment.md` from the project
2. THE Framework SHALL create a new file `instructions/cypress_assessment.md` containing the full Cypress + Cucumber BDD assessment specification
3. THE `instructions/cypress_assessment.md` SHALL document all three features (User Registration & Login, Product & Cart Workflow, Admin Login & Basic Validation), mandatory technical requirements, and bonus items

### Requirement 14: Reporting and Logging

**User Story:** As a QA engineer, I want clear test reports and optional logging, so that I can quickly diagnose failures and track test execution.

#### Acceptance Criteria

1. THE Framework SHALL generate test execution reports (Cypress built-in screenshots/videos, or HTML report via plugin)
2. WHEN a scenario fails, THE Framework SHALL include the failure screenshot in the test output
3. WHERE a logging utility is enabled, THE Framework SHALL log key actions (navigation, clicks, assertions) with timestamps to console output

### Requirement 15: Retry Strategy (Bonus)

**User Story:** As a QA engineer, I want a retry strategy for flaky tests, so that transient failures do not block the test suite.

#### Acceptance Criteria

1. WHERE retry strategy is enabled, THE Cypress_Config SHALL configure `retries` for run mode and open mode
2. WHERE retry strategy is enabled, THE Framework SHALL log retry attempts for diagnostic purposes

### Requirement 16: CI Setup — GitHub Actions (Bonus)

**User Story:** As a QA engineer, I want a GitHub Actions CI pipeline, so that tests run automatically on code changes.

#### Acceptance Criteria

1. WHERE CI is enabled, THE Framework SHALL include a `.github/workflows/cypress.yml` workflow file
2. WHERE CI is enabled, THE workflow SHALL install dependencies, run Cypress tests, and upload test artifacts (screenshots, videos)
3. WHERE CI is enabled, THE workflow SHALL use the official `cypress-io/github-action` for optimized caching and execution

### Requirement 17: Test Tagging (Bonus)

**User Story:** As a QA engineer, I want Cucumber tags on all scenarios, so that I can selectively run specific test groups.

#### Acceptance Criteria

1. WHERE test tagging is enabled, THE Gherkin_Feature files SHALL include tags at feature and scenario level (e.g., `@registration`, `@login`, `@cart`, `@admin`, `@smoke`)
2. WHERE test tagging is enabled, THE Framework SHALL support running tagged subsets via Cucumber tag expressions in the Cypress configuration or CLI
